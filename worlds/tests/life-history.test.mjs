import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startLife,currentLife,currentBranch,advanceLife,seekLife,switchLife,forkLife,replayLife,comparisonSummary,BRANCH_LIMIT} from '../src/life-history.ts';
test('rewinding and acting creates a separate counterfactual without destroying the original',()=>{
 let s=startLife();s=advanceLife(s,{kind:'meet',actor:'mira',target:'sol'});s=advanceLife(s,{kind:'form',actor:'mira',target:'sol'});
 const original=currentLife(s);s=seekLife(s,1);s=advanceLife(s,{kind:'work',actor:'mira'});
 assert.equal(s.branches.length,2);assert.equal(currentBranch(s).forkAt,1);
 assert.equal(comparisonSummary(currentLife(s)).active,0);
 assert.deepEqual(currentLife(switchLife(s,1)),original);
 assert.deepEqual(replayLife(currentBranch(s).inputs),currentLife(s));
});
test('invalid moves leave history unchanged and branch limits are explicit',()=>{
 let s=startLife();assert.throws(()=>advanceLife(s,{kind:'form',actor:'mira',target:'sol'}),/Meet/);
 assert.equal(s.branches.length,1);assert.equal(s.cursor,0);
 for(let i=1;i<BRANCH_LIMIT;i++)s=forkLife(s);
 assert.throws(()=>forkLife(s),/Branch limit/);
});
test('mixed autonomous and manual scripts reproduce identical states',()=>{
 let s=startLife();
 for(let i=0;i<50;i++)s=advanceLife(s,{kind:'auto'});
 assert.deepEqual(replayLife(currentBranch(s).inputs),currentLife(s));
});

test('controlled policy experiments preserve the initial world and use equal autonomous horizons',async()=>{
 const {policyExperiment}=await import('../src/life-history.ts');
 const {createLife,person,lifeStep}=await import('../src/life.ts');
 const initial=createLife(),before=structuredClone(initial);
 const a=policyExperiment(initial,'mira',30),b=policyExperiment(initial,'mira',30);
 assert.deepEqual(initial,before);assert.deepEqual(a,b);
 for(const x of [a.priority,a.tradeoff]){
   assert.equal(x.world.turn,31);
   assert.equal(person(x.world,'mira').policy,x.policy);
   assert.equal(person(x.world,'sol').policy,'priority');
   assert.ok(x.metrics.spentTime>=0&&x.metrics.spentEnergy>=0&&x.metrics.spentMoney>=0);
   assert.equal(x.metrics.spentTime,person(x.world,'mira').spent.time);
 }
 const paid=lifeStep(initial,{kind:'develop',actor:'mira',axis:'health'});
 assert.deepEqual(person(paid,'mira').spent,{time:2,energy:2,money:1});
 assert.deepEqual(person(lifeStep(paid,{kind:'day'}),'mira').spent,{time:2,energy:2,money:1});
 assert.throws(()=>policyExperiment(initial,'mira',61),/Choose/);
});
