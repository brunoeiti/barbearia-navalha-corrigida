// Apaga o banco local. No próximo "npm start", os dados fictícios são criados de novo.
import fs from 'node:fs';
import { PASTA_DOS_DADOS } from '../banco/abrir.js';

const ligado = await fetch('http://localhost:3000/saude').then(
  () => true,
  () => false,
);
if (ligado) {
  console.log('O servidor está ligado. Desligue com Ctrl+C e tente de novo.');
  process.exit(1);
}
fs.rmSync(PASTA_DOS_DADOS, { recursive: true, force: true });
console.log('Banco local apagado. Execute "npm start" para criar os dados do início.');
