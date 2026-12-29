import { $, avisar, enviar } from './comum.js';

$('#formulario').onsubmit = async (evento) => {
  evento.preventDefault();
  const { ok, corpo } = await enviar('/api/login', { login: $('#login').value, senha: $('#senha').value });
  if (ok) location.href = 'agenda.html';
  else avisar('#mensagem', corpo.erro, 'erro');
};
