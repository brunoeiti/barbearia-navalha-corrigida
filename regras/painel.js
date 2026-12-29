import { dataValida } from './horarios.js';

// Recebe os agendamentos do período e devolve os números do painel (RN20 a RN25).
export function calcularPainel({ agendamentos, de, ate, agora }) {
  if (!dataValida(de) || !dataValida(ate)) return { erro: 'Informe as duas datas' };
  if (de > ate) return { erro: 'A data inicial não pode ser maior que a final' };

  let realizado = 0;
  let previsto = 0;
  let cancelados = 0;
  const porServico = new Map();

  for (const a of agendamentos) {
    if (a.status === 'cancelado') {
      cancelados += 1;
      continue;
    }
    if (`${a.data} ${a.fim}` <= agora) realizado += a.preco_centavos;
    else previsto += a.preco_centavos;
    porServico.set(a.servico, (porServico.get(a.servico) ?? 0) + 1);
  }

  const total = agendamentos.length;
  return {
    total,
    realizado_centavos: realizado,
    previsto_centavos: previsto,
    cancelados,
    cancelados_porcentagem: total === 0 ? 0 : Math.round((cancelados * 100) / total),
    servicos: [...porServico]
      .map(([nome, quantidade]) => ({ nome, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, 'pt-BR')),
  };
}
