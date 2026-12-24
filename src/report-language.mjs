const en = {
  lang: 'en-US', coverage: 'Operator-defined coverage', matrix: 'Feature matrix',
  duplicates: 'Identical screenshots (SHA-256)', noDuplicates: 'No matching hashes.',
  reviewTitle: 'Review checklist', reviewPending: 'Review pending item',
  linkEvidence: 'Link an approved capture', noTasks: 'No open tasks in the saved checklists.',
  profile: 'Profile', screenshots: 'Screenshots', feature: 'Feature',
  pending: 'Pending', captured: 'Captured', skipped: 'Skipped', unavailable: 'Unavailable',
  desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile', viewport: 'Viewport',
  'full-page': 'Full page', unspecified: 'Unspecified',
  approved: total => total === 1 ? '1 approved capture' : `${total} approved captures`
};
const pt = {
  lang: 'pt-BR', coverage: 'Cobertura definida pelo operador', matrix: 'Matriz de funcionalidades',
  duplicates: 'Capturas idênticas (SHA-256)', noDuplicates: 'Nenhum hash idêntico.',
  reviewTitle: 'Checklist de revisão', reviewPending: 'Revisar item pendente',
  linkEvidence: 'Vincular uma captura aprovada', noTasks: 'Nenhuma tarefa em aberto nos checklists salvos.',
  profile: 'Perfil', screenshots: 'Capturas', feature: 'Funcionalidade',
  pending: 'Pendente', captured: 'Capturado', skipped: 'Ignorado', unavailable: 'Indisponível',
  desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular', viewport: 'Área visível',
  'full-page': 'Página inteira', unspecified: 'Não informado',
  approved: total => total === 1 ? '1 captura aprovada' : `${total} capturas aprovadas`
};

export function reportLanguage(language) {
  return language === 'pt-BR' ? pt : en;
}
