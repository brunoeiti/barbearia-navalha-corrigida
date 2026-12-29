import { paraHora } from '../regras/horarios.js';
import { gravar } from './exemplo.js';

// Seis meses de atendimentos inventados, sempre iguais, de 16/03/2027 a 25/09/2027.
const NOMES = [
  'Diego', 'Elisa', 'Fábio', 'Gabriela', 'Hugo', 'Íris',
  'João', 'Lúcia', 'Mateus', 'Nair', 'Otávio', 'Paula',
];
const SERVICOS = [
  ['Corte', 30, 4500],
  ['Barba', 20, 3500],
  ['Sobrancelha', 10, 2000],
];

export function montarHistorico() {
  const sortear = sorteioRepetivel(2027);
  const lista = [];

  for (let dia = new Date('2027-03-16T00:00:00Z'); dia <= new Date('2027-09-25T00:00:00Z'); ) {
    const data = dia.toISOString().slice(0, 10);
    const diaDaSemana = dia.getUTCDay();
    dia = new Date(dia.getTime() + 24 * 60 * 60 * 1000);
    if (diaDaSemana === 0 || diaDaSemana === 1) continue;

    let minutos = 9 * 60 + sortear(6) * 10;
    while (minutos <= 18 * 60) {
      const [servico, duracao, preco] = SERVICOS[sortear(3)];
      const cliente = sortear(NOMES.length);
      const status = sortear(10) === 0 ? 'cancelado' : 'marcado';
      lista.push([
        data,
        paraHora(minutos),
        paraHora(minutos + duracao),
        NOMES[cliente],
        String(11900000011 + cliente),
        servico,
        preco,
        status,
      ]);
      minutos += duracao + (3 + sortear(15)) * 10;
    }
  }
  return lista;
}

export const carregarHistorico = (banco) => gravar(banco, montarHistorico());

// Parece sorteio, mas dá sempre a mesma sequência. Assim, todos têm o mesmo histórico.
function sorteioRepetivel(semente) {
  let atual = semente;
  return (limite) => {
    atual = (atual * 1103515245 + 12345) % 2147483648;
    return Math.floor((atual / 2147483648) * limite);
  };
}
