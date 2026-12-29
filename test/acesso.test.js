import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { agoraNaBarbearia } from '../regras/relogio.js';
import { ligarSistema } from './apoio.js';

let s;
const registro = [];
before(async () => (s = await ligarSistema({ escrever: (linha) => registro.push(linha) })));
after(() => s.desligar());

test('CA40 e CA41: agenda e cancelamento exigem login', async () => {
  const agenda = await s.ler('/api/agenda?data=2027-03-09');
  assert.equal(agenda.codigo, 401);
  assert.deepEqual(Object.keys(agenda.corpo), ['erro']);
  assert.equal((await s.enviar('/api/agendamentos/1/cancelar')).codigo, 401);
  const { rows } = await s.banco.query('SELECT status FROM agendamentos WHERE id = 1');
  assert.equal(rows[0].status, 'marcado');
});

test('CA42 e CA44: entrar, usar e sair', async () => {
  const cookies = await s.entrar();
  assert.equal((await s.ler('/api/agenda?data=2027-03-09', cookies)).corpo.length, 3);
  await s.enviar('/api/sair', {}, cookies);
  assert.equal((await s.ler('/api/agenda?data=2027-03-09', cookies)).codigo, 401);
});

test('CA43: a mesma mensagem para usuário inexistente e senha errada', async () => {
  const inexistente = await s.enviar('/api/login', { login: 'ninguem', senha: 'errada' });
  const senhaErrada = await s.enviar('/api/login', { login: 'barbeiro', senha: 'errada' });
  assert.equal(inexistente.codigo, 401);
  assert.deepEqual(inexistente.corpo, senhaErrada.corpo);
});

test('CA51 e CA52: remover os dados da Ana mantém o atendimento', async () => {
  const cookies = await s.entrar();
  assert.equal((await s.enviar('/api/clientes/1/remover', {}, cookies)).codigo, 200);
  const [primeiro] = (await s.ler('/api/agenda?data=2027-03-09', cookies)).corpo;
  assert.equal(primeiro.cliente, 'Cliente removido');
  assert.equal(primeiro.telefone, null);
  assert.equal(primeiro.preco_centavos, 4500);
  assert.equal((await s.agendar({ nome: 'Ana', telefone: '11900000001' })).codigo, 201);
});

test('RN54: o registro não guarda nome, telefone nem senha', () => {
  const texto = registro.join('\n');
  assert.match(texto, /POST \/api\/agendamentos {2}respondido 201/);
  for (const proibido of ['Ana', '11900000001', 'senha-ficticia']) assert.ok(!texto.includes(proibido));
});

test('CA45: na sexta tentativa, até a senha certa é recusada', async () => {
  for (let i = 0; i < 5; i++) await s.enviar('/api/login', { login: 'barbeiro', senha: 'errada' });
  const sexta = await s.enviar('/api/login', { login: 'barbeiro', senha: 'senha-ficticia-123' });
  assert.equal(sexta.codigo, 429);
});

test('CA47: data e hora de São Paulo', () => {
  assert.equal(agoraNaBarbearia(new Date('2027-03-11T01:30:00Z')), '2027-03-10 22:30');
});
