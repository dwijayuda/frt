import test from 'node:test';
import assert from 'node:assert/strict';
import {spacedSlot,spacedPair} from '../src/staging-spacing.ts';
import {campusPosition,campusCapacities} from '../src/campus-paths.ts';
import {riversideAnchor,riversideCapacities} from '../src/riverside-anchors.ts';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('sparse standing groups spread deterministically instead of packing the first indices',()=>{
 const position=i=>[i*10,0],free=[0,1,2,3,4,5];
 assert.equal(spacedSlot(free,position,[],1),2);
 assert.equal(spacedSlot(free,position,[],2),0);
 assert.equal(spacedSlot(free.slice(1),position,[[0,0]],2),5);
 assert.equal(spacedSlot(free.slice(1,-1),position,[[0,0],[50,0]],3),2);
 assert.equal(spacedSlot([],position,[],1),undefined);
 assert.equal(spacedPair([0,1,2,3,4,5],position,[[0,0],[10,0]]),2);
});
test('each greedy standing assignment maximizes separation on the authored anchor set',()=>{
 let improved=0;
 for(const [caps,anchor] of [[campusCapacities,campusPosition],[riversideCapacities,riversideAnchor]]){
  for(let v=0;v<5;v++){
   const position=i=>anchor(v,i);
   const free=Array.from({length:caps[v]},(_,i)=>i),occupied=[];
   for(let n=0;n<caps[v];n++){
    const slot=spacedSlot(free,position,occupied,caps[v]);
    assert.ok(free.includes(slot));
    if(occupied.length){
     const min=i=>Math.min(...occupied.map(p=>dist(position(i),p)));
     assert.equal(min(slot),Math.max(...free.map(min)));
     if(min(slot)>min(free[0]))improved++;
    }
    occupied.push(position(slot));free.splice(free.indexOf(slot),1);
   }
  }
 }
 assert.ok(improved>0);
});
