import { $, avisar, buscarComLogin } from './comum.js';
import { formatarDinheiro, limitesDoMes } from './formato.js';

const { data } = await (await fetch('/api/hoje')).json();
const mes = limitesDoMes(data);
$('#de').value = mes.de;
$('#ate').value = mes.ate;
await atualizar();

async function atualizar() {
  const { ok, corpo } = await buscarComLogin(`/api/painel?de=${$('#de').value}&ate=${$('#ate').value}`);
  $('#resultado').hidden = !ok;
  avisar('#erro', ok ? '' : corpo.erro, 'erro');
  if (ok) desenhar(corpo);
}

function desenhar(painel) {
  $('[data-testid=realizado]').textContent = formatarDinheiro(painel.realizado_centavos);
  $('[data-testid=previsto]').textContent = formatarDinheiro(painel.previsto_centavos);
  $('[data-testid=cancelamentos]').textContent =
    `${painel.cancelados} (${painel.cancelados_porcentagem}%)`;

  const maior = Math.max(1, ...painel.servicos.map((s) => s.quantidade));
  $('#servicos').replaceChildren(
    ...painel.servicos.map((s) => {
      const item = document.createElement('li');
      const barra = document.createElement('span');
      barra.style.width = `${(s.quantidade / maior) * 100}%`;
      item.append(`${s.nome}: ${s.quantidade}`, barra);
      return item;
    }),
  );
  $('#vazio').textContent = painel.total === 0 ? 'Nenhum agendamento no período.' : '';
}

$('#filtro').onsubmit = (evento) => {
  evento.preventDefault();
  atualizar();
};
