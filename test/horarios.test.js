import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ligarSistema, SERVICO } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

// Em 11/03, o Bruno tem Corte das 10:00 às 10:30.
test('RN02: a lista mostra os horários encostados em outro atendimento', async () => {
  const { corpo } = await s.ler(`/api/horarios?servico=${SERVICO.barba}&data=2027-03-11`);
  assert.ok(corpo.includes('09:40'), 'Barba às 9:40 termina às 10:00');
  assert.ok(corpo.includes('10:30'), 'Barba às 10:30 começa quando o Corte termina');
  assert.ok(!corpo.includes('09:50') && !corpo.includes('10:20'));
});
