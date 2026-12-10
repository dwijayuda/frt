import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { GENERATIONS_MODEL, advanceTownOwned, createTown, defaults, replayTown, townLimit, townRecord } from '../../src/town.ts';
import { route, regionalPlaces, familyPlaces, institutionPlaces, places } from '../../src/town-geography.ts';

const output = resolve(process.argv[2] ?? '../stage36g/evidence/stage7');
await mkdir(output, { recursive: true });
function fingerprint() {
  const hash = createHash('sha256');
  let events = 0;
  return {
    capture(event, audience, placeId) {
      events++;
      hash.update(JSON.stringify([event, audience, placeId]) + '\n');
    },
    finish: () => ({ events, sha256: hash.digest('hex') }),
  };
}
const paths = [...places, ...Object.values(institutionPlaces), ...Object.values(familyPlaces), ...Object.values(regionalPlaces)];
const endpoints = Object.values(regionalPlaces);
const measureRoutes = () => {
  const start = performance.now();
  let travel = 0;
  for (const place of paths) for (const endpoint of endpoints) travel += route(place.id,endpoint.id,true).duration;
  return { milliseconds: performance.now() - start, totalRouteUnits: travel, paths:paths.length * endpoints.length };
};
const graph = { places: paths.length, cold: measureRoutes(), warm: measureRoutes() };
assert.equal(graph.warm.totalRouteUnits, graph.cold.totalRouteUnits);

const results = [];
for (const [seed, tick] of [[73,townLimit(GENERATIONS_MODEL)],[13,112]]) {
  const world=createTown({ ...defaults, seed }, GENERATIONS_MODEL);
  const direct=fingerprint();
  const portraitReplays=[];
  const started=performance.now();
  let maximumRss=process.memoryUsage().rss;
  while(world.tick<tick) {
    advanceTownOwned(world,direct.capture);
    if(world.tick%256===0)maximumRss=Math.max(maximumRss,process.memoryUsage().rss);
    if(seed===73&&(world.tick===16060||world.tick===16061)) {
      portraitReplays.push({tick:world.tick,record:townRecord(world)});
    }
  }
  const forwardMs=performance.now()-started;
  const source=townRecord(world);
  const replay=fingerprint();
  const replayStart=performance.now();
  const restored=replayTown(source,replay.capture);
  const replayMs=performance.now()-replayStart;
  assert.deepEqual(restored,world);
  const receipt=direct.finish();
  assert.deepEqual(replay.finish(),receipt);
  const descendants=Object.values(world.life.descendants).map(({id,slot,reachedAdulthood,role,educationSlots,workSlots})=>
    ({id,slot,reachedAdulthood,role,educationSlots,workSlots}));
  if (seed===73) {
    assert.ok(descendants.length===2&&descendants.every(value=>value.workSlots>0));
    assert.equal(world.life.elder.died,97);
  } else assert.ok(world.life.careers[0].relocated!==undefined);
  results.push({seed,tick,...receipt,forwardMs,replayMs,maximumRss,saveBytes:Buffer.byteLength(source),
    adults:world.people.length,geographicPositions:world.geography.positions.length,descendants});
  await writeFile(resolve(output,`replay-seed-${seed}-slot-${tick}.json`),source);
  for(const portrait of portraitReplays) {
    await writeFile(resolve(output,`replay-seed-${seed}-slot-${portrait.tick}.json`),portrait.record);
  }
}
for(const [seed,ticks] of [[73,[1,2,3,5,10,13,17,60,63,97]],[13,[7,8]]]) {
  const w=createTown({...defaults,seed},GENERATIONS_MODEL);
  for(const tick of ticks) {
    while(w.tick<tick)advanceTownOwned(w);
    await writeFile(resolve(output,`replay-seed-${seed}-slot-${tick}.json`),townRecord(w));
  }
}
await writeFile(resolve(output,'benchmark.json'),JSON.stringify({ node:process.version,graph,results },null,2)+'\n');
console.log(JSON.stringify({graph,results}));
