import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { backupProject, restoreProject } from '../src/backup.mjs';
import { addCapture, manifest } from '../src/catalog.mjs';
import { profile, profileTemplate, saveProfile } from '../src/profiles.mjs';
import { coverageMatrix, markdownReport, review } from '../src/report.mjs';
import { catalogServer } from '../src/server.mjs';
import { createProject, projectRoot, projects, renameProject } from '../src/workspace.mjs';

const image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=';
const fixture = Buffer.from(image, 'base64');
const time = '2026-01-01T00:00:00.000Z';
const capture = {approved: true, bytes: fixture, profile: 'demo', title: 'Approved screenshot', section: 'Overview'};

async function workspace(t) {
  const root = await mkdtemp(join(tmpdir(), 'saasmapper-project-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  return root;
}

test('projects isolate profiles and retain the legacy default workspace', async t => {
  const root = await workspace(t);
  const legacy = await addCapture(root, capture);
  await assert.rejects(createProject(root, {id: '../escape', name: 'Bad'}), /Invalid profile/);
  await createProject(root, {id: 'synthetic', name: 'Synthetic'});
  await renameProject(root, 'synthetic', 'Renamed');
  await assert.rejects(createProject(root, {id: 'synthetic', name: 'Other'}), /already exists/);
  assert.deepEqual(await projects(root), [{id: 'default', name: 'Default'}, {id: 'synthetic', name: 'Renamed'}]);
  assert.equal((await manifest(root, 'demo')).captures[0].id, legacy.id);
  assert.deepEqual((await manifest(projectRoot(root, 'synthetic'), 'demo')).captures, []);
});

test('profile templates validate local metadata and exclude capture sessions', async t => {
  const root = await workspace(t);
  const settings = {
    name: 'Generic', website: 'https://example.invalid/', logo: image, environment: 'Synthetic',
    modules: ['Overview', 'Overview'], categories: ['Test'], documentation: 'Operator scope',
    sessions: [{id: 'first', name: 'First session', createdAt: time}]
  };
  await assert.rejects(saveProfile(root, 'generic', {...settings, website: 'https://user:password@example.invalid/'}), /HTTP or HTTPS/);
  await assert.rejects(saveProfile(root, 'generic', {...settings, logo: 'PHN2Zz4='}), /image/);
  const saved = await saveProfile(root, 'generic', settings);
  const template = profileTemplate(saved);
  assert.equal(template.version, 1);
  assert(!Object.hasOwn(template, 'sessions'));
  assert.deepEqual(template.modules, ['Overview']);
  assert.deepEqual(await profile(root, 'generic'), saved);
});

test('backup round trip retains data, rejects corruption and preserves existing projects', async t => {
  const root = await workspace(t);
  await saveProfile(root, 'demo', {name: 'Demo', sessions: [{id: 'capture-one', name: 'One', createdAt: time}]});
  const first = await addCapture(root, {...capture, session: 'capture-one', device: 'mobile', extent: 'full-page',
    feature: 'Search', category: 'Product', annotations: [{x: 0, y: 0, text: 'Example'}], tags: ['fixture']});
  await addCapture(root, {...capture, profile: 'other'});
  const bundle = JSON.parse(await backupProject(root, 'Backup'));
  assert.equal(Object.keys(bundle.images).length, 1);
  const broken = structuredClone(bundle);
  broken.images[first.file] = Buffer.from('unsafe fixture').toString('base64');
  await assert.rejects(restoreProject(root, 'broken', broken), /image|integrity/i);
  assert.equal((await projects(root)).length, 1);
  await restoreProject(root, 'restored', bundle);
  const restored = projectRoot(root, 'restored');
  assert.deepEqual((await manifest(restored, 'demo')).captures, [first]);
  assert.deepEqual(await readFile(join(restored, 'demo', first.file)), fixture);
  await assert.rejects(restoreProject(root, 'restored', bundle), /already exists/);
  assert.equal((await manifest(restored, 'demo')).captures.length, 1);
});

test('matrix reports share operator-defined feature names and escape Markdown', async t => {
  const root = await workspace(t);
  await saveProfile(root, 'first', {name: 'First | Profile', checklist: [{label: 'Lookup', status: 'captured'}]});
  await saveProfile(root, 'second', {name: 'Second', checklist: [{label: 'lookup', status: 'unavailable', note: '<tag> | reason'}]});
  const entries = await review(root);
  const rows = coverageMatrix(entries);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].cells.first[0].status, 'captured');
  assert.equal(rows[0].cells.second[0].status, 'unavailable');
  assert.match(markdownReport('Benchmark', entries), /&lt;tag&gt; \\\| reason/);
});

test('scoped HTTP integration preserves approval, rejects closed sessions and isolates review/export', async t => {
  const root = await workspace(t);
  const server = catalogServer({root});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const get = path => fetch(origin + '/api' + path);
  const post = (path, data) => fetch(origin + '/api' + path, {method: 'POST',
    headers: {Origin: origin, 'Content-Type': 'application/json'}, body: JSON.stringify(data)});
  assert.equal((await post('/projects', {id: 'release', name: 'Release'})).status, 200);
  const base = '/project/release/profiles/fixture';
  assert.equal((await post(base + '/settings', {name: 'Fixture', sessions: [
    {id: 'closed', name: 'Closed', createdAt: time, closedAt: time},
    {id: 'open', name: 'Open', createdAt: time}
  ]})).status, 200);
  const body = {title: 'Isolated', section: 'Overview', approved: true, image};
  assert.equal((await post(base + '/captures', {...body, session: 'closed'})).status, 400);
  assert.equal((await post(base + '/captures', {...body, session: 'open'})).status, 200);
  const original = await (await get('/review')).json();
  assert(!original.entries.some(entry => entry.profile.id === 'fixture'));
  assert.match(await (await get('/project/release/report.md')).text(), /Isolated/);
  const scoped = await (await get('/project/release/report.json')).json();
  assert(scoped.entries.some(entry => entry.profile.id === 'fixture'));
  const bundle = await (await get('/project/release/backup.json')).json();
  assert.equal((await post('/restore', {id: 'copy', bundle})).status, 200);
  assert.deepEqual(await (await get('/project/copy/report.json')).json(), scoped);
  const missing = await get('/project/missing/review');
  assert.equal(missing.status, 400);
});
