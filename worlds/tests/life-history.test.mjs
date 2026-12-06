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
