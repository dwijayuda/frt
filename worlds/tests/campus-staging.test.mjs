import test from 'node:test';
import assert from 'node:assert/strict';
import {campusStaging} from '../src/campus-staging.ts';
import {campusSeatSlots,campusPosition,campusCapacities} from '../src/campus-paths.ts';
import {createTown,advanceTown,defaults,CONNECTED_MODEL} from '../src/town.ts';
import {residentDistrict,seatFor} from '../src/town-geography.ts';

test('campus seating and conversational staging are bounded, physical, public and deterministic across seeds',()=>{
 let seats=0,meetings=0;
 for(const seed of [1,7,73,99,123]){
  let w=createTown({...defaults,seed},CONNECTED_MODEL);
  for(let tick=0;tick<100;tick++){
   w=advanceTown(w);
   const before=JSON.stringify(w),staged=campusStaging(w);
   const expected=w.people.filter(p=>p.venue<5&&residentDistrict(w.geography,p.id)==='campus');
   assert.equal(staged.size,expected.length);
   const reserved=new Set();
   for(const p of expected){
    const scene=staged.get(p.id);assert.ok(scene);
    const key=p.venue+':'+scene.slot;assert.ok(!reserved.has(key));reserved.add(key);
    assert.ok(scene.slot<campusCapacities[p.venue]);
    assert.deepEqual(scene.point,campusPosition(p.venue,scene.slot));
    if(scene.pose==='study'||scene.pose==='work'){
     seats++;assert.ok(campusSeatSlots[p.venue].includes(scene.slot));
     assert.equal(scene.slot,campusSeatSlots[p.venue][seatFor(w.geography,p.id).index]);
     assert.ok(w.geography.positions[p.id].available);
     assert.equal(p.activity,scene.pose==='study'?'Studying':'Working');
    }
    if(scene.pose==='greet'||scene.pose==='listen'){
     meetings++;
     const c=w.geography.contacts.find(c=>c.channel==='in-person'&&c.place==='campus:'+p.venue&&c.people.includes(p.id));
     assert.ok(c);
     assert.ok(w.feeds.public.some(e=>e.tick===w.tick&&e.kind==='meeting'&&c.people.every(id=>e.people.includes(id))));
    }
   }
   assert.equal(JSON.stringify(w),before);
   assert.deepEqual(campusStaging(w),staged);
  }
 }
 assert.ok(seats>0);assert.ok(meetings>0);
});
