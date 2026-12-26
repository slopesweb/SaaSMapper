import { messages as english } from './messages.mjs';

const brazilian = {
  evidence: 'Captura aprovada', unlinked: 'Sem captura vinculada', previewEvidence: 'Ver captura vinculada',
  noEvidenceChoices: 'Salve uma captura aprovada primeiro', missingEvidence: 'Captura indisponível',
  evidenceReview: count => `Itens capturados que precisam de vínculo: ${count}. Este filtro verifica apenas a documentação.`,
  noPending: 'Nenhum item pendente neste checklist.',
  favorite: 'Favorito', favoriteAdded: 'Adicionado aos favoritos.', favoriteRemoved: 'Removido dos favoritos.',
  favoriteError: 'Não foi possível atualizar o favorito. Recarregue o perfil e tente novamente.',
  favoritesUnavailable: 'Não foi possível ler os favoritos. Suas capturas continuam disponíveis.',
  invalidSearch: 'Confira o nome da busca e os filtros. Use até 1.000 caracteres na pesquisa.',
  chooseSearch: 'Escolha uma busca', noSearches: 'Nenhuma busca salva',
  searchSaved: 'Busca salva.', searchDeleted: 'Busca excluída.', searchRestored: 'Busca restaurada.',
  searchUnavailable: 'Um filtro está indisponível neste perfil. Seus filtros foram mantidos.',
  confirmDeleteSearch: name => `Excluir a busca salva “${name}”?`,
  pending: 'Pendente', captured: 'Capturado', skipped: 'Ignorado', unavailable: 'Indisponível',
  allTags: 'Todas as tags', empty: 'Nenhuma captura corresponde à seleção.',
  item: 'Item do checklist', label: 'Nome do item', status: 'Status da cobertura', note: 'Observação ou motivo',
  remove: 'Remover item', slug: 'ID do perfil (letras minúsculas, números e hífens)',
  invalidSlug: 'Informe um ID válido.', existing: 'Esse perfil já existe.',
  settingsSaved: 'Perfil salvo.', draftReady: 'Rascunho pronto para revisão.', canceled: 'Rascunho descartado.',
  dimensions: (width, height) => `Captura: ${width} × ${height} pixels`,
  masked: 'Tarja aplicada. Revise e aprove a captura atualizada.',
  captureUnavailable: 'Captura de tela indisponível. Cole ou importe uma captura feita pelo sistema.',
  captureCanceled: 'Nenhuma imagem foi capturada.',
  sides: ['Captura da esquerda', 'Captura da direita'],
  beforeAfter: 'Comparar antes e depois', before: 'Antes', after: 'Depois',
  divider: 'Divisor de antes e depois',
  dividerHelp: 'Arraste ou use as setas. Home mostra Depois e End mostra Antes. As imagens mantêm as proporções originais.',
  dividerLoading: 'Carregando as duas capturas…',
  dividerError: 'Não foi possível carregar as duas capturas. Confira os arquivos selecionados.',
  chooseScreenshot: 'Escolha uma captura',
  sameHash: 'Os arquivos têm o mesmo SHA-256.',
  differentHash: 'Os arquivos têm SHA-256 diferentes.',
  noDuplicates: 'Nenhum hash idêntico.',
  saved: 'Captura armazenada localmente.', invalidImage: 'Escolha um PNG ou JPEG válido de até 20 MiB.',
  projectId: 'ID do projeto (letras minúsculas, números e hífens)',
  projectName: 'Nome do projeto', projectSaved: 'Projeto salvo.',
  importId: 'Este ID está em uso. Informe o ID da cópia importada.',
  restoreId: 'ID do projeto restaurado', restored: 'Projeto restaurado.',
  defaultProject: 'Padrão', profiles: 'Perfis', screenshots: 'Capturas',
  uniqueImages: 'Imagens únicas', sessions: 'Sessões', sessionName: 'Nome da sessão',
  sessionClosed: 'Fechada para novas capturas', noSession: 'Sem sessão', allSessions: 'Todas as sessões', all: 'Todos',
  unspecified: 'Não informado', desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular',
  viewport: 'Área visível', 'full-page': 'Página inteira', feature: 'Funcionalidade',
  annotated: 'Anotação aplicada. Revise e aprove a captura atualizada.',
  invalidFile: 'O arquivo está ausente ou excede o tamanho permitido.'
};

