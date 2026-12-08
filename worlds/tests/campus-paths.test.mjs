import test from 'node:test';
import assert from 'node:assert/strict';
import {campusPosition,campusRoute,campusCapacities} from '../src/campus-paths.ts';
import {riversideRoute,riversideNodes} from '../src/riverside-paths.ts';
import {places} from '../src/town-geography.ts';
test('candidate campus approach slots are unique, bounded and match venue capacity',()=>{
 for(let v=0;v<5;v++){
  assert.equal(campusCapacities[v],places.find(p=>p.id==='campus:'+v).capacity);
  const points=Array.from({length:campusCapacities[v]},(_,i)=>campusPosition(v,i));
  assert.equal(new Set(points.map(p=>p.join(','))).size,points.length);
  for(const [x,y] of points)assert.ok(x>=0&&x<1536&&y>=0&&y<1024);
  assert.throws(()=>campusPosition(v,campusCapacities[v]));
 }
});
test('candidate campus routes are reversible and do not repeat waypoints',()=>{
 for(let a=0;a<5;a++)for(let b=0;b<5;b++){
  const r=campusRoute(a,b);assert.ok(r.length);
  assert.deepEqual(r,[...campusRoute(b,a)].reverse());
  assert.equal(new Set(r.map(p=>p.join(','))).size,r.length);
  for(const [x,y] of r)assert.ok(x>=0&&x<1536&&y>=0&&y<1024);
 }
 assert.deepEqual(campusRoute(0,6),[]);
});
test('step-free Riverside animation excludes known stairs; disconnected paths stay unanimated',()=>{
 assert.deepEqual(riversideRoute(0,4,true),[]);
 for(let a=1;a<5;a++)for(let b=1;b<5;b++){
  const r=riversideRoute(a,b,true);assert.ok(r.length);
  assert.ok(!r.includes(riversideNodes.stepsTop));
 }
});
