import {test} from "node:test";
import assert from "node:assert/strict";
import {latentInterval,pairedRange,pairedCells,strictChoice,decodeEvaluator,trace,reportDistance,decentralized} from "./models.mjs";
test("CO01 and all small paired lattices",()=>{
  assert.deepEqual(latentInterval(100,80,40,5),[35,65]);
  assert.throws(()=>latentInterval(5,6,1,0));
  for(let n=0;n<=12;n++)for(let p=0;p<=n;p++)for(let q=0;q<=n;q++){
    const r=pairedRange(n,p,q),actual=[];
    for(let k=r.lo;k<=r.hi;k++)actual.push(pairedCells(n,p,q,k).changed);
    assert.equal(Math.min(...actual),r.min);
    assert.equal(Math.max(...actual),r.max);
  }
});
test("both mechanisms agree on all finite input traces through length 8",()=>{
  for(let len=0;len<=8;len++)for(let mask=0;mask<2**len;mask++){
    const signals=Array.from({length:len},(_,i)=>Boolean(mask&(1<<i)));
    const a=trace(signals,"learn"),b=trace(signals,"transform");
    assert.deepEqual(a.map(x=>x.choice),b.map(x=>x.choice));
    assert.deepEqual(b.map(x=>x.choice),signals);
    assert.ok(a.every(x=>!x.anchor));
  }
});
test("decentralized information patterns",()=>{
  for(const a of [false,true])for(const b of [false,true])
    assert.equal(decentralized(a,b).successful>0,a&&b);
});
test("Lean-generated consolidation fixture",()=>{
  assert.ok(process.env.FRT_CONSOLIDATION_FIXTURES,"Lean fixture required");
  const f=JSON.parse(process.env.FRT_CONSOLIDATION_FIXTURES);
  const choices=[],decoded=[];
  for(const d of [false,true])for(const a of [false,true])for(let p=0;p<=10;p++)choices.push(strictChoice(d,a,10,p));
  for(const a of [false,true])for(let p=0;p<=10;p++)decoded.push(decodeEvaluator(a,10,p));
  assert.deepEqual(latentInterval(100,80,40,5),f.bounds);
  assert.deepEqual(choices,f.choices);
  assert.deepEqual(decoded,f.decoded);
});
test("Lean-generated paired dynamics fixture",()=>{
  assert.ok(process.env.FRT_PAIRED_FIXTURES,"Lean fixture required");
  const f=JSON.parse(process.env.FRT_PAIRED_FIXTURES),signals=[false,true,true,false];
  const a=trace(signals,"learn"),b=trace(signals,"transform");
  assert.deepEqual(a.map(x=>x.choice),f.choices_learning);
  assert.deepEqual(b.map(x=>x.choice),f.choices_transforming);
  assert.deepEqual(a.map(x=>x.anchor),f.anchor_learning);
  assert.deepEqual(b.map(x=>x.anchor),f.anchor_transforming);
  assert.deepEqual([[9,1],[6,4],[5,5]].map(([s,f])=>reportDistance(100,30,70,s,f)),f.calibration);
});
