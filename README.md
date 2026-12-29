# Agenda da Barbearia Navalha

Sistema de estudo do curso "Desenvolvimento de software com IA". O cliente marca um horário, e o barbeiro consulta a agenda e os resultados.

A empresa e todos os dados são fictícios. Não use com dados reais.

## Como usar este projeto

Clique em **Use this template** para criar a sua cópia. Este repositório não recebe alterações.

Depois de baixar a sua cópia, com o Node.js 26 instalado:

```powershell
npm ci
npm run exemplo
```

Abra <http://localhost:3001>. Na área do barbeiro, entre com `barbeiro` e `senha-ficticia-123`.

| Comando | O que faz |
|---|---|
| `npm run exemplo` | Cinco agendamentos, em memória. A data simulada é 10/03/2027, 12:00. Porta 3001 |
| `npm start` | Os mesmos cinco e seis meses de histórico, guardados em `dados-locais`. A data simulada é 15/09/2027, 12:00. Porta 3000 |
| `npm run restaurar-dados` | Apaga `dados-locais`. O próximo `npm start` cria tudo de novo |
| `npm test` | Testes das regras e da API |
| `npm run test:ui` | Testes de tela. Na primeira vez, execute `npx playwright install chromium` |
| `npm run exemplo:resposta-perdida` | Igual ao exemplo, mas a resposta do primeiro agendamento não chega ao cliente |

As regras estão em [docs/especificacao.md](docs/especificacao.md).
