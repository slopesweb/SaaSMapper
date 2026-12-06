import { mkdir, readFile, writeFile, rename, rm, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const imageLimit = 20 * 1024 * 1024;
export function profilePath(root, profile) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(profile ?? '')) throw new Error('Invalid profile');
  return join(root, profile);
}
export function label(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 200) throw new Error('Invalid label');
  return value.trim();
}
export function imageType(bytes) {
  if (!bytes.length || bytes.length > imageLimit) throw new Error('Invalid image size');
  if (bytes.length >= 24 && bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) && bytes.subarray(12,16).toString() === 'IHDR') return 'png';
  if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes.at(-2) === 255 && bytes.at(-1) === 217) return 'jpg';
  throw new Error('Unsupported image signature');
}
export async function manifest(root, profile) {
  const dir = profilePath(root, profile);
  try {
    const data = JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'));
    if (data.profile !== profile || data.version !== 1 || !Array.isArray(data.captures)) throw new Error('Invalid manifest');
    return data;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return {version:1, profile, captures:[]};
  }
}
export async function writeAtomic(path, bytes) {
  const temp = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temp, bytes, {mode: 0o600, flag: 'wx'});
    await rename(temp, path);
  } finally {
    await rm(temp, {force: true});
  }
}

export async function addCapture(root, {profile, bytes, title, section, approved, tags = []}) {
  if (approved !== true) throw new Error('Explicit operator approval required');
  if (!Array.isArray(tags) || tags.length > 20) throw new Error('Invalid tags');
  const dir = profilePath(root, profile);
  const ext = imageType(bytes);
  const record = {
    id: randomUUID(), title: label(title), section: label(section),
    tags: [...new Set(tags.map(label))], capturedAt: new Date().toISOString(),
    sha256: createHash('sha256').update(bytes).digest('hex')
  };
  record.file = `images/${record.sha256}.${ext}`;
  await mkdir(join(dir, 'images'), {recursive: true, mode: 0o700});
  const lock = join(dir, '.capture-lock');
  await mkdir(lock, {mode: 0o700}).catch(error => {
    if (error.code === 'EEXIST') throw new Error('Profile is busy; retry the save');
    throw error;
  });
  try {
    const data = await manifest(root, profile);
    if (!data.captures.some(capture => capture.file === record.file)) {
      await writeAtomic(join(dir, record.file), bytes);
    }
    data.captures.push(record);
    await writeAtomic(join(dir, 'manifest.json'), JSON.stringify(data, null, 2) + '\n');
    return record;
  } finally {
    await rmdir(lock);
  }
}
export const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function render(data, {brand = 'Visual Catalog', profile = {name: data.profile, checklist: []}} = {}) {
  const coverage = profile.checklist.map(item => `<li>${escape(item.label)} — ${escape(item.status)}${item.note ? `: ${escape(item.note)}` : ''}</li>`).join('');
  const cards = data.captures.map(c => {
    if (!/^images\/[a-f0-9]{64}\.(png|jpg)$/.test(c.file)) throw new Error('Invalid image path');
    return `<article><h2>${escape(c.title)}</h2><p>${escape(c.section)} · ${escape(c.capturedAt)}</p><img src="${c.file}" alt="${escape(c.title)}" loading="lazy"><p>${(c.tags ?? []).map(escape).join(', ')}</p><small>${escape(c.sha256)}</small></article>`;
  }).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; style-src 'unsafe-inline'"><title>${escape(brand)} — ${escape(profile.name)}</title><style>body{font:16px system-ui;margin:2rem;max-width:1200px;color:#172033;background:#f3f5f8}article{background:white;padding:1rem;margin:1rem 0;border-radius:12px}img{max-width:100%;display:block}small{overflow-wrap:anywhere}</style><main><h1>${escape(profile.name)}</h1><p>${data.captures.length} approved captures.</p><h2>Operator-defined coverage</h2><ul>${coverage}</ul>${cards}</main></html>`;
}
export async function build(root, profile, options) {
  const dir = profilePath(root,profile);
  const data = await manifest(root,profile);
  await mkdir(dir,{recursive:true,mode:0o700});
  const output = join(dir,'index.html');
  await writeFile(output,render(data, options),{mode:0o600});
  return output;
}
