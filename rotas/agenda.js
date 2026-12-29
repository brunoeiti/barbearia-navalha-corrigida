import { dataValida } from '../regras/horarios.js';

export function rotasDaAgenda(app, { banco, relogio }) {
  app.get('/api/agenda', async (req, rep) => {
    if (!dataValida(req.query.data)) return rep.code(400).send({ erro: 'Informe a data' });
    const { rows } = await banco.query(
      `SELECT a.id, to_char(a.inicio, 'HH24:MI') AS inicio, to_char(a.fim, 'HH24:MI') AS fim,
              c.id AS cliente_id, c.nome AS cliente, c.telefone, s.nome AS servico,
              a.preco_centavos, a.status
       FROM agendamentos a
       JOIN clientes c ON c.id = a.cliente_id
       JOIN servicos s ON s.id = a.servico_id
       WHERE a.data = $1
       ORDER BY a.inicio, a.id`,
      [req.query.data],
    );
    return rows;
  });

  // O registro continua no banco, com o status "cancelado" (RN09)
  app.post('/api/agendamentos/:id/cancelar', async (req) => {
    await banco.query("UPDATE agendamentos SET status = 'cancelado' WHERE id = $1", [Number(req.params.id)]);
    return { ok: true };
  });

  // Retira o que identifica a pessoa e mantém os atendimentos passados (RN52)
  app.post('/api/clientes/:id/remover', async (req) => {
    const id = Number(req.params.id);
    await banco.transacao(async (conexao) => {
      await conexao.query(
        `UPDATE agendamentos SET status = 'cancelado'
         WHERE cliente_id = $1 AND status = 'marcado' AND data + inicio > $2::timestamp`,
        [id, relogio.agora()],
      );
      await conexao.query("UPDATE clientes SET nome = 'Cliente removido', telefone = NULL WHERE id = $1", [id]);
    });
    return { ok: true };
  });
}
