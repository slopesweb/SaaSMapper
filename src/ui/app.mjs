import { comparisonDivider } from './comparison-divider.mjs';
import { comparisonScroll } from './comparison-scroll.mjs';
import { coverageFilter, readChecklist, statuses } from './coverage.mjs';
import { restoreFilters } from './library-searches.mjs';
import { annotate, captureFrame, redact } from './capture.mjs';
import { locale, translateShell, translateError, messages as t } from './locale.mjs';

const $ = selector => document.querySelector(selector);
const input = selector => $(selector).elements;
const draft = $('#draft');
const picker = $('#profile');
const projects = $('#project');
const filter = $('#filter');
const favoritesOnly = $('#favorites-only');
const settings = $('#settings');
const counts = $('#counts');
const items = $('#items');
const unlinked = $('#unlinked-only');
const coverage = coverageFilter({
  items, pending: $('#pending-only'), unlinked, counts, messages: t,
  hasCapture: id => listing?.evidence.has(id)
});
const devices = ['unspecified', 'desktop', 'tablet', 'mobile'];
const extents = ['unspecified', 'viewport', 'full-page'];
let current;
let listing;
let draftBlob;
let previewUrl;
let revision = 0;
let projectId = 'default';
let projectList = [];
let disconnectScroll;
let annotations = [];

function announce(message) {
  $('#status').textContent = message;
}

function run(action) {
  return async event => {
    try {
      await action(event);
    } catch (error) {
      announce(translateError(error.message));
    }
  };
}

