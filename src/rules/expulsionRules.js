import { EXPULSION_REASONS, OFFICIAL_RANKS } from '../constants/ranks.js';
import { getHoursSince } from '../utils/dates.js';

const EXPULSION_REASON_PRIORITY = [
  'notInGratifications',
  'offlineWithoutLicense',
  'notOfficial',
  'expiredLicense',
];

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
      const prioritizedReason = EXPULSION_REASON_PRIORITY
        .map((reasonKey) => candidate.reasons.find((reason) => reason.key === reasonKey))
        .find(Boolean);

      if (!prioritizedReason) return groups;

      const currentGroup = groups.get(prioritizedReason.label) || [];
      currentGroup.push(candidate);
      groups.set(prioritizedReason.label, currentGroup);

      return groups;
    }, new Map());
}

export function calculateBadgeRemovalCandidates({ members, academyGroupMembers, exceptionGroupMembers }) {
  const listedMemberKeys = new Set(members.map((member) => member.nickKey));
  const exceptionMemberKeys = new Set(
    exceptionGroupMembers
      .flat()
      .map((groupMember) => groupMember.nickKey),
  );

  return academyGroupMembers
    .filter((groupMember) => !listedMemberKeys.has(groupMember.nickKey))
    .filter((groupMember) => !exceptionMemberKeys.has(groupMember.nickKey));
}
