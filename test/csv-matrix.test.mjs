import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { addCapture } from '../src/catalog.mjs';
import { saveProfile } from '../src/profiles.mjs';
import { catalogServer } from '../src/server.mjs';
import { createProject, projectRoot } from '../src/workspace.mjs';
import { csvMatrix } from '../src/report.mjs';

function entry(id, name, checklist = []) {
  return {profile: {id, name, checklist}};
}

test('CSV preserves Unicode, multiline notes, quotes, repeated states and sparse cells', () => {
  const entries = [
    entry('a', 'São "Paulo", BR', [
      {label: 'Café', status: 'captured', note: 'Olá, "mundo"\r\n📷'},
      {label: 'CAFE\u0301', status: 'pending'}
    ]),
    entry('b', '東京', [
      {label: 'café', status: 'skipped', note: 'A; B'},
      {label: 'A,\n"B"', status: 'unavailable', note: 'Demo'}
    ])
  ];
  const before = structuredClone(entries);
  const expected = '\uFEFF"Funcionalidade","São ""Paulo"", BR","東京"\r\n' +
    '"Café","Capturado: Olá, ""mundo""\r\n📷; Pendente","Ignorado: A; B"\r\n' +
    '"A,\n""B""","","Indisponível: Demo"\r\n';
  assert.deepEqual(Buffer.from(csvMatrix(entries, 'pt-BR')), Buffer.from(expected));
  assert.equal(csvMatrix(entries, 'pt-BR'), expected);
  assert.deepEqual(entries, before);
});

test('CSV always emits a header and defaults to English', () => {
  assert.equal(csvMatrix([]), '\uFEFF"Feature"\r\n');
  assert.equal(csvMatrix([entry('a', 'Demo')], 'unknown'), '\uFEFF"Feature","Demo"\r\n');
});

test('CSV treats formula-like headers and labels as text, including hidden prefixes', () => {
  for (const prefix of ['=', '+', '-', '@', '＝', '＋', '－', '＠', '﹦', '﹢', '\t', '\r', '\n',
    '  =', '\t+', '\n-', '\r@', '\uFEFF\u200B +', '\u0000\u00A0＝', '\u2066@']) {
    const value = prefix + '1+2';
    const csv = csvMatrix([entry('demo', value, [{label: value, status: 'pending', note: '=1+2'}])]);
    assert.equal(csv, '\uFEFF"Feature","\'' + value + '"\r\n"\'' + value + '","Pending: =1+2"\r\n');
  }
  const value = 'safe",=1+2,"x';
  assert.equal(csvMatrix([entry('demo', value)]), '\uFEFF"Feature","safe"",=1+2,""x"\r\n');
});

test('CSV attachment uses only saved checklist data from the requested project', async t => {
  const root = await mkdtemp(join(tmpdir(), 'matrix-test-'));
  const server = catalogServer({root});
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(root, {recursive: true, force: true});
  });
  await createProject(root, {id: 'other', name: 'Other'});
  await saveProfile(root, 'demo', {
    name: 'Default profile', checklist: [{label: 'Default item', status: 'pending'}]
  });
  await saveProfile(projectRoot(root, 'other'), 'demo', {
    name: '=1+2', documentation: 'Excluded documentation',
    sessions: [{id: 'demo', name: 'Excluded session', createdAt: '2026-12-20T12:00:00Z'}],
    checklist: [{label: '@Revisão', status: 'captured', note: 'Olá, "CSV"'}]
  });
  await addCapture(projectRoot(root, 'other'), {
    approved: true, profile: 'demo', section: 'Excluded section', title: 'Excluded screenshot',
    bytes: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64')
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/api/project/other/matrix.csv?lang=pt-BR';
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/csv; charset=utf-8');
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="feature-matrix.csv"');
  const csv = Buffer.from(await response.arrayBuffer()).toString();
  assert.ok(csv.startsWith('\uFEFF"Funcionalidade",'));
  assert.ok(csv.includes("\"'=1+2\""));
  assert.ok(csv.includes("\"'@Revisão\",\"Capturado: Olá, \"\"CSV\"\"\""));
  assert.doesNotMatch(csv, /Default|Excluded/);
  const main = await (await fetch(origin + '/api/matrix.csv')).text();
  assert.match(main, /"Default item","Pending"/);
  assert.doesNotMatch(main, /Revisão/);
  assert.equal((await fetch(url, {headers: {Origin: 'https://example.invalid'}})).status, 403);
  assert.equal((await fetch(origin + '/api/project/missing/matrix.csv')).status, 400);
});
