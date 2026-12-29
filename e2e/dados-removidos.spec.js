import { entrar, expect, test } from './apoio.js';

test('CA50 e CA55: a agenda abre depois de remover os dados da Ana', async ({ page }) => {
  page.on('dialog', (aviso) => aviso.accept());
  await entrar(page);
  await page.getByLabel('Data').fill('2027-03-09');
  await page.getByRole('row', { name: /Ana/ }).getByRole('button', { name: 'Remover dados' }).click();
  await expect(page.locator('#linhas tr')).toHaveCount(3);
  await expect(page.locator('#linhas tr').first()).toContainText('Cliente removido');
  await expect(page.locator('#linhas tr').first()).toContainText('—');
  await page.getByLabel('Buscar cliente').fill('ana');
  await expect(page.getByText('Nenhum cliente encontrado')).toBeVisible();
});
