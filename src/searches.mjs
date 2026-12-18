import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { devices, extents, writeAtomic } from './catalog.mjs';

function validate({name, query, session, device, extent, tag, favoritesOnly = false} = {}) {
  const title = typeof name === 'string' ? name.trim().normalize('NFC') : '';
  if (!title || title.length > 80 || /[\r\n]/.test(title) ||
      typeof query !== 'string' || query.length > 1000 ||
      typeof session !== 'string' || (session && !/^[a-z0-9][a-z0-9-]{0,63}$/.test(session)) ||
      (device !== '' && !devices.includes(device)) || (extent !== '' && !extents.includes(extent)) ||
      typeof favoritesOnly !== 'boolean' ||
      typeof tag !== 'string' || tag.length > 200) throw new Error('Invalid search');
  return {name: title, query, session, device, extent, tag, ...(favoritesOnly ? {favoritesOnly} : {})};
}

export async function searches(root) {
  const raw = await readFile(join(root, '.searches.json'), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '[]';
    throw error;
  });
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('Invalid search');
  return rows.map(row => {
    if (typeof row?.id !== 'string' || !row.id) throw new Error('Invalid search');
    return {id: row.id, ...validate(row)};
  });
}

// The local server can receive simultaneous writes from several browser tabs.
const pending = new Map();
export async function changeSearches(root, input) {
  const update = (pending.get(root) ?? Promise.resolve()).then(async () => {
    const rows = await searches(root);
    if (input?.action === 'save') {
      const search = validate(input);
      if (rows.some(row => row.name.toLowerCase() === search.name.toLowerCase())) {
        throw new Error('Search name already used');
      }
      rows.push({id: randomUUID(), ...search});
    } else if (input?.action === 'delete') {
      const index = rows.findIndex(row => row.id === input.id);
      if (index < 0) throw new Error('Search not found');
      rows.splice(index, 1);
    } else throw new Error('Invalid search');
    await mkdir(root, {recursive: true, mode: 0o700});
    await writeAtomic(join(root, '.searches.json'), JSON.stringify(rows) + '\n');
    return rows;
  });
  const tail = update.catch(() => {});
  pending.set(root, tail);
  try {
    return await update;
  } finally {
    if (pending.get(root) === tail) pending.delete(root);
  }
}
