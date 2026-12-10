import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceTownOwned, createTown, defaults, GENERATIONS_MODEL, replayTown, townLimit, townRecord } from '../src/town.ts';
import { captureIn, inspectChronicle, loadChronicle, newChronicle, queryChronicle } from '../src/town-chronicle.ts';
import { calendarAt } from '../src/town-calendar.ts';
import { onRegionalRail, regionalPlaces, route, openAt } from '../src/town-geography.ts';
import { careConstraints, courseTrace, priorityCycle, projectProfiles } from '../src/town-life-trace.ts';
import { townFollowScene } from '../src/town-scene-registry.ts';
import { characterPilot, wearsPilotPin } from '../experiments/town-presenter/character-pilot.ts';

const create = (seed=73) => createTown({ ...defaults, seed }, GENERATIONS_MODEL);
function to(w,tick,archive=newChronicle(w)) {
  while(w.tick<tick)advanceTownOwned(w,captureIn(archive));
  return archive;
}

test('actual rail travel persists across slots and stages arrival only after crossing', () => {
  const w=create();
  const from=regionalPlaces.station.id, toBay=regionalPlaces.bay.id;
  assert.equal(route(from,toBay,true).duration,7);
  const archive=to(w,1);
  assert.equal(w.geography.positions[0].at,from);
  assert.equal(townFollowScene(w.geography,0).scene.id,'station');
  to(w,2,archive);
  assert.equal(w.geography.positions[0].at,null);
  assert.equal(w.geography.positions[0].trip.remaining,3);
  assert.ok(onRegionalRail(w.geography,0));
  assert.equal(townFollowScene(w.geography,0).scene.id,'train');
  assert.equal(w.life.careers[0].home,'riverside:home:0');
  to(w,3,archive);
  assert.equal(townFollowScene(w.geography,0).scene.id,'bay');
  assert.equal(w.geography.positions[0].at,toBay);
  assert.equal(w.life.careers[0].rides,1);
  assert.deepEqual(queryChronicle(archive,{view:'observer',until:3,person:0,kindPrefix:'life-'}).map(row=>row.event.kind),
    ['life-journey-arrival','life-departure']);
  assert.equal(townFollowScene(inspectChronicle(w,archive,2).geography,0).scene.id,'train');
});

test('resident, commuter, returnee, and nonparticipant take distinct feasible options', () => {
  const stay=create(13);
  const regionalHistory=to(stay,30);
  const career=stay.life.careers[0];
  assert.equal(career.home,regionalPlaces.lodging.id);
  assert.ok(career.relocated>=career.arrived);
  assert.ok(career.paidShifts>0);
  const market=queryChronicle(regionalHistory,{view:'observer',until:30,kind:'life-market',person:0});
  assert.ok(market.some(row=>row.placeId===regionalPlaces.market.id&&openAt(row.placeId,row.event.tick)));
  const before=inspectChronicle(stay,regionalHistory,3);
  assert.equal(before.life.careers[0].relocated,undefined);
  const commuter=stay.life.careers[1];
  assert.equal(commuter.relocated,undefined);
  assert.ok(commuter.paidShifts>0&&commuter.returned>commuter.arrived);
  const returnee=create();
  to(returnee,14);
  assert.equal(returnee.life.careers[0].home,'riverside:home:0');
  assert.ok(returnee.life.careers[0].localProjects>0);
  const decline=create(42);
  to(decline,14);
  assert.equal(decline.life.careers[0].rides,0);
  assert.equal(decline.life.careers[0].relocated,undefined);
});

test('the market journal distinguishes the visit from the completed return', () => {
  const w=create();
  const archive=to(w,60);
  const lifeEntries=(from,until)=>queryChronicle(archive,{view:'resident',resident:0,from,until,kindPrefix:'life-'});
  const visit=lifeEntries(60,60).find(row=>row.event.kind==='life-long-distance-visit');
  assert.equal(w.geography.positions[0].at,regionalPlaces.market.id);
  assert.equal(w.life.careers[0].stage,'return');
  assert.equal(visit?.placeId,regionalPlaces.market.id);
  assert.match(visit?.event.text??'',/the return journey is still ahead/i);
  to(w,62,archive);
  assert.ok(!lifeEntries(60,62).some(row=>row.event.kind==='life-return'));
  to(w,63,archive);
  assert.equal(w.geography.positions[0].at,regionalPlaces.station.id);
  assert.equal(w.life.careers[0].home,'riverside:home:0');
  assert.equal(lifeEntries(60,63).find(row=>row.event.kind==='life-return')?.event.tick,63);
  const loaded=loadChronicle(townRecord(w));
  assert.deepEqual(loaded.history.events,archive.events);
});

