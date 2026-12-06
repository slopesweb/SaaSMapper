import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';
import { escape, manifest, profilePath, render } from './catalog.mjs';
import { profiles, statuses } from './profiles.mjs';

export async function review(root) {
  return Promise.all((await profiles(root)).map(async profile => ({
    profile, data: await manifest(root, profile.id)
  })));
}

export function duplicateGroups(entries) {
  const groups = new Map();
  for (const {profile, data} of entries) {
    for (const capture of data.captures) {
      const group = groups.get(capture.sha256) ?? [];
      group.push({profile: profile.id, title: capture.title});
      groups.set(capture.sha256, group);
    }
  }
  return [...groups].filter(([, captures]) => captures.length > 1);
}

function index(brand, entries) {
  const rows = entries.map(({profile, data}) => {
    const counts = statuses.map(status => profile.checklist.filter(item => item.status === status).length);
    const cells = [data.captures.length, ...counts].map(value => `<td>${value}</td>`).join('');
    return `<tr><th scope="row"><a href="profiles/${profile.id}/index.html">${escape(profile.name)}</a></th>${cells}</tr>`;
  }).join('');
  const names = new Map(entries.map(({profile}) => [profile.id, profile.name]));
  const duplicates = duplicateGroups(entries).map(([hash, captures]) => {
    const labels = captures.map(c => `<li>${escape(names.get(c.profile))} · ${escape(c.title)}</li>`).join('');
    return `<li><code>${escape(hash)}</code><ul>${labels}</ul></li>`;
  }).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${escape(brand)}</title><style>body{font:16px system-ui;max-width:70rem;margin:2rem auto;padding:0 1rem}td,th{padding:.5rem;text-align:start}code{overflow-wrap:anywhere}.table{overflow:auto}</style><main><h1>${escape(brand)}</h1><h2>Operator-defined coverage</h2><div class="table" role="region" aria-label="Coverage totals" tabindex="0"><table><thead><tr><th scope="col">Profile</th><th scope="col">Screenshots</th><th scope="col">Pending</th><th scope="col">Captured</th><th scope="col">Skipped</th><th scope="col">Unavailable</th></tr></thead><tbody>${rows}</tbody></table></div><h2>Identical screenshots (SHA-256)</h2>${duplicates ? `<ul>${duplicates}</ul>` : '<p>No matching hashes.</p>'}</main></html>`;
}

export async function portableReport(root, brand) {
  const entries = await review(root);
  const files = new Map();
  let size = 0;
  function add(name, bytes) {
    if (!Buffer.isBuffer(bytes)) bytes = Buffer.from(bytes);
    size += bytes.length;
    if (size > 128 * 1024 * 1024 || files.size >= 10000) throw new Error('Report exceeds the local ZIP limit');
    files.set(name, bytes);
  }
  add('index.html', index(brand, entries));
  for (const {profile, data} of entries) {
    const prefix = `profiles/${profile.id}/`;
    // Keep each per-profile manifest valid relative to its own directory.
    add(prefix + 'index.html', render(data, {brand, profile}));
    add(prefix + 'manifest.json', JSON.stringify(data, null, 2) + '\n');
    add(prefix + 'profile.json', JSON.stringify(profile, null, 2) + '\n');
    for (const capture of data.captures) {
      const name = prefix + capture.file;
      if (files.has(name)) continue;
      const bytes = await readFile(join(profilePath(root, profile.id), capture.file));
      if (createHash('sha256').update(bytes).digest('hex') !== capture.sha256) {
        throw new Error('Screenshot integrity check failed');
      }
      add(name, bytes);
    }
  }
  return archive(files);
}

function archive(files) {
  const local = [];
  const directory = [];
  let offset = 0;
  for (const [path, bytes] of files) {
    const name = Buffer.from(path);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(33, 12); // January 1, 1980 at midnight, for reproducibility.
    header.writeUInt32LE(crc32(bytes), 14);
    header.writeUInt32LE(bytes.length, 18);
    header.writeUInt32LE(bytes.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, bytes);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    header.copy(entry, 6, 4, 30);
    entry.writeUInt32LE(offset, 42);
    directory.push(entry, name);
    offset += header.length + name.length + bytes.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(files.size, 8);
  end.writeUInt16LE(files.size, 10);
  end.writeUInt32LE(directory.reduce((size, chunk) => size + chunk.length, 0), 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...directory, end]);
}
