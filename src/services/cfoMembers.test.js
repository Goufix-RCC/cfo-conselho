import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateExpulsionCandidates } from '../rules/expulsionRules.js';
import { fetchCfoMembers } from './cfoMembers.js';

function sheetRow(nick, cargo, startDate, endDate) {
  return { c: [{ v: cargo }, { v: nick }, null, null, null, null, { v: startDate }, null, { v: endDate }] };
}

function sheetResponse(rows) {
  const payload = { status: 'ok', table: { rows } };
  return new Response(`/*O_o*/\ncfoMembers(${JSON.stringify(payload)});`);
}

test('fetchCfoMembers reads the public listing and maps member roles and current licenses', async (context) => {
  const fetchMock = context.mock.method(globalThis, 'fetch', async () => sheetResponse([
    sheetRow(' Exemplo, ', ' Professor '),
    sheetRow('EmLicenca', 'Fiscalizador', 'Date(2026,11,20)', '20/12/2026'),
    sheetRow('SemDataDeFim', 'Professor', 'Date(2026,11,10)'),
    sheetRow('Futura', 'Professor', 'Date(2026,11,21)', 'Date(2026,11,22)'),
    { c: [null, null] },
  ]));

  const members = await fetchCfoMembers(new Date(2026, 11, 20, 12));

  const [requestUrl, options] = fetchMock.mock.calls[0].arguments;
  const url = new URL(requestUrl);
  assert.equal(url.hostname, 'docs.google.com');
  assert.equal(url.searchParams.get('sheet'), 'Membros');
  assert.equal(url.searchParams.get('range'), 'A2:J');
  assert.deepEqual(options, { cache: 'no-store' });
  assert.equal(members.length, 4);
  assert.deepEqual(members[0], {
    nick: 'Exemplo,',
    nickKey: 'exemplo,',
    cfoRole: 'Professor',
    license: { active: false, endDate: null },
  });
  assert.deepEqual(members[1].license, { active: true, endDate: '20/12/2026' });
  assert.deepEqual(members[2].license, { active: true, endDate: null });
  assert.equal(members[3].license.active, false);
});

test('an ended license does not generate an expulsion reason on its own', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => sheetResponse([
    sheetRow('Exemplo', 'Professor', 'Date(2026,11,01)', 'Date(2026,11,19)'),
  ]));
  const now = new Date(2026, 11, 20, 12);
  const members = await fetchCfoMembers(now);
  const gratifications = [{ nickKey: 'exemplo', rankKey: 'tenente' }];
  const habboResults = { exemplo: { profile: { lastAccessTime: now.toISOString() } } };

  assert.equal(members[0].license.active, false);
  assert.deepEqual(calculateExpulsionCandidates({ members, gratifications, habboResults, now }), []);
});

test('fetchCfoMembers rejects an empty list and invalid license dates', async (context) => {
  const fetchMock = context.mock.method(globalThis, 'fetch', async () => sheetResponse([]));
  await assert.rejects(fetchCfoMembers(), /não retornou nenhum membro CFO/);

  fetchMock.mock.mockImplementation(async () => sheetResponse([
    sheetRow('Exemplo', 'Professor', 'Date(2026,1,1)', '30/02/2026'),
  ]));
  await assert.rejects(fetchCfoMembers(), /licença inválida para Exemplo/);
});
