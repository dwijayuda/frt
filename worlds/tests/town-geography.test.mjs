import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,defaults,townRecord,replayTown,CONNECTED_MODEL,CURATED_MODEL} from '../src/town.ts';
import {CAST_ART_REVISED,residentCast} from '../src/town-cast.ts';
import {route,links,places,place,occupancy,residentDistrict,homePlace,createGeography,move,reserveContact,contactChannel,invite,invitationFor,scheduledGroup} from '../src/town-geography.ts';
test('separate physical places and wheelchair-feasible path',()=>{
 assert.notEqual('riverside:0','campus:0');
 assert.ok(route('riverside:0','campus:0',true).duration>4);
 const r=route('campus:0','campus:3',true);
 for(let i=1;i<r.nodes.length;i++)assert.ok(links.some(e=>e.accessible&&((e.a===r.nodes[i-1]&&e.b===r.nodes[i])||(e.b===r.nodes[i-1]&&e.a===r.nodes[i]))));
 assert.ok(route('campus:0','campus:3',false).duration<r.duration);
});
test('travel persists, uses time, and cannot be interrupted by a new intent',()=>{
 const g=createGeography(),wanted={destination:'campus:0',venue:0,activity:'Studying'};
 const first=move(g,0,wanted,1);assert.equal(first.intent,null);assert.equal(g.positions[0].at,null);
 const next=move(g,0,{destination:homePlace(0),venue:6,activity:'Resting'},2);
 assert.equal(next.intent.destination,'campus:0');assert.equal(g.positions[0].at,'campus:0');
});
test('physical and remote reservations require feasibility and prevent double booking',()=>{
 const g=createGeography();
 g.positions[0]={at:'riverside:0',available:true,online:false};
 g.positions[1]={at:'campus:0',available:true,online:false};
 assert.equal(contactChannel(g,0,1),null);
 g.positions[0].online=g.positions[1].online=true;
 assert.equal(reserveContact(g,0,1,'encounter',1,false),false);
 assert.equal(reserveContact(g,0,1,'encounter',1,true),true);
 assert.equal(g.contacts[0].channel,'online');
 assert.equal(reserveContact(g,0,1,'maintenance',1,true),false);
});
test('connected model preserves authored identities, feasible slots and exact replay across seeds',()=>{
 let travel=0,contacts=0,remote=0,both=0;
 for(const seed of [1,7,73,99,123]){
  let w=createTown({...defaults,seed,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
  assert.deepEqual(w.people.map(p=>[p.name,p.age]),residentCast.map(p=>[p.name,p.age]));
  for(let i=0;i<120;i++){
   w=advanceTown(w);const g=w.geography;
   assert.equal(g.positions.length,32);
   for(const p of places)assert.ok(occupancy(g,p.id)<=p.capacity,p.id);
   const booked=new Set();
   for(const c of g.contacts){contacts++;assert.equal(c.tick,w.tick);for(const id of c.people){assert.ok(!booked.has(id));booked.add(id);assert.ok(g.positions[id].available);}
    if(c.channel==='in-person')for(const id of c.people)assert.equal(g.positions[id].at,c.place);
    else {remote++;assert.equal(c.place,null);for(const id of c.people)assert.ok(g.positions[id].online);}
   }
   for(const p of g.positions){assert.equal(p.at===null,!!p.trip);if(p.trip){travel++;assert.ok(!p.available&&!p.online);}}
   if(w.people.some(p=>residentDistrict(g,p.id)==='campus')&&w.people.some(p=>residentDistrict(g,p.id)==='riverside'))both++;
  }
  const record=townRecord(w);assert.deepEqual(replayTown(record),w);
  assert.throws(()=>replayTown(JSON.stringify({...JSON.parse(record),geographyVersion:'wrong'})));
 }
 assert.ok(travel>0&&contacts>0&&remote>0&&both>0);
 assert.equal(createTown(defaults,CURATED_MODEL).geography,undefined);
});

test('persistent groups and independent invitation reservations',()=>{
 const g=createGeography();
 assert.equal(g.socialGroups.filter(x=>x.kind==='community').flatMap(x=>x.members).length,32);
 assert.ok(scheduledGroup(g,0,10)?.members.includes(0));
 assert.equal(invite(g,0,1,1,2,'riverside:2',false).status,'declined');
 assert.equal(invitationFor(g,0,2),undefined);
 assert.equal(invite(g,0,1,1,2,'riverside:2',true).status,'accepted');
 assert.equal(invite(g,1,2,1,2,'campus:2',true),null);
 assert.equal(invitationFor(g,0,2),invitationFor(g,1,2));
});
test('arranged encounters are conditional, not guaranteed; every recorded contact has a channel',()=>{
 let met=0,missed=0,declined=0,remote=0;
 let w=createTown(defaults,CONNECTED_MODEL);
 assert.equal(w.config.castArtVersion,CAST_ART_REVISED);
 for(let n=0;n<300;n++){
  w=advanceTown(w);const g=w.geography;
  const recent=g.invitations.filter(i=>i.due===w.tick);
  for(const i of recent){
   assert.notEqual(i.status,'accepted');
   if(i.status==='met'){met++;assert.ok(g.contacts.some(c=>c.place===i.site&&c.channel==='in-person'&&c.people.includes(i.from)&&c.people.includes(i.to)));}
   if(i.status==='missed')missed++;if(i.status==='declined')declined++;
  }
  for(const c of g.contacts){
   if(c.channel==='online')remote++;
   assert.ok(w.events.some(e=>e.tick===w.tick&&e.kind==='contact'&&e.private&&c.people.every(id=>e.people.includes(id))));
  }
 }
 assert.ok(met>0&&missed>0&&declined>0&&remote>0);
 assert.deepEqual(replayTown(townRecord(w)),w);
});
