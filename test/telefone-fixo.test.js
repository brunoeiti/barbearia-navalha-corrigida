import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatarTelefone } from '../public/formato.js';

test('CA37: telefone fixo, com 10 números', () => {
  assert.equal(formatarTelefone('1130000001'), '(11) 3000-0001');
});
