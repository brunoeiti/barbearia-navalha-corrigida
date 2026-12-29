import { test as teste } from '@playwright/test';
import { criarApp } from '../app.js';
import { abrirBanco } from '../banco/abrir.js';
import { migrar } from '../banco/migrar.js';
import { carregarExemplo } from '../dados/exemplo.js';
import { relogioSimulado } from '../regras/relogio.js';

export { expect } from '@playwright/test';

// Cada teste recebe um servidor só dele, com os cinco agendamentos de exemplo.
export const test = teste.extend({
  baseURL: async ({}, usar) => {
    const banco = await abrirBanco();
    await migrar(banco);
    await carregarExemplo(banco);
    const app = await criarApp({ banco, relogio: relogioSimulado('2027-03-10 12:00') });
    const endereco = await app.listen({ port: 0, host: '127.0.0.1' });
    await usar(endereco);
    await app.close();
    await banco.fechar();
  },
});

export async function entrar(page) {
  await page.goto('/entrar.html');
  await page.getByLabel('Login').fill('barbeiro');
  await page.getByLabel('Senha').fill('senha-ficticia-123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL('**/agenda.html');
}
