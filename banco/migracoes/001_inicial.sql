CREATE TABLE clientes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome TEXT NOT NULL,
  telefone TEXT UNIQUE
);

CREATE TABLE servicos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  preco_centavos INTEGER NOT NULL,
  duracao_min INTEGER NOT NULL
);

INSERT INTO servicos (nome, preco_centavos, duracao_min) VALUES
  ('Corte', 4500, 30),
  ('Barba', 3500, 20),
  ('Sobrancelha', 2000, 10);

CREATE TABLE agendamentos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes (id),
  servico_id INTEGER NOT NULL REFERENCES servicos (id),
  data DATE NOT NULL,
  inicio TIME NOT NULL,
  fim TIME NOT NULL,
  preco_centavos INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'marcado',
  CONSTRAINT status_valido CHECK (status IN ('marcado', 'cancelado')),
  CONSTRAINT sem_conflito
    EXCLUDE USING gist (tsrange(data + inicio, data + fim) WITH &&)
    WHERE (status = 'marcado')
);

CREATE TABLE usuarios (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  login TEXT NOT NULL UNIQUE,
  senha TEXT NOT NULL
);

CREATE TABLE sessoes (
  codigo_hash TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
  expira_em TIMESTAMPTZ NOT NULL
);

CREATE TABLE tentativas_de_login (
  login TEXT NOT NULL,
  quando TIMESTAMPTZ NOT NULL
);

CREATE TABLE uso_da_ia (
  dia DATE PRIMARY KEY,
  pedidos INTEGER NOT NULL
);
