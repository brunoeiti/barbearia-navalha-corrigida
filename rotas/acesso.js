import { createHash, randomBytes } from 'node:crypto';
import { conferirSenha, protegerSenha } from '../regras/senha.js';

const resumo = (codigo) => createHash('sha256').update(codigo).digest('hex');

// Usado quando o login não existe, para a resposta demorar o mesmo tempo (RN46)
const HASH_DE_NINGUEM = await protegerSenha('ninguem-usa-esta-senha');

export function rotasDeAcesso(app, { banco }) {
  app.post('/api/login', async (req, rep) => {
    const login = String(req.body?.login ?? '');
    const senha = String(req.body?.senha ?? '');

    const erros = await banco.query(
      `SELECT COUNT(*)::int AS total FROM tentativas_de_login
       WHERE login = $1 AND quando > now() - interval '15 minutes'`,
      [login],
    );
    if (erros.rows[0].total >= 5) {
      return rep.code(429).send({ erro: 'Muitas tentativas. Aguarde 15 minutos.' });
    }

    const usuario = (await banco.query('SELECT id, senha FROM usuarios WHERE login = $1', [login])).rows[0];
    const certa = await conferirSenha(senha, usuario?.senha ?? HASH_DE_NINGUEM);
    if (!usuario || !certa) {
      await banco.query('INSERT INTO tentativas_de_login VALUES ($1, now())', [login]);
      return rep.code(401).send({ erro: 'Login ou senha inválidos' });
    }

    const codigo = randomBytes(32).toString('base64url');
    await banco.query("INSERT INTO sessoes VALUES ($1, $2, now() + interval '12 hours')", [
      resumo(codigo),
      usuario.id,
    ]);
    rep.setCookie('sessao', codigo, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 12 * 60 * 60 });
    return { ok: true };
  });

  app.post('/api/sair', async (req, rep) => {
    await banco.query('DELETE FROM sessoes WHERE codigo_hash = $1', [resumo(req.cookies.sessao ?? '')]);
    rep.clearCookie('sessao', { path: '/' });
    return { ok: true };
  });
}

// Recusa com 401 quem não tem uma sessão válida (RN41)
export function exigirLogin(banco) {
  return async (req, rep) => {
    const codigo = req.cookies.sessao;
    const sessao =
      codigo &&
      (
        await banco.query('SELECT usuario_id FROM sessoes WHERE codigo_hash = $1 AND expira_em > now()', [
          resumo(codigo),
        ])
      ).rows[0];
    if (!sessao) return rep.code(401).send({ erro: 'Entre para continuar' });
  };
}
