import { proximosDias } from './validar.js';

// IA de mentira: imita a resposta de um modelo, sem internet, sem chave e sem custo.
// Devolve um texto em JSON, como o modelo do Módulo 3 devolvia.
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SERVICOS = [
  ['Corte', /cort/],
  ['Barba', /barba/],
  ['Sobrancelha', /sobrancelha/],
];

export async function interpretar(texto, hoje) {
  const frase = texto.toLowerCase();
  const servicos = SERVICOS.filter(([, padrao]) => padrao.test(frase)).map(([nome]) => nome);
  const pedido = {
    servico: servicos.length === 1 ? servicos[0] : null,
    data: acharData(frase, hoje),
    a_partir_de: null,
    ate: null,
  };

  const hora = frase.match(/(antes|depois)?\s*(?:das|às|as)\s+(\d{1,2})/);
  if (hora) {
    const campo = hora[1] === 'antes' ? 'ate' : 'a_partir_de';
    pedido[campo] = `${hora[2].padStart(2, '0')}:00`;
  } else if (/de manhã/.test(frase)) pedido.ate = '12:00';
  else if (/[àa] tarde/.test(frase)) pedido.a_partir_de = '12:00';

  return JSON.stringify(pedido);
}

function acharData(frase, hoje) {
  const dias = proximosDias(hoje);
  if (/\bhoje\b/.test(frase)) return dias[0];
  if (/amanhã/.test(frase)) return dias[1];
  return (
    dias.find((data) => frase.includes(SEMANA[new Date(`${data}T00:00:00Z`).getUTCDay()])) ?? null
  );
}
