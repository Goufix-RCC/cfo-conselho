const MONTHS = {
  jan: 0,
  fev: 1,
  mar: 2,
  abr: 3,
  mai: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  set: 8,
  out: 9,
  nov: 10,
  dez: 11,
};

export function parseForumDate(value) {
  const match = String(value || '').trim().match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ]{3})\s+(\d{4})$/i);

  if (!match) return null;

  const [, day, month, year] = match;
  const monthIndex = MONTHS[month.toLowerCase()];

  if (monthIndex === undefined) return null;

  return new Date(Number(year), monthIndex, Number(day), 23, 59, 59, 999);
}

export function isDateExpired(date, now = new Date()) {
  return Boolean(date && date.getTime() < now.getTime());
}

export function isDateRangeActive(startDate, endDate, now = new Date()) {
  if (!startDate || !endDate) return false;

  return startDate.getTime() <= now.getTime() && now.getTime() <= endDate.getTime();
}

export function getHoursSince(value, now = new Date()) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return (now.getTime() - date.getTime()) / 36e5;
}

export function formatLastAccess(value) {
  if (!value) return 'Não informado';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Data inválida';

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}
