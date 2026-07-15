import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCfoMembers } from './cfoMembers.js';

test('parseCfoMembers parses counselor members rendered on the same bbcode line', () => {
  const bbcode = readFileSync(new URL('../../lista-de-membros.bbcode', import.meta.url), 'utf8');
  const parsedMembers = parseCfoMembers(bbcode);
  const counselorNicks = parsedMembers.members
    .filter((member) => member.cfoRole === 'CONSELHEIROS')
    .map((member) => member.nick);

  assert.deepEqual(counselorNicks, [
    'Taroff',
    'graia1.',
    '-:Lisboa',
    'Fogo',
    'Medarda',
    'Letyz',
  ]);
});
