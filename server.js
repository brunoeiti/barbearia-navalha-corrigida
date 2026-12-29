import fs from 'node:fs';
import { criarApp } from './app.js';
import { abrirBanco, PASTA_DOS_DADOS } from './banco/abrir.js';
import { migrar } from './banco/migrar.js';
import { carregarExemplo } from './dados/exemplo.js';
import { carregarHistorico } from './dados/historico.js';
import { relogioSimulado } from './regras/relogio.js';

const opcao = (nome) => process.argv.includes(`--${nome}`);
const exemplo = opcao('exemplo');
const porta = exemplo ? 3001 : 3000;
const outraPasta = process.argv.find((a) => a.startsWith('--dados='))?.slice('--dados='.length);

if (outraPasta && !fs.existsSync(outraPasta)) {
  console.log(`A pasta ${outraPasta} não existe.`);
  process.exit(1);
}

// "exemplo" usa um banco em memória, que some ao desligar. "start" guarda em uma pasta.
// Para abrir uma cópia do banco: node server.js --dados=caminho/da/copia
const banco = await abrirBanco({ pasta: exemplo ? undefined : (outraPasta ?? PASTA_DOS_DADOS) });
await migrar(banco);

const { vazio } = (await banco.query('SELECT COUNT(*) = 0 AS vazio FROM clientes')).rows[0];
if (vazio) {
  console.log('Preparando os dados fictícios...');
  await carregarExemplo(banco);
  if (!exemplo) await carregarHistorico(banco);
}

const relogio = relogioSimulado(exemplo ? '2027-03-10 12:00' : '2027-09-15 12:00');
const app = await criarApp({
  banco,
  relogio,
  escrever: console.log,
  perderResposta: opcao('resposta-perdida'),
});
await app.listen({ port: porta });

console.log(`Agenda em http://localhost:${porta} (data simulada: ${relogio.agora()})`);

process.once('SIGINT', async () => {
  await app.close();
  await banco.fechar();
  process.exit(0);
});
