import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ligarSistema } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

test('CA49: um pedido recusado não muda o nome da cliente', async () => {
  const pedido = { data: '2027-03-11', inicio: '10:00', nome: 'Outro Nome', telefone: '11900000001' };
  assert.equal((await s.agendar(pedido)).codigo, 409);
  const { rows } = await s.banco.query("SELECT nome FROM clientes WHERE telefone = '11900000001'");
  assert.equal(rows[0].nome, 'Ana');
});
