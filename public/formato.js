export function formatarDinheiro(centavos) {
  const reais = String(Math.floor(centavos / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${reais},${String(centavos % 100).padStart(2, '0')}`;
}

// (11) 90000-0001 (RN34)
export function formatarTelefone(telefone) {
  if (!telefone) return '—';
  const ddd = telefone.slice(0, 2);
  const inicio = telefone.slice(2, 7);
  const fim = telefone.slice(7);
  return `(${ddd}) ${inicio}-${fim}`;
}

export function limitesDoMes(data) {
  const [ano, mes] = data.split('-').map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const inicio = data.slice(0, 7);
  return { de: `${inicio}-01`, ate: `${inicio}-${ultimoDia}` };
}
