import type { VacationRequest } from '../types.js';

const VACATION_STATUS: Record<VacationRequest['status'], string> = {
  PENDENTE: 'aguardando análise do SGP',
  APROVADA: 'aprovada',
  NEGADA: 'negada',
};

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function answerVacationStatus(vacations: VacationRequest[]) {
  if (vacations.length === 0) return 'Você ainda não tem solicitações de férias cadastradas.';

  const details = vacations.map((vacation) =>
    `${vacation.protocol}: ${VACATION_STATUS[vacation.status]}, de ${formatDate(vacation.startDate)} a ${formatDate(vacation.endDate)}`,
  );
  return `Encontrei ${vacations.length === 1 ? 'esta solicitação' : 'estas solicitações'} de férias: ${details.join('; ')}.`;
}

function answerVacationEndDates(vacations: VacationRequest[]) {
  if (vacations.length === 0) return 'Você ainda não tem solicitações de férias cadastradas para consultar.';

  const details = vacations.map((vacation) =>
    `${vacation.protocol}: ${formatDate(vacation.startDate)} a ${formatDate(vacation.endDate)}`,
  );
  return `As datas registradas para suas férias são: ${details.join('; ')}.`;
}

/** Respostas locais para as perguntas oferecidas pela interface, sem depender do provedor de IA. */
export function answerSuggestedQuestion(question: string, vacations: VacationRequest[]): string | undefined {
  const normalized = normalize(question);

  if (/^qual o status das minhas ferias\??$/.test(normalized)) {
    return answerVacationStatus(vacations);
  }
  if (/^quando terminam as ferias que solicitei\??$/.test(normalized)) {
    return answerVacationEndDates(vacations);
  }
  if (/^posso dividir minhas ferias em 15 15 dias\??$/.test(normalized)) {
    return 'Sim. As regras do RH permitem dividir as férias em dois períodos de 15 dias. No sistema, registre a opção 15 + 15 dias.';
  }
  if (/^posso editar uma solicitacao ja aprovada\??$/.test(normalized)) {
    return 'Não. Somente solicitações pendentes podem ser editadas ou excluídas. Depois de aprovada, a solicitação não pode mais ser alterada; procure o SGP se precisar de ajuda.';
  }

  return undefined;
}