async function api(path, body) {
  const response = await fetch(path, body === undefined ? {} : {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function option(value, title = value) {
  return new Option(title, value);
}

function node(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}

function catalogUrl(path) {
  return (projectId === 'default' ? '/api' : `/api/project/${projectId}`) + path;
}

function base(id = current) {
  return catalogUrl('/profiles/' + id);
}

function optionsFor(selector, choices, empty) {
  const previous = selector.value;
  selector.replaceChildren(...(empty ? [option('', empty)] : []), ...choices);
  if ([...selector.options].some(entry => entry.value === previous)) selector.value = previous;
}

function renderChoices(profile) {
  // Format the record labels once per profile or language change.
  listing.evidence = new Map(listing.data.captures.map((capture, index) => [
    capture.id, {capture, text: '#' + (index + 1) + ' · ' + capture.title + ' · ' +
      new Date(capture.capturedAt).toLocaleString(locale())}
  ]).reverse());
  const sessions = profile.sessions.map(session => option(session.id, session.name));
  optionsFor($('#capture-session'), profile.sessions.filter(session => !session.closedAt)
    .map(session => option(session.id, session.name)), t.noSession);
  optionsFor($('#filter-session'), sessions.map(item => option(item.value, item.text)), t.allSessions);
  for (const [kind, values] of [['device', devices], ['extent', extents]]) {
    optionsFor($('#capture-' + kind), values.map(value => option(value, t[value])));
    optionsFor($('#filter-' + kind), values.map(value => option(value, t[value])), t.all);
  }
  for (const [key, values] of [['modules', profile.modules], ['categories', profile.categories],
    ['features', profile.checklist.map(item => item.label)]]) {
    $('#' + key).replaceChildren(...values.map(value => option(value)));
  }
}

function favoriteButton(capture) {
  const view = listing;
  const button = node('button');
  button.type = 'button';
  button.disabled = !view.favorites;
  button.setAttribute('aria-label', t.favorite + ' · ' + capture.title);
  function display() {
    const marked = view.favorites?.has(capture.id) ?? false;
    button.setAttribute('aria-pressed', String(marked));
    button.textContent = (marked ? '★ ' : '☆ ') + t.favorite;
  }
  display();
  button.addEventListener('click', async () => {
    if (view !== listing || view.updating.has(capture.id)) return;
    const favorite = !view.favorites.has(capture.id);
    view.updating.add(capture.id);
    button.setAttribute('aria-busy', 'true');
    try {
      await api(base() + '/favorites', {id: capture.id, favorite});
      if (view !== listing) return;
      if (favorite) view.favorites.add(capture.id);
      else view.favorites.delete(capture.id);
      if (!button.isConnected || (favoritesOnly.checked && !favorite)) {
        const focused = document.activeElement === button;
        renderCards();
        if (focused) favoritesOnly.focus();
      } else {
        display();
      }
      announce(favorite ? t.favoriteAdded : t.favoriteRemoved);
    } catch {
      if (view === listing) announce(t.favoriteError);
    } finally {
      view.updating.delete(capture.id);
      button.removeAttribute('aria-busy');
    }
  });
  return button;
}

function renderCards() {
  const cards = $('#cards');
  cards.replaceChildren();
  if (!listing) return;
  favoritesOnly.disabled = !listing.favorites;
  if (!listing.favorites) {
    favoritesOnly.checked = false;
    cards.append(node('p', t.favoritesUnavailable));
  }
  const search = $('#search').value.trim().toLocaleLowerCase(locale());
  const names = new Map(listing.profile.sessions.map(session => [session.id, session.name]));
  for (const capture of listing.data.captures.toReversed()) {
    if (favoritesOnly.checked && !listing.favorites.has(capture.id)) continue;
    if (filter.value && !capture.tags?.includes(filter.value)) continue;
    if ($('#filter-session').value && $('#filter-session').value !== capture.session) continue;
    if ($('#filter-device').value && $('#filter-device').value !== (capture.device ?? 'unspecified')) continue;
    if ($('#filter-extent').value && $('#filter-extent').value !== (capture.extent ?? 'unspecified')) continue;
    const tags = capture.tags ?? [];
    const details = [capture.section, capture.feature, capture.category, names.get(capture.session)];
    const notes = (capture.annotations ?? []).map(note => note.text);
    if (search && ![capture.title, ...details, ...tags, ...notes].join(' ').toLocaleLowerCase(locale()).includes(search)) continue;
    const img = node('img');
    img.src = `${base()}/${capture.file}`;
    img.alt = capture.title;
    img.loading = 'lazy';
    const card = node('article');
    const time = node('time', new Date(capture.capturedAt).toLocaleString(locale()));
    time.dateTime = capture.capturedAt;
    const classification = [capture.device, capture.extent].filter(value => value && value !== 'unspecified').map(value => t[value]);
    card.append(node('h3', capture.title), node('p', [...details, ...classification].filter(Boolean).join(' · ')), time, img);
    if (notes.length) {
      const list = node('ul');
      list.append(...notes.map(note => node('li', note)));
      card.append(list);
    }
    if (capture.tags?.length) card.append(node('p', capture.tags.join(', ')));
    card.append(favoriteButton(capture));
    cards.append(card);
  }
  if (!cards.children.length) cards.append(node('p', t.empty));
}

function field(text, control) {
  const label = node('label', text);
  label.append(control);
  return label;
}

function renderEvidence(row, selected) {
  const [, select] = row.querySelectorAll('select');
  const records = listing?.evidence ?? new Map();
  select.replaceChildren(option('', records.size ? t.unlinked : t.noEvidenceChoices));
  for (const [id, record] of records) select.append(option(id, record.text));
  if (selected && !records.has(selected)) {
    select.append(option(selected, t.missingEvidence));
  }
  select.disabled = !records.size && !selected;
  select.value = selected;
  previewEvidence(row, selected);
}

function previewEvidence(row, selected) {
  const preview = row.querySelector('details');
  const capture = listing?.evidence.get(selected)?.capture;
  preview.hidden = !capture;
  if (!capture) {
    preview.replaceChildren();
    preview.open = false;
    return;
  }
  const img = node('img');
  img.alt = capture.title;
  img.loading = 'lazy';
  img.src = base() + '/' + capture.file;
  const description = [capture.title, capture.section, capture.feature, capture.capturedAt].filter(Boolean).join(' · ');
  preview.replaceChildren(node('summary', t.previewEvidence), node('p', description), img);
}

function refreshEvidence() {
  for (const row of items.children) {
    const [, select] = row.querySelectorAll('select');
    renderEvidence(row, select.value);
  }
}

function addItem(item = {label: '', status: 'pending', note: ''}) {
  const row = node('fieldset');
  const title = node('input');
  title.value = item.label;
  title.required = true;
  title.maxLength = 200;
  const state = node('select');
  state.append(...statuses.map(status => option(status, t[status])));
  state.value = item.status;
  const note = node('input');
  note.value = item.note;
  note.maxLength = 200;
  const update = () => { note.required = ['skipped', 'unavailable'].includes(state.value); };
  state.addEventListener('change', update);
  update();
  const remove = node('button', t.remove);
  remove.type = 'button';
  remove.addEventListener('click', () => {
    row.remove();
    coverage.render();
    $('#add-item').focus();
  });
  const fields = node('div');
  fields.className = 'fields';
  fields.append(field(t.label, title), field(t.status, state), field(t.note, note), remove);
  const evidence = node('select');
  evidence.className = 'evidence';
  row.append(node('legend', t.item), fields, field(t.evidence, evidence), node('details'));
  renderEvidence(row, item.captureId ?? '');
  evidence.addEventListener('change', () => previewEvidence(row, evidence.value));
  items.append(row);
  return title;
}

function addSession(session) {
  const input = node('input');
  input.required = true;
  input.maxLength = 200;
  input.value = session.name;
  input.dataset.id = session.id;
  input.dataset.createdAt = session.createdAt;
  const row = node('div');
  row.className = 'fields';
  const closed = node('input');
  closed.type = 'checkbox';
  closed.checked = Boolean(session.closedAt);
  closed.dataset.closedAt = session.closedAt ?? '';
  row.append(field(t.sessionName, input), field(t.sessionClosed, closed));
  $('#sessions').append(row);
  return input;
}

function projectName(value) {
  return value === 'default' ? t.defaultProject : projectList.find(entry => entry.id === value)?.name;
}

async function load(id, {updateSettings = true} = {}) {
  const scopedProject = projectId;
  const result = await api(base(id));
  if (projectId !== scopedProject || picker.value !== id) return;
  if (current !== id) coverage.reset();
  current = id;
  listing = {...result, favorites: result.favorites === null ? null : new Set(result.favorites), updating: new Set()};
  $('#html').href = base() + '/report.html?lang=' + locale();
  $('#json').href = base() + '/manifest.json';
  $('#profile-export').href = base() + '/profile.json';
  optionsFor(filter, [...new Set(listing.data.captures.flatMap(c => c.tags ?? []))].sort().map(tag => option(tag)), t.allTags);
  renderChoices(result.profile);
  renderCards();
  if (!updateSettings) {
    refreshEvidence();
    coverage.render();
    return;
  }
  const fields = settings.elements;
  for (const key of ['name', 'website', 'documentation', 'environment']) fields[key].value = result.profile[key];
  for (const key of ['modules', 'categories']) fields[key].value = result.profile[key].join('\n');
  fields.logo.value = '';
  fields.removeLogo.checked = false;
  const logo = $('#profile-logo');
  logo.hidden = !result.profile.logo;
  if (result.profile.logo) logo.src = base() + '/logo';
  else logo.removeAttribute('src');
  $('#sessions').replaceChildren();
  for (const session of result.profile.sessions) addSession(session);
  items.replaceChildren();
  for (const item of result.profile.checklist) addItem(item);
  items.hidden = false;
  coverage.render();
}

async function updateStats() {
  const id = projectId;
  const {entries} = await api(catalogUrl('/review'));
  if (id !== projectId) return;
  const captures = entries.flatMap(entry => entry.data.captures);
  const summaries = [
    [t.profiles, entries.length], [t.screenshots, captures.length],
    [t.uniqueImages, new Set(captures.map(capture => capture.sha256)).size],
    [t.sessions, entries.reduce((total, entry) => total + entry.profile.sessions.length, 0)]
  ];
  const stats = $('#statistics');
  stats.replaceChildren();
  for (const [label, count] of summaries) {
    const item = node('div');
    item.append(node('dt', label), node('dd', count.toLocaleString(locale())));
    stats.append(item);
  }
}

async function refresh(id) {
  const scopedProject = projectId;
  const result = await api(catalogUrl('/profiles'));
  if (projectId !== scopedProject) return;
  $('#brand').textContent = result.brand;
  document.title = result.brand;
  picker.replaceChildren(...result.profiles.map(profile => option(profile.id, profile.name)));
  picker.value = result.profiles.some(profile => profile.id === id) ? id : picker.options[0].value;
  await load(picker.value);
  await updateStats();
}

async function refreshProjects() {
  const result = await api('/api/projects');
  projectList = result.projects;
  projects.replaceChildren(...projectList.map(item => option(item.id, projectName(item.id))));
  projects.value = projectList.some(entry => entry.id === projectId) ? projectId : 'default';
}

function setProjectLinks() {
  for (const [link, path] of [['backup', '/backup.json'], ['report-md', '/report.md'], ['matrix-csv', '/matrix.csv'],
    ['review-checklist', '/review-checklist.md'], ['report-json', '/report.json'], ['report-zip', '/report.zip']]) {
    $('#' + link).href = catalogUrl(path) + '?lang=' + locale();
  }
}
const searchControls = {
  query: $('#search'), session: $('#filter-session'), device: $('#filter-device'),
  extent: $('#filter-extent'), tag: filter
};
const searchList = $('#search-list');
const searchName = $('#search-name');
const searchStatus = $('#search-status');
let savedSearches = [];
let searchRequest = 0;

function updateSearchButtons() {
  $('#restore-search').disabled = $('#delete-search').disabled = !searchList.value;
}

function showSearches(selected = searchList.value) {
  searchList.replaceChildren(option('', savedSearches.length ? t.chooseSearch : t.noSearches),
    ...savedSearches.map(row => option(row.id, row.name)));
  searchList.value = savedSearches.some(row => row.id === selected) ? selected : '';
  updateSearchButtons();
}

async function syncSearches(body) {
  const request = ++searchRequest;
  try {
    const rows = await api(catalogUrl('/searches'), body);
    if (request !== searchRequest) return;
    savedSearches = rows;
    showSearches(body?.action === 'save' ? rows.at(-1).id : '');
    if (body) {
      if (body.action === 'save') searchName.value = '';
      searchStatus.textContent = body.action === 'save' ? t.searchSaved : t.searchDeleted;
      searchList.focus();
    }
  } catch (error) {
    if (request === searchRequest) {
      searchStatus.textContent = error.message === 'Invalid search' ? t.invalidSearch : translateError(error.message);
    }
  }
}

$('#save-search').addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.entries(searchControls).map(([key, control]) => [key, control.value]);
  syncSearches({action: 'save', name: searchName.value, favoritesOnly: favoritesOnly.checked, ...Object.fromEntries(values)});
});
searchList.addEventListener('change', () => {
  searchStatus.textContent = '';
  updateSearchButtons();
});
$('#restore-search').addEventListener('click', () => {
  const saved = savedSearches.find(row => row.id === searchList.value);
  if (!saved || !listing || current !== picker.value ||
      (saved.favoritesOnly && !listing.favorites) || !restoreFilters(searchControls, saved)) {
    searchStatus.textContent = t.searchUnavailable;
    return;
  }
  favoritesOnly.checked = saved.favoritesOnly === true;
  renderCards();
  searchStatus.textContent = t.searchRestored;
});
$('#delete-search').addEventListener('click', () => {
  const saved = savedSearches.find(row => row.id === searchList.value);
  if (saved && window.confirm(t.confirmDeleteSearch(saved.name))) {
    syncSearches({action: 'delete', id: saved.id});
  }
});

async function chooseProject(id) {
  projectId = id;
  projects.value = id;
  current = undefined;
  listing = undefined;
  items.replaceChildren();
  coverage.reset();
  favoritesOnly.checked = false;
  for (const control of Object.values(searchControls)) control.value = '';
  searchName.value = searchStatus.textContent = '';
  savedSearches = [];
  showSearches();
  syncSearches();
  clearDraft();
  renderCards();
  disconnectScroll?.();
  disconnectScroll = undefined;
  $('#comparison-content').hidden = true;
  $('#comparison-panes').replaceChildren();
  $('#comparison-divider').replaceChildren();
  $('#rename-project').disabled = id === 'default';
  setProjectLinks();
  for (const link of ['html', 'json', 'profile-export']) $('#' + link).removeAttribute('href');
  await refresh();
}

function getId(message, initial = '') {
  const id = window.prompt(message, initial)?.trim();
  if (!id) return '';
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) throw new Error(t.invalidSlug);
  return id;
}

