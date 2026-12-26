import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { addCapture } from '../src/catalog.mjs';
import { saveProfile } from '../src/profiles.mjs';
import { reviewChecklist } from '../src/report.mjs';
import { catalogServer } from '../src/server.mjs';
import { createProject, projectRoot } from '../src/workspace.mjs';

function entry(name, checklist, captures = []) {
  return {profile: {name, checklist}, data: {captures}};
}

test('review tasks preserve order and repeats and resolve evidence per profile', () => {
  const entries = [
    entry('One', [
      {label: 'Search', status: 'pending', captureId: 'first'},
      {label: 'Search', status: 'captured'},
      {label: 'Linked', status: 'captured', captureId: 'first'},
      {label: 'Skipped', status: 'skipped'},
      {label: 'Unavailable', status: 'unavailable'}
    ], [{id: 'first'}]),
    entry('Empty', []),
    entry('Two', [
      {label: 'Foreign', status: 'captured', captureId: 'first'},
      {label: 'Lost', status: 'captured', captureId: 'missing'},
      {label: '東京', status: 'pending'}
    ])
  ];
  const before = structuredClone(entries);
  const expected = [
    '# Review checklist', '', '## One', '',
    '- [ ] Review pending item — Search',
    '- [ ] Link an approved capture — Search', '', '## Two', '',
    '- [ ] Link an approved capture — Foreign',
    '- [ ] Link an approved capture — Lost',
    '- [ ] Review pending item — 東京', ''
  ].join('\n');
  assert.equal(reviewChecklist(entries), expected);
  assert.equal(reviewChecklist(entries, 'unknown'), expected);
  assert.deepEqual(entries, before);
});

test('operator text cannot inject headings, task rows, images or HTML', () => {
  const entries = [entry('São & <img>\n## Extra', [
    {label: 'Ação 📷\r\n- [ ] ![x](fake) <b>', status: 'pending'}
  ])];
  const result = reviewChecklist(entries, 'pt-BR');
  assert.equal(result, '# Checklist de revisão\n\n## São &amp; &lt;img&gt; \\#\\# Extra\n\n' +
    '- [ ] Revisar item pendente — Ação 📷 \\- \\[ \\] \\!\\[x\\]\\(fake\\) &lt;b&gt;\n');
});

test('empty results describe only the saved checklists in both languages', () => {
  assert.equal(reviewChecklist([]), '# Review checklist\n\nNo open tasks in the saved checklists.\n');
  const done = entry('Done', [{label: 'Saved', status: 'captured', captureId: 'a'}], [{id: 'a'}]);
  assert.equal(reviewChecklist([done], 'pt-BR'),
    '# Checklist de revisão\n\nNenhuma tarefa em aberto nos checklists salvos.\n');
});

test('local Markdown download isolates projects and omits notes, IDs and capture details', async t => {
  const root = await mkdtemp(join(tmpdir(), 'review-test-'));
  const server = catalogServer({root});
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(root, {recursive: true, force: true});
  });
  await saveProfile(root, 'demo', {
    name: 'Default profile', checklist: [{label: 'Default item', status: 'pending'}]
  });
  await createProject(root, {id: 'other', name: 'Other'});
  const other = projectRoot(root, 'other');
  const record = await addCapture(other, {
    approved: true, profile: 'demo', section: 'Excluded', title: 'Private capture',
    bytes: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64')
  });
  await saveProfile(other, 'demo', {
    name: 'Equipe', documentation: 'Private documentation',
    checklist: [
      {label: 'Linked', status: 'captured', captureId: record.id},
      {label: 'Início', status: 'captured', note: 'Private note'},
      {label: 'Revisão', status: 'pending', captureId: record.id}
    ]
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/api/project/other/review-checklist.md?lang=pt-BR';
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="review-checklist.md"');
  assert.equal(await response.text(), '# Checklist de revisão\n\n## Equipe\n\n' +
    '- [ ] Vincular uma captura aprovada — Início\n- [ ] Revisar item pendente — Revisão\n');
  const main = await (await fetch(origin + '/api/review-checklist.md')).text();
  assert.match(main, /Review pending item — Default item/);
  assert.doesNotMatch(main, /Equipe|Revisão/);
  assert.equal((await fetch(url, {headers: {Origin: 'https://example.invalid'}})).status, 403);
  assert.equal((await fetch(origin + '/api/project/missing/review-checklist.md')).status, 400);
});
