export const OFFICIAL_RANKS = new Set([
  'tenente',
  'capitão',
  'capitao',
  'coronel',
  'general',
  'marechal',
  'comandante',
  'comandante-geral',
  'supervisor',
  'supervisor-geral',
  'inspetor',
  'inspetor-geral',
  'coordenador',
  'coordenador-geral',
  'superintendente',
  'superintendente-geral',
  'vip',
  'vice-presidente',
  'presidente',
  'acionista majoritário',
  'acionista majoritario',
  'chanceler',
]);

export const ACADEMY_GROUP_ID = 'g-hhbr-5b9738f16b57c3843a8ddddc3d9d959f';
export const CFO_BADGE_EXCEPTION_GROUP_IDS = [
  'g-hhbr-6a69ea77637188b67832c7b8e034bf5c',
  'g-hhbr-8e057e366f037ccbc2a5de1bdbb8f6a0',
  'g-hhbr-4d2f8fa6bad619fb52f9f9b97de71a87'
];
export const CFO_BADGE_IGNORED_UNIQUE_IDS = new Set([
  'hhbr-3df7419e79bb2d0ba9c68329788c12cc',
]);

export const EXPULSION_REASONS = {
  notInGratifications: 'Desligamento da RCC',
  offlineWithoutLicense: '5 dias ou mais ausente sem licença',
  expiredLicense: 'Licença vencida',
  notOfficial: 'Não faz parte do Oficialato',
};
