import fs from 'node:fs';

const PASTA = new URL('./migracoes/', import.meta.url);

// Executa, em ordem, os arquivos SQL que este banco ainda não recebeu.
export async function migrar(banco) {
  await banco.executar('CREATE TABLE IF NOT EXISTS migracoes (arquivo TEXT PRIMARY KEY)');
  const feitas = (await banco.query('SELECT arquivo FROM migracoes')).rows.map((m) => m.arquivo);

  for (const arquivo of fs.readdirSync(PASTA).sort()) {
    if (feitas.includes(arquivo)) continue;
    const sql = fs.readFileSync(new URL(arquivo, PASTA), 'utf8');
    await banco.executar(`BEGIN; ${sql}; INSERT INTO migracoes VALUES ('${arquivo}'); COMMIT;`);
  }
}
