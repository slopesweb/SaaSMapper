import { mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { label, profilePath, writeAtomic } from './catalog.mjs';

const defaults = fileURLToPath(new URL('../profiles/', import.meta.url));
export const statuses = ['pending', 'captured', 'skipped', 'unavailable'];

export async function profile(root, id) {
  const dir = profilePath(root, id);
  for (const path of [join(dir, 'profile.json'), join(defaults, id + '.json')]) {
    try {
      const data = JSON.parse(await readFile(path, 'utf8'));
      if (data.id !== id || typeof data.name !== 'string' || !Array.isArray(data.checklist)) {
        throw new Error('Invalid profile configuration');
      }
      return data;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return {id, name: id, checklist: []};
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

export async function saveProfile(root, id, input) {
  const dir = profilePath(root, id);
  if (!Array.isArray(input.checklist) || input.checklist.length > 100) throw new Error('Invalid checklist');
  const checklist = input.checklist.map(item => {
    if (!statuses.includes(item.status)) throw new Error('Invalid coverage status');
    const note = item.note === '' ? '' : label(item.note);
    if (['skipped', 'unavailable'].includes(item.status) && !note) throw new Error('Add a reason for skipped or unavailable coverage');
    return {label: label(item.label), status: item.status, note};
  });
  const data = {id, name: label(input.name), checklist};
  await mkdir(dir, {recursive: true, mode: 0o700});
  await writeAtomic(join(dir, 'profile.json'), JSON.stringify(data, null, 2) + '\n');
  return data;
}