function clearDraft() {
  revision++;
  annotations = [];
  $('#annotation').reset();
  $('#review').hidden = true;
  $('#mask').reset();
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
  draftBlob = undefined;
  $('#preview').removeAttribute('src');
  $('#file').value = '';
  draft.reset();
  draft.hidden = true;
}

async function showDraft(blob, expected, replace = false) {
  if (!blob || !['image/png', 'image/jpeg'].includes(blob.type) || blob.size > 20 * 1024 * 1024) {
    throw new Error(t.invalidImage);
  }
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(t.invalidImage);
  }
  if (expected !== revision) {
    URL.revokeObjectURL(url);
    return;
  }
  if (replace) URL.revokeObjectURL(previewUrl);
  else clearDraft();
  draftBlob = blob;
  previewUrl = url;
  $('#preview').src = url;
  draft.hidden = false;
  $('#review').hidden = false;
  $('#dimensions').textContent = t.dimensions(image.naturalWidth, image.naturalHeight);
  draft.elements.approved.checked = false;
  if (!replace) input('#draft').title.focus();
  if (!replace) announce(t.draftReady);
  return true;
}

function encode(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

projects.addEventListener('change', run(() => chooseProject(projects.value)));
$('#new-project').addEventListener('click', run(async () => {
  const id = getId(t.projectId);
  if (!id) return;
  const name = window.prompt(t.projectName, id)?.trim();
  if (!name) return;
  await api('/api/projects', {id, name});
  await refreshProjects();
  await chooseProject(id);
  announce(t.projectSaved);
}));
$('#rename-project').addEventListener('click', run(async () => {
  const id = projectId;
  const name = window.prompt(t.projectName, projectName(id))?.trim();
  if (!name) return;
  await api(catalogUrl('/project-settings'), {name});
  await refreshProjects();
  announce(t.projectSaved);
}));
async function readFileJson(file, limit) {
  if (!file || file.size > limit) throw new Error(t.invalidFile);
  return JSON.parse(await file.text());
}
$('#restore').addEventListener('change', run(async event => {
  const field = event.target;
  const file = field.files[0];
  field.value = '';
  if (!file) return;
  const id = getId(t.restoreId);
  if (!id) return;
  const bundle = await readFileJson(file, 128 * 1024 * 1024);
  await api('/api/restore', {id, bundle});
  await refreshProjects();
  await chooseProject(id);
  announce(t.restored);
}));
$('#profile-import').addEventListener('change', run(async event => {
  const field = event.target;
  const file = field.files[0];
  field.value = '';
  if (!file) return;
  const url = catalogUrl('/profile-import');
  const selected = projectId;
  const template = await readFileJson(file, 2 * 1024 * 1024);
  if (projectId !== selected) return;
  if ([...picker.options].some(entry => entry.value === template.id)) {
    const id = getId(t.importId, (template.id.slice(0, 58) + '-copy'));
    if (!id) return;
    template.id = id;
  }
  const profile = await api(url, template);
  if (projectId !== selected) return;
  clearDraft();
  await refresh(profile.id);
  announce(t.settingsSaved);
}));
picker.addEventListener('change', run(async () => {
  clearDraft();
  items.hidden = true;
  await load(picker.value);
}));
for (const select of [filter, $('#filter-session'), $('#filter-device'), $('#filter-extent')]) {
  select.addEventListener('change', renderCards);
}
favoritesOnly.addEventListener('change', renderCards);
$('#search').addEventListener('input', renderCards);
$('#new-profile').addEventListener('click', run(async () => {
  const id = getId(t.slug);
  if (!id) return;
  if ([...picker.options].some(entry => entry.value === id)) throw new Error(t.existing);
  await api(base(id) + '/settings', {name: id, checklist: []});
  clearDraft();
  await refresh(id);
  settings.elements.name.focus();
}));
$('#new-session').addEventListener('click', () => addSession({
  id: crypto.randomUUID(), name: '', createdAt: new Date().toISOString()
}).focus());
$('#add-item').addEventListener('click', () => {
  const title = addItem();
  // New rows start pending and must be visible for editing.
  if (unlinked.checked) coverage.reset();
  else coverage.render();
  title.focus();
});
settings.addEventListener('submit', run(async event => {
  event.preventDefault();
  const id = current;
  if (picker.value !== id) return;
  const checklist = readChecklist(items);
  const fields = settings.elements;
  const target = base(id) + '/settings';
  const selected = projectId;
  const data = {checklist};
  for (const key of ['name', 'website', 'documentation', 'environment']) data[key] = fields[key].value;
  for (const key of ['modules', 'categories']) data[key] = fields[key].value.split('\n').map(item => item.trim()).filter(Boolean);
  data.sessions = [...$('#sessions').children].map(row => {
    const [input, closed] = row.querySelectorAll('input');
    return {id: input.dataset.id, name: input.value, createdAt: input.dataset.createdAt,
      closedAt: closed.checked ? closed.dataset.closedAt || new Date().toISOString() : ''};
  });
  const logo = fields.logo.files[0];
  if (logo && logo.size > 512 * 1024) throw new Error(t.invalidFile);
  if (logo) data.logo = await encode(logo);
  else if (fields.removeLogo.checked) data.logo = '';
  try {
    await api(target, data);
  } catch (error) {
    if (projectId === selected && current === id) coverage.reset();
    throw error;
  }
  if (projectId !== selected) return;
  await refresh(picker.value);
  announce(t.settingsSaved);
}));
$('#file').addEventListener('change', run(async event => {
  if (event.target.files[0]) await showDraft(event.target.files[0], ++revision);
}));
$('#capture').addEventListener('click', run(async event => {
  const expected = ++revision;
  const button = event.currentTarget;
  if (!navigator.mediaDevices?.getDisplayMedia) throw new Error(t.captureUnavailable);
  button.disabled = true;
  try {
    await showDraft(await captureFrame(), expected);
  } catch (error) {
    if (error.name !== 'NotAllowedError') throw error;
    announce(t.captureCanceled);
  } finally {
    button.disabled = false;
  }
}));
$('#paste').addEventListener('paste', run(async event => {
  event.preventDefault();
  await showDraft(event.clipboardData.files[0], ++revision);
}));
function draftEditor(selector, edit, values, message, onApply = () => {}) {
  $(selector).addEventListener('submit', run(async event => {
    event.preventDefault();
    if (!draftBlob) return;
    const expected = ++revision;
    const buttons = [...document.querySelectorAll('#mask button, #annotation button, #draft button[type=submit]')];
    for (const button of buttons) button.disabled = true;
    const form = new FormData(event.target);
    const input = values(form);
    try {
      if (await showDraft(await edit(draftBlob, input), expected, true)) {
        onApply(input);
        announce(message());
      }
    } finally {
      for (const button of buttons) button.disabled = false;
      if (expected === revision) event.submitter.focus();
    }
  }));
}
draftEditor('#mask', redact, form => Object.fromEntries(
  [...form].map(([key, value]) => [key, Number(value)])
), () => t.masked);
draftEditor('#annotation', annotate, form => ({
  x: Number(form.get('x')), y: Number(form.get('y')), text: form.get('text').trim()
}), () => t.annotated, annotation => annotations.push(annotation));
$('#cancel').addEventListener('click', () => {
  clearDraft();
  $('#file').focus();
  announce(t.canceled);
});
draft.addEventListener('submit', run(async event => {
  event.preventDefault();
  const id = current;
  if (picker.value !== id || !draftBlob || !draft.elements.approved.checked) return;
  const expected = revision;
  const selected = projectId;
  const target = base(id) + '/captures';
  const submit = event.submitter;
  submit.disabled = true;
  const fields = new FormData(draft);
  try {
    await api(target, {
      title: fields.get('title'), section: fields.get('section'), approved: true,
      ...Object.fromEntries(['feature', 'category', 'session', 'device', 'extent'].map(key => [key, fields.get(key)])),
      annotations: [...annotations],
      tags: fields.get('tags').split(',').map(tag => tag.trim()).filter(Boolean),
      image: await encode(draftBlob)
    });
    if (projectId !== selected || picker.value !== id || current !== id) return;
    if (expected === revision) clearDraft();
    await load(id, {updateSettings: false});
    await updateStats();
    announce(t.saved);
  } finally {
    submit.disabled = false;
  }
}));

$('#load-comparison').addEventListener('click', run(async () => {
  const selectedProject = projectId;
  const {entries, duplicates, matrix} = await api(catalogUrl('/review'));
  if (selectedProject !== projectId) return;
  const table = node('table');
  const head = node('thead');
  const header = node('tr');
  for (const value of [t.feature, ...entries.map(entry => entry.profile.name)]) {
    const cell = node('th', value);
    cell.scope = 'col';
    header.append(cell);
  }
  head.append(header);
  const body = node('tbody');
  for (const {label, cells} of matrix) {
    const row = node('tr');
    const title = node('th', label);
    title.scope = 'row';
    row.append(title);
    for (const {profile} of entries) {
      const values = cells[profile.id]?.map(item => item.note ? t[item.status] + ' · ' + item.note : t[item.status]);
      row.append(node('td', values?.join(' / ') ?? '—'));
    }
    body.append(row);
  }
  table.append(head, body);
  $('#matrix').replaceChildren(table);
  const choices = entries.flatMap(({profile, data}) => data.captures.map(capture => ({profile, capture})));
  const panes = $('#comparison-panes');
  const selected = [...panes.querySelectorAll('select')].map(select => select.value);
  disconnectScroll?.();
  panes.replaceChildren();
  const byId = new Map(choices.map(choice => [choice.profile.id + '/' + choice.capture.id, choice]));
  const selectors = [];
  function compare() {
    const [first, second] = selectors.map(select => byId.get(select.value));
    $('#match-result').textContent = first && second
      ? first.capture.sha256 === second.capture.sha256 ? t.sameHash : t.differentHash
      : '';
  }
  for (const [index, caption] of t.sides.entries()) {
    const pane = node('article');
    const selector = node('select');
    selector.append(option('', t.chooseScreenshot));
    for (const [id, {profile, capture}] of byId) {
      selector.append(option(id, [profile.name, capture.section, capture.title, capture.capturedAt].join(' · ')));
    }
    selector.value = byId.has(selected[index]) ? selected[index] : '';
    const preview = node('div');
    function display() {
      preview.replaceChildren();
      const choice = byId.get(selector.value);
      if (choice) {
        const image = node('img');
        image.alt = choice.capture.title;
        image.src = base(choice.profile.id) + '/' + choice.capture.file;
        const viewport = node('div');
        viewport.className = 'comparison-scroll';
        viewport.setAttribute('role', 'region');
        viewport.setAttribute('aria-label', caption + ' · ' + choice.capture.title);
        viewport.append(image);
        preview.append(node('h3', choice.capture.title), viewport);
      }
      compare();
    }
    selector.addEventListener('change', () => {
      disconnectScroll();
      display();
      connectPreviews();
    });
    selectors.push(selector);
    pane.append(field(caption, selector), preview);
    panes.append(pane);
    display();
  }
  const groupList = $('#duplicates');
  groupList.replaceChildren();
  const names = new Map(entries.map(({profile}) => [profile.id, profile.name]));
  for (const [hash, group] of duplicates) {
    const details = node('details');
    const list = node('ul');
    for (const capture of group) list.append(node('li', names.get(capture.profile) + ' · ' + capture.title));
    details.append(node('summary', `${group.length} · ${hash}`), list);
    groupList.append(details);
  }
  if (!duplicates.length) groupList.append(node('p', t.noDuplicates));
  $('#comparison-content').hidden = false;
  function connectPreviews() {
    comparisonDivider($('#comparison-divider'), panes.querySelectorAll('.comparison-scroll img'), t);
    disconnectScroll = comparisonScroll($('#sync-scroll'), [...panes.querySelectorAll('.comparison-scroll')]);
  }
  connectPreviews();
  selectors[0].focus();
}));

function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  $('#theme').value = value;
}
$('#theme').addEventListener('change', () => {
  const value = $('#theme').value;
  localStorage.setItem('saasmapper-theme', value);
  applyTheme(value);
});
$('#language').addEventListener('change', run(async () => {
  translateShell($('#language').value);
  showSearches();
  searchStatus.textContent = '';
  setProjectLinks();
  if (current) $('#html').href = base() + '/report.html?lang=' + locale();
  await refreshProjects();
  if (current) {
    renderChoices(listing.profile);
    renderCards();
    refreshEvidence();
    for (const legend of items.querySelectorAll('legend')) legend.textContent = t.item;
    for (const row of items.querySelectorAll('fieldset')) {
      const state = row.querySelector('select');
      const value = state.value;
      state.replaceChildren(...statuses.map(status => option(status, t[status])));
      state.value = value;
      const fields = row.querySelectorAll('label');
      for (const [index, key] of ['label', 'status', 'note', 'evidence'].entries()) fields[index].firstChild.textContent = t[key];
      row.querySelector('button').textContent = t.remove;
    }
    for (const row of $('#sessions').children) {
      const [name, closed] = row.querySelectorAll('label');
      name.firstChild.textContent = t.sessionName;
      closed.firstChild.textContent = t.sessionClosed;
    }
    coverage.render();
    await updateStats();
  }
  if (!$('#comparison-content').hidden) $('#load-comparison').click();
  if (draftBlob) $('#dimensions').textContent = t.dimensions($('#preview').naturalWidth, $('#preview').naturalHeight);
  announce('');
}));
run(async () => {
  applyTheme(localStorage.getItem('saasmapper-theme') === 'dark' ? 'dark' : 'light');
  translateShell(localStorage.getItem('saasmapper-language') ?? 'en-US');
  await refreshProjects();
  await chooseProject('default');
})();
