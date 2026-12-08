import {test} from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createTown,defaults,CALENDAR_MODEL,townRecord,townLimit} from '../src/town.ts';
import {calendarAt,dateKey,calendarTick} from '../src/town-calendar.ts';
import {inspectChronicle,loadChronicle,queryChronicle,runChronicle} from '../src/town-chronicle.ts';

const elapsed=start=>Math.round((performance.now()-start)*100)/100;
const bytes=value=>Buffer.byteLength(JSON.stringify(value));

test('Stage 3 long-run evidence: five calendar years, 32 authored residents',()=>{
 const initial=createTown({...defaults,seed:73},CALENDAR_MODEL);
 const target=townLimit(CALENDAR_MODEL);
 const start=performance.now();
 const {world,history}=runChronicle(initial,{tick:target});
 const runtimeMs=elapsed(start);
 const peakRssKiB=process.resourceUsage().maxRSS;
 assert.equal(world.tick,target);
 assert.equal(world.people.length,32);
 assert.equal(dateKey(calendarAt(target).date),'2033-02-28');
 const saveStart=performance.now();
 const record=townRecord(world);
 const saveMs=elapsed(saveStart);
 const archiveBytes=bytes(history.events),checkpointBytes=bytes(history.checkpoints);
 const queryStart=performance.now();
 const oldEvents=queryChronicle(history,{view:'observer',from:0,until:calendarTick({year:2029,month:2,day:28}),limit:40});
 const queryMs=elapsed(queryStart);
 assert.ok(oldEvents.length>0);
 const historicalStart=performance.now();
 const historical=inspectChronicle(world,{events:history.events,checkpoints:[{tick:0,world:initial},...history.checkpoints]},target-16);
 const historicalMs=elapsed(historicalStart);
 assert.equal(historical.tick,target-16);
 assert.deepEqual(runChronicle(historical,{tick:target}).world,world);
 const loadStart=performance.now();
 const restored=loadChronicle(record);
 const loadMs=elapsed(loadStart);
 assert.deepEqual(restored.world,world);
 assert.deepEqual(restored.history.events,history.events);
 console.log('STAGE3_BENCHMARK '+JSON.stringify({seed:73,population:32,target,date:dateKey(calendarAt(target).date),runtimeMs,peakRssKiB,archiveBytes,checkpointBytes,eventCount:history.events.length,checkpointCount:history.checkpoints.length,saveBytes:Buffer.byteLength(record),saveMs,loadMs,queryMs,historicalMs,processPeakRssKiB:process.resourceUsage().maxRSS}));
 // These are measured admission blockers, not extrapolated timings.
 for(const population of [64,100,200]){
  assert.throws(()=>createTown({...defaults,population},CALENDAR_MODEL),/exactly 32 residents/);
  console.log('STAGE3_BENCHMARK '+JSON.stringify({population,horizonsYears:[1,5],status:'unsupported',reason:'Calendar model requires the 32 authored residents'}));
 }
});

test('Stage 3 long-run evidence: one calendar year, 32 authored residents',()=>{
 const initial=createTown({...defaults,seed:73},CALENDAR_MODEL);
 const target=calendarTick({year:2029,month:2,day:28},3);
 const start=performance.now();
 const {world,history}=runChronicle(initial,{tick:target});
 const runtimeMs=elapsed(start),peakRssKiB=process.resourceUsage().maxRSS;
 assert.equal(world.tick,target);
 const record=townRecord(world);
 const loadStart=performance.now();
 const restored=loadChronicle(record);
 const loadMs=elapsed(loadStart);
 assert.deepEqual(restored.world,world);
 assert.deepEqual(restored.history.events,history.events);
 console.log('STAGE3_BENCHMARK '+JSON.stringify({seed:73,population:32,horizonYears:1,target,date:dateKey(calendarAt(target).date),runtimeMs,peakRssKiB,archiveBytes:bytes(history.events),checkpointBytes:bytes(history.checkpoints),eventCount:history.events.length,checkpointCount:history.checkpoints.length,saveBytes:Buffer.byteLength(record),loadMs}));
});
