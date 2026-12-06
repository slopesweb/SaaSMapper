const en = {
  lang: 'en-US', coverage: 'Operator-defined coverage', matrix: 'Feature matrix',
  duplicates: 'Identical screenshots (SHA-256)', noDuplicates: 'No matching hashes.',
  profile: 'Profile', screenshots: 'Screenshots', feature: 'Feature',
  pending: 'Pending', captured: 'Captured', skipped: 'Skipped', unavailable: 'Unavailable',
  desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile', viewport: 'Viewport',
  'full-page': 'Full page', unspecified: 'Unspecified',
  approved: total => total === 1 ? '1 approved capture' : `${total} approved captures`
};
const pt = {
  lang: 'pt-BR', coverage: 'Cobertura definida pelo operador', matrix: 'Matriz de funcionalidades',
  duplicates: 'Capturas idênticas (SHA-256)', noDuplicates: 'Nenhum hash idêntico.',
  profile: 'Perfil', screenshots: 'Capturas', feature: 'Funcionalidade',
  pending: 'Pendente', captured: 'Capturado', skipped: 'Ignorado', unavailable: 'Indisponível',
  desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular', viewport: 'Área visível',
  'full-page': 'Página inteira', unspecified: 'Não informado',
  approved: total => total === 1 ? '1 captura aprovada' : `${total} capturas aprovadas`
};

export function reportLanguage(language) {
  return language === 'pt-BR' ? pt : en;
}
