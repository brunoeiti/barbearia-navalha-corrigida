import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buscarClientes } from '../public/busca.js';
import { formatarDinheiro, formatarTelefone } from '../public/formato.js';

const lista = [
  { cliente: 'Ana', telefone: '11900000001' },
  { cliente: 'Bruno', telefone: '11900000002' },
  { cliente: 'Carla', telefone: '11900000003' },
  { cliente: 'José', telefone: '11900000004' },
  { cliente: 'Cliente removido', telefone: null },
];
const buscar = (texto) => buscarClientes(lista, texto).map((a) => a.cliente);

test('CA30 a CA35: busca por nome e por telefone', () => {
  assert.deepEqual(buscar('jose'), ['José']);
  assert.deepEqual(buscar('BRU'), ['Bruno']);
  assert.deepEqual(buscar('0000-0003'), ['Carla']);
  assert.deepEqual(buscar('(11) 90000-0004'), ['José']);
  assert.equal(buscar('').length, 5);
  assert.deepEqual(buscar('xyz'), []);
});

test('CA36: telefone e dinheiro na tela', () => {
  assert.equal(formatarTelefone('11900000001'), '(11) 90000-0001');
  assert.equal(formatarTelefone(null), '—');
  assert.equal(formatarDinheiro(123450), 'R$ 1.234,50');
});
