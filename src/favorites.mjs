import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { manifest, profilePath, writeAtomic } from './catalog.mjs';

function file(root, profile) {
  return join(profilePath(root, profile), '.favorites.json');
}

async function readIds(path) {
  const raw = await readFile(path, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '[]';
    throw error;
  });
  const ids = JSON.parse(raw);
  if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string' || !id)) {
    throw new Error('Invalid favorites');
  }
  return new Set(ids);
}

export async function favorites(root, profile, captures) {
  try {
    const ids = await readIds(file(root, profile));
    return captures.filter(row => ids.has(row.id)).map(row => row.id);
  } catch {
    // Damaged preferences must not prevent reading the underlying evidence.
    return null;
  }
}

const pending = new Map();

export async function setFavorite(root, profile, input) {
  const {id, favorite} = input ?? {};
  if (typeof id !== 'string' || !id || typeof favorite !== 'boolean') {
    throw new Error('Invalid favorite');
  }
  const path = file(root, profile);
  const update = (pending.get(path) ?? Promise.resolve()).then(async () => {
    const data = await manifest(root, profile);
    if (!data.captures.some(row => row.id === id)) throw new Error('Unknown capture');
    const ids = await readIds(path);
    if (ids.has(id) !== favorite) {
      if (favorite) ids.add(id);
      else ids.delete(id);
      await writeAtomic(path, JSON.stringify([...ids]) + '\n');
    }
    return {id, favorite};
  });
  const tail = update.catch(() => {});
  pending.set(path, tail);
  try {
    return await update;
  } finally {
    if (pending.get(path) === tail) pending.delete(path);
  }
}
