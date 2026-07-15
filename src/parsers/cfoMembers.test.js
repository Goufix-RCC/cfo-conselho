import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCfoMembers } from './cfoMembers.js';

test('parseCfoMembers parses every member from the provided bbcode listing', () => {
  const bbcode = readFileSync(new URL('../../lista-de-membros.bbcode', import.meta.url), 'utf8');
  const parsedMembers = parseCfoMembers(bbcode);
  const membersByRole = Map.groupBy(parsedMembers.members, (member) => member.cfoRole);

  assert.equal(parsedMembers.members.length, 65);
  assert.deepEqual(membersByRole.get('LÍDER').map((member) => member.nick), [',Raity']);
  assert.deepEqual(membersByRole.get('VICE-LÍDER').map((member) => member.nick), ['rafael12333San']);
  assert.deepEqual(membersByRole.get('CONSELHEIROS').map((member) => member.nick), [
    'Taroff', 'graia1.', '-:Lisboa', 'Fogo', 'Medarda', 'Letyz',
  ]);
  assert.deepEqual(membersByRole.get('ESTAGIÁRIOS').map((member) => member.nick), [
    'bi4858', '.:Sr.BobMen.:', '.guilhefran.', 'wesleythadeu_',
  ]);
  assert.deepEqual(membersByRole.get('FISCALIZADOR').map((member) => member.nick), [
    'Severaa', 'Crowfly,', 'ALLEHS@01', 'Wallzt', 'carlosobama10.', 'Tony,', 'Nehanker', 'realguila..', 'mitojmcam',
  ]);
  assert.deepEqual(membersByRole.get('AVALIADOR').map((member) => member.nick), [
    'LuizsFelip', 'tchaumateu21', 'NagatoBR18', 'Ballerion', 'Samuel', 'Didilim:XD', 'DeividFLx3', 'Das-', 'hiniest@',
    'Deimoos', 'lgbq1234', 'joaoarcanjo.ban', 'Deusa', 'pedrohlima', '!TKs', 'eotankes', 'Goufix',
  ]);
  assert.deepEqual(membersByRole.get('PROFESSOR').map((member) => member.nick), [
    'kaka265', 'felipe.het', 'ddo123', 'minumfake', 'Lucasbif.Ban', 'Menexes', 'mtotts', 'MacTrevah', 'deisonferr',
    'Ariel..:.', 'Rafixz', 'Davi.Enzo', 'Bruno.S', 'gihsih', 'mick244', 'Gudaan', 'emillyvsm', 'BrunSRocha',
    'Dr.Andrade.14', 'BlueSkies.', 'Zheds', '-Magon', 'PaniiKiller', 'MelisiaLizandra', '.-Maggy,', ',Sllash06',
    'JadeEstrela',
  ]);

  const membersByNick = new Map(parsedMembers.members.map((member) => [member.nick, member]));
  assert.equal(membersByNick.get('JadeEstrela').hasLicenseMarker, false);
  assert.equal(membersByNick.get('PaniiKiller').hasLicenseMarker, true);
  assert.equal(membersByNick.get('Rafixz').hasLicenseMarker, false);
});
