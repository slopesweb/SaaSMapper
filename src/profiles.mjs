import { mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageType, label, manifest, profilePath, writeAtomic } from './catalog.mjs';

const defaults = fileURLToPath(new URL('../profiles/', import.meta.url));
export const statuses = ['pending', 'captured', 'skipped', 'unavailable'];
export const taxonomy = ['modules', 'categories'];

function optional(value = '', max = 2000) {
  if (typeof value !== 'string' || value.length > max) throw new Error('Invalid profile text');
  return value.trim();
}

function website(value) {
  const text = optional(value);
  if (!text) return '';
  const url = new URL(text);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Use an HTTP or HTTPS website');
  return url.href;
}

export function logoBytes(logo) {
  if (!logo) return null;
  if (typeof logo !== 'string' || logo.length > 700000) throw new Error('Logo is too large');
  const bytes = Buffer.from(logo, 'base64');
  if (bytes.toString('base64') !== logo || bytes.length > 512 * 1024) throw new Error('Invalid logo');
  const ext = imageType(bytes);
  return {bytes, type: ext === 'png' ? 'image/png' : 'image/jpeg'};
}

function list(values = [], convert) {
  if (!Array.isArray(values) || values.length > 1000) throw new Error('Invalid profile list');
  return values.map(convert);
}

export function validateProfile(id, input) {
  const checklist = list(input.checklist, item => {
    if (!statuses.includes(item.status)) throw new Error('Invalid coverage status');
    const note = optional(item.note, 200);
    if (['skipped', 'unavailable'].includes(item.status) && !note) throw new Error('Add a reason for skipped or unavailable coverage');
    const {captureId} = item;
    if (captureId !== undefined && (typeof captureId !== 'string' || !/^[a-f0-9-]{36}$/.test(captureId))) {
      throw new Error('Invalid capture reference');
    }
    return {label: label(item.label), status: item.status, note, ...(captureId ? {captureId} : {})};
  });
  const sessions = list(input.sessions, session => {
    profilePath('.', session.id);
    if (typeof session.createdAt !== 'string' || !Number.isFinite(Date.parse(session.createdAt))) throw new Error('Invalid session timestamp');
    const closedAt = session.closedAt ?? '';
    if (closedAt && (typeof closedAt !== 'string' || !Number.isFinite(Date.parse(closedAt)) ||
        Date.parse(closedAt) < Date.parse(session.createdAt))) throw new Error('Invalid session closure');
    return {id: session.id, name: label(session.name), createdAt: new Date(session.createdAt).toISOString(),
      closedAt: closedAt ? new Date(closedAt).toISOString() : ''};
  });
  if (new Set(sessions.map(session => session.id)).size !== sessions.length) throw new Error('Duplicate session ID');
  logoBytes(input.logo);
  return {
    id, name: label(input.name), website: website(input.website), logo: input.logo || '',
    environment: optional(input.environment), documentation: optional(input.documentation, 10000),
    ...Object.fromEntries(taxonomy.map(key => [key, [...new Set(list(input[key], label))]])),
    checklist, sessions
  };
}

export async function profile(root, id) {
  const dir = profilePath(root, id);
  for (const path of [join(dir, 'profile.json'), join(defaults, id + '.json')]) {
    try {
      const data = JSON.parse(await readFile(path, 'utf8'));
      if (data.id !== id) throw new Error('Invalid profile configuration');
      return validateProfile(id, data);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return validateProfile(id, {name: id});
}

export async function profiles(root) {
  const local = await readdir(root, {withFileTypes: true}).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const ids = new Set((await readdir(defaults)).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)));
  for (const entry of local) {
    if (entry.isDirectory() && /^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.name)) ids.add(entry.name);
  }
  return Promise.all([...ids].sort().map(id => profile(root, id)));
}

export function checkEvidence(checklist, ids) {
  for (const {captureId} of checklist) {
    if (captureId && !ids.has(captureId)) throw new Error('Capture not found in this profile');
  }
}

export async function saveProfile(root, id, input) {
  const dir = profilePath(root, id);
  const data = validateProfile(id, {...await profile(root, id), ...input});
  if (data.checklist.some(item => item.captureId)) {
    // Only approved records enter the scoped manifest. Shared image hashes are not record IDs.
    const {captures} = await manifest(root, id);
    checkEvidence(data.checklist, new Set(captures.map(capture => capture.id)));
  }
  await mkdir(dir, {recursive: true, mode: 0o700});
  await writeAtomic(join(dir, 'profile.json'), JSON.stringify(data, null, 2) + '\n');
  return data;
}

export function profileTemplate(data) {
  const {sessions, checklist, ...definition} = data;
  return {version: 1, ...definition, checklist: checklist.map(({captureId, ...item}) => item)};
}
