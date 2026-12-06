import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addCapture, build, manifest } from '../src/catalog.mjs';

const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII=','base64');
const input={profile:'demo',bytes,title:'<script>alert(1)</script>',section:'Overview',approved:true};
async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'saasmapper-test-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  return root;
}
test('import, deduplicate, build and escape',async t=>{
  const root=await fixture(t);
  const first=await addCapture(root,input);
  const second=await addCapture(root,input);
  assert.equal(first.sha256,second.sha256);
  assert.equal((await readdir(join(root,'demo','images'))).length,1);
  assert.equal((await manifest(root,'demo')).captures.length,2);
  const html=await readFile(await build(root,'demo'),'utf8');
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
});
test('approval, invalid profile and unsupported file rejected',async t=>{
  const root=await fixture(t);
  await assert.rejects(addCapture(root,{...input,approved:false}),/approval/);
  await assert.rejects(addCapture(root,{...input,profile:'../escape'}),/profile/);
  await assert.rejects(addCapture(root,{...input,bytes:Buffer.from('<svg/>')}),/signature/);
});
