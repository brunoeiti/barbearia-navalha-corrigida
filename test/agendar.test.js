import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ligarSistema, SERVICO } from './apoio.js';

let s;
before(async () => (s = await ligarSistema()));
after(() => s.desligar());

const { barba, corte } = SERVICO;

test('CA01 a CA03: conflito e horários encostados', async () => {
  assert.equal((await s.agendar({ inicio: '10:00' })).codigo, 201);
  assert.equal((await s.agendar({ inicio: '10:20' })).codigo, 409);
  assert.equal((await s.agendar({ servico: barba, inicio: '10:30' })).codigo, 201);
  assert.equal((await s.agendar({ servico: barba, inicio: '09:40' })).codigo, 201);
});

test('CA04 e CA05: o serviço termina até o fechamento', async () => {
  assert.equal((await s.agendar({ inicio: '18:40' })).codigo, 400);
  assert.equal((await s.agendar({ inicio: '18:30' })).codigo, 201);
});

test('CA06, CA09 e CA14: dias fechados, passado e horários quebrados', async () => {
  const recusados = [
    { data: '2027-03-14' },
    { data: '2027-03-15' },
    { data: '2027-03-09' },
    { data: '2027-03-10', inicio: '11:50' },
    { inicio: '08:50' },
    { inicio: '11:05' },
  ];
  for (const pedido of recusados) assert.equal((await s.agendar(pedido)).codigo, 400);
});

test('CA07: cancelar libera o horário na lista', async () => {
  const endereco = `/api/horarios?servico=${corte}&data=2027-03-13`;
  const { corpo } = await s.agendar({ data: '2027-03-13', inicio: '14:00' });
  assert.equal((await s.ler(endereco)).corpo.includes('14:00'), false);
  await s.enviar(`/api/agendamentos/${corpo.id}/cancelar`, {}, await s.entrar());
  assert.equal((await s.ler(endereco)).corpo.includes('14:00'), true);
});

test('CA10: o mesmo telefone é o mesmo cliente, com o nome mais recente', async () => {
  await s.agendar({ inicio: '15:00', nome: 'Elza', telefone: '11900000008' });
  await s.agendar({ inicio: '16:00', nome: 'Elza Souza', telefone: '11900000008' });
  const { rows } = await s.banco.query("SELECT nome FROM clientes WHERE telefone = '11900000008'");
  assert.deepEqual(rows, [{ nome: 'Elza Souza' }]);
});

test('CA11: mudar o preço do serviço não altera o agendamento já feito', async () => {
  const { corpo } = await s.agendar({ inicio: '17:00' });
  await s.banco.query('UPDATE servicos SET preco_centavos = 6000 WHERE id = $1', [corte]);
  const { rows } = await s.banco.query('SELECT preco_centavos FROM agendamentos WHERE id = $1', [corpo.id]);
  assert.equal(rows[0].preco_centavos, 4500);
  await s.banco.query('UPDATE servicos SET preco_centavos = 4500 WHERE id = $1', [corte]);
});

test('CA12 e CA13: nome e telefone', async () => {
  assert.equal((await s.agendar({ inicio: '13:00', nome: '  ' })).codigo, 400);
  assert.equal((await s.agendar({ inicio: '13:00', telefone: 'abc' })).codigo, 400);
  assert.equal((await s.agendar({ inicio: '13:00', telefone: '(11) 90000-0007' })).codigo, 201);
  const { rows } = await s.banco.query("SELECT COUNT(*)::int AS n FROM clientes WHERE telefone = '11900000007'");
  assert.equal(rows[0].n, 1);
});

test('CA48: de 8 pedidos simultâneos, só 1 é aceito', async () => {
  const pedidos = Array.from({ length: 8 }, (_, i) =>
    s.agendar({ data: '2027-03-16', telefone: `1190000010${i}` }),
  );
  const codigos = (await Promise.all(pedidos)).map((r) => r.codigo).sort();
  assert.deepEqual(codigos, [201, 409, 409, 409, 409, 409, 409, 409]);
});
