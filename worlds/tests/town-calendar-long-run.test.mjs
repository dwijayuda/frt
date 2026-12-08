import {test} from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createTown,defaults,CALENDAR_MODEL,townRecord,townLimit} from '../src/town.ts';
import {calendarAt,dateKey,calendarTick} from '../src/town-calendar.ts';
import {chronicleConnections,inspectChronicle,loadChronicle,queryChronicle,runChronicle} from '../src/town-chronicle.ts';

const elapsed=start=>Math.round((performance.now()-start)*100)/100;
// JSON array punctuation and one entry at a time, to avoid allocating a
// second full archive as a single diagnostic string.
const bytes=rows=>2+Math.max(0,rows.length-1)+rows.reduce((sum,row)=>sum+Buffer.byteLength(JSON.stringify(row)),0);

function measureRetrieval(history,target){
 const until=target-364;
 const queryStart=performance.now();
 const oldEvents=queryChronicle(history,{view:'observer',from:0,until,limit:40});
 const oldQueryMs=elapsed(queryStart);
 assert.equal(oldEvents.length,40);
 const pageStart=performance.now();
 const page=queryChronicle(history,{view:'observer',until,before:oldEvents.at(-1).id,limit:40});
 const pageMs=elapsed(pageStart);
 assert.equal(page.length,40);
 assert.notEqual(page[0].id,oldEvents[0].id);
 const connectionStart=performance.now();
 const connections=chronicleConnections(history,'observer',0,until,32);
 const connectionMs=elapsed(connectionStart);
 assert.ok(connections.length>0);
 return {oldQueryMs,pageMs,connectionMs};
}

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
 const retrieval=measureRetrieval(history,calendarTick({year:2029,month:2,day:28},3));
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
 console.log('STAGE3_BENCHMARK '+JSON.stringify({seed:73,population:32,horizonYears:5,target,date:dateKey(calendarAt(target).date),runtimeMs,peakRssKiB,archiveBytes,checkpointBytes,eventCount:history.events.length,checkpointCount:history.checkpoints.length,saveBytes:Buffer.byteLength(record),saveMs,loadMs,...retrieval,historicalMs,processPeakRssKiB:process.resourceUsage().maxRSS}));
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
 const saveStart=performance.now();
 const record=townRecord(world);
 const saveMs=elapsed(saveStart);
 const retrieval=measureRetrieval(history,target);
 const historicalStart=performance.now();
 const historical=inspectChronicle(world,history,target-16);
 const historicalMs=elapsed(historicalStart);
 assert.equal(historical.tick,target-16);
 const loadStart=performance.now();
 const restored=loadChronicle(record);
 const loadMs=elapsed(loadStart);
 assert.deepEqual(restored.world,world);
 assert.deepEqual(restored.history.events,history.events);
 console.log('STAGE3_BENCHMARK '+JSON.stringify({seed:73,population:32,horizonYears:1,target,date:dateKey(calendarAt(target).date),runtimeMs,peakRssKiB,archiveBytes:bytes(history.events),checkpointBytes:bytes(history.checkpoints),eventCount:history.events.length,checkpointCount:history.checkpoints.length,saveBytes:Buffer.byteLength(record),saveMs,loadMs,...retrieval,historicalMs,processPeakRssKiB:process.resourceUsage().maxRSS}));
});
