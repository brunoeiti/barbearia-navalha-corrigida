const SERVICOS = ['Corte', 'Barba', 'Sobrancelha'];

export function proximosDias(hoje, quantidade = 14) {
  return Array.from({ length: quantidade }, (_, i) => {
    const dia = new Date(`${hoje}T00:00:00Z`);
    dia.setUTCDate(dia.getUTCDate() + i);
    return dia.toISOString().slice(0, 10);
  });
}

// Só deixa passar valores conhecidos. O resto da resposta da IA é descartado (RN72).
export function validarResposta(conteudo, hoje) {
  let r;
  try {
    r = JSON.parse(conteudo);
  } catch {
    return null;
  }
  if (r === null || typeof r !== 'object') return null;

  const hora = (h) => (typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : null);
  const pedido = {
    servico: SERVICOS.includes(r.servico) ? r.servico : null,
    data: proximosDias(hoje).includes(r.data) ? r.data : null,
    a_partir_de: hora(r.a_partir_de),
    ate: hora(r.ate),
  };
  // Pedido para depois do fechamento: não haveria horário para mostrar (RN78)
  if (pedido.a_partir_de >= '19:00') pedido.a_partir_de = null;
  // Intervalo invertido, como das 18:00 às 10:00: descarta os dois horários
  if (pedido.a_partir_de && pedido.ate && pedido.a_partir_de >= pedido.ate) {
    pedido.a_partir_de = null;
    pedido.ate = null;
  }
  return Object.values(pedido).some((valor) => valor !== null) ? pedido : null;
}

// Nove números seguidos parecem um telefone, mesmo com espaços e traços (RN74)
export function temDadoPessoal(texto) {
  const semSeparador = texto.replace(/[\s().-]/g, '');
  return /\d{9,}/.test(semSeparador) || /\S+@\S+/.test(texto);
}
