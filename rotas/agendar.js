import { conferirCliente } from '../regras/clientes.js';
import { paraHora, paraMinutos, validarHorario } from '../regras/horarios.js';
import { temDadoPessoal, validarResposta } from '../ia/validar.js';

export function rotasDeAgendamento(app, contexto) {
  const { banco, relogio, ia, limiteDaIa } = contexto;

  const buscarServico = async (id) =>
    (await banco.query('SELECT * FROM servicos WHERE id = $1', [Number(id) || 0])).rows[0];

  app.get('/api/hoje', async () => ({ data: relogio.hoje() }));

  app.get('/api/servicos', async () =>
    (await banco.query('SELECT id, nome, preco_centavos, duracao_min FROM servicos ORDER BY id')).rows,
  );

  // Horários livres para um serviço em uma data
  app.get('/api/horarios', async (req, rep) => {
    const servico = await buscarServico(req.query.servico);
    if (!servico) return rep.code(400).send({ erro: 'Escolha um serviço' });

    const { data } = req.query;
    const ocupados = await horariosOcupados(banco, data);
    const livres = [];
    for (let m = 9 * 60; m + servico.duracao_min <= 19 * 60; m += 10) {
      const inicio = paraHora(m);
      const fim = paraHora(m + servico.duracao_min);
      if (validarHorario({ data, inicio, duracao: servico.duracao_min, agora: relogio.agora() })) continue;
      if (ocupados.some((o) => inicio < o.fim && fim > o.inicio)) continue;
      livres.push(inicio);
    }
    return livres;
  });

  app.post('/api/agendamentos', async (req, rep) => {
    const pedido = req.body ?? {};
    const servico = await buscarServico(pedido.servico);
    if (!servico) return rep.code(400).send({ erro: 'Escolha um serviço' });

    const cliente = conferirCliente(pedido.nome, pedido.telefone);
    if (cliente.erro) return rep.code(400).send(cliente);

    const { data, inicio } = pedido;
    const recusa = validarHorario({ data, inicio, duracao: servico.duracao_min, agora: relogio.agora() });
    if (recusa) return rep.code(400).send({ erro: recusa });
    const fim = paraHora(paraMinutos(inicio) + servico.duracao_min);

    try {
      const id = await banco.transacao(async (conexao) => {
        // Uma fila por dia: quem chega depois espera a vez
        await conexao.query("SELECT pg_advisory_xact_lock($1::date - DATE '2000-01-01')", [data]);
        const clienteId = await salvarCliente(conexao, cliente);
        return salvarAgendamento(conexao, { clienteId, servico, data, inicio, fim });
      });
      req.anotar?.(`agendamento ${id} gravado`);

      if (contexto.perderResposta) {
        // Cenário de estudo: grava, mas a resposta não chega (só na primeira vez)
        contexto.perderResposta = false;
        rep.hijack();
        req.raw.socket.destroy();
        return;
      }
      return rep.code(201).send({ id, data, inicio });
    } catch (erro) {
      if (erro.code === '23P01') return rep.code(409).send({ erro: 'Horário já ocupado. Escolha outro.' });
      if (erro.code === '40P01') return rep.code(503).send({ erro: 'Tente de novo' });
      throw erro;
    }
  });

  // Agendamento por texto: a IA sugere, o código confere e o cliente confirma
  app.post('/api/interpretar', async (req, rep) => {
    const texto = String(req.body?.texto ?? '').trim();
    if (!texto || texto.length > 300) return rep.code(400).send({ erro: 'Escreva até 300 letras' });
    if (temDadoPessoal(texto)) {
      return rep.code(400).send({ erro: 'Não escreva telefone nem e-mail aqui' });
    }

    const hoje = relogio.hoje();
    const uso = await banco.query(
      `INSERT INTO uso_da_ia VALUES ($1, 1)
       ON CONFLICT (dia) DO UPDATE SET pedidos = uso_da_ia.pedidos + 1 RETURNING pedidos`,
      [hoje],
    );
    const dentroDoLimite = uso.rows[0].pedidos <= limiteDaIa;
    const sugestao = dentroDoLimite ? validarResposta(await ia(texto, hoje), hoje) : null;
    if (!sugestao) return rep.code(503).send({ erro: 'Não consegui entender. Use o formulário abaixo.' });
    return sugestao;
  });
}

async function horariosOcupados(banco, data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? '')) return [];
  const { rows } = await banco.query(
    `SELECT to_char(inicio, 'HH24:MI') AS inicio, to_char(fim, 'HH24:MI') AS fim
     FROM agendamentos WHERE to_char(data, 'YYYY-MM-DD') = $1 AND status = 'marcado'`,
    [data],
  );
  return rows;
}

// Mesmo telefone, mesmo cliente: o nome mais recente vale (RN07)
async function salvarCliente(conexao, { nome, telefone }) {
  const { rows } = await conexao.query(
    `INSERT INTO clientes (nome, telefone) VALUES ($1, $2)
     ON CONFLICT (telefone) DO UPDATE SET nome = EXCLUDED.nome RETURNING id`,
    [nome, telefone],
  );
  return rows[0].id;
}

async function salvarAgendamento(conexao, { clienteId, servico, data, inicio, fim }) {
  const { rows } = await conexao.query(
    `INSERT INTO agendamentos (cliente_id, servico_id, data, inicio, fim, preco_centavos)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [clienteId, servico.id, data, inicio, fim, servico.preco_centavos],
  );
  return rows[0].id;
}
