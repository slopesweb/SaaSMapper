import { spawnSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateProfile } from '../src/profiles.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const sources = await readdir(new URL('../src/', import.meta.url), {recursive: true});
for (const source of sources.filter(path => path.endsWith('.mjs'))) {
  const check = spawnSync(process.execPath, ['--check', 'src/' + source], {cwd: root, stdio: 'inherit'});
  if (check.error) throw check.error;
  if (check.status !== 0) process.exit(1);
}
for (const profile of await readdir(new URL('../profiles/', import.meta.url))) {
  const data = JSON.parse(await readFile(new URL('../profiles/' + profile, import.meta.url), 'utf8'));
  if (profile !== data.id + '.json') throw new Error('Profile ID does not match its filename');
  validateProfile(data.id, data);
}
console.log('Runtime modules and platform templates validated.');
