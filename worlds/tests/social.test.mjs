import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startSocial,socialContext,socialRound,peers,socialChoices,followSocial,finishSocial,contexts} from '../src/social.ts';
import {person,relation,createLife,lifeStep} from '../src/life.ts';
import {startStory,chooseStory,nextStory,storyChoices,formationAlternative} from '../src/story.ts';
test('same population has different context opportunity sets',()=>{
 const s=startSocial();
 assert.deepEqual(peers(socialContext(s,'campus')),['ren','ika']);
 assert.deepEqual(peers(socialContext(s,'work')),['sol','jo']);
 assert.deepEqual(peers(socialContext(s,'app')),['sol','ren','ika']);
 assert.throws(()=>socialRound(socialContext(s,'campus'),'sol'),/outside/);
 assert.deepEqual(s.world,socialContext(s,'work').world);
});
test('ordinary introduction does not imply romantic interest or reveal a private profile',()=>{
 const s=startSocial(),a=socialRound(socialContext(s,'work'),'jo');
 assert.equal(relation(a.world,'mira','jo').introductions,1);
 assert.equal(relation(a.world,'mira','jo').directed.mira.interest,0);
 assert.equal(person(a.world,'mira').known.jo,undefined);
 assert.equal(person(a.world,'jo').seeking,false);
 assert.ok(!socialChoices(a).includes('jo'));
 assert.equal(relation(a.world,'sol','jo').introductions,1);
 assert.equal(person(a.world,'mira').time,5);
 assert.equal(s.world.turn,0);
});
test('three rounds preserve independently chosen contacts and carry world into story',()=>{
 let s=startSocial();s=socialRound(s,'ren');s=socialRound(socialContext(s,'work'),'sol');s=socialRound(socialContext(s,'campus'),'ika');
 assert.deepEqual(socialChoices(s),['sol','ren','ika']);
 assert.equal(s.round,3);assert.ok(s.world.relations.some(r=>r.a!=='mira'&&r.b!=='mira'&&r.introductions>0));
 for(const id of socialChoices(s)){
   const w=followSocial(s,id);assert.equal(w.day,2);assert.equal(relation(w,'mira',id).introductions,1);
   let count=0;
   function walk(st){if(st.finished){count++;return;}for(const choice of storyChoices(st)){const t=chooseStory(st,choice.id);if(t.chapter===4)assert.doesNotThrow(()=>formationAlternative(t));walk(nextStory(t));}}
   walk(startStory(w,id));assert.equal(count,192);
 }
 assert.equal(finishSocial(s).finished,true);assert.throws(()=>followSocial(s,'jo'),/introduced/);
});
test('introduction cost and refusal are distinct from romantic seeking',()=>{
 const w=createLife(),a=lifeStep(w,{kind:'introduce',actor:'mira',target:'jo'});
 assert.equal(person(a,'jo').energy,5);assert.equal(relation(a,'mira','jo').meetings,0);
 const depleted=structuredClone(a);person(depleted,'jo').energy=0;
 const b=lifeStep(depleted,{kind:'introduce',actor:'mira',target:'jo'});
 assert.equal(relation(b,'mira','jo').introductions,1);assert.equal(person(b,'jo').energy,0);
});
test('all three-round action combinations are bounded and deterministic',()=>{
 let n=0;
 function walk(s){
   if(s.round===3){n++;assert.ok(s.world.people.every(p=>p.time>=0&&p.energy>=0&&p.money>=0));return;}
   for(const c of contexts){
     const t=socialContext(s,c),p=person(t.world,'mira');
     const actions=['observe',...(p.time>=1?['rest']:[]),...(p.time>=2&&p.energy>=2?['work']:[]),...(p.time>=1&&p.energy>=1?peers(t):[])];
     for(const a of actions)walk(socialRound(t,a));
   }
 }
 walk(startSocial());assert.ok(n>1000);
});

test('depleted social start offers only feasible story actions and can finish',()=>{
 let s=startSocial();s=socialRound(s,'sol');s=socialRound(s,'work');s=socialRound(s,'work');
 const w=followSocial(s,'sol'),p=person(w,'mira');
 assert.equal(p.energy,4);
 let st=startStory(w,'sol');
 assert.deepEqual(storyChoices(st).map(c=>c.id),['meet']);
 st=nextStory(chooseStory(st,'meet'));st=nextStory(chooseStory(st,'health'));
 assert.equal(person(st.world,'mira').energy,1);
 st=nextStory(chooseStory(st,'refresh'));st=nextStory(chooseStory(st,'either'));
 st=nextStory(chooseStory(st,'offer'));st=nextStory(chooseStory(st,'support'));st=nextStory(chooseStory(st,'leave'));
 assert.equal(st.finished,true);
});
