import { mkdir, mkdtemp, readFile, readdir, rename, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { label, profilePath, writeAtomic } from './catalog.mjs';

export function storageRoot() {
  return resolve(process.env.SAASMAPPER_STORAGE ?? 'workspace');
}

export function projectRoot(root, id) {
  return id === 'default' ? root : profilePath(join(root, '.projects'), id);
}

export async function project(root, id) {
  if (id === 'default') return {id, name: 'Default'};
  const data = JSON.parse(await readFile(join(projectRoot(root, id), '.project.json'), 'utf8'));
  if (data.id !== id) throw new Error('Invalid project configuration');
  return {id, name: label(data.name)};
}

export async function projects(root) {
  const base = join(root, '.projects');
  const entries = await readdir(base, {withFileTypes: true}).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const ids = entries.filter(entry => entry.isDirectory() && /^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.name))
    .map(entry => entry.name).sort();
  const records = await Promise.all(ids.map(id => project(root, id).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  })));
  return [{id: 'default', name: 'Default'}, ...records.filter(Boolean)];
}

export async function createProject(root, {id, name}, populate = async () => {}) {
  if (id === 'default') throw new Error('Project already exists');
  const dir = projectRoot(root, id);
  const entry = {id, name: label(name)};
  const base = join(root, '.projects');
  await mkdir(base, {recursive: true, mode: 0o700});
  const staging = await mkdtemp(join(base, '.staging-'));
  try {
    await writeAtomic(join(staging, '.project.json'), JSON.stringify(entry) + '\n');
    await populate(staging);
    await rename(staging, dir).catch(error => {
      if (['EEXIST', 'ENOTEMPTY'].includes(error.code)) throw new Error('Project already exists');
      throw error;
    });
    return entry;
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
}

export async function renameProject(root, id, name) {
  await project(root, id);
  if (id === 'default') throw new Error('The default project has a fixed name');
  const entry = {id, name: label(name)};
  await writeAtomic(join(projectRoot(root, id), '.project.json'), JSON.stringify(entry) + '\n');
  return entry;
}
