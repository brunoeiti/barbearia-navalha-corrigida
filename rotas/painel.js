import { dataValida } from '../regras/horarios.js';
import { calcularPainel } from '../regras/painel.js';

export function rotasDoPainel(app, { banco, relogio }) {
  app.get('/api/painel', async (req, rep) => {
    const { de, ate } = req.query;
    const periodoValido = dataValida(de) && dataValida(ate);
    const agendamentos = periodoValido ? await agendamentosDoPeriodo(banco, de, ate) : [];
    const resultado = calcularPainel({ agendamentos, de, ate, agora: relogio.agora() });
    if (resultado.erro) return rep.code(400).send(resultado);
    return resultado;
  });
}

async function agendamentosDoPeriodo(banco, de, ate) {
  const { rows } = await banco.query(
    `SELECT to_char(a.data, 'YYYY-MM-DD') AS data, to_char(a.fim, 'HH24:MI') AS fim,
            a.status, s.nome AS servico, s.preco_centavos
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     WHERE a.data BETWEEN $1 AND $2`,
    [de, ate],
  );
  return rows;
}
