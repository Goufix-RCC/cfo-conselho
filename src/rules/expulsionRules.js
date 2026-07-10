import { EXPULSION_REASONS, OFFICIAL_RANKS } from '../constants/ranks.js';
import { getHoursSince } from '../utils/dates.js';

function addCandidate(candidatesByNick, member, reasonKey, reason, details = {}) {
  const currentCandidate = candidatesByNick.get(member.nickKey) || {
    nick: member.nick,
    nickKey: member.nickKey,
    member,
    reasons: [],
    removed: false,
    confirmed: true,
    note: '',
  };

  if (!currentCandidate.reasons.some((candidateReason) => candidateReason.key === reasonKey)) {
    currentCandidate.reasons.push({ key: reasonKey, label: reason, details });
  }

  candidatesByNick.set(member.nickKey, currentCandidate);
}

export function calculateExpulsionCandidates({ members, gratifications, habboResults, now = new Date() }) {
  const gratificationsByNick = new Map(gratifications.map((gratification) => [gratification.nickKey, gratification]));
  const candidatesByNick = new Map();

  members.forEach((member) => {
    const gratification = gratificationsByNick.get(member.nickKey);
    const habboResult = habboResults[member.nickKey];
    const hoursSinceLastAccess = getHoursSince(habboResult?.profile?.lastAccessTime, now);

    if (!gratification) {
      addCandidate(candidatesByNick, member, 'notInGratifications', EXPULSION_REASONS.notInGratifications);
    }

    if (!member.license.active && hoursSinceLastAccess !== null && hoursSinceLastAccess >= 120) {
      addCandidate(candidatesByNick, member, 'offlineWithoutLicense', EXPULSION_REASONS.offlineWithoutLicense, {
        hoursSinceLastAccess,
      });
    }

    if (member.license.expired) {
      addCandidate(candidatesByNick, member, 'expiredLicense', EXPULSION_REASONS.expiredLicense);
    }

    if (gratification && !OFFICIAL_RANKS.has(gratification.rankKey)) {
      addCandidate(candidatesByNick, member, 'notOfficial', EXPULSION_REASONS.notOfficial, {
        rank: gratification.rank,
      });
    }
  });

  return Array.from(candidatesByNick.values()).map((candidate) => ({
    ...candidate,
    gratification: gratificationsByNick.get(candidate.nickKey) || null,
    habbo: habboResults[candidate.nickKey] || null,
  }));
}

export function groupCandidatesByReason(candidates) {
  return candidates
    .filter((candidate) => candidate.confirmed && !candidate.removed)
    .reduce((groups, candidate) => {
      candidate.reasons.forEach((reason) => {
        const currentGroup = groups.get(reason.label) || [];
        currentGroup.push(candidate);
        groups.set(reason.label, currentGroup);
      });

      return groups;
    }, new Map());
}
