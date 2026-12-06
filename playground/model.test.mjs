import {test} from "node:test";
import assert from "node:assert/strict";
import {latentInterval,pairedRange,pairedCells,strictChoice,decodeEvaluator,trace,reportDistance,decentralized,bayesMass,formationMass,mixtureMoments,mixtureContrast,reciprocalMass,selectedMass,anchoredCandidates,attributeChoice,ordinaryChoiceMass} from "./models.mjs";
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


test("probabilistic preference fixture from Lean",()=>{
  assert.ok(process.env.FRT_PROBABILISTIC_FIXTURES,"Lean fixture required");
  const f=JSON.parse(process.env.FRT_PROBABILISTIC_FIXTURES);
  const paths=[[true,true,false],[false,true,true]];
  assert.deepEqual(paths.map(x=>bayesMass(x)),f.beliefs);
  assert.deepEqual(paths.map(x=>formationMass(x)),f.evaluators);
  assert.deepEqual(paths.map(x=>formationMass(x)[0]),f.reported_true);
  assert.deepEqual([[],[true],[true,false]].map(s=>8*(formationMass([false,true,...s])[0]-formationMass([true,false,...s])[0])),f.lag_gap_mass);
});
test("heterogeneous and reciprocal fixture from Lean",()=>{
  assert.ok(process.env.FRT_HETEROGENEOUS_FIXTURES,"Lean fixture required");
  const f=JSON.parse(process.env.FRT_HETEROGENEOUS_FIXTURES),w=[0,1,0,0];
  assert.deepEqual(mixtureMoments(1,1,1,3,4),f.moments);
  assert.deepEqual(reciprocalMass(w,1,1,1,1),f.balanced);
  assert.deepEqual(reciprocalMass(w,2,1,1,3),f.asymmetric);
  assert.deepEqual(reciprocalMass(w,1,0,1,0),f.swap);
  assert.deepEqual(reciprocalMass(w,1,1,1,1,[true,false]),f.refusal);
  assert.deepEqual(reciprocalMass(f.refusal,1,1,1,1),f.two_round);
  const s=selectedMass([0,0,1,1],[true,true],x=>x,x=>x);
  assert.deepEqual([s[3],s[2],1-s[2]],f.selected);
});
test("independent coin enumeration verifies exact reciprocal mass",()=>{
  const states=[[false,false],[false,true],[true,false],[true,true]];
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(let d=0;d<3;d++){
    if((a+b)*(c+d)===0)continue;
    for(let i=0;i<4;i++){
      const w=[0,0,0,0];w[i]=1;
      const result=[0,0,0,0],[x,y]=states[i];
      for(const ca of [false,true])for(const cb of [false,true]){
        const n=2*Number(ca?y:x)+Number(cb?x:y);
        result[n]+=(ca?a:b)*(cb?c:d);
      }
      assert.deepEqual(reciprocalMass(w,a,b,c,d),result);
      assert.deepEqual(reciprocalMass(w,a,b,c,d,[false,true]),w.map(v=>v*(a+b)*(c+d)));
    }
  }
});
test("mixture determinant, drift example and zero initial contrast",()=>{
  const m=[0,1,2].map(k=>mixtureContrast(.2,.8,.5,.8,k));
  assert.ok(m[0]*m[2]>m[1]**2);
  for(let k=0;k<3;k++){
    const x=mixtureContrast(.5,.5,.5,.8,k),y=mixtureContrast(.6,.6,.5,[5/9,25/36,125/144][k],k);
    assert.ok(Math.abs(x-y)<1e-12);
  }
  assert.equal(mixtureContrast(0,0,.5,.8,0),0);
});

test("multidimensional choices and anchored candidate sets match Lean", () => {
  assert.ok(process.env.FRT_ATTRIBUTES_FIXTURES, "Lean fixture required");
  const f = JSON.parse(process.env.FRT_ATTRIBUTES_FIXTURES);
  for (const row of f.menus) {
    const comparisons = row.menus.map(([u, [v, left]]) => [u, v, left]);
    assert.deepEqual(anchoredCandidates(f.total, comparisons), row.candidates);
  }
  const worlds = [[[1, 1], [1, 1]], [[2, 1], [1, 1]], [[1, 1], [2, 1]], [[1, 1], [1, 1]]];
  const labels = f.scores.map(([a, b]) => a === b ? "Tie" : a > b ? "Bundle A" : "Bundle B");
  assert.deepEqual(worlds.map(([weights, gains]) => attributeChoice(weights, gains)), labels);
  for (const row of f.recall) assert.equal(ordinaryChoiceMass(row.path, 2, 3, [1, 1]), row.mass);
});

test("the communication interface matches all 512 Lean cases and both evolving paths", async () => {
  const {communicationEvidence, traceCommunication, consistentCommunicationWorlds} =
    await import("./communication.mjs");
  const f = JSON.parse(process.env.FRT_COMMUNICATION_FIXTURES);
  assert.equal(f.rows.length, 16);
  for (const sample of f.rows) {
    const results = [];
    const values = [false, true];
    for (const channel of ["text", "inPerson"]) {
      for (const sent of values) for (const reply of values)
        for (const share of values) for (const inScope of values) {
          results.push(communicationEvidence(sample.bits,
            {topic: 7, parent: 3, channel, sent, reply, share, inScope}));
        }
    }
    assert.deepEqual(results, sample.observations);
  }
  const turns = [
    {topic: 0, parent: null, channel: "text", sent: true, reply: true, share: false, inScope: true},
    {topic: 1, parent: 0, channel: "text", sent: true, reply: true, share: true, inScope: true},
    {topic: 2, parent: 1, channel: "inPerson", sent: true, reply: false, share: false, inScope: false},
  ];
  assert.deepEqual([0, 1].map(m => traceCommunication(turns, m).events), f.runs);
  assert.equal(consistentCommunicationWorlds(turns, f.runs[0]), 18);
});

test("release graph, provenance, and allocation agree with the Lean fixture", async () => {
  const {visibleLinks, evidenceFlags, evidenceMass, consumeOffers} = await import("./release-models.mjs");
  const fixture = JSON.parse(process.env.FRT_COMMUNICATION_RELEASE_FIXTURES);
  const ids = [0, 1, 2, 3];
  const proposed = ids.flatMap(parent => ids.map(child => ({parent, child})));
  for (const row of fixture.graphs) assert.deepEqual(visibleLinks(row.visible, proposed), row.links);
  for (const row of fixture.provenance) {
    const flags = evidenceFlags([0, 1], row.copies);
    assert.deepEqual(flags, row.flags);
    assert.deepEqual(evidenceMass(flags).map(Number), row.mass);
  }
  const offers = [[0, 1, 0], [0, 2, 0], [1, 3, 0]];
  for (const row of fixture.scheduling) {
    const granted = (agent, left, right) => !(row.withdraw && agent === 2 && left === 0 && right === 2);
    const actual = consumeOffers(row.order.map(i => offers[i]), [1, 1, 1, 1],
      [!row.leave, true, true, true], granted);
    assert.deepEqual(actual, {accepted: row.accepted, remaining: row.remaining});
  }
});
