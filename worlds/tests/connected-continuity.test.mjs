import test from 'node:test';
import assert from 'node:assert/strict';
import {pointAlongFrames,riversideKeyframes} from '../src/riverside-paths.ts';
import {paintedRoute,paintedSegment} from '../src/painted-walkways.ts';
import {riversideAnchor} from '../src/riverside-anchors.ts';
import {campusPosition} from '../src/campus-paths.ts';
import {createTown,advanceTown,defaults,townRecord,replayTown,CONNECTED_MODEL,CURATED_MODEL} from '../src/town.ts';
import {scheduledGroup,createGeography,beginGroupAttendance,recordGroupAttendance,ownGroupAttendance} from '../src/town-geography.ts';

test('interrupted movement begins at its current distance-weighted waypoint',()=>{
 const frames=riversideKeyframes([[0,0],[10,0],[10,30]]);
 assert.deepEqual(pointAlongFrames(frames,0),[0,0]);
 assert.deepEqual(pointAlongFrames(frames,.125),[5,0]);
 assert.deepEqual(pointAlongFrames(frames,.25),[10,0]);
 assert.deepEqual(pointAlongFrames(frames,.625),[10,15]);
 assert.deepEqual(pointAlongFrames(frames,1),[10,30]);
 for(const [district,a,b] of [['riverside',riversideAnchor(1,0),riversideAnchor(2,4)],['campus',campusPosition(0,0),campusPosition(4,0)]]){
  const route=paintedRoute(district,a,b,true);
  assert.ok(route.length>=2);
  const frames=riversideKeyframes(route);
  const middle=pointAlongFrames(frames,.4);
  const onward=paintedRoute(district,middle,b,true);
  assert.ok(onward.length>=2);
  assert.deepEqual(onward[0],middle);
  for(let i=1;i<onward.length;i++)assert.ok(paintedSegment(district,onward[i-1],onward[i],true));
 }
});

test('scheduled attendance distinguishes presence, actual participation and absence',()=>{
 const g=createGeography(),id=0,group=scheduledGroup(g,id,10);
 assert.ok(group);
 beginGroupAttendance(g,10);
 const session=g.attendance.find(s=>s.group===group.id);
 assert.deepEqual(session.present,[]);
 g.positions[id]={at:group.site,available:true,online:false};
 recordGroupAttendance(g,id,{destination:group.site,venue:2,activity:'Visiting the square'},10);
 assert.deepEqual(session.present,[]);
 const intent={destination:group.site,venue:2,activity:'Attending a recurring community group'};
 recordGroupAttendance(g,id,intent,10);
 recordGroupAttendance(g,id,intent,10);
 assert.deepEqual(session.present,[id]);
 assert.deepEqual(ownGroupAttendance(g,id,false),[]);
 const row=ownGroupAttendance(g,id,true).find(s=>s.group===group.id);
 assert.equal(row.attended,1);assert.equal(row.scheduled,1);assert.equal(row.lastAttended,10);assert.equal(row.present,undefined);
 recordGroupAttendance(g,id,intent,11);
 assert.equal(g.attendance.filter(s=>s.group===group.id).length,1);
});

test('actual group attendance is persistent, capacity-feasible and replay-derived',()=>{
 let present=0,absent=0,community=0;
 for(const seed of [1,7,73,99,123]){
  let w=createTown({...defaults,seed},CONNECTED_MODEL);
  for(let i=0;i<100;i++){
   const prev=w.geography.attendance;
   w=advanceTown(w);
   assert.deepEqual(w.geography.attendance.slice(0,prev.length),prev);
   for(const session of w.geography.attendance.filter(s=>s.tick===w.tick)){
    const group=w.geography.socialGroups.find(g=>g.id===session.group);
    assert.ok(group);assert.equal(group.site,session.site);
    assert.equal(new Set(session.present).size,session.present.length);
    if(group.kind==='community'){community++;absent+=group.members.length-session.present.length;}
    for(const id of session.present){
     present++;assert.ok(group.members.includes(id));
     assert.equal(w.geography.positions[id].at,group.site);
     assert.ok(w.geography.positions[id].available&&!w.geography.positions[id].online);
     assert.equal(w.people[id].activity,group.kind==='community'?'Attending a recurring community group':group.kind==='study'?'Studying':'Working');
    }
   }
  }
  assert.deepEqual(replayTown(townRecord(w)),w);
 }
 assert.ok(present>0&&community>0&&absent>0);
 assert.equal(createTown(defaults,CURATED_MODEL).geography,undefined);
});
