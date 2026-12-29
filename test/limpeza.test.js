import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { limparAntigos } from '../regras/limpeza.js';
import { ligarSistema } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

test('CA56: a limpeza remove Ana e Carla e mantém José e Bruno', async () => {
  assert.equal(await limparAntigos(s.banco, '2028-03-10'), 2);
  const { rows } = await s.banco.query('SELECT nome FROM clientes ORDER BY id');
  assert.deepEqual(rows.map((c) => c.nome), ['Cliente removido', 'Bruno', 'Cliente removido', 'José']);
  assert.equal(await limparAntigos(s.banco, '2028-03-10'), 0);
});
