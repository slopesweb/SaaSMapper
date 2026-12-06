import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addCapture, imageLimit, label, manifest, profilePath, render } from './catalog.mjs';
import { duplicateGroups, portableReport, review } from './report.mjs';
import { profile, profiles, saveProfile } from './profiles.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/capture.mjs', ['capture.mjs', 'text/javascript']],
  ['/messages.mjs', ['messages.mjs', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']]
]);

async function readJson(request) {
  const limit = Math.ceil(imageLimit / 3) * 4 + 16384;
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({destroyOnReturn: false})) {
    size += chunk.length;
    if (size > limit) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

export function catalogServer({root = resolve('workspace'), brand = 'Visual Catalog'} = {}) {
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
    const path = new URL(request.url, `http://${host}`).pathname;
    try {
      const asset = assets.get(path);
      if (request.method === 'GET' && asset) {
        return send(await readFile(new URL(`./ui/${asset[0]}`, import.meta.url)), asset[1]);
      }
      if (request.method === 'GET' && path === '/api/profiles') return send({brand, profiles: await profiles(root)});
      if (request.method === 'GET' && path === '/api/review') {
        const entries = await review(root);
        return send({entries, duplicates: duplicateGroups(entries)});
      }
      if (request.method === 'GET' && path === '/api/report.zip') {
        const zip = await portableReport(root, brand);
        response.writeHead(200, {'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="visual-catalog.zip"'});
        return response.end(zip);
      }
      const match = /^\/api\/profiles\/([a-z0-9][a-z0-9-]{0,63})(?:\/(.*))?$/.exec(path);
      if (!match) return send({error: 'Not found'}, undefined, 404);
      const [, id, action] = match;
      if (request.method === 'GET') {
        const data = await manifest(root, id);
        if (!action) return send({data, profile: await profile(root, id)});
        if (action === 'manifest.json') return send(data);
        if (action === 'report.html') {
          response.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'");
          return send(render(data, {brand, profile: await profile(root, id)}), 'text/html');
        }
        if (/^images\/[a-f0-9]{64}\.(png|jpg)$/.test(action) && data.captures.some(c => c.file === action)) {
          return send(await readFile(join(profilePath(root, id), action)), action.endsWith('.png') ? 'image/png' : 'image/jpeg');
        }
      }
      if (request.method === 'POST' && ['settings', 'captures'].includes(action)) {
        if (request.headers.origin !== `http://${host}` || request.headers['content-type'] !== 'application/json') {
          return send({error: 'Local JSON request required'}, undefined, 403);
        }
        const input = await readJson(request);
        if (action === 'settings') return send(await saveProfile(root, id, input));
        if (typeof input.image !== 'string') throw new Error('Image required');
        return send(await addCapture(root, {...input, profile: id, bytes: Buffer.from(input.image, 'base64')}));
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
