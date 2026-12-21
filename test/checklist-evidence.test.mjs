import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { backupProject, restoreProject } from '../src/backup.mjs';
import { addCapture, manifest } from '../src/catalog.mjs';
import { profile, profileTemplate, saveProfile } from '../src/profiles.mjs';
import { catalogServer } from '../src/server.mjs';
import { readChecklist } from '../src/ui/coverage.mjs';
import { createProject, projectRoot, projects } from '../src/workspace.mjs';

const capture = {
  profile: 'demo', approved: true, title: 'Same title', section: 'Synthetic',
  bytes: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64')
};
const item = {label: 'Review', status: 'pending', note: 'Draft'};
const linked = captureId => ({checklist: [{...item, captureId}]});

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'saasmapper-evidence-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const first = await addCapture(root, capture);
  const second = await addCapture(root, capture);
  return {root, first, second};
}

test('evidence identifies a record independent of pixels, status, title and row visibility', async t => {
  const {root, first, second} = await fixture(t);
  assert.equal(first.file, second.file);
  assert.notEqual(first.id, second.id);
  const before = await manifest(root, 'demo');
  const row = (value, hidden) => ({hidden, querySelectorAll: () =>
    [item.label, item.status, item.note, value].map(value => ({value}))});
  const checklist = readChecklist({children: [row(second.id, true), row(first.id, false), row('', false)]});
  assert.deepEqual(checklist, [{...item, captureId: second.id}, {...item, captureId: first.id}, item]);
  await saveProfile(root, 'demo', {checklist});
  const saved = await profile(root, 'demo');
  assert.deepEqual(saved.checklist, checklist);
  assert.deepEqual(profileTemplate(saved).checklist, [item, item, item]);
  assert.deepEqual(saved.checklist, checklist);
  await saveProfile(root, 'demo', {checklist: [item]});
  assert.deepEqual((await profile(root, 'demo')).checklist, [item]);
  assert.deepEqual(await manifest(root, 'demo'), before);
});

test('scoped HTTP saves reject foreign, malformed and unknown records without replacing valid links', async t => {
  const {root, first} = await fixture(t);
  await createProject(root, {id: 'copy', name: 'Copy'});
  const other = projectRoot(root, 'copy');
  const local = await addCapture(other, capture);
  const foreign = await addCapture(other, {...capture, profile: 'another'});
  const server = catalogServer({root});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const base = origin + '/api/project/copy';
  const path = base + '/profiles/demo';
  const post = (url, body) => fetch(url, {method: 'POST', headers: {
    Origin: origin, 'Content-Type': 'application/json'
  }, body: JSON.stringify(body)});
  const save = id => post(path + '/settings', linked(id));
  assert.equal((await save(local.id)).status, 200);
  for (const id of [first.id, foreign.id, '0'.repeat(36), '', null, 3, [local.id], local.file, local.sha256]) {
    assert.equal((await save(id)).status, 400);
  }
  const saved = await (await fetch(path)).json();
  assert.deepEqual(saved.profile.checklist, linked(local.id).checklist);
  const template = await (await fetch(path + '/profile.json')).json();
  assert.deepEqual(template.checklist, [item]);
  template.id = 'new-profile';
  assert.equal((await post(base + '/profile-import', {...template, ...linked(local.id)})).status, 400);
  assert.equal((await post(base + '/profile-import', template)).status, 200);
  assert.deepEqual((await profile(other, template.id)).checklist, [item]);
  assert.deepEqual((await profile(root, 'demo')).checklist, []);
});

test('restore resolves evidence inside each backup profile or rolls the project back', async t => {
  const {root, first} = await fixture(t);
  const foreign = await addCapture(root, {...capture, profile: 'other'});
  await saveProfile(root, 'demo', linked(first.id));
  const bundle = JSON.parse(await backupProject(root, 'Synthetic'));
  await restoreProject(root, 'restored', bundle);
  const restored = projectRoot(root, 'restored');
  assert.deepEqual((await profile(restored, 'demo')).checklist, linked(first.id).checklist);
  await saveProfile(restored, 'demo', {checklist: [item]});
  assert.deepEqual((await profile(root, 'demo')).checklist, linked(first.id).checklist);
  bundle.entries.find(entry => entry.profile.id === 'demo').profile.checklist[0].captureId = foreign.id;
  await assert.rejects(restoreProject(root, 'broken', bundle), /Capture not found/);
  assert.deepEqual((await projects(root)).map(project => project.id), ['default', 'restored']);
});
