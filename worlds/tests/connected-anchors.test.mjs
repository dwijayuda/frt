import test from 'node:test';
import assert from 'node:assert/strict';
import {riversideAnchor,riversideCapacities} from '../src/riverside-anchors.ts';
import {campusPosition,campusCapacities} from '../src/campus-paths.ts';
import {onPaintedPath} from '../src/painted-walkways.ts';
import {createTown,advanceTown,defaults,CONNECTED_MODEL} from '../src/town.ts';
import {residentDistrict} from '../src/town-geography.ts';
import {riversideStaging} from '../src/riverside-staging.ts';
import {campusStaging} from '../src/campus-staging.ts';
test('both districts have 48 distinct approach anchors inside traced non-stair polygons',()=>{
 for(const [district,capacities,position] of [['riverside',riversideCapacities,riversideAnchor],['campus',campusCapacities,campusPosition]]){
  const seen=new Set();
  for(let venue=0;venue<5;venue++)for(let i=0;i<capacities[venue];i++){
   const p=position(venue,i);assert.ok(onPaintedPath(district,p,true),district+' '+p);assert.ok(!seen.has(p.join(',')));seen.add(p.join(','));
  }
  assert.equal(seen.size,48);
 }
});
test('Riverside hall path excludes the foreground tree and cafe roof',()=>{
 for(const p of [[1125,399],[1160,400],[1300,388],[1195,410]])assert.equal(onPaintedPath('riverside',p,true),false);
 for(let i=0;i<8;i++)assert.ok(onPaintedPath('riverside',riversideAnchor(2,i),true));
});
test('connected staging allocates every public resident a distinct anchor without modifying state',()=>{
 for(const seed of [1,7,73,99,123]){
  let w=createTown({...defaults,seed},CONNECTED_MODEL);
  for(let i=0;i<100;i++){
   w=advanceTown(w);const before=JSON.stringify(w);
   for(const [district,stage] of [['riverside',riversideStaging(w)],['campus',campusStaging(w)]]){
    const eligible=w.people.filter(p=>p.venue<5&&residentDistrict(w.geography,p.id)===district);
    assert.equal(stage.size,eligible.length);
    const seen=new Set();
    for(const p of eligible){const s=stage.get(p.id);assert.ok(s);assert.ok(onPaintedPath(district,s.point,true));assert.ok(!seen.has(s.point.join(',')));seen.add(s.point.join(','));}
   }
   assert.equal(JSON.stringify(w),before);
  }
 }
});
