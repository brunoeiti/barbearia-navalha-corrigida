import cookie from '@fastify/cookie';
import arquivos from '@fastify/static';
import Fastify from 'fastify';
import { interpretar } from './ia/simulada.js';
import { registrarPedidos } from './registro.js';
import { exigirLogin, rotasDeAcesso } from './rotas/acesso.js';
import { rotasDaAgenda } from './rotas/agenda.js';
import { rotasDeAgendamento } from './rotas/agendar.js';
import { rotasDoPainel } from './rotas/painel.js';

export async function criarApp({
  banco,
  relogio,
  ia = interpretar,
  limiteDaIa = 40,
  escrever = () => {},
  perderResposta = false,
}) {
  const app = Fastify();
  const contexto = { banco, relogio, ia, limiteDaIa, perderResposta };

  await app.register(cookie);
  await app.register(arquivos, { root: new URL('./public/', import.meta.url) });
  registrarPedidos(app, { relogio, escrever });
  if (perderResposta) {
    // Sem conexão reaproveitada, o navegador não reenvia o pedido por conta própria
    app.addHook('onSend', async (req, rep) => void rep.header('Connection', 'close'));
  }

  app.get('/saude', async () => ({ ok: true }));

  rotasDeAgendamento(app, contexto);
  rotasDeAcesso(app, contexto);

  app.register(async (privado) => {
    privado.addHook('onRequest', exigirLogin(banco));
    rotasDaAgenda(privado, contexto);
    rotasDoPainel(privado, contexto);
  });

  return app;
}
