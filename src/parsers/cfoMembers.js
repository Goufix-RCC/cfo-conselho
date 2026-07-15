import { isDateExpired, isDateRangeActive, parseForumDate } from '../utils/dates.js';
import { normalizeKey } from '../utils/text.js';

const SECTION_PATTERN = /\[b\]([^\[]+?)\s*\[([^\]]+\.CFO)\]\[\/b\]/gi;
const MEMBER_PATTERN = /(?:\d+\s*•\s*)?\[color=#457A11\]\[b\]([^\[]+?)\[\/b\]\[\/color\]([\s\S]*?)(?=(?:\d+\s*•\s*)?\[color=#457A11\]\[b\][^\[]|\[\/td\]\[\/tr\]\[\/table\]|$)/gi;
const LICENSE_LINE_PATTERN = /•\s*\[b\]([^\[]+?)\[\/b\]([^\r\n]*?)\[b\]\[(\d{1,2}\s+[A-Za-zÀ-ÿ]{3}\s+\d{4})\s+até\s+(\d{1,2}\s+[A-Za-zÀ-ÿ]{3}\s+\d{4})\]\[\/b\]/gi;

function getSections(bbcode) {
  const sections = [];
  const matches = Array.from(String(bbcode || '').matchAll(SECTION_PATTERN));

  matches.forEach((match, index) => {
    sections.push({
      name: match[1].trim(),
      tag: match[2].trim(),
      start: match.index,
      end: matches[index + 1]?.index ?? bbcode.length,
    });
  });

  return sections;
}

function extractDates(fragment) {
  return Array.from(String(fragment || '').matchAll(/\d{1,2}\s+[A-Za-zÀ-ÿ]{3}\s+\d{4}/g)).map((match) => match[0]);
}

function parseLicenseEntries(bbcode, now) {
  const licenseEntries = new Map();

  Array.from(String(bbcode || '').matchAll(LICENSE_LINE_PATTERN)).forEach((match) => {
    const [, nick, dateFragment, startDateText, endDateText] = match;
    const dates = extractDates(dateFragment);
    const startDate = parseForumDate(startDateText);
    const endDate = parseForumDate(endDateText);

    licenseEntries.set(normalizeKey(nick), {
      active: isDateRangeActive(startDate, endDate, now),
      expired: isDateExpired(endDate, now),
      startDate: startDateText,
      endDate: endDateText,
      admissionDate: dates[0] || null,
      lastPromotionDate: dates[1] || null,
    });
  });

  return licenseEntries;
}

export function parseCfoMembers(bbcode, now = new Date()) {
  const sections = getSections(bbcode);
  const licenseEntries = parseLicenseEntries(bbcode, now);
  const members = [];
  const parsingWarnings = [];

  sections.forEach((section) => {
    const sectionContent = bbcode.slice(section.start, section.end);

    Array.from(sectionContent.matchAll(MEMBER_PATTERN)).forEach((match) => {
      const [rawLine, nick, dateFragment] = match;
      const nickKey = normalizeKey(nick);
      const dates = extractDates(dateFragment);
      const hasLicenseMarker = rawLine.includes('[L]');
      const license = licenseEntries.get(nickKey) || {
        active: false,
        expired: false,
        startDate: null,
        endDate: null,
      };

      if (hasLicenseMarker && !licenseEntries.has(nickKey)) {
        parsingWarnings.push(`Membro ${nick.trim()} possui marcador [L], mas nao foi encontrado no bloco de licencas/reservas.`);
      }

      members.push({
        nick: nick.trim(),
        nickKey,
        cfoRole: section.name,
        cfoTag: section.tag,
        section: section.name,
        admissionDate: license.admissionDate || dates[0] || null,
        lastPromotionDate: license.lastPromotionDate || dates[1] || null,
        license,
        hasLicenseMarker,
        rawLine: rawLine.trim(),
      });
    });
  });

  const uniqueMembers = Array.from(new Map(members.map((member) => [member.nickKey, member])).values());

  return {
    members: uniqueMembers,
    sections,
    parsingWarnings,
  };
}
