import { normalizeKey } from '../utils/text.js';

export function parseGratifications(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^\d+\.\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*Medalhas Efetivas:\s*(-?\d+)\s*\|\s*Medalhas Temporárias:\s*(-?\d+)\s*\|\s*Salário:\s*([^|]+)$/i)
        || line.match(/^\d+\.\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*Medalhas Efetivas:\s*(-?\d+)\s*\|\s*Medalhas Temporarias:\s*(-?\d+)\s*\|\s*Salario:\s*([^|]+)$/i);

      if (!match) return null;

      const [, nick, rank, effectiveMedals, temporaryMedals, salary] = match;

      return {
        nick: nick.trim(),
        nickKey: normalizeKey(nick),
        rank: rank.trim(),
        rankKey: normalizeKey(rank),
        effectiveMedals: Number(effectiveMedals),
        temporaryMedals: Number(temporaryMedals),
        salary: salary.trim(),
        rawLine: line,
      };
    })
    .filter(Boolean);
}
