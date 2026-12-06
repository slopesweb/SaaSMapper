import { parseArgs } from 'node:util';
import { readFile, stat } from 'node:fs/promises';
import { project, projectRoot, storageRoot } from './workspace.mjs';
import { profile } from './profiles.mjs';
import { addCapture, build } from './catalog.mjs';

try {
  const {values, positionals} = parseArgs({allowPositionals:true,options:{profile:{type:'string'},project:{type:'string'},image:{type:'string'},title:{type:'string'},section:{type:'string'},approved:{type:'boolean'}}});
  const storage = storageRoot();
  const projectId = values.project ?? 'default';
  await project(storage, projectId);
  const root = projectRoot(storage, projectId);
  if (positionals.length !== 1) throw new Error('Expected import or build');
  if (positionals[0] === 'import') {
    if (!values.approved) throw new Error('Review and approve the screenshot before import');
    const info = await stat(values.image);
    if (!info.isFile() || info.size > 20*1024*1024) throw new Error('Invalid input file');
    console.log(await addCapture(root,{...values,bytes:await readFile(values.image)}));
  } else if (positionals[0] === 'build') {
    console.log(await build(root, values.profile, {
      brand: process.env.SAASMAPPER_BRAND, profile: await profile(root, values.profile)
    }));
  }
  else throw new Error('Unknown command');
} catch (e) { console.error(e.message); process.exitCode=1; }
