import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { catalogServer } from '../src/server.mjs';

const {chromium} = await import(process.env.SAASMAPPER_PLAYWRIGHT ?? 'playwright');
const browser = await chromium.launch({chromiumSandbox: true});
const root = await mkdtemp(join(tmpdir(), 'saasmapper-browser-'));
const server = catalogServer({root, brand: 'Synthetic Review'});
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await browser.newPage({viewport: {width: 400, height: 750}});
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  const asset = await browser.newPage({viewport: {width: 320, height: 160}});
  await asset.setContent('<h1>Synthetic overview</h1><p>Demo data only</p>');
  const png = await asset.screenshot();
  await asset.close();

  await page.goto(origin);
  await page.getByRole('heading', {name: 'Synthetic Review'}).waitFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 400);
  page.once('dialog', dialog => dialog.accept('synthetic'));
  await page.getByRole('button', {name: 'New profile'}).click();
  await page.getByLabel('Profile name').fill('Synthetic');
  await page.getByRole('button', {name: 'Add checklist item'}).click();
  await page.getByLabel('Item label').fill('Overview');
  await page.getByLabel('Coverage status').selectOption('unavailable');
  await page.getByLabel('Note or reason').fill('Synthetic limitation');
  await page.getByRole('button', {name: 'Save profile'}).click();
  await page.getByText('Profile saved.').waitFor();

  await page.getByLabel('Choose PNG or JPEG').setInputFiles({name: 'fixture.png', mimeType: 'image/png', buffer: png});
  await page.getByLabel('Title', {exact: true}).fill('Synthetic screenshot');
  await page.getByLabel('Section', {exact: true}).fill('Overview');
  await page.getByLabel('Tags (comma-separated)').fill('demo, fixture');
  await page.getByRole('button', {name: 'Save screenshot'}).click();
  assert.equal(await page.getByRole('article').count(), 0);
  await page.getByLabel('I approve storing this reviewed screenshot.').check();
  await page.getByRole('button', {name: 'Save screenshot'}).click();
  await page.getByRole('heading', {name: 'Synthetic screenshot'}).waitFor();
  await page.getByLabel('Filter by tag').selectOption('demo');

  const report = await page.request.get(origin + '/api/profiles/synthetic/report.html');
  assert.equal(report.ok(), true);
  assert.match(await report.text(), /Synthetic limitation/);
  const manifest = await (await page.request.get(origin + '/api/profiles/synthetic/manifest.json')).json();
  assert.deepEqual(manifest.captures[0].tags, ['demo', 'fixture']);
  assert(requests.every(url => url.startsWith(origin) || url.startsWith('blob:')));
  console.log('P1 browser checks passed');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  await rm(root, {recursive: true, force: true});
}
