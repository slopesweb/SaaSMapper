import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addCapture } from '../src/catalog.mjs';
import { saveProfile } from '../src/profiles.mjs';
import { duplicateGroups, portableReport, review } from '../src/report.mjs';
import { catalogServer } from '../src/server.mjs';

const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64');

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'saasmapper-report-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  return root;
}

test('report is reproducible, groups across profiles and checks image integrity', async t => {
  const root = await fixture(t);
  const input = {bytes, title: 'Synthetic', section: 'Overview', approved: true};
  const entry = await addCapture(root, {...input, profile: 'first'});
  await addCapture(root, {...input, profile: 'second'});
  const groups = duplicateGroups(await review(root));
  assert.deepEqual(groups.map(([hash, captures]) => [hash, captures.map(c => c.profile)]), [[entry.sha256, ['first', 'second']]]);
  assert.deepEqual(await portableReport(root, 'Catalog'), await portableReport(root, 'Catalog'));
  await writeFile(join(root, 'first', entry.file), Buffer.from('changed'));
  await assert.rejects(portableReport(root, 'Catalog'), /integrity/);
});

test('coverage requires reasons and rejects unknown statuses', async t => {
  const root = await fixture(t);
  const edit = (status, note) => saveProfile(root, 'demo', {name: 'Demo', checklist: [{label: 'Overview', status, note}]});
  await assert.rejects(edit('unavailable', ''), /reason/);
  await assert.rejects(edit('invented', 'note'), /status/);
  assert.equal((await edit('skipped', 'Out of scope')).checklist[0].note, 'Out of scope');
});

test('local console requires its own origin and explicit approval on writes', async t => {
  const server = catalogServer({root: await fixture(t)});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = headers => fetch(origin + '/api/profiles/demo/captures', {
    method: 'POST', headers: {'Content-Type': 'application/json', ...headers},
    body: JSON.stringify({image: bytes.toString('base64'), title: 'Fixture', section: 'Overview'})
  });
  assert.equal((await post({})).status, 403);
  assert.equal((await post({Origin: 'https://example.invalid'})).status, 403);
  const unapproved = await post({Origin: origin});
  assert.equal(unapproved.status, 400);
  assert.match((await unapproved.json()).error, /approval/);
});