const shell = {
  'Captured without linked evidence': 'Capturados sem evidência vinculada',
  'Pending only': 'Somente pendentes',
  'Favorites only': 'Somente favoritos',
  'Saved searches': 'Buscas salvas',
  'Search name': 'Nome da busca',
  'Save current filters': 'Salvar filtros atuais',
  'Project searches': 'Buscas do projeto',
  'Restore search': 'Restaurar busca',
  'Delete search': 'Excluir busca',
  'Skip to content': 'Pular para o conteúdo',
  'Catalog sections': 'Seções do catálogo',
  Dashboard: 'Painel',
  Import: 'Importar',
  Library: 'Biblioteca',
  Coverage: 'Cobertura',
  Compare: 'Comparar',
  Project: 'Projeto',
  'New project': 'Novo projeto',
  'Rename project': 'Renomear projeto',
  Language: 'Idioma',
  Theme: 'Tema',
  Light: 'Claro',
  Dark: 'Escuro',
  Profile: 'Perfil',
  'New profile': 'Novo perfil',
  'Project dashboard': 'Painel do projeto',
  'Download project backup': 'Baixar backup do projeto',
  'Restore backup to a new project': 'Restaurar backup em um novo projeto',
  'Import or capture a screenshot': 'Importar ou capturar imagem',
  'Capture from browser picker': 'Capturar com o seletor do navegador',
  'Or paste a screenshot here': 'Ou cole uma captura aqui',
  'Use your paste shortcut': 'Use o atalho para colar',
  'Choose PNG or JPEG': 'Escolher PNG ou JPEG',
  'Screenshot draft': 'Rascunho da captura',
  'Redact screenshot': 'Ocultar conteúdo da captura',
  'Enter a rectangle in pixels from the top-left corner. Apply each mask, then review the result.':
    'Informe um retângulo em pixels a partir do canto superior esquerdo. Aplique as tarjas e revise o resultado.',
  Left: 'Esquerda',
  Top: 'Topo',
  Width: 'Largura',
  Height: 'Altura',
  'Apply black mask': 'Aplicar tarja preta',
  'Annotate screenshot': 'Anotar captura',
  'Annotation left': 'Esquerda da anotação',
  'Annotation top': 'Topo da anotação',
  'Annotation text': 'Texto da anotação',
  'Apply annotation': 'Aplicar anotação',
  Title: 'Título',
  Section: 'Módulo ou seção',
  Feature: 'Funcionalidade',
  Category: 'Categoria',
  'Capture session': 'Sessão de captura',
  Device: 'Dispositivo',
  'Capture extent': 'Área da captura',
  'Tags (comma-separated)': 'Tags (separadas por vírgulas)',
  'I approve storing this reviewed screenshot.': 'Aprovo o armazenamento desta captura revisada.',
  'Save screenshot': 'Salvar captura',
  'Cancel draft': 'Descartar rascunho',
  'Screenshot library': 'Biblioteca de capturas',
  'Search screenshots': 'Buscar capturas',
  'Filter by session': 'Filtrar por sessão',
  'Filter by device': 'Filtrar por dispositivo',
  'Filter by extent': 'Filtrar pela área da captura',
  'Filter by tag': 'Filtrar por tag',
  'Open HTML report': 'Abrir relatório HTML',
  'Download JSON': 'Baixar JSON',
  'Profile and coverage': 'Perfil e cobertura',
  'Export profile template': 'Exportar modelo de perfil',
  'Import profile template': 'Importar modelo de perfil',
  'Coverage reflects the operator’s checklist.': 'A cobertura reflete o checklist definido pelo operador.',
  'Profile name': 'Nome do perfil',
  'Official website': 'Site oficial',
  'Environment description': 'Descrição do ambiente',
  Documentation: 'Documentação',
  'Modules (one per line)': 'Módulos (um por linha)',
  'Categories (one per line)': 'Categorias (uma por linha)',
  'Local logo (PNG or JPEG)': 'Logotipo local (PNG ou JPEG)',
  'Remove current logo': 'Remover logotipo atual',
  'Capture sessions': 'Sessões de captura',
  'Add capture session': 'Adicionar sessão de captura',
  'Add checklist item': 'Adicionar item ao checklist',
  'Save profile': 'Salvar perfil',
  'Synchronize scrolling': 'Sincronizar rolagem',
  'Choose two tall screenshots. Scroll either pane with the arrow keys to compare relative positions.':
    'Escolha duas capturas altas. Use as setas em qualquer painel para comparar posições relativas.',
  'Compare screenshots': 'Comparar capturas',
  'Load screenshots for comparison': 'Carregar capturas para comparação',
  'Download feature matrix (CSV)': 'Baixar matriz de funcionalidades (CSV)',
  'Download review checklist (Markdown)': 'Baixar checklist de revisão (Markdown)',
  'Download Markdown report': 'Baixar relatório Markdown',
  'Download project JSON': 'Baixar JSON do projeto',
  'Download portable report ZIP': 'Baixar relatório portátil em ZIP',
  'Identical screenshots': 'Capturas idênticas',
  'Cross-platform feature matrix': 'Matriz de funcionalidades por plataforma',
  'Feature matrix': 'Matriz de funcionalidades'
};

