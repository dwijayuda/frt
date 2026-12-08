import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CALENDAR_MODEL,advanceTown,changeTownSchedule,createTown,defaults,townRecord} from '../src/town.ts';
import {advanceChronicle,appendChronicle,authorized,captureIn,chronicleConnections,forkChronicle,inspectChronicle,loadChronicle,newChronicle,queryChronicle,recordChronicleChange,runChronicle} from '../src/town-chronicle.ts';

test('calendar appointments reserve actual slots and record birthdays and private attendance',()=>{
  const world=createTown(defaults,CALENDAR_MODEL);
  const run=runChronicle(world,{tick:18});
  assert.equal(world.people[0].age,27);
  assert.equal(run.world.people[0].age,28);
  assert.equal(run.history.events.find(row=>row.event.kind==='birthday'&&row.event.people.includes(0)).event.tick,5);
  const days=run.history.events.filter(row=>row.event.kind==='appointment'&&row.event.people.includes(0));
  assert.deepEqual(days.map(row=>row.event.tick),[6,18]);
  assert.equal(days.every(row=>!authorized(row,'observer')&&!authorized(row,'resident',1)&&authorized(row,'resident',0)),true);
  const mid=runChronicle(world,{tick:7}).world;
  assert.equal(mid.geography.positions[0].at,'campus:4');
  assert.equal(mid.geography.positions[0].available,false);
  assert.ok(mid.geography.contacts.every(row=>!row.people.includes(0)));
  assert.equal(queryChronicle(run.history,{view:'observer',until:4,kind:'birthday',person:0}).length,0);
  assert.equal(queryChronicle(run.history,{view:'observer',until:18,kind:'appointment'}).length,0);
  assert.ok(queryChronicle(run.history,{view:'resident',resident:0,until:18,kind:'appointment'}).length>0);
  const own=queryChronicle(run.history,{view:'resident',resident:0,until:18});
  assert.ok(own.every(item=>!item.placeId?.includes(':home:')));
});

test('scheduled revisions serialize, seeded batches and checkpoints preserve the complete replay',()=>{
  let initial=createTown(defaults,CALENDAR_MODEL);
  initial=changeTownSchedule(initial,{at:0,resident:0,id:'book-review',start:10});
  initial=changeTownSchedule(initial,{at:0,resident:0,id:'terrace-check',start:null});
  const run=runChronicle(initial,{tick:270});
  const loaded=loadChronicle(townRecord(run.world));
  assert.deepEqual(loaded.world,run.world);
  assert.ok(loaded.history.events.some(row=>row.event.kind==='appointment-revision'));
  assert.ok(loaded.history.events.some(row=>row.event.kind==='appointment'&&row.event.tick===10));
  assert.ok(!loaded.history.events.some(row=>row.event.kind==='appointment'&&row.event.tick===18));
  const old=inspectChronicle(loaded.world,loaded.history,262);
  assert.equal(old.tick,262);
  assert.deepEqual(runChronicle(old,{tick:270}).world,loaded.world);
  const branch=forkChronicle(loaded.history,old.tick);
  assert.ok(branch.events.length<loaded.history.events.length);
  assert.ok(branch.events.every(row=>row.event.tick<=old.tick));
  for(let tick=1;tick<=12;tick++)initial=advanceTown(initial);
  assert.deepEqual(initial,inspectChronicle(loaded.world,loaded.history,12));
  assert.throws(()=>inspectChronicle(loaded.world,loaded.history,271));
});

test('advance-to-event stops only on events authorized to its audience',()=>{
  const w=createTown(defaults,CALENDAR_MODEL);
  assert.equal(runChronicle(w,{tick:20,event:{kind:'appointment',view:'observer'}}).world.tick,20);
  assert.equal(runChronicle(w,{tick:20,event:{kind:'appointment',view:'resident',resident:1}}).world.tick,20);
  const own=runChronicle(w,{tick:20,event:{kind:'appointment',view:'resident',resident:0}});
  assert.equal(own.matched,true);
  assert.equal(own.world.tick,6);
});

test('interactive, worker and fork archive ownership preserve exact replay without future events',()=>{
 let world=createTown(defaults,CALENDAR_MODEL);
 const history=newChronicle(world);
 for(let i=0;i<8;i++)world=advanceChronicle(world,history);
 const batch=runChronicle(world,{tick:280});
 appendChronicle(history,batch.history,world.tick,batch.world.tick);
 world=batch.world;
 const loaded=loadChronicle(townRecord(world));
 assert.deepEqual(history,loaded.history);
 const past=inspectChronicle(world,history,12);
 const fork=forkChronicle(history,past.tick);
 const originalCount=history.events.length;
 assert.ok(fork.events.every(e=>e.event.tick<=past.tick));
 assert.ok(queryChronicle(history,{view:'observer',until:past.tick}).every(e=>e.event.tick<=past.tick));
 const next=advanceChronicle(past,fork);
 assert.equal(next.tick,13);
 assert.equal(history.events.length,originalCount);
 assert.deepEqual(fork,loadChronicle(townRecord(next)).history);
 assert.throws(()=>appendChronicle(history,batch.history,8,280),/branch mismatch/);
 assert.equal(history.events.length,originalCount);
 const privateEvents=queryChronicle(history,{view:'resident',resident:0,kind:'appointment',until:280});
 assert.ok(privateEvents.length>0);
 assert.equal(queryChronicle(history,{view:'observer',kind:'appointment',until:280}).length,0);
});

