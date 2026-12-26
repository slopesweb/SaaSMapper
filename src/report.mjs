import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';
import { escape, manifest, profilePath, render } from './catalog.mjs';
import { reportLanguage } from './report-language.mjs';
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

export function coverageMatrix(entries) {
  const features = new Map();
  for (const {profile} of entries) {
    for (const item of profile.checklist) {
      const key = item.label.normalize('NFC').toLocaleLowerCase('en-US');
      if (!features.has(key)) features.set(key, {label: item.label, cells: Object.create(null)});
      const cells = features.get(key).cells;
      (cells[profile.id] ??= []).push({status: item.status, note: item.note});
    }
  }
  return [...features.values()];
}

function csvField(value) {
  // CSV quotes protect delimiters, but spreadsheets can still evaluate the text.
  const unsafe = /^[\t\r\n]|^[\p{White_Space}\p{Cc}\p{Cf}]*[=+@-]/u.test(value.normalize('NFKC'));
  return '"' + (unsafe ? "'" : '') + value.replaceAll('"', '""') + '"';
}

export function csvMatrix(entries, language) {
  const copy = reportLanguage(language);
  const columns = entries.map(({profile}) => profile);
  const row = fields => fields.map(csvField).join(',') + '\r\n';
  let csv = '\uFEFF' + row([copy.feature, ...columns.map(profile => profile.name)]);
  for (const {label, cells} of coverageMatrix(entries)) {
    csv += row([label, ...columns.map(({id}) => cells[id]?.map(({status, note}) =>
      note ? copy[status] + ': ' + note : copy[status]).join('; ') ?? '')]);
  }
  return csv;
}

const md = value => String(value).replace(/[&<>]/g, char => escape(char))
  .replace(/[\\`*_{}\[\]()#+.!|~-]/g, '\\$&').replace(/[\r\n]+/g, ' ');

export function reviewChecklist(entries, language) {
  const copy = reportLanguage(language);
  const sections = [];
  for (const {profile, data} of entries) {
    const ids = new Set(data.captures.map(capture => capture.id));
    const tasks = [];
    for (const {label, status, captureId} of profile.checklist) {
      if (status === 'pending') {
        tasks.push('- [ ] ' + copy.reviewPending + ' — ' + md(label));
      } else if (status === 'captured' && (!captureId || !ids.has(captureId))) {
        tasks.push('- [ ] ' + copy.linkEvidence + ' — ' + md(label));
      }
    }
    if (tasks.length) sections.push('## ' + md(profile.name) + '\n\n' + tasks.join('\n'));
  }
  return '# ' + copy.reviewTitle + '\n\n' + (sections.join('\n\n') || copy.noTasks) + '\n';
}

export function markdownReport(brand, entries, language) {
  const copy = reportLanguage(language);
  const columns = entries.map(({profile}) => profile);
  const row = values => '| ' + values.map(md).join(' | ') + ' |';
  const matrix = coverageMatrix(entries).map(({label, cells}) => row([
    label, ...columns.map(profile => cells[profile.id]?.map(item => item.note ? `${copy[item.status]}: ${item.note}` : copy[item.status]).join('; ') ?? '—')
  ]));
  const sections = entries.flatMap(({profile, data}) => [
    '## ' + md(profile.name),
    profile.documentation ? md(profile.documentation) : '',
    ...data.captures.map(capture => '- ' + [capture.title, capture.section, capture.feature,
      copy[capture.device], copy[capture.extent], capture.capturedAt, capture.sha256].filter(Boolean).map(md).join(' · '))
  ]);
  return [
    '# ' + md(brand), '', '## ' + copy.coverage, '',
    row([copy.feature, ...columns.map(profile => profile.name)]),
    '| ' + columns.map(() => '---').concat('---').join(' | ') + ' |',
    ...matrix, '', ...sections, ''
  ].join('\n');
}

function index(brand, entries, language) {
  const copy = reportLanguage(language);
  const rows = entries.map(({profile, data}) => {
    const counts = statuses.map(status => profile.checklist.filter(item => item.status === status).length);
    const cells = [data.captures.length, ...counts].map(value => `<td>${value}</td>`).join('');
    return `<tr><th scope="row"><a href="profiles/${profile.id}/index.html">${escape(profile.name)}</a></th>${cells}</tr>`;
  }).join('');
  const names = new Map(entries.map(({profile}) => [profile.id, profile.name]));
  const matrix = coverageMatrix(entries).map(({label, cells}) =>
    `<tr><th scope="row">${escape(label)}</th>${entries.map(({profile}) => `<td>${cells[profile.id]?.map(item => escape(item.note ? `${copy[item.status]}: ${item.note}` : copy[item.status])).join('<br>') ?? '—'}</td>`).join('')}</tr>`
  ).join('');
  const columns = entries.map(({profile}) => `<th scope="col">${escape(profile.name)}</th>`).join('');
  const duplicates = duplicateGroups(entries).map(([hash, captures]) => {
    const labels = captures.map(c => `<li>${escape(names.get(c.profile))} · ${escape(c.title)}</li>`).join('');
    return `<li><code>${escape(hash)}</code><ul>${labels}</ul></li>`;
  }).join('');
  return `<!doctype html><html lang="${copy.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${escape(brand)}</title><style>body{font:16px system-ui;max-width:70rem;margin:2rem auto;padding:0 1rem}td,th{padding:.5rem;text-align:start}code{overflow-wrap:anywhere}.table{overflow:auto}</style><main><h1>${escape(brand)}</h1><h2>${copy.coverage}</h2><div class="table" role="region" aria-label="${copy.coverage}" tabindex="0"><table><thead><tr><th scope="col">${copy.profile}</th><th scope="col">${copy.screenshots}</th><th scope="col">${copy.pending}</th><th scope="col">${copy.captured}</th><th scope="col">${copy.skipped}</th><th scope="col">${copy.unavailable}</th></tr></thead><tbody>${rows}</tbody></table></div><h2>${copy.matrix}</h2><div class="table" role="region" aria-label="${copy.matrix}" tabindex="0"><table><thead><tr><th scope="col">${copy.feature}</th>${columns}</tr></thead><tbody>${matrix}</tbody></table></div><h2>${copy.duplicates}</h2>${duplicates ? `<ul>${duplicates}</ul>` : `<p>${copy.noDuplicates}</p>`}</main></html>`;
}

export async function portableReport(root, brand, language) {
  const entries = await review(root);
  const files = new Map();
  let size = 0;
  function add(name, bytes) {
    if (!Buffer.isBuffer(bytes)) bytes = Buffer.from(bytes);
    size += bytes.length;
    if (size > 128 * 1024 * 1024 || files.size >= 10000) throw new Error('Report exceeds the local ZIP limit');
    files.set(name, bytes);
  }
  add('index.html', index(brand, entries, language));
  add('report.md', markdownReport(brand, entries, language));
  for (const {profile, data} of entries) {
    const prefix = `profiles/${profile.id}/`;
    // Keep each per-profile manifest valid relative to its own directory.
    add(prefix + 'index.html', render(data, {brand, profile, language}));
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