test('remembered practice never restores the shared grant and solo capacity travels home', () => {
  const w=create();
  to(w,5);
  assert.deepEqual(courseTrace(w.life,0),{proposed:'print',result:'print',scope:true,independent:false,projects:['00','10']});
  to(w,13);
  assert.deepEqual(courseTrace(w.life,0),{proposed:'print',result:null,scope:false,independent:true,projects:['00','01']});
  assert.deepEqual(projectProfiles([true,true],1),['00','10','01']);
  assert.deepEqual(projectProfiles([true,true],2),['00','10','01','11']);
  assert.ok(priorityCycle([['time','pay'],['pay','study'],['study','time']]));
  assert.ok(!priorityCycle([['time','pay'],['study','time']]));
  assert.deepEqual(careConstraints([
    {cost:3,feasible:true,offered:true,accepted:true},
    {cost:1,feasible:false,offered:true,accepted:false},
  ]),{lower:3,upper:4,consistent:true});
  assert.equal(careConstraints([
    {cost:3,feasible:true,offered:true,accepted:true},
    {cost:1,feasible:true,offered:true,accepted:false},
  ]).consistent,false);
});

test('the visual pilot uses dated work and addressed encounters without changing the replay', () => {
  const w=create();
  const archive=to(w,5);
  assert.equal(characterPilot(w,archive,0)?.art,'proof');
  assert.equal(wearsPilotPin(w,0),false);
  to(w,13,archive);
  assert.equal(characterPilot(w,archive,0)?.art,'print');
  assert.equal(w.life.careers[0].scope,false);
  assert.equal(wearsPilotPin(w,0),true);
  assert.equal(characterPilot(w,archive,16)?.caption,'I like the teal pin on Rina.');
  assert.equal(characterPilot(w,archive,6),undefined);
  assert.equal(characterPilot(w,archive,16)?.art,'pin');
  const publicArchive={...archive,events:archive.events.filter(row=>row.audience==='public')};
  assert.equal(characterPilot(w,publicArchive,16),undefined);
  to(w,20,archive);
  assert.equal(wearsPilotPin(w,0),false);
  assert.equal(characterPilot(w,archive,6)?.caption,'I prefer Rina’s usual look.');
  assert.equal(characterPilot(w,archive,10),undefined);
  const past=inspectChronicle(w,archive,12);
  assert.equal(wearsPilotPin(past,0),false);
  assert.equal(characterPilot(past,archive,16),undefined);
  const {world,history}=loadChronicle(townRecord(w));
  assert.deepEqual(world,w);
  assert.deepEqual(characterPilot(world,history,6),characterPilot(w,archive,6));
});

test('bereavement archives a stable identity and closes the support scope without public health disclosure', () => {
  const w=create();
  const archive=to(w,10);
  const elderId=w.life.elder.id;
  assert.equal(w.geography.positions[21].at,regionalPlaces.care.id);
  assert.deepEqual(townFollowScene(w.geography,21),{kind:'private'});
  const visits=queryChronicle(archive,{view:'resident',resident:21,until:10,kind:'life-elder-care'});
  assert.equal(visits[0].placeId,regionalPlaces.care.id);
  assert.equal(queryChronicle(archive,{view:'observer',until:10,kind:'life-elder-care'}).length,0);
  to(w,96,archive);
  assert.equal(w.life.elder.died,undefined);
  to(w,112,archive);
  assert.equal(w.life.elder.id,elderId);
  assert.equal(w.life.elder.died,97);
  assert.equal(w.life.elder.coverage,'closed');
  assert.equal(queryChronicle(archive,{view:'resident',resident:21,until:112,kind:'life-bereavement'}).length,1);
  assert.equal(queryChronicle(archive,{view:'resident',resident:0,until:112,kind:'life-bereavement'}).length,0);
  assert.ok(queryChronicle(archive,{view:'resident',resident:21,until:112,kind:'life-elder-care'}).every(row=>row.event.tick<97));
  assert.deepEqual(loadChronicle(townRecord(w)).world,w);
  assert.throws(()=>replayTown(townRecord(w).replace('town-life-course-v1','unknown')),/Unsupported life-course version/);
});

test('adulthood retires dependent care and keeps parentage and identity outside the established adult matching pool', () => {
  const w=create();
  w.tick=18*365*4;
  advanceTownOwned(w);
  const sol=w.families.children[0];
  const grown=w.life.descendants[sol.id];
  assert.equal(grown.id,sol.id);
  assert.equal(grown.slot,32);
  assert.deepEqual(grown.parents,sol.parents);
  assert.equal(sol.coverage,'ended');
  assert.equal(sol.caregiver,undefined);
  assert.equal(w.people.length,32);
  assert.ok(!Object.values(w.families.assignments).some(assignment=>assignment.child===sol.id));
  assert.ok(!w.geography.contacts.some(contact=>contact.people.includes(grown.slot)));
  assert.ok(w.geography.positions[grown.slot]);
  assert.equal(calendarAt(townLimit(GENERATIONS_MODEL)).date.year,2058);
});
