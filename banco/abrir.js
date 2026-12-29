import { fileURLToPath } from 'node:url';

export const PASTA_DOS_DADOS = fileURLToPath(new URL('../dados-locais', import.meta.url));

// Com "url", usa um Postgres de verdade (testes no GitHub).
// Sem "url", usa o PGlite: em uma pasta ou, sem pasta, na memória.
export async function abrirBanco({ url, pasta } = {}) {
  return url ? abrirPostgres(url) : abrirPGlite(pasta);
}

async function abrirPGlite(pasta) {
  const { PGlite } = await import('@electric-sql/pglite');
  const pglite = new PGlite(pasta);
  await pglite.waitReady;
  return {
    query: (sql, valores) => pglite.query(sql, valores),
    executar: (sql) => pglite.exec(sql),
    transacao: (passos) => pglite.transaction(passos),
    fechar: () => pglite.close(),
  };
}

async function abrirPostgres(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, max: 5 });
  pool.on('error', (erro) => console.error('banco:', erro.message));
  return {
    query: (sql, valores) => pool.query(sql, valores),
    executar: (sql) => pool.query(sql),
    fechar: () => pool.end(),
    // Todos os passos usam a mesma conexão. Se um falhar, todos são desfeitos.
    async transacao(passos) {
      const conexao = await pool.connect();
      try {
        await conexao.query('BEGIN');
        const resultado = await passos(conexao);
        await conexao.query('COMMIT');
        return resultado;
      } catch (erro) {
        await conexao.query('ROLLBACK');
        throw erro;
      } finally {
        conexao.release();
      }
    },
  };
}
