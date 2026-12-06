import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startStory,chooseStory,nextStory,retryStory,storyChoices,storyEvidence,choiceExperiment,outcome} from '../src/story.ts';
import {person,relation} from '../src/life.ts';
const go=(s,id)=>nextStory(chooseStory(s,id));
test('story uses actual resource debits and stale observations, then refreshes them',()=>{
 let s=go(startStory(),'work-meet');assert.equal(person(s.world,'mira').money,11);
 s=go(s,'communication');assert.equal(storyEvidence(s).actual,8);assert.equal(storyEvidence(s).remembered,7);
 const after=chooseStory(s,'refresh');assert.equal(storyEvidence(after).remembered,8);
 const alternative=chooseStory(retryStory(after),'wait');assert.equal(storyEvidence(alternative).remembered,7);
 assert.equal(storyEvidence(after).resources.time,0);assert.equal(storyEvidence(alternative).resources.time,1);
});
test('research interlude uses real priority model and does not alter the life history',()=>{
 let s=go(go(go(startStory(),'meet'),'health'),'wait');
 const w=s.world;s=chooseStory(s,'either');assert.deepEqual(s.world,w);
 const x=choiceExperiment(s);
 assert.ok(x.ordinary.every(v=>v.includes('bundle A')));
 assert.ok(x.anchored[0].includes('bundle A'));assert.ok(x.anchored[1].includes('bundle B'));
});
test('all choice paths finish, stay feasible and preserve agency',()=>{
 let count=0;
 function walk(s){
   if(s.finished){count++;assert.equal(s.results.length,7);assert.ok(s.world.people.every(p=>p.time>=0&&p.energy>=0&&p.money>=0));return;}
   for(const c of storyChoices(s)){const t=chooseStory(s,c.id);assert.ok(outcome(t));walk(nextStory(t));}
 }
 walk(startStory());assert.equal(count,192);
});
test('singlehood and separation are distinct outcomes; no action overwrites prior choices',()=>{
 const s=go(go(go(go(startStory(),'meet'),'health'),'refresh'),'values');
 let a=go(s,'offer');assert.equal(relation(a.world,'mira','sol').phase,'in');
 a=go(a,'discuss');a=go(a,'leave');assert.equal(a.finished,true);assert.equal(relation(a.world,'mira','sol').phase,'post');assert.equal(person(a.world,'mira').recovery,3);
 let b=go(s,'single');b=go(b,'rest');b=go(b,'grow');assert.equal(b.finished,true);assert.equal(relation(b.world,'mira','sol').phase,'pre');assert.equal(person(b.world,'mira').seeking,false);
 assert.throws(()=>chooseStory(s,'not-a-choice'),/available/);
});

test('controlled formation comparison preserves the actual story and changes only hard eligibility',async()=>{
 const {formationAlternative}=await import('../src/story.ts');
 let s=go(go(go(go(startStory(),'meet'),'health'),'refresh'),'either');
 s=chooseStory(s,'offer');const before=structuredClone(s);
 const x=formationAlternative(s);
 assert.equal(x.original,'in');assert.equal(x.alternate,'pre');
 assert.equal(x.originalEvaluation.score,x.alternateEvaluation.score);
 assert.equal(x.originalEvaluation.eligible,true);assert.equal(x.alternateEvaluation.eligible,false);
 assert.deepEqual(s,before);
});
