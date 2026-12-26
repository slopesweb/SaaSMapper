import { favorites, setFavorite } from './favorites.mjs';
import { searches, changeSearches } from './searches.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addCapture, imageLimit, label, manifest, profilePath, render } from './catalog.mjs';
import { backupLimit, backupProject, restoreProject } from './backup.mjs';
import { createProject, project, projectRoot, projects, renameProject, storageRoot } from './workspace.mjs';
import { coverageMatrix, csvMatrix, duplicateGroups, markdownReport, portableReport, review, reviewChecklist } from './report.mjs';
import { logoBytes, profile, profiles, profileTemplate, saveProfile } from './profiles.mjs';

const assets = new Map([
  ['/comparison-divider.mjs', ['comparison-divider.mjs', 'text/javascript']],
  ['/comparison-scroll.mjs', ['comparison-scroll.mjs', 'text/javascript']],
  ['/coverage.mjs', ['coverage.mjs', 'text/javascript']],
  ['/', ['index.html', 'text/html']],
  ['/library-searches.mjs', ['library-searches.mjs', 'text/javascript']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/capture.mjs', ['capture.mjs', 'text/javascript']],
  ['/locale.mjs', ['locale.mjs', 'text/javascript']],
  ['/messages.mjs', ['messages.mjs', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']]
]);

async function readJson(request, limit = Math.ceil(imageLimit / 3) * 4 + 1024 * 1024) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({destroyOnReturn: false})) {
    size += chunk.length;
    if (size > limit) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

export function catalogServer({root = storageRoot(), brand = 'Visual Catalog'} = {}) {
  brand = label(brand);
  const server = createServer(async (request, response) => {
    const host = `127.0.0.1:${server.address().port}`;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; media-src blob:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'");
    function send(body, type = 'application/json', status = 200) {
      response.writeHead(status, {'Content-Type': type + '; charset=utf-8'});
      response.end(type === 'application/json' ? JSON.stringify(body) : body);
    }
    if (request.headers.host !== host || request.headers['sec-fetch-site'] === 'cross-site' || (request.headers.origin && request.headers.origin !== `http://${host}`)) {
      return send({error: 'Local origin required'}, undefined, 403);
    }
    const url = new URL(request.url, `http://${host}`);
    const language = url.searchParams.get('lang');
    let path = url.pathname;
    try {
      const asset = assets.get(path);
      if (request.method === 'GET' && asset) {
        return send(await readFile(new URL(`./ui/${asset[0]}`, import.meta.url)), asset[1]);
      }
      if (request.method === 'POST' && (request.headers.origin !== `http://${host}` ||
          request.headers['content-type'] !== 'application/json')) {
        return send({error: 'Local JSON request required'}, undefined, 403);
      }
      if (path === '/api/projects') {
        if (request.method === 'GET') return send({projects: await projects(root)});
        if (request.method === 'POST') return send(await createProject(root, await readJson(request, 4096)));
      }
      if (request.method === 'POST' && path === '/api/restore') {
        const {id, bundle} = await readJson(request, backupLimit + 4096);
        return send(await restoreProject(root, id, bundle));
      }
      const scope = /^\/api\/project\/([a-z0-9][a-z0-9-]{0,63})(\/.*)?$/.exec(path);
      const projectId = scope?.[1] ?? 'default';
      const selected = await project(root, projectId);
      const localRoot = projectRoot(root, projectId);
      if (scope) path = '/api' + (scope[2] ?? '');
      if (path === '/api/searches') {
        if (request.method === 'GET') return send(await searches(localRoot));
        if (request.method === 'POST') return send(await changeSearches(localRoot, await readJson(request, 16384)));
      }
      if (request.method === 'POST' && path === '/api/project-settings') {
        const {name} = await readJson(request, 4096);
        return send(await renameProject(root, projectId, name));
      }
      if (request.method === 'GET' && path === '/api/profiles') {
        const entries = (await profiles(localRoot)).map(({id, name}) => ({id, name}));
        return send({brand, profiles: entries});
      }
      if (request.method === 'POST' && path === '/api/profile-import') {
        const input = await readJson(request, 2 * 1024 * 1024);
        if (input.version !== 1 || (Array.isArray(input.checklist) && input.checklist.some(item => item?.captureId !== undefined))) {
          throw new Error('Invalid profile template');
        }
        if ((await profiles(localRoot)).some(profile => profile.id === input.id)) throw new Error('That profile already exists');
        return send(await saveProfile(localRoot, input.id, {...input, sessions: []}));
      }
      if (request.method === 'GET' && ['/api/review', '/api/report.json', '/api/report.md', '/api/review-checklist.md'].includes(path)) {
        const entries = await review(localRoot);
        if (path === '/api/review-checklist.md') {
          response.setHeader('Content-Disposition', 'attachment; filename="review-checklist.md"');
          return send(reviewChecklist(entries, language), 'text/markdown');
        }
        if (path === '/api/report.md') return send(markdownReport(brand, entries, language), 'text/markdown');
        return send({entries, duplicates: duplicateGroups(entries), matrix: coverageMatrix(entries)});
      }
      if (request.method === 'GET' && path === '/api/matrix.csv') {
        const entries = (await profiles(localRoot)).map(profile => ({profile}));
        const csv = csvMatrix(entries, language);
        response.setHeader('Content-Disposition', 'attachment; filename="feature-matrix.csv"');
        return send(csv, 'text/csv');
      }
      if (request.method === 'GET' && path === '/api/backup.json') {
        response.setHeader('Content-Disposition', 'attachment; filename="saasmapper-backup.json"');
        return send(await backupProject(localRoot, selected.name), 'text/plain');
      }
      if (request.method === 'GET' && path === '/api/report.zip') {
        const zip = await portableReport(localRoot, brand, language);
        response.writeHead(200, {'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="visual-catalog.zip"'});
        return response.end(zip);
      }
      const match = /^\/api\/profiles\/([a-z0-9][a-z0-9-]{0,63})(?:\/(.*))?$/.exec(path);
      if (!match) return send({error: 'Not found'}, undefined, 404);
      const [, id, action] = match;
      if (request.method === 'GET') {
        const data = await manifest(localRoot, id);
        if (!action) return send({
          data, profile: await profile(localRoot, id),
          favorites: await favorites(localRoot, id, data.captures)
        });
        if (action === 'profile.json') return send(profileTemplate(await profile(localRoot, id)));
        if (action === 'logo') {
          const logo = logoBytes((await profile(localRoot, id)).logo);
          if (logo) return send(logo.bytes, logo.type);
        }
        if (action === 'manifest.json') return send(data);
        if (action === 'report.html') {
          response.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; frame-ancestors 'none'");
          return send(render(data, {brand, profile: await profile(localRoot, id), language}), 'text/html');
        }
        if (/^images\/[a-f0-9]{64}\.(png|jpg)$/.test(action) && data.captures.some(c => c.file === action)) {
          return send(await readFile(join(profilePath(localRoot, id), action)), action.endsWith('.png') ? 'image/png' : 'image/jpeg');
        }
      }
      if (request.method === 'POST' && action === 'favorites') {
        return send(await setFavorite(localRoot, id, await readJson(request, 1024)));
      }
      if (request.method === 'POST' && ['settings', 'captures'].includes(action)) {
        const input = await readJson(request);
        if (action === 'settings') return send(await saveProfile(localRoot, id, input));
        if (typeof input.image !== 'string') throw new Error('Image required');
        if (input.session && !(await profile(localRoot, id)).sessions.some(session => session.id === input.session && !session.closedAt)) {
          throw new Error('Invalid capture session');
        }
        const bytes = Buffer.from(input.image, 'base64');
        if (bytes.toString('base64') !== input.image) throw new Error('Invalid image encoding');
        return send(await addCapture(localRoot, {...input, profile: id, bytes}));
      }
      return send({error: 'Not found'}, undefined, 404);
    } catch (error) {
      return send({error: error.code ? 'Local storage error' : error.message}, undefined, 400);
    }
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const server = catalogServer({brand: process.env.SAASMAPPER_BRAND});
  server.listen(Number(process.env.SAASMAPPER_PORT ?? 4317), '127.0.0.1', () => {
    console.log(`http://127.0.0.1:${server.address().port}`);
  });
}
