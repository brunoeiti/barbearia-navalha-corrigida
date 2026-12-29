import { entrar, expect, test } from './apoio.js';

test('RN31 e CA30: buscar "jose" encontra José', async ({ page }) => {
  await entrar(page);
  await page.getByLabel('Data').fill('2027-03-10');
  await page.getByLabel('Buscar cliente').fill('jose');
  await expect(page.locator('#linhas tr')).toHaveCount(1);
  await expect(page.locator('#linhas')).toContainText('José');
});
