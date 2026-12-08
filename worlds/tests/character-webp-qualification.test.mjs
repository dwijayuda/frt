import {test} from 'node:test';
import assert from 'node:assert/strict';
import {qualify} from '../scripts/qualify-character-webp.mjs';

function fixture(){
  const assets=Array.from({length:140},(_,i)=>({source:'test-'+i+'.png',
    derivative:'test-'+i+'.webp',source_sha256:'a'.repeat(64),derivative_sha256:'b'.repeat(64),
    source_bytes:100,derivative_bytes:60,width:128,height:128}));
  const manifest={pillow:'12.3.0',libwebp:'1.6.0',assets};
  const reports=['chromium','firefox'].map(browser=>({codec:'webp',browser,version:'test',
    assets:assets.map(({source,source_sha256,derivative_sha256,width,height})=>({
      source,source_sha256,derivative_sha256,width,height,equalDimensions:true,
      normal:{differingChannels:0,maxDifference:0,alphaDifferences:0,opaqueDifferences:0,meanAbsoluteDifference:0}
    }))}));
  return {manifest,reports};
}
test('qualification uses intersection and keeps exact original fallback costs',()=>{
  const {manifest,reports}=fixture();
  reports[0].assets[1].normal.differingChannels=1;
  reports[1].assets[2].normal.maxDifference=1;
  const result=qualify(manifest,reports);
  assert.equal(result.qualified.length,138);
  assert.deepEqual(result.fallback,['test-1.png','test-2.png']);
  assert.equal(result.originalBytes,14000);
  assert.equal(result.selectedBytes,8480);
});
for(const [name,mutate] of [
  ['wrong codec',x=>x.reports[0].codec='png'],
  ['missing browser',x=>x.reports.pop()],
  ['duplicate browser',x=>x.reports[1].browser='chromium'],
  ['missing asset',x=>x.reports[0].assets.pop()],
  ['duplicate asset',x=>x.reports[0].assets[1]=x.reports[0].assets[0]],
  ['stale derivative',x=>x.reports[0].assets[0].derivative_sha256='c'.repeat(64)],
  ['stale source',x=>x.reports[0].assets[0].source_sha256='d'.repeat(64)],
  ['wrong encoder',x=>x.manifest.libwebp='1.0.0'],
  ['wrong source mapping',x=>x.manifest.assets[0].derivative='other.webp'],
])test('qualification rejects '+name,()=>{
  const x=fixture();mutate(x);assert.throws(()=>qualify(x.manifest,x.reports));
});
