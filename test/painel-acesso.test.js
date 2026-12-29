import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ligarSistema } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

test('RN41: o painel recusa quem não entrou', async () => {
  const { codigo, corpo } = await s.ler('/api/painel?de=2027-03-09&ate=2027-03-13');
  assert.equal(codigo, 401);
  assert.deepEqual(Object.keys(corpo), ['erro']);
});
