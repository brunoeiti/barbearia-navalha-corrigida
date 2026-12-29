import { criarApp } from '../app.js';
import { abrirBanco } from '../banco/abrir.js';
import { migrar } from '../banco/migrar.js';
import { carregarExemplo } from '../dados/exemplo.js';
import { relogioSimulado } from '../regras/relogio.js';

// Liga um sistema só para o teste, com os cinco agendamentos de exemplo.
// Com DATABASE_URL_TESTE (GitHub), usa um Postgres de verdade e recria tudo nele.
export async function ligarSistema({ agora = '2027-03-10 12:00', ...opcoes } = {}) {
  const url = process.env.DATABASE_URL_TESTE;
  const banco = await abrirBanco({ url });
  if (url) await banco.executar('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await migrar(banco);
  await carregarExemplo(banco);
  const app = await criarApp({ banco, relogio: relogioSimulado(agora), ...opcoes });

  const pedir = async (method, endereco, dados, cookies) => {
    const r = await app.inject({ method, url: endereco, payload: dados, cookies });
    return { codigo: r.statusCode, corpo: r.json(), cookie: r.cookies[0]?.value };
  };
  const sistema = {
    banco,
    ler: (endereco, cookies) => pedir('GET', endereco, undefined, cookies),
    enviar: (endereco, dados = {}, cookies) => pedir('POST', endereco, dados, cookies),
    agendar: (pedido) =>
      sistema.enviar('/api/agendamentos', {
        servico: SERVICO.corte,
        data: '2027-03-12',
        inicio: '10:00',
        nome: 'Davi',
        telefone: '11900000009',
        ...pedido,
      }),
    async entrar() {
      const senha = 'senha-ficticia-123';
      const { cookie } = await sistema.enviar('/api/login', { login: 'barbeiro', senha });
      return { sessao: cookie };
    },
    async desligar() {
      await app.close();
      await banco.fechar();
    },
  };
  return sistema;
}

export const SERVICO = { corte: 1, barba: 2, sobrancelha: 3 };
