import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { captureMetadata, imageType, label, profilePath, storeImage, writeAtomic } from './catalog.mjs';
import { checkEvidence, validateProfile } from './profiles.mjs';
import { review } from './report.mjs';
import { createProject } from './workspace.mjs';

export const backupLimit = 128 * 1024 * 1024;
const imageFile = /^images\/([a-f0-9]{64})\.(png|jpg)$/;

function checkedFile(capture) {
  const match = imageFile.exec(capture.file);
  if (!match || match[1] !== capture.sha256) throw new Error('Invalid screenshot reference in backup');
  return capture.file;
}

function verify(bytes, file) {
  const actual = `images/${createHash('sha256').update(bytes).digest('hex')}.${imageType(bytes)}`;
  if (actual !== file) throw new Error('Screenshot integrity check failed');
}

export async function backupProject(root, name) {
  const entries = await review(root);
  const images = Object.create(null);
  let size = 0;
  for (const {profile, data} of entries) {
    checkEvidence(profile.checklist, new Set(data.captures.map(capture => capture.id)));
    for (const capture of data.captures) {
      const file = checkedFile(capture);
      const bytes = await readFile(join(profilePath(root, profile.id), file));
      verify(bytes, file);
      if (images[file]) continue;
      images[file] = bytes.toString('base64');
      size += images[file].length;
      if (size > backupLimit) throw new Error('Backup is too large');
    }
  }
  const output = JSON.stringify({format: 'saasmapper-project', version: 1, name, entries, images});
  if (Buffer.byteLength(output) > backupLimit) throw new Error('Backup is too large');
  return output;
}

function normalizeCapture(capture, sessions, ids) {
  const file = checkedFile(capture);
  const {id, capturedAt, tags = []} = capture;
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id) || ids.has(id) ||
      typeof capturedAt !== 'string' || !Number.isFinite(Date.parse(capturedAt)) ||
      !Array.isArray(tags) || tags.length > 20) throw new Error('Invalid backup capture');
  ids.add(id);
  const metadata = captureMetadata(capture);
  if (metadata.session && !sessions.has(metadata.session)) throw new Error('Invalid backup session');
  return {
    id, capturedAt: new Date(capturedAt).toISOString(), file, sha256: capture.sha256,
    title: label(capture.title), section: label(capture.section), tags: tags.map(label), ...metadata
  };
}

export async function restoreProject(root, id, bundle) {
  if (bundle?.format !== 'saasmapper-project' || bundle.version !== 1 ||
      !Array.isArray(bundle.entries) || !bundle.images || Array.isArray(bundle.images) ||
      typeof bundle.images !== 'object') throw new Error('Invalid project backup');
  return createProject(root, {id, name: bundle.name}, async staging => {
    const profileIds = new Set();
    const referenced = new Set();
    for (const entry of bundle.entries) {
      const profileId = entry.profile.id;
      const dir = profilePath(staging, profileId);
      if (profileIds.has(profileId) || entry.data.profile !== profileId ||
          entry.data.version !== 1 || !Array.isArray(entry.data.captures)) throw new Error('Invalid backup profile');
      profileIds.add(profileId);
      const profile = validateProfile(profileId, entry.profile);
      const sessions = new Set(profile.sessions.map(session => session.id));
      const ids = new Set();
      const captures = entry.data.captures.map(capture => normalizeCapture(capture, sessions, ids));
      checkEvidence(profile.checklist, ids);
      await mkdir(join(dir, 'images'), {recursive: true, mode: 0o700});
      const files = new Set(captures.map(capture => capture.file));
      for (const file of files) {
        const image = bundle.images[file];
        if (typeof image !== 'string' || image.length > 28 * 1024 * 1024) throw new Error('Missing backup image');
        const bytes = Buffer.from(image, 'base64');
        if (bytes.toString('base64') !== image) throw new Error('Invalid backup image encoding');
        verify(bytes, file);
        await storeImage(staging, dir, file, bytes);
        referenced.add(file);
      }
      await writeAtomic(join(dir, 'manifest.json'), JSON.stringify({version: 1, profile: profileId, captures}) + '\n');
      await writeAtomic(join(dir, 'profile.json'), JSON.stringify(profile) + '\n');
    }
    if (Object.keys(bundle.images).length !== referenced.size) throw new Error('Unexpected backup image');
  });
}
