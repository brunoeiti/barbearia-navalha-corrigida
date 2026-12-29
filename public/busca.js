const semAcento = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const soNumeros = (texto) => texto.replace(/[\s()-]/g, '');

// Filtra por parte do nome ou do telefone (RN30 a RN33).
export function buscarClientes(lista, texto) {
  const busca = texto.trim();
  if (!busca) return lista;
  const telefone = soNumeros(busca);
  return lista.filter(
    (a) =>
      semAcento(a.cliente).includes(semAcento(busca)) ||
      (telefone !== '' && (a.telefone ?? '').includes(telefone)),
  );
}