test('archive cursor seek preserves pages, directional audience and public-place limits',()=>{
 const run=runChronicle(createTown(defaults,CALENDAR_MODEL),{tick:150});
 const history=run.history;
 const query={view:'observer',until:150,limit:40};
 const page1=queryChronicle(history,query);
 const page2=queryChronicle(history,{...query,before:page1.at(-1).id});
 assert.deepEqual([...page1,...page2],queryChronicle(history,{...query,limit:80}));
 const privateRow=history.events.find(row=>row.event.kind==='appointment'&&row.event.people.includes(0));
 assert.ok(privateRow);
 assert.deepEqual(queryChronicle(history,{...query,before:privateRow.id}),[]);
 assert.deepEqual(queryChronicle(history,{...query,before:'999999.0'}),[]);
 assert.deepEqual(queryChronicle(history,{...query,before:page1[0].id,until:page1[0].event.tick-1}),[]);
 const privatePlace=history.events.find(row=>row.placeId?.includes(':home:'));
 assert.ok(privatePlace);
 assert.deepEqual(queryChronicle(history,{view:'resident',resident:privatePlace.event.people[0],until:150,placeId:privatePlace.placeId}),[]);
 for(const view of ['observer','resident']){
  for(const person of [0,1,6]){
   const expected=new Set(queryChronicle(history,{view,resident:view==='resident'?person:undefined,person,until:150,limit:Infinity}).flatMap(row=>row.event.people).filter(id=>id!==person));
   assert.deepEqual(new Set(chronicleConnections(history,view,person,150,32)),expected);
  }
 }
 const own=queryChronicle(history,{view:'resident',resident:0,until:150,kind:'appointment'});
 assert.ok(own.length>0);
 assert.ok(own.every(row=>!row.placeId||!row.placeId.includes(':home:')));
});

test('same-slot schedule edits at a checkpoint replay without crossing repeated forks',()=>{
  const initial=createTown(defaults,CALENDAR_MODEL);
  const {world:boundary,history:delta}=runChronicle(initial,{tick:256});
  const history=newChronicle(initial);
  appendChronicle(history,delta,0,256);
  const keptOriginal=forkChronicle(history,256);
  const first=changeTownSchedule(boundary,{at:256,resident:0,id:'terrace-check',start:262},captureIn(history));
  recordChronicleChange(history,first);
  const second=changeTownSchedule(first,{at:256,resident:0,id:'terrace-check',start:null},captureIn(history));
  recordChronicleChange(history,second);
  const changes=history.events.filter(row=>row.event.tick===256&&row.event.kind==='appointment-revision');
  assert.equal(changes.length,2);
  assert.notEqual(changes[0].id,changes[1].id);
  assert.deepEqual(history,loadChronicle(townRecord(second)).history);
  assert.deepEqual(keptOriginal,loadChronicle(townRecord(boundary)).history);
  const past=inspectChronicle(second,history,255);
  const earlier=forkChronicle(history,255);
  const replayed=advanceChronicle(past,earlier);
  assert.deepEqual(replayed,boundary);
  assert.equal(queryChronicle(earlier,{view:'resident',resident:0,until:256,kind:'appointment-revision'}).length,0);
  assert.equal(queryChronicle(history,{view:'resident',resident:1,until:256,kind:'appointment-revision'}).length,0);
});

test('mutual private interest grants neither participant knowledge of the other direction',()=>{
  const {history}=runChronicle(createTown({...defaults,seed:73},CALENDAR_MODEL),{tick:160});
  const [mutual]=queryChronicle(history,{view:'researcher',kind:'mutual',until:160});
  assert.ok(mutual);
  const [a,b]=mutual.event.people,until=mutual.event.tick;
  const pair={person:a,counterpart:b,until};
  const research=queryChronicle(history,{...pair,view:'researcher',kind:'interest'});
  assert.equal(research.length,2);
  for(const resident of [a,b]){
    const own=queryChronicle(history,{...pair,view:'resident',resident,kind:'interest'});
    assert.deepEqual(own.map(row=>row.id),research.filter(row=>row.event.people[0]===resident).map(row=>row.id));
    assert.deepEqual(queryChronicle(history,{...pair,view:'resident',resident,kind:'mutual'}),[]);
  }
  assert.deepEqual(queryChronicle(history,{...pair,view:'observer',kind:'interest'}),[]);
  assert.deepEqual(queryChronicle(history,{...pair,view:'observer',kind:'mutual'}),[]);
});
