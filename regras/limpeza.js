// O atendimento continua no painel. Só o nome e o telefone são retirados (RN52 e RN53).
export async function limparAntigos(banco, hoje) {
  const { rows } = await banco.query(
    `UPDATE clientes SET nome = 'Cliente removido', telefone = NULL
     WHERE telefone IS NOT NULL AND id IN (
       SELECT cliente_id FROM agendamentos
       GROUP BY cliente_id
       HAVING MAX(data) < $1::date - interval '12 months')
     RETURNING id`,
    [hoje],
  );
  return rows.length;
}
