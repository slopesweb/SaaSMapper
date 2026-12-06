import { captureFrame, redact } from './capture.mjs';
import { messages as t } from './messages.mjs';

const $ = selector => document.querySelector(selector);
const input = selector => $(selector).elements;
const draft = $('#draft');
const picker = $('#profile');
const filter = $('#filter');
const settings = $('#settings');
const counts = $('#counts');
const items = $('#items');
const statuses = ['pending', 'captured', 'skipped', 'unavailable'];
let current;
let listing;
let draftBlob;
let previewUrl;
let revision = 0;

function announce(message) {
  $('#status').textContent = message;
}

function run(action) {
  return async event => {
    try {
      await action(event);
    } catch (error) {
      announce(error.message);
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

function base(id = current) {
  return `/api/profiles/${id}`;
}

function renderCards() {
  const cards = $('#cards');
  cards.replaceChildren();
  for (const capture of listing.data.captures.toReversed()) {
    if (filter.value && !capture.tags?.includes(filter.value)) continue;
    const img = node('img');
    img.src = `${base()}/${capture.file}`;
    img.alt = capture.title;
    img.loading = 'lazy';
    const card = node('article');
    const time = node('time', capture.capturedAt);
    time.dateTime = capture.capturedAt;
    card.append(node('h3', capture.title), node('p', capture.section), time, img);
    if (capture.tags?.length) card.append(node('p', capture.tags.join(', ')));
    cards.append(card);
  }
  if (!cards.children.length) cards.append(node('p', t.empty));
}

function field(text, control) {
  const label = node('label', text);
  label.append(control);
  return label;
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
    $('#add-item').focus();
  });
  const fields = node('div');
  fields.className = 'fields';
  fields.append(field(t.label, title), field(t.status, state), field(t.note, note), remove);
  row.append(node('legend', t.item), fields);
  items.append(row);
  return title;
}

async function load(id, {updateSettings = true} = {}) {
  const result = await api(base(id));
  if (picker.value !== id) return;
  current = id;
  listing = result;
  $('#html').href = base() + '/report.html';
  $('#json').href = base() + '/manifest.json';
  const tag = filter.value;
  const tags = [...new Set(listing.data.captures.flatMap(c => c.tags ?? []))].sort();
  filter.replaceChildren(option('', t.allTags), ...tags.map(tag => option(tag)));
  if (tags.includes(tag)) filter.value = tag;
  renderCards();
  if (!updateSettings) return;
  settings.elements.name.value = listing.profile.name;
  items.replaceChildren();
  for (const item of listing.profile.checklist) addItem(item);
  counts.textContent = statuses.map(status => `${t[status]}: ${listing.profile.checklist.filter(item => item.status === status).length}`).join(' · ');
}

async function refresh(id) {
  const result = await api('/api/profiles');
  $('#brand').textContent = result.brand;
  document.title = result.brand;
  picker.replaceChildren(...result.profiles.map(profile => option(profile.id, profile.name)));
  picker.value = id ?? picker.options[0].value;
  await load(picker.value);
}

function clearDraft() {
  revision++;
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
  announce(replace ? t.masked : t.draftReady);
}

function encode(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

picker.addEventListener('change', run(async () => {
  clearDraft();
  await load(picker.value);
}));
filter.addEventListener('change', renderCards);
$('#new-profile').addEventListener('click', run(async () => {
  const id = window.prompt(t.slug)?.trim();
  if (!id) return;
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) throw new Error(t.invalidSlug);
  if ([...picker.options].some(entry => entry.value === id)) throw new Error(t.existing);
  await api(base(id) + '/settings', {name: id, checklist: []});
  clearDraft();
  await refresh(id);
  settings.elements.name.focus();
}));
$('#add-item').addEventListener('click', () => addItem().focus());
settings.addEventListener('submit', run(async event => {
  event.preventDefault();
  const id = current;
  if (picker.value !== id) return;
  const checklist = [...items.children].map(row => {
    const [title, state, note] = row.querySelectorAll('input, select');
    return {label: title.value, status: state.value, note: note.value};
  });
  await api(base(id) + '/settings', {name: settings.elements.name.value, checklist});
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
$('#mask').addEventListener('submit', run(async event => {
  event.preventDefault();
  const expected = ++revision;
  const submit = event.submitter;
  submit.disabled = true;
  const save = draft.querySelector('[type=submit]');
  save.disabled = true;
  const values = Object.fromEntries([...new FormData(event.target)].map(([key, value]) => [key, Number(value)]));
  try {
    await showDraft(await redact(draftBlob, values), expected, true);
  } finally {
    submit.disabled = false;
    save.disabled = false;
    if (expected === revision) submit.focus();
  }
}));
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
  const submit = event.submitter;
  submit.disabled = true;
  const fields = new FormData(draft);
  try {
    await api(base(id) + '/captures', {
      title: fields.get('title'), section: fields.get('section'), approved: true,
      tags: fields.get('tags').split(',').map(tag => tag.trim()).filter(Boolean),
      image: await encode(draftBlob)
    });
    if (expected === revision) clearDraft();
    await load(picker.value, {updateSettings: false});
    announce(t.saved);
  } finally {
    submit.disabled = false;
  }
}));

$('#load-comparison').addEventListener('click', run(async () => {
  const {entries, duplicates} = await api('/api/review');
  const choices = entries.flatMap(({profile, data}) => data.captures.map(capture => ({profile, capture})));
  const panes = $('#comparison-panes');
  const selected = [...panes.querySelectorAll('select')].map(select => select.value);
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
        preview.append(node('h3', choice.capture.title), image);
      }
      compare();
    }
    selector.addEventListener('change', display);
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
  selectors[0].focus();
}));

run(() => refresh())();
