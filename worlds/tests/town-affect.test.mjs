import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,townRecord,replayTown,EMOTIONAL_MODEL,MODEL} from '../src/town.ts';
import {affectDimensions,createAffect,separationAffect,decayAffect,eventAffect,requestsSupport,acceptsSupport,deliverSupport} from '../src/town-affect.ts';
import {ownAffect} from '../src/town-lifecycle.ts';
test('separation can produce simultaneous sadness and relief; decay is bounded and heterogeneous',()=>{
  const a=createAffect(.1,1),b=createAffect(.9,1);
  separationAffect(a,5,3,true);separationAffect(b,5,3,false);
  assert.ok(a.values.sadness>0&&a.values.relief>0);
  assert.ok(b.values.uncertainty>a.values.uncertainty);
  const initial=b.values.sadness;
  decayAffect(a);decayAffect(b);
  assert.ok(b.values.sadness>a.values.sadness&&b.values.sadness<initial);
  for(let i=0;i<100;i++){separationAffect(a,10,4,false);decayAffect(a);}
  assert.ok(affectDimensions.every(k=>a.values[k]>=0&&a.values[k]<=10));
});
test('refusal has directional appraisal and voluntary support does not imply romantic permission',()=>{
  const a=createAffect(.5,1),b=createAffect(.5,1);
  eventAffect([a,b],'refusal',[0,1]);
  assert.ok(a.values.sadness>0&&b.values.sadness===0);
  assert.ok(requestsSupport(a,0)&&!requestsSupport(a,1));
  assert.ok(!acceptsSupport(1,0,0)&&acceptsSupport(1,1,0));
  const sadness=a.values.sadness;
  deliverSupport(a,b,4,0,1);
  assert.ok(a.values.sadness<sadness);
  assert.equal(a.supportReceived,1);assert.equal(b.supportGiven,1);
});
test('v4 replay is exact and its affect layer does not change v3 behavioral state',()=>{
  const config={seed:74,population:32,policy:'mixed',access:'open',adaptation:true};
  let a=createTown(config,MODEL),b=createTown(config,EMOTIONAL_MODEL),off=createTown({...config,affectSupport:false},EMOTIONAL_MODEL);
  assert.equal(a.affect,undefined);
  for(let i=0;i<180;i++){
    a=advanceTown(a);b=advanceTown(b);off=advanceTown(off);
    const {affect,model,...core}=b;
    const {model:legacyModel,...legacyCore}=a;
    assert.deepEqual(core,legacyCore);
    assert.ok(affect.every(s=>affectDimensions.every(k=>s.values[k]>=0&&s.values[k]<=10)));
  }
  assert.ok(b.totals.separation>0);
  assert.deepEqual(replayTown(townRecord(b)),b);
  assert.deepEqual(replayTown(townRecord(off)),off);
  assert.equal(off.affect.reduce((s,p)=>s+p.supportReceived,0),0);
  assert.equal(b.affect.reduce((s,p)=>s+p.supportReceived,0),b.affect.reduce((s,p)=>s+p.supportGiven,0));
  assert.equal(ownAffect(b,0,'observer'),undefined);
  assert.equal(ownAffect(b,0,'resident',1),undefined);
  const view=ownAffect(b,0,'resident',0);view.values.calm=-1;
  assert.ok(b.affect[0].values.calm>=0);
});
