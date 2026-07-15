import { ACADEMY_GROUP_ID, CFO_BADGE_EXCEPTION_GROUP_IDS, CFO_BADGE_IGNORED_UNIQUE_IDS } from '../constants/ranks.js';
import { normalizeKey } from '../utils/text.js';

const HABBO_BASE_URL = 'https://www.habbo.com.br/api/public';
const HABBO_BATCH_SIZE = 1;
const HABBO_BATCH_DELAY_MS = 1000;

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    const error = new Error(`Habbo retornou HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export async function fetchHabboUser(nick) {
  return fetchJson(`${HABBO_BASE_URL}/users?name=${encodeURIComponent(nick)}`);
}

export async function fetchHabboGroupMembers(groupId) {
  return fetchJson(`${HABBO_BASE_URL}/groups/${encodeURIComponent(groupId)}/members`);
}

export async function fetchHabboRequiredGroups() {
  const groupIds = [ACADEMY_GROUP_ID, ...CFO_BADGE_EXCEPTION_GROUP_IDS];
  const entries = await Promise.all(groupIds.map(async (groupId) => {
    const members = await fetchHabboGroupMembers(groupId);

    return [groupId, normalizeHabboGroupMembers(members)];
  }));

  return Object.fromEntries(entries);
}

function normalizeHabboGroupMembers(members) {
  if (!Array.isArray(members)) return [];

  return members
    .filter((groupMember) => !CFO_BADGE_IGNORED_UNIQUE_IDS.has(groupMember.uniqueId))
    .map((groupMember) => ({
      ...groupMember,
      nick: groupMember.name,
      nickKey: normalizeKey(groupMember.name),
    }));
}

export function getGroupMemberKeySet(groupMembers) {
  return new Set(
    groupMembers
      .map((groupMember) => groupMember.nickKey)
      .filter(Boolean),
  );
}

export async function inspectHabboUser(nick, academyMemberKeys = new Set()) {
  const profile = await fetchHabboUser(nick);
  const isInAcademyGroup = academyMemberKeys.has(normalizeKey(nick));

  return {
    status: 'done',
    profile,
    isInAcademyGroup,
    error: null,
  };
}

export async function inspectHabboUsersInBatches(members, onProgress, academyMemberKeys = new Set()) {
  const results = {};

  for (let memberIndex = 0; memberIndex < members.length; memberIndex += HABBO_BATCH_SIZE) {
    const chunk = members.slice(memberIndex, memberIndex + HABBO_BATCH_SIZE);

    chunk.forEach((member) => {
      onProgress?.(member.nickKey, { status: 'loading', error: null });
    });

    await Promise.all(chunk.map(async (member) => {
      try {
        const result = await inspectHabboUser(member.nick, academyMemberKeys);
        results[member.nickKey] = result;
        onProgress?.(member.nickKey, result);
      } catch (error) {
        const result = {
          status: 'pending',
          profile: null,
          isInAcademyGroup: false,
          error: error.message,
        };

        results[member.nickKey] = result;
        onProgress?.(member.nickKey, result);
      }
    }));

    if (memberIndex + HABBO_BATCH_SIZE < members.length) {
      await sleep(HABBO_BATCH_DELAY_MS);
    }
  }

  return results;
}
