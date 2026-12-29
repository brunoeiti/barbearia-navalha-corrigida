export const $ = (seletor) => document.querySelector(seletor);

// Envia dados à API e devolve se deu certo e o que ela respondeu.
export async function enviar(endereco, dados = {}) {
  const resposta = await fetch(endereco, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  return { ok: resposta.ok, corpo: await resposta.json() };
}

export function avisar(seletor, texto, tipo = '') {
  $(seletor).textContent = texto;
  $(seletor).className = `aviso ${tipo}`;
}

// Sem login, a API responde 401 e a pessoa vai para a tela de entrada.
export async function buscarComLogin(endereco) {
  const resposta = await fetch(endereco);
  if (resposta.status === 401) location.href = 'entrar.html';
  return { ok: resposta.ok, corpo: await resposta.json() };
}

$('#sair')?.addEventListener('click', async () => {
  await enviar('/api/sair');
  location.href = 'entrar.html';
});
