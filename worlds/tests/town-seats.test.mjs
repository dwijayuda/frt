import test from 'node:test';
import assert from 'node:assert/strict';
import {createGeography,reserveSeat,seatFor,seatingCapacity} from '../src/town-geography.ts';
import {createTown,advanceTown,townRecord,replayTown,defaults,CONNECTED_MODEL,CURATED_MODEL} from '../src/town.ts';
import {riversideStaging} from '../src/riverside-staging.ts';
import {campusStaging} from '../src/campus-staging.ts';
test('portable chair resource has distinct place and resident reservations',()=>{
 const g=createGeography();
 for(const id of [0,1,2,6])g.positions[id]={at:'campus:0',available:true,online:false};
 assert.equal(reserveSeat(g,0,'work',1),undefined);
 assert.equal(reserveSeat(g,0,'study',3),undefined);
 assert.equal(reserveSeat(g,6,'study',1),undefined);
 assert.equal(reserveSeat(g,0,'study',1).index,0);
 assert.equal(reserveSeat(g,0,'study',1),undefined);
 assert.equal(reserveSeat(g,1,'study',1).index,1);
 assert.equal(reserveSeat(g,2,'study',1),undefined);
 g.positions[2].at='riverside:0';
 assert.equal(reserveSeat(g,2,'study',1).index,0);
});
test('seat ledger follows feasible tasks, expires per slot and drives both maps without altering simulation',()=>{
 let reserved=0,standing=0;
 for(const seed of [1,7,73,99,123]){
  let w=createTown({...defaults,seed},CONNECTED_MODEL);
  for(let i=0;i<100;i++){
   w=advanceTown(w);const g=w.geography;
   const people=new Set(),slots=new Set();
   const before=JSON.stringify(w),r=riversideStaging(w),c=campusStaging(w);
   for(const s of g.seats){
    reserved++;assert.equal(s.tick,w.tick);assert.notEqual(s.resident,6);
    assert.ok(!people.has(s.resident));people.add(s.resident);
    const key=s.site+':'+s.index;assert.ok(!slots.has(key));slots.add(key);
    assert.ok(s.index<seatingCapacity(s.site));
    const p=g.positions[s.resident];assert.equal(p.at,s.site);assert.ok(p.available&&!p.online&&!p.trip);
    assert.equal(w.people[s.resident].activity,s.task==='study'?'Studying':'Working');
    assert.equal((s.site.startsWith('campus:')?c:r).get(s.resident).pose,s.task);
   }
   for(const p of w.people)if(p.id!==6&&['Studying','Working'].includes(p.activity)&&!seatFor(g,p.id))standing++;
   assert.equal(JSON.stringify(w),before);
  }
  assert.deepEqual(replayTown(townRecord(w)),w);
 }
 assert.ok(reserved>0&&standing>0);
 assert.equal(createTown(defaults,CURATED_MODEL).geography,undefined);
});
