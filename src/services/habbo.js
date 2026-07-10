import { ACADEMY_GROUP_ID } from '../constants/ranks.js';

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

export async function fetchHabboGroups(uniqueId) {
  return fetchJson(`${HABBO_BASE_URL}/users/${encodeURIComponent(uniqueId)}/groups`);
}

export async function inspectHabboUser(nick) {
  const profile = await fetchHabboUser(nick);
  const groups = profile?.uniqueId ? await fetchHabboGroups(profile.uniqueId) : [];
  const isInAcademyGroup = Array.isArray(groups) && groups.some((group) => group.id === ACADEMY_GROUP_ID);

  return {
    status: 'done',
    profile,
    groups,
    isInAcademyGroup,
    error: null,
  };
}

export async function inspectHabboUsersInBatches(members, onProgress) {
  const results = {};

  for (let memberIndex = 0; memberIndex < members.length; memberIndex += HABBO_BATCH_SIZE) {
    const chunk = members.slice(memberIndex, memberIndex + HABBO_BATCH_SIZE);

    chunk.forEach((member) => {
      onProgress?.(member.nickKey, { status: 'loading', error: null });
    });

    await Promise.all(chunk.map(async (member) => {
      try {
        const result = await inspectHabboUser(member.nick);
        results[member.nickKey] = result;
        onProgress?.(member.nickKey, result);
      } catch (error) {
        const result = {
          status: 'pending',
          profile: null,
          groups: [],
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
