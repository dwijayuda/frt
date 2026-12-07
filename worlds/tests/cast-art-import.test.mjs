import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync,symlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {audit,importAssets,manifests,characterRoot} from '../scripts/import-cast-art.mjs';

// Use actual registered artwork when installed. No fake PNG headers.
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'frt-cast-import-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const dest=join(root,'checkout'), extracted=join(root,'incoming'), source=join(extracted,'worlds/art/characters');
 mkdirSync(dest,{recursive:true});mkdirSync(source,{recursive:true});
 const all=manifests();
 for(const [i,m] of all.entries())writeFileSync(join(dest,'stage1-batch-'+String(i+1).padStart(2,'0')+'.json'),JSON.stringify(m));
 const put=(a,base=source,bytes=readFileSync(join(characterRoot,a.file)))=>{
  const path=join(base,a.file);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,bytes);
 };
 const installed=all.filter(m=>m.assets.every(a=>existsSync(join(characterRoot,a.file))));
 return {dest,extracted,source,all,installed,put};
}
test('art importer dry run, exact installation and idempotence',t=>{
 const f=fixture(t);
 for(const m of f.installed)for(const a of m.assets)f.put(a);
 const expected=f.installed.flatMap(m=>m.assets.map(a=>a.file));
 assert.deepEqual(importAssets(f.extracted,f.dest,{dryRun:true}),expected);
 assert.ok(audit(f.dest).every(x=>!x.installed));
 assert.deepEqual(importAssets(f.extracted,f.dest),expected);
 assert.equal(audit(f.dest).filter(x=>x.installed).length,f.installed.length);
 assert.deepEqual(importAssets(f.extracted,f.dest),[]);
 for(const m of f.installed)for(const a of m.assets)assert.equal(createHash('sha256').update(readFileSync(join(f.dest,a.file))).digest('hex'),a.sha256);
});
test('art importer rejects corrupt bytes before any write',t=>{
 const f=fixture(t);
 if(!f.installed.length)return t.skip('No artwork batch installed');
 const m=f.installed[0];
 for(const a of m.assets)f.put(a);
 f.put(m.assets.at(-1),f.source,Buffer.from('not a PNG'));
 assert.throws(()=>importAssets(f.extracted,f.dest),/hash|dimensions/);
 assert.ok(m.assets.every(a=>!existsSync(join(f.dest,a.file))));
});
test('art importer rejects partial and out-of-order batches',t=>{
 const f=fixture(t);
 if(!f.installed.length)return t.skip('No artwork batch installed');
 f.put(f.installed[0].assets[0]);
 assert.throws(()=>importAssets(f.extracted,f.dest),/Incomplete/);
 assert.ok(audit(f.dest).every(x=>!x.installed));
 rmSync(join(f.source,f.installed[0].assets[0].file));
 if(f.installed.length>1){
  for(const a of f.installed[1].assets)f.put(a);
  assert.throws(()=>importAssets(f.extracted,f.dest),/prerequisite/);
  assert.ok(audit(f.dest).every(x=>!x.installed));
 }
});
test('art importer never overwrites conflicting destination',t=>{
 const f=fixture(t);
 if(!f.installed.length)return t.skip('No artwork batch installed');
 const m=f.installed[0],a=m.assets[0],bad=Buffer.from('existing conflicting file');
 for(const a of m.assets)f.put(a);
 f.put(a,f.dest,bad);
 assert.throws(()=>importAssets(f.extracted,f.dest),/hash|dimensions/);
 assert.deepEqual(readFileSync(join(f.dest,a.file)),bad);
 assert.ok(m.assets.slice(1).every(a=>!existsSync(join(f.dest,a.file))));
});
test('art importer rejects unsafe manifest paths',t=>{
 const f=fixture(t);
 const m=structuredClone(f.all[0]);m.assets[0].file='../escape.png';
 writeFileSync(join(f.dest,'stage1-batch-01.json'),JSON.stringify(m));
 assert.throws(()=>importAssets(f.extracted,f.dest),/Invalid manifest path/);
});
