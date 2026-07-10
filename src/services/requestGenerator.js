import { groupCandidatesByReason } from '../rules/expulsionRules.js';

const REQUEST_HEADER = `[table   class="rank cfo" style="transition: none 0ms ease 0s; margin: 0 auto; color: #fff; font-weight: 600; width: max-content; box-shadow: #00000033 0px 8px 16px, #00000026 0px 4px 8px, #00000026 0px 2px 4px inset; text-align: center; line-height: 16px; border-collapse: collapse; border-spacing: 0; font-family: Poppins, sans-serif; overflow: hidden; backdrop-filter: blur(8px); RCC - SÓ A VERDADEIRA: linear-gradient(135deg, #5e9275e5 19.5%, #1c4387e5 99%); border: none !important; padding: 0 !important; border-radius: 10px !important;"][tr style="transition: none; margin: 0 !important; padding: 0 !important; border: none !important; box-shadow: none !important;"][td style="transition: none 0ms ease 0s; box-sizing: border-box; margin: 0 !important; padding: 3px 45px; border-radius: 10px; RCC - SÓ A VERDADEIRA: linear-gradient(135deg, #5e9275e5 19.5%, #1c4387e5 99%); box-shadow: #00000033 0px 4px 8px, inset 0px 2px 4px #ffffff33; border: none !important;"]
[size=16][center][b]FISCALIZAÇÃO DE LISTAGEM[/b][/center][/size]
[/td][/tr][/table]`;

function renderOptionalField(label, candidates, fieldName) {
  const values = candidates
    .filter((candidate) => String(candidate[fieldName] || '').trim())
    .map((candidate) => `${candidate.nick}: ${String(candidate[fieldName]).trim()}`);

  if (values.length === 0) return '';

  return `
[b][color=#5E9175]${label}:[/color][/b] ${values.join(' / ')}`;
}

function renderReasonBlock(reason, candidates) {
  const nicks = candidates.map((candidate) => candidate.nick).join(' / ');
  const notes = renderOptionalField('Observação', candidates, 'note');
  const proofs = renderOptionalField('Print/prova', candidates, 'proof');

  return `[left][font=Poppins][size=13][b][color=#5E9175]Desligamento:[/color][/b] Honroso
[b][color=#5E9175]Nickname:[/color][/b] ${nicks}
[b][color=#5E9175]Motivo:[/color][/b] ${reason}
[b][color=#5E9175]Permissão:[/color][/b] -x-
${notes}${proofs}
[/size][/font][/left]`;
}

export function generateExpulsionRequest(candidates) {
  const groups = groupCandidatesByReason(candidates);
  const blocks = Array.from(groups.entries()).map(([reason, nicks]) => renderReasonBlock(reason, nicks));

  return [REQUEST_HEADER, ...blocks].join('\n\n');
}
