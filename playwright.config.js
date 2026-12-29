import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 2,
  reporter: 'list',
  use: { locale: 'pt-BR' },
});
