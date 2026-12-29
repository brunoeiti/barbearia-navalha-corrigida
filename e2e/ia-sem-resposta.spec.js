import { expect, test } from './apoio.js';

test('RN75: quando a IA não entende, o formulário continua funcionando', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByLabel('Descreva o que você quer').fill('bom dia, tudo bem?');
  await page.getByRole('button', { name: 'Preencher' }).click();
  await expect(page.locator('#recado')).toContainText('Use o formulário abaixo');
  await expect(page.getByLabel('Nome')).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Confirmar' })).toBeEnabled();
});
