export const paraMinutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));

export const paraHora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

export function dataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const dia = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === data;
}

// Devolve o motivo da recusa ou null, se o horário puder ser usado (RN03 a RN05).
export function validarHorario({ data, inicio, duracao, agora }) {
  if (!dataValida(data) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(inicio ?? '')) {
    return 'Data ou horário inválido';
  }
  const diaDaSemana = new Date(`${data}T00:00:00Z`).getUTCDay();
  if (diaDaSemana === 0 || diaDaSemana === 1) return 'A barbearia não abre neste dia';

  const comeca = paraMinutos(inicio);
  if (comeca < 9 * 60 || comeca + duracao > 19 * 60) return 'Fora do horário de funcionamento';
  if (comeca % 10 !== 0) return 'Os horários são de 10 em 10 minutos';
  if (`${data} ${inicio}` <= agora) return 'Este horário já passou';
  return null;
}
