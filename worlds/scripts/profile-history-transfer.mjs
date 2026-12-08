import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createTown,defaults,CALENDAR_MODEL,townLimit,townRecord} from '../src/town.ts';
import {loadChronicle} from '../src/town-chronicle.ts';
import {drainChronicle,CHUNK_EVENTS} from '../src/town-history-transfer.ts';

const variant=process.argv[2];
if(!variant){
  // Independent processes avoid carrying GC/allocator state across modes.
  const run=mode=>{
    const result=spawnSync(process.execPath,['--expose-gc','--experimental-strip-types',
      fileURLToPath(import.meta.url),mode],{encoding:'utf8'});
    if(result.status!==0)throw Error(result.stderr||result.stdout||String(result.error));
    return JSON.parse(result.stdout);
  };
  const baseline=run('baseline'),candidate=run('drain');
  for(const key of ['chunks','events','checkpoints','eventHash','checkpointHash','worldHash']){
    assert.equal(candidate[key],baseline[key],key);
  }
  assert.equal(candidate.events,554884);
  console.log(JSON.stringify({baseline,candidate,
    scope:'Forced-GC worker-side heap proxy, no retained receiver; not browser or process peak'}));
}else{
  assert.ok(variant==='baseline'||variant==='drain');
  assert.equal(typeof global.gc,'function');
  const source=JSON.parse(townRecord(createTown(defaults,CALENDAR_MODEL)));
  source.tick=townLimit(CALENDAR_MODEL);
  const {world,history}=loadChronicle(JSON.stringify(source));
  let offset=0,cpOffset=0;
  const drain=variant==='drain'?drainChronicle(history):null;
  const next=()=> {
    if(drain)return drain.next();
    if(offset>=history.events.length&&cpOffset>=history.checkpoints.length)return undefined;
    const events=history.events.slice(offset,offset+CHUNK_EVENTS);
    const checkpoints=history.checkpoints.slice(cpOffset,cpOffset+1);
    offset+=events.length;cpOffset+=checkpoints.length;
    return {events,checkpoints};
  };
  const measurements=[];
  const sample=label=>{
    global.gc();
    measurements.push({label,heapUsed:process.memoryUsage().heapUsed,rss:process.memoryUsage().rss});
  };
  const eventHash=createHash('sha256'),checkpointHash=createHash('sha256');
  const start=performance.now();
  let chunks=0,events=0,checkpoints=0;
  sample('transfer-start');
  for(let row;(row=next())!==undefined;){
    const clone=structuredClone(row);
    chunks++;events+=clone.events.length;checkpoints+=clone.checkpoints.length;
    for(const event of clone.events)eventHash.update(JSON.stringify(event)+'\n');
    for(const cp of clone.checkpoints)checkpointHash.update(JSON.stringify(cp)+'\n');
    // Sample on the next iteration after this clone is no longer needed.
    if([1,68,135].includes(chunks))sample('after-'+chunks);
  }
  history.events.length=0;history.checkpoints.length=0;
  sample('done');
  console.log(JSON.stringify({variant,chunks,events,checkpoints,
    worldHash:createHash('sha256').update(JSON.stringify(world)).digest('hex'),
    eventHash:eventHash.digest('hex'),checkpointHash:checkpointHash.digest('hex'),
    measurements,elapsedMs:performance.now()-start}));
}
