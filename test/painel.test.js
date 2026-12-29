import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularPainel } from '../regras/painel.js';

const agora = '2027-03-10 12:00';
const marcado = (data, fim, servico, preco_centavos) => ({
  data, fim, servico, preco_centavos, status: 'marcado',
});
const agendamentos = [
  marcado('2027-03-09', '10:30', 'Corte', 4500),
  marcado('2027-03-09', '10:50', 'Barba', 3500),
  { ...marcado('2027-03-09', '11:30', 'Corte', 4500), status: 'cancelado' },
  marcado('2027-03-10', '15:10', 'Sobrancelha', 2000),
  marcado('2027-03-11', '10:30', 'Corte', 5000),
];

test('CA20: a conta do painel', () => {
  const painel = calcularPainel({ agendamentos, de: '2027-03-09', ate: '2027-03-13', agora });
  assert.equal(painel.realizado_centavos, 8000);
  assert.equal(painel.previsto_centavos, 7000);
  assert.equal(painel.cancelados, 1);
  assert.equal(painel.cancelados_porcentagem, 20);
  assert.deepEqual(painel.servicos, [
    { nome: 'Corte', quantidade: 2 },
    { nome: 'Barba', quantidade: 1 },
    { nome: 'Sobrancelha', quantidade: 1 },
  ]);
});

test('CA21: um dia só, com empate em ordem alfabética', () => {
  const dia = agendamentos.slice(0, 3);
  const painel = calcularPainel({ agendamentos: dia, de: '2027-03-09', ate: '2027-03-09', agora });
  assert.equal(painel.previsto_centavos, 0);
  assert.equal(painel.cancelados_porcentagem, 33);
  assert.deepEqual(painel.servicos.map((s) => s.nome), ['Barba', 'Corte']);
});

test('CA22 e CA23: período vazio e período invertido', () => {
  const vazio = calcularPainel({ agendamentos: [], de: '2027-04-01', ate: '2027-04-30', agora });
  assert.equal(vazio.total, 0);
  assert.equal(vazio.cancelados_porcentagem, 0);
  assert.ok(calcularPainel({ agendamentos: [], de: '2027-03-13', ate: '2027-03-09', agora }).erro);
});
