import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manifests} from '../scripts/import-cast-art.mjs';
import {CAST_ART_VERSIONS,castArtKeys} from '../src/town-cast.ts';
test('each incremental art manifest exactly matches the newly introduced resident identities',()=>{
 const all=manifests();assert.equal(all.length,CAST_ART_VERSIONS.length-1);
 for(let i=0;i<all.length;i++){
  const m=all[i],base=CAST_ART_VERSIONS[i],version=CAST_ART_VERSIONS[i+1];
  assert.equal(m.base,base);assert.equal(m.version,version);
  const old=new Set(castArtKeys(base)),added=castArtKeys(version).filter(k=>!old.has(k));
  assert.ok(added.length>0);
  assert.deepEqual(m.assets.filter(a=>a.file.startsWith('production/')).map(a=>a.file).sort(),
   added.flatMap(k=>['portrait','walk','activities'].map(kind=>'production/'+k+'-'+kind+'.png')).sort());
  assert.ok(m.assets.some(a=>a.file.startsWith('source/')));
  for(const a of m.assets){assert.match(a.sha256,/^[0-9a-f]{64}$/);
   if(a.file.endsWith('-portrait.png'))assert.deepEqual([a.width,a.height],[128,128]);
   if(a.file.endsWith('-walk.png')||a.file.endsWith('-activities.png'))assert.deepEqual([a.width,a.height],[384,144]);
  }
  assert.equal(new Set(m.assets.map(a=>a.file)).size,m.assets.length);
 }
});
