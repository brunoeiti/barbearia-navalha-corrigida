// Remove os dados de quem teve o último agendamento há mais de 12 meses (RN53).
import { abrirBanco, PASTA_DOS_DADOS } from '../banco/abrir.js';
import { limparAntigos } from '../regras/limpeza.js';

const banco = await abrirBanco({ pasta: PASTA_DOS_DADOS });
const total = await limparAntigos(banco, process.argv[2] ?? '2027-09-15');
console.log(`Clientes com os dados removidos: ${total}`);
await banco.fechar();
