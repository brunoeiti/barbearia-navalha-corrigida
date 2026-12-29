import { protegerSenha } from '../regras/senha.js';

// Os cinco agendamentos usados nos exemplos. Todos os dados são fictícios.
const AGENDAMENTOS = [
  ['2027-03-09', '10:00', '10:30', 'Ana', '11900000001', 'Corte', 4500, 'marcado'],
  ['2027-03-09', '10:30', '10:50', 'Bruno', '11900000002', 'Barba', 3500, 'marcado'],
  ['2027-03-09', '11:00', '11:30', 'Carla', '11900000003', 'Corte', 4500, 'cancelado'],
  ['2027-03-10', '15:00', '15:10', 'José', '11900000004', 'Sobrancelha', 2000, 'marcado'],
  ['2027-03-11', '10:00', '10:30', 'Bruno', '11900000002', 'Corte', 5000, 'marcado'],
];

export async function carregarExemplo(banco) {
  await banco.query('INSERT INTO usuarios (login, senha) VALUES ($1, $2)', [
    'barbeiro',
    await protegerSenha('senha-ficticia-123'),
  ]);
  await gravar(banco, AGENDAMENTOS);
}

// Grava uma lista no formato acima, com uma consulta para os clientes e outra para os horários.
export async function gravar(banco, lista) {
  const coluna = (n) => lista.map((linha) => linha[n]);
  await banco.query(
    `INSERT INTO clientes (nome, telefone)
     SELECT MIN(l.nome), l.telefone
     FROM unnest($1::text[], $2::text[]) WITH ORDINALITY AS l (nome, telefone, ordem)
     GROUP BY l.telefone ORDER BY MIN(l.ordem)
     ON CONFLICT (telefone) DO NOTHING`,
    [coluna(3), coluna(4)],
  );
  await banco.query(
    `INSERT INTO agendamentos (data, inicio, fim, cliente_id, servico_id, preco_centavos, status)
     SELECT l.data, l.inicio, l.fim, c.id, s.id, l.preco, l.status
     FROM unnest($1::date[], $2::time[], $3::time[], $4::text[], $5::text[], $6::int[], $7::text[])
          WITH ORDINALITY AS l (data, inicio, fim, telefone, servico, preco, status, ordem)
     JOIN clientes c ON c.telefone = l.telefone
     JOIN servicos s ON s.nome = l.servico
     ORDER BY l.ordem`,
    [coluna(0), coluna(1), coluna(2), coluna(4), coluna(5), coluna(6), coluna(7)],
  );
}
