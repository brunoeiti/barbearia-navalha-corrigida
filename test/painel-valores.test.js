import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ligarSistema } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

test('RN23 e CA20: o painel usa o preço guardado em cada agendamento', async () => {
  const { corpo } = await s.ler('/api/painel?de=2027-03-09&ate=2027-03-13', await s.entrar());
  assert.equal(corpo.realizado_centavos, 8000);
  assert.equal(corpo.previsto_centavos, 7000);
});
