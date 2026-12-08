import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drainChronicle,CHUNK_EVENTS} from '../src/town-history-transfer.ts';

for(const [events,checkpoints] of [[0,0],[0,3],[1,0],[4095,1],[4096,2],[4097,4],[8192,3],[8193,1]]){
 test('owned archive drain preserves ordered records and releases references: '+events+'/'+checkpoints,()=>{
   const original={events:Array.from({length:events},(_,i)=>({id:String(i),event:{tick:i,people:[0,1]},audience:i%2?'public':[0]})),
     checkpoints:Array.from({length:checkpoints},(_,i)=>({tick:i*256,world:{tick:i*256}}))};
   const expected=structuredClone(original);
   const drain=drainChronicle(original),received={events:[],checkpoints:[]};
   let chunk,count=0;
   while((chunk=drain.next())!==undefined){
     count++;
     assert.ok(chunk.events.length<=CHUNK_EVENTS);
     assert.ok(chunk.checkpoints.length<=1);
     received.events.push(...structuredClone(chunk.events));
     received.checkpoints.push(...structuredClone(chunk.checkpoints));
     assert.equal(original.events.length,events-received.events.length);
     assert.equal(original.checkpoints.length,checkpoints-received.checkpoints.length);
   }
   assert.equal(count,Math.max(Math.ceil(events/CHUNK_EVENTS),checkpoints));
   assert.deepEqual(received,expected);
   assert.deepEqual(original,{events:[],checkpoints:[]});
   assert.equal(drain.next(),undefined);
 });
}
