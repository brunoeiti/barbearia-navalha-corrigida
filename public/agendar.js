import { $, avisar, enviar } from './comum.js';
import { formatarDinheiro } from './formato.js';

const servicos = await (await fetch('/api/servicos')).json();
let faixa = {};

$('#servico').replaceChildren(
  ...servicos.map((s) => {
    const texto = `${s.nome} · ${s.duracao_min} min · ${formatarDinheiro(s.preco_centavos)}`;
    return new Option(texto, s.id);
  }),
);
$('#data').value = (await (await fetch('/api/hoje')).json()).data;
await mostrarHorarios();

async function mostrarHorarios() {
  if (!$('#servico').value) {
    $('#horarios').textContent = 'Escolha um serviço para ver os horários.';
    return;
  }
  const endereco = `/api/horarios?servico=${$('#servico').value}&data=${$('#data').value}`;
  const todos = await (await fetch(endereco)).json();
  const { a_partir_de: de, ate } = faixa;
  const livres = todos.filter((h) => (!de || h >= de) && (!ate || h < ate));

  $('#horarios').replaceChildren(...livres.map(criarOpcao));
  if (livres.length === 0) $('#horarios').textContent = 'Nenhum horário livre. Tente outro dia.';
}

function criarOpcao(horario) {
  const rotulo = document.createElement('label');
  const opcao = document.createElement('input');
  opcao.type = 'radio';
  opcao.name = 'horario';
  opcao.value = horario;
  rotulo.append(opcao, horario);
  return rotulo;
}

$('#servico').onchange = mostrarHorarios;
$('#data').onchange = () => {
  faixa = {};
  mostrarHorarios();
};

$('#preencher').onclick = async () => {
  avisar('#recado', 'Lendo o seu pedido...');
  $('#campos').disabled = true;
  try {
    const { ok, corpo } = await enviar('/api/interpretar', { texto: $('#texto').value });
    if (!ok) return avisar('#recado', corpo.erro, 'erro');
    await preencher(corpo);
    avisar('#recado', 'Confira os campos e escolha um horário.', 'certo');
  } catch {
    avisar('#recado', 'Sem resposta. Use o formulário abaixo.', 'erro');
  } finally {
    $('#campos').disabled = false;
  }
};

async function preencher(pedido) {
  // Sem um serviço claro, o campo fica vazio para o cliente escolher (RN77)
  const servico = servicos.find((s) => s.nome === pedido.servico);
  $('#servico').value = servico?.id ?? '';
  if (pedido.data) $('#data').value = pedido.data;
  faixa = pedido;
  await mostrarHorarios();
}

$('#formulario').onsubmit = async (evento) => {
  evento.preventDefault();
  const pedido = {
    servico: $('#servico').value,
    data: $('#data').value,
    inicio: $('[name=horario]:checked')?.value,
    nome: $('#nome').value,
    telefone: $('#telefone').value,
  };
  if (!pedido.inicio) return avisar('#mensagem', 'Escolha um horário', 'erro');

  try {
    const { ok, corpo } = await enviar('/api/agendamentos', pedido);
    if (!ok) return avisar('#mensagem', corpo.erro, 'erro');
    avisar('#mensagem', `Agendamento confirmado para ${corpo.inicio}.`, 'certo');
    await mostrarHorarios();
  } catch {
    avisar('#mensagem', 'A resposta não chegou. Verifique a internet e tente de novo.', 'erro');
  }
};
