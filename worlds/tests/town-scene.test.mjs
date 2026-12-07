import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseSceneLayout,exampleSceneLayout,regionPixels} from '../src/town-scene.ts';
const copy=()=>JSON.parse(JSON.stringify(exampleSceneLayout));
test('example is valid and matches downloadable calibration layout',()=>{
  const source=readFileSync(new URL('../art/maps/riverside-calibration.example.json',import.meta.url),'utf8');
  assert.deepEqual(parseSceneLayout(source),exampleSceneLayout);
  assert.ok(Object.isFrozen(parseSceneLayout(source).regions[0]));
  assert.deepEqual(regionPixels(exampleSceneLayout.regions[0],1600,1000),{left:64,top:60,width:432,height:320});
});
test('reject invalid dimensions, overlap, unknown/duplicate venues and out of bounds',()=>{
  for(const change of [
    s=>s.width=0,s=>s.height=5000,s=>s.regions[0].venue=5,s=>s.regions[0].venue=1,
    s=>s.regions[0].x=.99,s=>s.regions[1].x=.1,s=>s.regions[0].height=.01,
    s=>s.regions.pop(),s=>s.title='',s=>s.version=2
  ]){
    const s=copy();change(s);assert.throws(()=>parseSceneLayout(JSON.stringify(s)));
  }
});