const errors = {
  'Invalid capture reference': 'Referência de captura inválida.',
  'Capture not found in this profile': 'Captura não encontrada neste perfil.',
  'Search name already used': 'Já existe uma busca com esse nome neste projeto.',
  'Search not found': 'Busca não encontrada.',
  'Local storage error': 'Erro no armazenamento local.',
  'Project already exists': 'Esse projeto já existe.',
  'Invalid project backup': 'Backup de projeto inválido.',
  'Missing backup image': 'O backup está sem uma imagem.',
  'Screenshot integrity check failed': 'A verificação de integridade da captura falhou.',
  'The mask must fit inside the screenshot.': 'A tarja deve caber dentro da captura.',
  'The annotation must fit inside the screenshot.': 'A anotação deve caber dentro da captura.',
  'No capture frame received': 'O navegador não forneceu uma imagem.',
  'Capture source closed': 'A origem da captura foi fechada.',
  'Use an HTTP or HTTPS website': 'Use um endereço HTTP ou HTTPS.',
  'Add a reason for skipped or unavailable coverage': 'Informe o motivo para itens ignorados ou indisponíveis.',
  'Invalid profile template': 'Modelo de perfil inválido.'
};

let language = 'en-US';
const original = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let node; (node = walker.nextNode());) {
  if (Object.hasOwn(shell, node.textContent.trim())) original.push([node, node.textContent]);
}
const attributes = [...document.querySelectorAll('[aria-label], [placeholder], [alt]')]
  .flatMap(element => ['aria-label', 'placeholder', 'alt'].map(attr => [element, attr, element.getAttribute(attr)]))
  .filter(([, , value]) => Object.hasOwn(shell, value));

export const messages = new Proxy(english, {
  get: (target, key) => language === 'pt-BR' ? brazilian[key] ?? target[key] : target[key]
});

export function locale() {
  return language;
}

export function translateShell(value) {
  language = value === 'pt-BR' ? value : 'en-US';
  document.documentElement.lang = language;
  document.querySelector('#language').value = language;
  localStorage.setItem('saasmapper-language', language);
  for (const [node, text] of original) {
    node.textContent = language === 'pt-BR' ? text.replace(text.trim(), shell[text.trim()]) : text;
  }
  for (const [element, attr, value] of attributes) {
    element.setAttribute(attr, language === 'pt-BR' ? shell[value] : value);
  }
}

export function translateError(message) {
  if (language !== 'pt-BR') return message;
  if (Object.values(brazilian).includes(message)) return message;
  return errors[message] ?? 'Não foi possível concluir a operação. Verifique os dados e tente novamente.';
}
