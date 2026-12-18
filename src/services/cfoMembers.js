import { normalizeKey } from '../utils/text.js';

const MEMBERS_QUERY = new URLSearchParams({
  sheet: 'Membros',
  range: 'A2:J',
  headers: '0',
  tqx: 'responseHandler:cfoMembers',
});
const MEMBERS_URL = `https://docs.google.com/spreadsheets/d/1GVl_6Lwn7IFEzGO61RMkJh47VzP0zZ4l9IfwNeZkgYI/gviz/tq?${MEMBERS_QUERY}`;

function parseSheetDate(value) {
  const sheetDate = value.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})\)$/);
  const textDate = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!sheetDate && !textDate) return null;

  const year = Number(sheetDate?.[1] ?? textDate[3]);
  const month = sheetDate ? Number(sheetDate[2]) : Number(textDate[2]) - 1;
  const day = Number(sheetDate?.[3] ?? textDate[1]);
  const date = new Date(year, month, day);

  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? date
    : null;
}

function normalizeLicense(startValue, endValue, nick, now) {
  if (!startValue && !endValue) return { active: false, endDate: null };

  const startDate = parseSheetDate(startValue);
  const endDate = endValue ? parseSheetDate(endValue) : null;
  if (!startDate || (endValue && !endDate) || (endDate && startDate > endDate)) {
    throw new Error(`A planilha retornou uma licença inválida para ${nick}.`);
  }

  endDate?.setHours(23, 59, 59, 999);

  return {
    active: startDate <= now && (!endDate || now <= endDate),
    endDate: endDate?.toLocaleDateString('pt-BR') ?? null,
  };
}

export async function fetchCfoMembers(now = new Date()) {
  const response = await fetch(MEMBERS_URL, { cache: 'no-store' }).catch(() => {
    throw new Error('Não foi possível acessar a listagem de membros CFO na planilha.');
  });

  if (!response.ok) {
    throw new Error(`A consulta à planilha de membros CFO retornou HTTP ${response.status}.`);
  }

  const body = await response.text();
  const result = body.match(/^\s*(?:\/\*O_o\*\/\s*)?cfoMembers\(([\s\S]*)\);?\s*$/);
  let payload;
  try {
    payload = JSON.parse(result?.[1] ?? '');
  } catch {
    throw new Error('A planilha de membros CFO retornou uma resposta inválida.');
  }

  if (payload?.status !== 'ok' || !Array.isArray(payload.table?.rows)) {
    throw new Error('A planilha não retornou a listagem de membros CFO.');
  }

  const membersByNick = new Map();

  // A: cargo, B: nick, G: início da licença/reserva, I: fim.
  for (const [index, row] of payload.table.rows.entries()) {
    const cfoRole = String(row?.c?.[0]?.v ?? '').trim();
    const nick = String(row?.c?.[1]?.v ?? '').trim();
    if (!nick && !cfoRole) continue;

    if (!nick || !cfoRole) {
      throw new Error(`A linha ${index + 2} da planilha de membros CFO está sem nick ou cargo.`);
    }

    const startValue = String(row.c[6]?.v ?? '').trim();
    const endValue = String(row.c[8]?.v ?? '').trim();
    const nickKey = normalizeKey(nick);
    const license = normalizeLicense(startValue, endValue, nick, now);
    membersByNick.set(nickKey, { nick, nickKey, cfoRole, license });
  }

  if (!membersByNick.size) {
    throw new Error('A planilha não retornou nenhum membro CFO. Tente fiscalizar novamente.');
  }

  return Array.from(membersByNick.values());
}
