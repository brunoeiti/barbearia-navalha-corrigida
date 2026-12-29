import { entrar, expect, test } from './apoio.js';

test('cliente agenda um horário e ele sai da lista', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByLabel('Data').fill('2027-03-12');
  await page.getByText('14:00', { exact: true }).click();
  await page.getByLabel('Nome').fill('Davi');
  await page.getByLabel('Telefone').fill('(11) 90000-0009');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.locator('#mensagem')).toHaveText('Agendamento confirmado para 14:00.');
  await expect(page.getByText('14:00', { exact: true })).toHaveCount(0);
});

test('CA70: o texto entendido pela IA preenche o formulário', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByLabel('Descreva o que você quer').fill('quero cortar o cabelo sexta depois das 15h');
  await page.getByRole('button', { name: 'Preencher' }).click();
  await expect(page.locator('#recado')).toHaveText('Confira os campos e escolha um horário.');
  await expect(page.getByLabel('Data')).toHaveValue('2027-03-12');
  await expect(page.locator('#horarios label').first()).toHaveText('15:00');
  await expect(page.getByLabel('Nome')).toBeEnabled();
});

test('CA72 e CA74: sem um serviço claro, o cliente escolhe', async ({ page }) => {
  await page.goto('/index.html');
  for (const frase of ['corte e barba na terça', 'sábado antes das 11']) {
    await page.getByLabel('Descreva o que você quer').fill(frase);
    await page.getByRole('button', { name: 'Preencher' }).click();
    await expect(page.locator('#recado')).toHaveText('Confira os campos e escolha um horário.');
    await expect(page.getByLabel('Serviço')).toHaveValue('');
    await expect(page.locator('#horarios')).toHaveText('Escolha um serviço para ver os horários.');
  }
  await page.getByLabel('Serviço').selectOption('2');
  await expect(page.locator('#horarios label').last()).toHaveText('10:50');
});

test('CA31 e CA35: busca na agenda do dia', async ({ page }) => {
  await entrar(page);
  await page.getByLabel('Data').fill('2027-03-09');
  await expect(page.locator('#linhas tr')).toHaveCount(3);
  await page.getByLabel('Buscar cliente').fill('BRU');
  await expect(page.locator('#linhas tr')).toHaveCount(1);
  await expect(page.locator('#linhas')).toContainText('Bruno');
  await page.getByLabel('Buscar cliente').fill('xyz');
  await expect(page.getByText('Nenhum cliente encontrado')).toBeVisible();
});

test('CA21 e CA23: painel de um dia e período invertido', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel.html');
  await page.getByLabel('De', { exact: true }).fill('2027-03-09');
  await page.getByLabel('Até').fill('2027-03-09');
  await page.getByRole('button', { name: 'Atualizar' }).click();
  await expect(page.getByTestId('realizado')).toHaveText('R$ 80,00');
  await expect(page.getByTestId('cancelamentos')).toHaveText('1 (33%)');
  await page.getByLabel('De', { exact: true }).fill('2027-03-13');
  await page.getByRole('button', { name: 'Atualizar' }).click();
  await expect(page.getByRole('alert')).toContainText('A data inicial não pode ser maior');
});

test('CA40: sem login, a agenda leva para a tela de entrada', async ({ page }) => {
  await page.goto('/agenda.html');
  await page.waitForURL('**/entrar.html');
});
