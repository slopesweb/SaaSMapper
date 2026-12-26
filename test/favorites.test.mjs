import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { addCapture } from '../src/catalog.mjs';
import { catalogServer } from '../src/server.mjs';
import { backupProject, restoreProject } from '../src/backup.mjs';
import { changeSearches, searches } from '../src/searches.mjs';

const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64');

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'saasmapper-favorites-'));
  const capture = {approved: true, bytes, profile: 'demo', title: 'Synthetic', section: 'Overview'};
  const first = await addCapture(root, capture);
  const second = await addCapture(root, {...capture, title: 'Same pixels'});
  const server = catalogServer({root});
  async function start() {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
  }
  const stop = () => new Promise(resolve => server.close(resolve));
  t.after(async () => {
    await stop();
    await rm(root, {recursive: true, force: true});
  });
  await start();
  function request(path, body, source) {
    const origin = 'http://127.0.0.1:' + server.address().port;
    return fetch(origin + '/api' + path, body === undefined ? {} : {
      method: 'POST', headers: {'Content-Type': 'application/json', Origin: source ?? origin},
      body: JSON.stringify(body)
    });
  }
  const get = async (path = '/profiles/demo') => {
    const response = await request(path);
    assert.equal(response.status, 200);
    return response.json();
  };
  const mark = (id, favorite = true) => request('/profiles/demo/favorites', {id, favorite});
  return {root, first, second, request, mark, get, restart: async () => { await stop(); await start(); }};
}

test('favorites distinguish identical pixels, survive restart and stay out of exports and restored projects', async t => {
  const {root, first, second, mark, get, request, restart} = await fixture(t);
  assert.equal(first.sha256, second.sha256);
  const before = await get();
  assert.deepEqual(before.favorites, []);
  const backup = await backupProject(root, 'Test');
  const zip = async () => {
    const response = await request('/report.zip');
    assert.equal(response.status, 200);
    return Buffer.from(await response.arrayBuffer());
  };
  const originalZip = await zip();
  assert.equal((await mark(first.id)).status, 200);
  assert.equal((await mark(first.id)).status, 200);
  await restart();
  assert.deepEqual(await get(), {...before, favorites: [first.id]});
  assert.deepEqual(await zip(), originalZip);
  assert.equal(await backupProject(root, 'Test'), backup);
  await restoreProject(root, 'copy', JSON.parse(backup));
  const copy = await get('/project/copy/profiles/demo');
  assert.deepEqual(copy.data, before.data);
  assert.deepEqual(copy.favorites, []);
  assert.equal((await request('/project/copy/profiles/demo/favorites', {id: second.id, favorite: true})).status, 200);
  assert.deepEqual((await get()).favorites, [first.id]);
  assert.equal((await mark(first.id, false)).status, 200);
  assert.deepEqual(await get(), before);
  assert.deepEqual((await get('/project/copy/profiles/demo')).favorites, [second.id]);
});

test('favorite requests enforce scope, origin, input type and concurrent writes', async t => {
  const {first, second, mark, get, request} = await fixture(t);
  const body = {id: first.id, favorite: true};
  assert.equal((await request('/profiles/demo/favorites', body, 'https://example.invalid')).status, 403);
  assert.equal((await request('/profiles/other/favorites', body)).status, 400);
  assert.equal((await request('/project/missing/profiles/demo/favorites', body)).status, 400);
  assert.equal((await mark('unknown')).status, 400);
  assert.equal((await mark(first.id, 'false')).status, 400);
  assert.deepEqual((await get()).favorites, []);
  const responses = await Promise.all([mark(first.id), mark(second.id)]);
  assert.ok(responses.every(r => r.status === 200));
  assert.deepEqual((await get()).favorites, [first.id, second.id]);
});

test('invalid favorites leave the capture library readable and the original file untouched', async t => {
  const {root, first, mark, get} = await fixture(t);
  const file = join(root, 'demo', '.favorites.json');
  await writeFile(file, 'broken');
  const view = await get();
  assert.equal(view.favorites, null);
  assert.equal(view.data.captures.length, 2);
  assert.equal((await mark(first.id)).status, 400);
  assert.equal(await readFile(file, 'utf8'), 'broken');
});

test('saved searches retain favorites-only and remain compatible with previous rows', async t => {
  const {root} = await fixture(t);
  const search = {action: 'save', name: 'Old', query: '', tag: '', device: '', extent: '', session: ''};
  await changeSearches(root, search);
  await changeSearches(root, {...search, name: 'New', favoritesOnly: true});
  await assert.rejects(changeSearches(root, {...search, name: 'Bad', favoritesOnly: 'yes'}), /Invalid search/);
  const [old, current] = await searches(root);
  assert.equal(Object.hasOwn(old, 'favoritesOnly'), false);
  assert.equal(current.favoritesOnly, true);
});
