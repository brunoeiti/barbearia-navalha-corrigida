// Escreve uma linha para cada pedido que chega à API.
// Nome, telefone, senha e sessão não podem aparecer aqui (RN54).
export function registrarPedidos(app, { relogio, escrever }) {
  let numero = 0;
  const daApi = (req) => req.url.startsWith('/api/');
  const linha = (req, texto) =>
    escrever(`${relogio.instante()}  ${req.numero}  ${req.method} ${req.url.split('?')[0]}  ${texto}`);

  app.decorateRequest('numero', '');
  app.decorateRequest('anotar', null);

  app.addHook('onRequest', async (req, rep) => {
    if (!daApi(req)) return;
    req.numero = `p${++numero}`;
    req.anotar = (texto) => linha(req, texto);
    linha(req, 'recebido');
    rep.raw.on('close', () => {
      if (!rep.raw.writableFinished) linha(req, 'resposta não entregue: a conexão caiu');
    });
  });

  app.addHook('onResponse', async (req, rep) => {
    if (daApi(req)) linha(req, `respondido ${rep.statusCode}`);
  });
}
