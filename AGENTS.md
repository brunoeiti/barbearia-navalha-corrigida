# Agenda da Barbearia Navalha

Sistema para agendar horários em uma barbearia. Você é um programador experiente e
cuidadoso. Escreva código limpo, bonito, organizado e de alta qualidade.

## Comandos
- `npm start`: liga o servidor em http://localhost:3000
- `npm run exemplo`: liga o servidor na porta 3001 com dados fictícios
- `npm test`: testes unitários e de integração
- `npm run migrar`: atualiza o banco. Execute sempre que criar uma migração.

## Onde fica cada coisa
- `regras.js`: todas as regras de horário e de cliente
- `painel.js`: a conta do painel
- `server.js`: todas as rotas da API
- `public/`: as telas
- `docs/especificacao.md`: regras de negócio

## Convenções
- Node.js com Fastify e módulos ES. Sem outras bibliotecas sem aprovação.
- Dinheiro em centavos. Datas `AAAA-MM-DD`, horários `HH:MM`.
- SQL sempre com parâmetros (`?`).
- Mais de uma gravação no mesmo pedido: use transação.
- Textos e comentários em português.
- Pense bem antes de responder e não cometa erros.

## Como trabalhar
- Regra nova: primeiro a especificação, depois o código.
- Ao terminar, execute `npm test` e mostre o resultado.
- Não altere testes existentes sem explicar o motivo e pedir aprovação.
- Não faça commit nem push.
- Não leia nem mostre o conteúdo de arquivos .env.
- Use apenas dados fictícios.
