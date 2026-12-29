// Confere e arruma o nome e o telefone (RN07 e RN10).
export function conferirCliente(nome, telefone) {
  const nomeLimpo = String(nome ?? '').trim();
  const telefoneLimpo = String(telefone ?? '').replace(/[\s()-]/g, '');
  if (!nomeLimpo || nomeLimpo.length > 80) return { erro: 'Informe o nome, com até 80 letras' };
  if (!/^\d{10,11}$/.test(telefoneLimpo)) return { erro: 'Informe o telefone com DDD' };
  return { nome: nomeLimpo, telefone: telefoneLimpo };
}
