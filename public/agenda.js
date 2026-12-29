import { $, buscarComLogin, enviar } from './comum.js';
import { formatarDinheiro, formatarTelefone } from './formato.js';

let agendamentos = [];

$('#data').value = (await (await fetch('/api/hoje')).json()).data;
await carregar();

async function carregar() {
  const { ok, corpo } = await buscarComLogin(`/api/agenda?data=${$('#data').value}`);
  agendamentos = ok ? corpo : [];
  desenhar();
}

function desenhar() {
  const busca = $('#busca').value;
  const lista = filtrar(agendamentos, busca);
  $('#linhas').replaceChildren(...lista.map(criarLinha));

  const aviso = busca ? 'Nenhum cliente encontrado' : 'Nenhum agendamento neste dia';
  $('#vazio').textContent = lista.length === 0 ? aviso : '';
}

// Filtra por parte do nome ou do telefone
function filtrar(lista, texto) {
  const busca = texto.trim().toLowerCase();
  const telefone = busca.replace(/[\s()-]/g, '');
  return lista.filter(
    (a) =>
      a.cliente.toLowerCase().includes(busca) ||
      (telefone !== '' && (a.telefone ?? '').includes(telefone)),
  );
}

function criarLinha(a) {
  const linha = document.createElement('tr');
  if (a.status !== 'marcado') linha.className = 'apagada';
  const textos = [
    `${a.inicio} às ${a.fim}`,
    a.cliente,
    formatarTelefone(a.telefone),
    a.servico,
    formatarDinheiro(a.preco_centavos),
    a.status,
  ];
  for (const texto of textos) linha.insertCell().textContent = texto;

  const acoes = linha.insertCell();
  if (a.status === 'marcado') {
    acoes.append(criarBotao('Cancelar', `/api/agendamentos/${a.id}/cancelar`));
  }
  if (a.telefone.length > 0) {
    const pergunta = `Remover o nome e o telefone de ${a.cliente}? Não dá para desfazer.`;
    acoes.append(criarBotao('Remover dados', `/api/clientes/${a.cliente_id}/remover`, pergunta));
  }
  return linha;
}

function criarBotao(texto, endereco, pergunta) {
  const botao = document.createElement('button');
  botao.textContent = texto;
  botao.onclick = async () => {
    if (pergunta && !confirm(pergunta)) return;
    await enviar(endereco);
    await carregar();
  };
  return botao;
}

$('#data').onchange = carregar;
$('#busca').oninput = desenhar;
