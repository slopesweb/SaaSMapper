import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addCapture } from '../src/catalog.mjs';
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
  const tall = [];
  for (const height of [1500, 3060]) {
    await asset.setViewportSize({width: 320, height});
    tall.push(await asset.screenshot());
  }
  await asset.close();

  await page.goto(origin);
  await page.getByRole('heading', {name: 'Synthetic Review'}).waitFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 400);
  page.once('dialog', dialog => dialog.accept('synthetic'));
  await page.getByRole('button', {name: 'New profile'}).click();
  await page.locator('#settings input[name=name]:focus').waitFor();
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
  await page.locator('#paste').evaluate((input, bytes) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes)], 'clipboard.png', {type: 'image/png'}));
    input.dispatchEvent(new ClipboardEvent('paste', {clipboardData: transfer, bubbles: true, cancelable: true}));
  }, [...png]);
  await page.getByText('Screenshot: 320 × 160 pixels').waitFor();
  await page.getByRole('button', {name: 'Cancel draft'}).click();

  await page.evaluate(() => {
    // Supply a synthetic source after the button click; no native picker automation.
    navigator.mediaDevices.getDisplayMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 40;
      const context = canvas.getContext('2d');
      const stream = canvas.captureStream();
      window.testTrack = stream.getVideoTracks()[0];
      context.fillStyle = 'white';
      context.fillRect(0, 0, 40, 40);
      return stream;
    };
  });
  await page.getByRole('button', {name: 'Capture from browser picker'}).click();
  await page.getByText('Screenshot: 40 × 40 pixels').waitFor();
  assert.equal(await page.evaluate(() => window.testTrack.readyState), 'ended');
  await page.getByRole('button', {name: 'Cancel draft'}).click();
  assert(await page.locator('#review').isHidden());
  assert.equal((await (await page.request.get(origin + '/api/profiles/synthetic/manifest.json')).json()).captures.length, 1);

  await page.getByRole('button', {name: 'Capture from browser picker'}).click();
  await page.getByText('Screenshot: 40 × 40 pixels').waitFor();
  await page.getByLabel('Title', {exact: true}).fill('Masked screenshot');
  await page.getByLabel('Section', {exact: true}).fill('Overview');
  await page.getByLabel('I approve storing this reviewed screenshot.').check();
  await page.getByLabel('Width', {exact: true}).fill('10');
  await page.getByLabel('Height', {exact: true}).fill('10');
  await page.getByRole('button', {name: 'Apply black mask'}).click();
  await page.getByText('Mask applied. Review and approve the updated screenshot.').waitFor();
  assert.equal(await page.getByLabel('I approve storing this reviewed screenshot.').isChecked(), false);
  await page.getByLabel('I approve storing this reviewed screenshot.').check();
  await page.getByRole('button', {name: 'Save screenshot'}).click();
  await page.getByText('Screenshot stored locally.').waitFor();
  const pixels = await page.evaluate(async () => {
    const {captures} = await (await fetch('/api/profiles/synthetic/manifest.json')).json();
    const blob = await (await fetch('/api/profiles/synthetic/' + captures.at(-1).file)).blob();
    const bitmap = await createImageBitmap(blob);
    const context = new OffscreenCanvas(40, 40).getContext('2d');
    context.drawImage(bitmap, 0, 0);
    return [Array.from(context.getImageData(0, 0, 1, 1).data), Array.from(context.getImageData(20, 20, 1, 1).data)];
  });
  assert.deepEqual(pixels, [[0, 0, 0, 255], [255, 255, 255, 255]]);
  await addCapture(root, {
    profile: 'second-synthetic', bytes: png, title: 'Second profile screenshot',
    section: 'Overview', approved: true
  });
  await page.getByRole('button', {name: 'Load screenshots for comparison'}).click();
  await page.getByLabel('Left screenshot').selectOption({label:
    await page.getByLabel('Left screenshot').locator('option').filter({hasText: '· Synthetic screenshot ·'}).textContent()
  });
  await page.getByLabel('Right screenshot').selectOption({label:
    await page.getByLabel('Right screenshot').locator('option').filter({hasText: '· Second profile screenshot ·'}).textContent()
  });
  await page.getByText('The files have identical SHA-256 hashes.').waitFor();
  assert.equal(await page.locator('#duplicates details').count(), 1);
  for (const [index, bytes] of tall.entries()) {
    await addCapture(root, {profile: 'synthetic', bytes, title: 'Long page ' + index,
      section: 'Overview', approved: true});
  }
  await page.getByRole('button', {name: 'Load screenshots for comparison'}).click();
  const sync = page.getByRole('checkbox', {name: 'Synchronize scrolling'});
  const selectors = page.locator('#comparison-panes select');
  for (const index of [0, 1]) {
    const selector = selectors.nth(index);
    const choice = selector.locator('option').filter({hasText: 'Long page ' + index});
    await choice.waitFor({state: 'attached'});
    await selector.selectOption(await choice.getAttribute('value'));
  }
  await page.waitForFunction(() => !document.querySelector('#sync-scroll').disabled);
  assert.equal(await sync.isChecked(), false);
  const left = page.getByRole('region', {name: 'Left screenshot · Long page 0'});
  const right = page.getByRole('region', {name: 'Right screenshot · Long page 1'});
  await left.evaluate(pane => { pane.scrollTop = (pane.scrollHeight - pane.clientHeight) / 2; });
  assert.equal(await right.evaluate(pane => pane.scrollTop), 0);
  await sync.press('Space');
  const aligned = fraction => page.waitForFunction(value =>
    [...document.querySelectorAll('.comparison-scroll')].every(pane =>
      Math.abs(pane.scrollTop / (pane.scrollHeight - pane.clientHeight) - value) < 0.003), fraction);
  await aligned(0.5);
  await right.press('End');
  await aligned(1);
  await left.press('Home');
  await aligned(0);
  await sync.press('Space');
  await right.press('End');
  await page.waitForFunction(() => document.querySelectorAll('.comparison-scroll')[1].scrollTop > 0);
  assert.equal(await left.evaluate(pane => pane.scrollTop), 0);
  const divider = page.getByRole('slider', {name: 'Before and after divider'});
  await page.getByText('Compare before and after', {exact: true}).press('Enter');
  await divider.waitFor();
  assert.equal(await divider.getAttribute('aria-valuetext'), 'Before 50%, After 50%');
  await divider.press('Home');
  assert.equal(await divider.inputValue(), '0');
  await divider.press('ArrowRight');
  assert.equal(await divider.inputValue(), '1');
  await divider.press('End');
  assert.equal(await divider.getAttribute('aria-valuetext'), 'Before 100%, After 0%');
  await divider.press('ArrowLeft');
  assert.equal(await divider.inputValue(), '99');
  const frame = page.locator('.divider-frame');
  await frame.scrollIntoViewIfNeeded();
  const bounds = await frame.boundingBox();
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width * 0.99, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 4, y, {steps: 12});
  await page.mouse.up();
  const split = Number(await divider.inputValue());
  assert.ok(Math.abs(split - 25) <= 2);
  assert.equal(await frame.evaluate(el => el.style.getPropertyValue('--split')), split + '%');
  assert.equal(await sync.isChecked(), false);
  await selectors.nth(1).selectOption('');
  assert.equal(await frame.count(), 0);
  assert.equal(await sync.isDisabled(), true);
  await page.getByLabel('Language').selectOption('pt-BR');
  await page.getByRole('checkbox', {name: 'Sincronizar rolagem'}).waitFor();
  await page.getByRole('combobox', {name: 'Captura da direita', exact: true}).selectOption({index: 1});
  await page.getByText('Comparar antes e depois', {exact: true}).press('Enter');
  const portuguese = page.getByRole('slider', {name: 'Divisor de antes e depois'});
  await portuguese.waitFor();
  assert.equal(await portuguese.getAttribute('aria-valuetext'), 'Antes 50%, Depois 50%');
  await page.locator('#language').selectOption('en-US');

  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('link', {name: 'Download portable report ZIP'}).click()
  ]);
  const zip = join(root, 'fixture.zip');
  await download.saveAs(zip);
  const run = promisify(execFile);
  await run('unzip', ['-t', zip]);
  const extracted = join(root, 'extracted');
  await run('unzip', ['-q', zip, '-d', extracted]);
  const exported = await readFile(join(extracted, 'profiles', 'synthetic', manifest.captures[0].file));
  assert.deepEqual(exported, png);
  const offline = await browser.newContext({offline: true});
  const reportPage = await offline.newPage();
  await reportPage.goto(pathToFileURL(join(extracted, 'index.html')).href);
  await reportPage.getByRole('link', {name: 'Synthetic', exact: true}).click();
  await reportPage.getByRole('heading', {name: 'Synthetic screenshot'}).waitFor();
  await reportPage.getByRole('img', {name: 'Synthetic screenshot'}).scrollIntoViewIfNeeded();
  await reportPage.waitForFunction(() => document.querySelector('img').naturalWidth === 320);
  await offline.close();
  assert(requests.every(url => url.startsWith(origin) || url.startsWith('blob:')));
  console.log('P1–P3 browser checks passed');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  await rm(root, {recursive: true, force: true});
}
