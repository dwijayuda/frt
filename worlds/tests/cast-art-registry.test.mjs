import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manifests} from '../scripts/import-cast-art.mjs';
import {CAST_ART_VERSIONS,castArtFiles} from '../src/town-cast.ts';
test('each incremental art manifest exactly matches the newly mapped resident files',()=>{
 const all=manifests();assert.equal(all.length,CAST_ART_VERSIONS.length-1);
 for(let i=0;i<all.length;i++){
  const m=all[i],base=CAST_ART_VERSIONS[i],version=CAST_ART_VERSIONS[i+1];
  assert.equal(m.base,base);assert.equal(m.version,version);
  const old=new Set(castArtFiles(base)),added=castArtFiles(version).filter(file=>!old.has(file));
  assert.ok(added.length>0);
  assert.deepEqual(m.assets.filter(a=>a.file.startsWith('production/')).map(a=>a.file).sort(),
   added.map(file=>'production/'+file).sort());
  assert.ok(m.assets.some(a=>a.file.startsWith('source/')));
  for(const a of m.assets){assert.match(a.sha256,/^[0-9a-f]{64}$/);
   if(/-portrait(?:-r\d+)?\.png$/.test(a.file))assert.deepEqual([a.width,a.height],[128,128]);
   if(/-(?:walk|activities)(?:-r\d+)?\.png$/.test(a.file))assert.deepEqual([a.width,a.height],[384,144]);
  }
  assert.equal(new Set(m.assets.map(a=>a.file)).size,m.assets.length);
 }
});
