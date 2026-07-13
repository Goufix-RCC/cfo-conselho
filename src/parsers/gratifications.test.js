import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGratifications } from './gratifications.js';

test('parseGratifications accepts members with negative medals', () => {
  const text = `Listagem de Gratificações - Atualizado em 12/07/2026, 10:43:09

957. Ariel..:. | Capitão | Medalhas Efetivas: -15 | Medalhas Temporárias: 15 | Salário: 7c
959. -Magon | Tenente | Medalhas Efetivas: -20 | Medalhas Temporárias: 0 | Salário: 5c
969. Davi.Enzo | Capitão | Medalhas Efetivas: -30 | Medalhas Temporárias: 0 | Salário: 5c
971. pedrohlima | Inspetor | Medalhas Efetivas: -30 | Medalhas Temporárias: 0 | Salário: 5c
975. Zheds | Tenente | Medalhas Efetivas: -40 | Medalhas Temporárias: 10 | Salário: 4c
1003. deisonferr | Chanceler | Medalhas Efetivas: -85 | Medalhas Temporárias: 0 | Salário: 7c
1137. Psy! | Acionista Majoritário | Medalhas Efetivas: -140 | Medalhas Temporárias: 0 | Salário: 4c`;

  const gratifications = parseGratifications(text);
  const nickKeys = gratifications.map((gratification) => gratification.nickKey);

  assert.deepEqual(nickKeys, [
    'ariel..:.',
    '-magon',
    'davi.enzo',
    'pedrohlima',
    'zheds',
    'deisonferr',
    'psy!',
  ]);
  assert.equal(gratifications[0].effectiveMedals, -15);
  assert.equal(gratifications[4].temporaryMedals, 10);
  assert.equal(gratifications[6].rank, 'Acionista Majoritário');
});
