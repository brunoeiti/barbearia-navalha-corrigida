import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const calcular = promisify(scrypt);
const opcoes = { N: 2 ** 14, r: 8, p: 5 };

export async function protegerSenha(senha) {
  const sal = randomBytes(16).toString('hex');
  const hash = await calcular(senha, sal, 64, opcoes);
  return `${sal}:${hash.toString('hex')}`;
}

export async function conferirSenha(senha, guardado) {
  const [sal, hash] = guardado.split(':');
  const calculado = await calcular(senha, sal, 64, opcoes);
  return timingSafeEqual(calculado, Buffer.from(hash, 'hex'));
}
