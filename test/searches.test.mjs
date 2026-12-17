import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { catalogServer } from '../src/server.mjs';
import { changeSearches, searches } from '../src/searches.mjs';
import { restoreFilters } from '../src/ui/library-searches.mjs';

const preset = {name: 'Revisão', query: 'Ação <example>', session: 'pilot',
  tag: 'demo', device: 'mobile', extent: 'full-page'};

async function workspace(t) {
  const root = await mkdtemp(join(tmpdir(), 'saasmapper-searches-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  return root;
}

test('searches persist across restarts, stay in the project and never enter exports', async t => {
  const root = await workspace(t);
  let server;
  let origin;
  async function start() {
    server = catalogServer({root});
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
  }
  await start();
  t.after(() => server.close());
  const request = (path, body, source = origin) => fetch(origin + '/api' + path,
    body ? {method: 'POST', body: JSON.stringify(body), headers: {
      origin: source, 'content-type': 'application/json'}} : {});
  const endpoint = '/project/demo/searches';
  const save = {action: 'save', ...preset};
  assert.equal((await request('/projects', {id: 'demo', name: 'Demo'})).status, 200);
  assert.equal((await request(endpoint, save, 'https://example.invalid')).status, 403);
  assert.equal((await request('/project/missing/searches', save)).status, 400);
  assert.deepEqual(await (await request(endpoint)).json(), []);
  const [row] = await (await request(endpoint, {...save, name: ' Revisão ', noise: 1})).json();
  assert.ok(row.id);
  assert.deepEqual(row, {id: row.id, ...preset});
  assert.deepEqual(await (await request('/searches')).json(), []);
  assert.equal((await request('/searches', save)).status, 200);
  await new Promise(resolve => server.close(resolve));
  await start();
  assert.deepEqual(await (await request(endpoint)).json(), [row]);
  for (const file of ['backup.json', 'report.json', 'report.md', 'report.zip']) {
    const response = await request('/project/demo/' + file);
    assert.equal(response.status, 200);
    assert.equal(Buffer.from(await response.arrayBuffer()).includes(preset.name), false);
  }
  const remove = {action: 'delete', id: row.id};
  assert.equal((await request('/searches', remove)).status, 400);
  assert.deepEqual(await (await request(endpoint, remove)).json(), []);
  assert.equal((await (await request('/searches')).json()).length, 1);
  for (const path of ['/', '/app.mjs', '/library-searches.mjs', '/locale.mjs', '/messages.mjs']) {
    assert.equal((await fetch(origin + path)).status, 200);
  }
});

test('concurrent saves preserve both searches and invalid writes preserve the file', async t => {
  const root = await workspace(t);
  const save = data => changeSearches(root, {action: 'save', ...preset, ...data});
  await Promise.all([save({}), save({name: 'Other'})]);
  const rows = await searches(root);
  assert.equal(rows.length, 2);
  await assert.rejects(save({name: ' REVISÃO '.normalize('NFD')}), /already used/);
  for (const invalid of [{name: '  '}, {name: 'a'.repeat(81)}, {device: 'TV'},
    {extent: null}, {session: '../bad'}, {query: 'a'.repeat(1001)}, {tag: 1}]) {
    await assert.rejects(save(invalid), /Invalid search/);
  }
  assert.deepEqual(await searches(root), rows);
  const file = join(root, '.searches.json');
  await writeFile(file, 'broken');
  await assert.rejects(save({}));
  assert.equal(await readFile(file, 'utf8'), 'broken');
});

test('restore applies all five values or leaves every filter intact', () => {
  const select = value => ({options: [{value: ''}, {value}], value: ''});
  const controls = {query: {value: 'previous'}, session: select('pilot'), device: select('mobile'),
    extent: select('full-page'), tag: select('demo')};
  const before = structuredClone(controls);
  assert.equal(restoreFilters(controls, {...preset, tag: 'absent'}), false);
  assert.deepEqual(controls, before);
  assert.equal(restoreFilters(controls, preset), true);
  for (const [key, control] of Object.entries(controls)) assert.equal(control.value, preset[key]);
  assert.ok(restoreFilters(controls, {query: '', tag: '', session: '', device: '', extent: ''}));
  assert.ok(Object.values(controls).every(control => control.value === ''));
});
