import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,replayTown,townRecord,EMOTIONAL_MODEL,SOCIAL_LIFE_MODEL} from '../src/town.ts';
import {createSocialLife,beginSocialSlot,rememberLoss,encounterSocial,markRenewal,finishSocialSlot,chooseSolitude} from '../src/town-social-life.ts';
import {ownSocialLife} from '../src/town-lifecycle.ts';
test('directed memories distinguish former partners and episodes, persist through renewal',()=>{
  const a=createSocialLife(),b=createSocialLife();
  rememberLoss(a,1,1,4,4,8,false,1);rememberLoss(b,0,1,4,1,2,true,1);
  assert.ok(a.losses[0].longing>b.losses[0].longing);
  assert.ok(b.losses[0].relief>a.losses[0].relief);
  rememberLoss(a,2,1,6,1,3,true,1);
  const unrelated=a.losses[1].longing;
  encounterSocial(a,1,8,1,true);
  assert.equal(a.losses[1].longing,unrelated);
  assert.equal(a.losses[0].lastEncounter,8);
  markRenewal(a,1,9);assert.equal(a.losses[0].renewedAt,9);
  assert.equal(a.losses[1].renewedAt,undefined);
  rememberLoss(a,1,2,12,1,3,false,1);
  assert.equal(a.losses.length,3);
  const old=a.losses[0].longing;
  encounterSocial(a,1,14,1,true);
  assert.equal(a.losses[0].longing,old);
});
test('unmet desired contact differs from choosing solitude',()=>{
  const a=createSocialLife(),b=createSocialLife();
  beginSocialSlot(a,.8,0,.9);beginSocialSlot(b,.8,1,.9);
  assert.ok(!chooseSolitude(a,1,0)&&chooseSolitude(b,1,0));
  b.chosenSolitude=true;
  finishSocialSlot(a);finishSocialSlot(b);
  assert.equal(a.gapSlots,1);assert.equal(b.gapSlots,0);assert.equal(b.solitudeSlots,1);
  assert.equal(b.contactGap,0);
});
test('v5 control preserves all v4 core and affect state across a known renewal and replay',()=>{
  const config={seed:74,population:32,policy:'mixed',access:'open',adaptation:true};
  let a=createTown(config,EMOTIONAL_MODEL),b=createTown(config,SOCIAL_LIFE_MODEL);
  for(let i=0;i<180;i++){
    a=advanceTown(a);b=advanceTown(b);
    const {socialLife,model,...core}=b;
    const {model:oldModel,...expected}=a;
    assert.deepEqual(core,expected);
  }
  assert.ok(b.socialLife.some(x=>x.losses.some(m=>m.renewedAt!==undefined)));
  assert.deepEqual(replayTown(townRecord(b)),b);
  assert.equal(ownSocialLife(b,0,'observer'),undefined);
  assert.equal(ownSocialLife(b,0,'resident',1),undefined);
  const copy=ownSocialLife(b,0,'resident',0);copy.contacts=-1;
  assert.ok(b.socialLife[0].contacts>=0);
});
test('optional quiet-time choice is reachable, versioned, and preserves mutual partner consistency',()=>{
  let w=createTown({seed:74,population:32,policy:'mixed',access:'open',adaptation:true,lifeChoices:true},SOCIAL_LIFE_MODEL);
  for(let i=0;i<120;i++){
    w=advanceTown(w);
    for(const p of w.people)if(p.partner!==null)assert.equal(w.people[p.partner].partner,p.id);
  }
  assert.ok(w.socialLife.some(s=>s.solitudeSlots>0));
  assert.deepEqual(replayTown(townRecord(w)),w);
});
