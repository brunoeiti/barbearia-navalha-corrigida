// Data e hora de São Paulo, qualquer que seja o relógio do servidor (RN48).
export function agoraNaBarbearia(instante = new Date()) {
  // O formato sueco (sv-SE) é AAAA-MM-DD HH:MM:SS
  return instante.toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
}

// Data e hora fixas, para que as contas deem sempre o mesmo resultado.
// Só o registro (log) avança, a partir da hora em que o servidor foi ligado.
export function relogioSimulado(dataEHora) {
  const ligadoEm = Date.now();
  const inicio = new Date(`${dataEHora.replace(' ', 'T')}:00Z`).getTime();
  return {
    agora: () => dataEHora,
    hoje: () => dataEHora.slice(0, 10),
    instante: () => new Date(inicio + Date.now() - ligadoEm).toISOString().slice(11, 19),
  };
}
