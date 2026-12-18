import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { catalogServer } from '../src/server.mjs';

const {chromium} = await import(process.env.SAASMAPPER_PLAYWRIGHT ?? 'playwright');
const browser = await chromium.launch({chromiumSandbox: true});
const root = await mkdtemp(join(tmpdir(), 'saasmapper-production-browser-'));
const server = catalogServer({root});
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=', 'base64');
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const fixturePage = await browser.newPage({viewport: {width: 240, height: 120}});
  await fixturePage.setContent('<h1>Example app</h1><p>Synthetic contents</p>');
  const fixture = await fixturePage.screenshot({fullPage: true});
  await fixturePage.close();
  const page = await browser.newPage({viewport: {width: 400, height: 800}});
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto(origin);
  await page.getByText('Screenshots', {exact: true}).waitFor();

  const prompts = ['synthetic-project', 'Synthetic Project'];
  const promptHandler = async dialog => dialog.accept(prompts.shift());
  page.on('dialog', promptHandler);
  await page.getByRole('button', {name: 'New project', exact: true}).click();
  await page.getByText('Project saved.').waitFor();
  page.off('dialog', promptHandler);
  assert.equal(await page.locator('#project').inputValue(), 'synthetic-project');
  await page.getByLabel('Profile name').fill('Synthetic Platform');
  await page.getByLabel('Official website').fill('https://example.invalid/');
  await page.getByLabel('Environment description').fill('Approved synthetic demo');
  await page.getByLabel('Documentation').fill('Operator scope notes');
  await page.getByLabel('Modules (one per line)').fill('Overview\nSearch');
  await page.getByLabel('Categories (one per line)').fill('Product');
  await page.getByLabel('Local logo (PNG or JPEG)').setInputFiles({name: 'logo.png', mimeType: 'image/png', buffer: image});
  await page.getByRole('button', {name: 'Add capture session'}).click();
  await page.getByLabel('Session name').fill('Synthetic Session');
  await page.getByRole('button', {name: 'Add checklist item'}).click();
  await page.getByLabel('Item label').fill('Lookup');
  await page.getByLabel('Coverage status').selectOption('captured');
  await page.getByRole('button', {name: 'Save profile'}).click();
  await page.getByText('Profile saved.').waitFor();
  await page.waitForFunction(() => document.querySelector('#profile-logo').naturalWidth === 1);
  const profileId = await page.locator('#profile').inputValue();

  await page.getByLabel('Choose PNG or JPEG').setInputFiles({name: 'fixture.png', mimeType: 'image/png', buffer: fixture});
  await page.getByLabel('Title', {exact: true}).fill('Annotated synthetic account');
  await page.getByLabel('Section', {exact: true}).fill('Overview');
  await page.getByLabel('Feature', {exact: true}).fill('Lookup');
  await page.getByLabel('Category', {exact: true}).fill('Product');
  await page.locator('#capture-session').selectOption({label: 'Synthetic Session'});
  await page.getByLabel('Tags (comma-separated)').fill('demo');
  await page.locator('#capture-device').selectOption('mobile');
  await page.getByLabel('Capture extent').selectOption('full-page');
  await page.getByLabel('Annotation text').fill('Synthetic marker');
  await page.getByRole('button', {name: 'Apply annotation'}).click();
  await page.getByText('Annotation applied. Review and approve the updated screenshot.').waitFor();
  assert(!await page.getByLabel('I approve storing this reviewed screenshot.').isChecked());
  await page.getByLabel('I approve storing this reviewed screenshot.').check();
  await page.getByRole('button', {name: 'Save screenshot'}).click();
  await page.getByText('Screenshot stored locally.').waitFor();
  await page.getByRole('heading', {name: 'Annotated synthetic account'}).waitFor();

  const only = page.getByRole('checkbox', {name: 'Favorites only'});
  const favorite = page.getByRole('button', {name: 'Favorite · Annotated synthetic account'});
  assert.equal(await favorite.getAttribute('aria-pressed'), 'false');
  await only.press('Space');
  await page.getByText('No screenshots match this selection.').waitFor();
  await only.press('Space');
  await favorite.press('Space');
  await page.getByText('Added to favorites.', {exact: true}).waitFor();
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await only.press('Space');
  await page.getByLabel('Filter by device').selectOption('desktop');
  await page.getByText('No screenshots match this selection.').waitFor();
  await page.getByLabel('Filter by device').selectOption('mobile');
  await page.getByLabel('Search screenshots').fill('Synthetic marker');
  await page.getByRole('heading', {name: 'Annotated synthetic account'}).waitFor();
  await page.locator('#filter-session').selectOption({label: 'Synthetic Session'});
  await page.locator('#filter-extent').selectOption('full-page');
  await page.locator('#filter').selectOption('demo');
  await page.getByText('Saved searches', {exact: true}).press('Enter');
  await page.getByLabel('Search name').fill('Revisão');
  await page.getByLabel('Search name').press('Enter');
  await page.getByText('Search saved.', {exact: true}).waitFor();
  const savedId = await page.locator('#search-list').inputValue();
  assert.ok(savedId);
  await page.reload();
  await page.getByText('Screenshots', {exact: true}).waitFor();
  if (!await page.locator('#saved-searches').evaluate(element => element.open)) {
    await page.getByText('Saved searches', {exact: true}).press('Enter');
  }
  await page.locator('#project').selectOption('synthetic-project');
  await page.locator('#search-list').selectOption(savedId);
  await page.locator('#filter-session option', {hasText: 'Synthetic Session'}).waitFor({state: 'attached'});
  await page.getByRole('button', {name: 'Restore search'}).press('Enter');
  await page.getByText('Search restored.', {exact: true}).waitFor();
  assert.ok(await only.isChecked());
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#search').inputValue(), 'Synthetic marker');
  assert.equal(await page.locator('#filter-session option:checked').textContent(), 'Synthetic Session');
  assert.equal(await page.locator('#filter-device').inputValue(), 'mobile');
  assert.equal(await page.locator('#filter-extent').inputValue(), 'full-page');
  assert.equal(await page.locator('#filter').inputValue(), 'demo');
  await page.getByRole('heading', {name: 'Annotated synthetic account'}).waitFor();
  await page.locator('#project').selectOption('default');
  assert.equal(await only.isChecked(), false);
  await page.locator('#search-list option', {hasText: 'No saved searches'}).waitFor({state: 'attached'});
  assert.equal(await page.locator('#search-list option').count(), 1);
  await page.locator('#project').selectOption('synthetic-project');
  await page.locator('#search-list').selectOption(savedId);
  await page.getByRole('heading', {name: 'Annotated synthetic account'}).waitFor();
  await page.locator('#language').selectOption('pt-BR');
  const onlyPt = page.getByRole('checkbox', {name: 'Somente favoritos'});
  await onlyPt.press('Space');
  await page.getByRole('button', {name: 'Favorito · Annotated synthetic account'}).press('Enter');
  await page.getByText('Removido dos favoritos.', {exact: true}).waitFor();
  assert.equal(await page.getByRole('article').count(), 0);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'favorites-only');
  await onlyPt.press('Space');
  await page.getByRole('heading', {name: 'Annotated synthetic account'}).waitFor();
  page.once('dialog', dialog => dialog.dismiss());
  await page.getByRole('button', {name: 'Excluir busca'}).press('Enter');
  assert.equal(await page.locator('#search-list').inputValue(), savedId);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', {name: 'Excluir busca'}).press('Enter');
  await page.getByText('Busca excluída.', {exact: true}).waitFor();
  assert.equal(await page.locator('#search-list option').count(), 1);
  await page.locator('#language').selectOption('en-US');
  await page.getByRole('button', {name: 'Load screenshots for comparison'}).click();
  await page.getByRole('rowheader', {name: 'Lookup'}).waitFor();
  const base = origin + '/api/project/synthetic-project';
  const profile = await (await page.request.get(base + '/profiles/' + profileId + '/profile.json')).json();
  assert.deepEqual(profile.modules, ['Overview', 'Search']);
  assert.equal(profile.logo, image.toString('base64'));
  assert(!Object.hasOwn(profile, 'sessions'));
  const scoped = await (await page.request.get(base + '/report.json')).json();
  const record = scoped.entries.find(entry => entry.profile.id === profileId).data.captures[0];
  assert.deepEqual(record.annotations, [{x: 0, y: 0, text: 'Synthetic marker'}]);
  const annotated = Buffer.from(await (await page.request.get(base + '/profiles/' + profileId + '/' + record.file)).body());
  assert.notDeepEqual(annotated, fixture);
  const markdown = await (await page.request.get(base + '/report.md')).text();
  const portuguese = await (await page.request.get(base + '/report.md?lang=pt-BR')).text();
  assert.match(portuguese, /Cobertura definida pelo operador/);
  assert.match(markdown, /Annotated synthetic account/);

  const backup = await (await page.request.get(base + '/backup.json')).body();
  page.once('dialog', dialog => dialog.accept('restored-project'));
  await page.getByLabel('Restore backup to a new project').setInputFiles({name: 'backup.json', mimeType: 'application/json', buffer: backup});
  await page.getByText('Project restored.').waitFor();
  assert.equal(await page.locator('#project').inputValue(), 'restored-project');
  assert.deepEqual(await (await page.request.get(origin + '/api/project/restored-project/report.json')).json(), scoped);
  page.once('dialog', dialog => dialog.accept('fixture-copy'));
  await page.getByLabel('Import profile template').setInputFiles({
    name: 'profile.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(profile))
  });
  await page.getByText('Profile saved.').waitFor();
  assert.equal(await page.locator('#profile').inputValue(), 'fixture-copy');
  const copied = await (await page.request.get(origin + '/api/project/restored-project/profiles/fixture-copy')).json();
  assert.equal(copied.profile.name, 'Synthetic Platform');
  assert.deepEqual(copied.profile.sessions, []);
  assert.deepEqual(copied.data.captures, []);
  const outside = await (await page.request.get(origin + '/api/profiles/' + profileId + '/manifest.json')).json();
  assert.deepEqual(outside.captures, []);

  await page.getByLabel('Language').selectOption('pt-BR');
  await page.getByRole('heading', {name: 'Biblioteca de capturas'}).waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'pt-BR');
  await page.getByLabel('Tema').selectOption('dark');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.reload();
  await page.getByRole('heading', {name: 'Painel do projeto'}).waitFor();
  assert.equal(await page.getByLabel('Tema').inputValue(), 'dark');

  for (const width of [320, 400, 768, 1440]) {
    await page.setViewportSize({width, height: 800});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  if (process.env.SAASMAPPER_AXE) {
    const axe = await readFile(process.env.SAASMAPPER_AXE, 'utf8');
    await page.evaluate(axe);
    for (const theme of ['dark', 'light']) {
      await page.getByLabel('Tema').selectOption(theme);
      const violations = await page.evaluate(async () => {
        const result = await globalThis.axe.run({runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa']});
        return result.violations.map(issue => ({id: issue.id, nodes: issue.nodes.map(node => node.target)}));
      });
      assert.deepEqual(violations, [], 'Accessibility violations in ' + theme);
    }
    console.log('axe WCAG 2.0 A/AA and 2.1 AA passed in both themes');
  }
  assert(requests.every(url => url.startsWith(origin) || url.startsWith('blob:')));
  console.log('Production project, profile, annotation, search, matrix, backup/restore and responsive checks passed');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  await rm(root, {recursive: true, force: true});
}
