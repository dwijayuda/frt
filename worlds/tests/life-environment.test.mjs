import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLife,lifeStep,person,relation,opportunity,ids,rankEffort,autonomous} from '../src/life.ts';
test('rotating opportunities partition all ten unordered pairs across five days',()=>{
 let w=lifeStep(createLife(),{kind:'environment',environment:'rotating'}),seen=new Set();
 for(let d=0;d<5;d++){
   const edges=w.relations.filter(r=>opportunity(w,r.a,r.b));
   assert.equal(edges.length,2);assert.equal(new Set(edges.flatMap(r=>[r.a,r.b])).size,4);
   for(const r of edges){assert.equal(opportunity(w,r.b,r.a),true);seen.add(r.a+'/'+r.b);}
   w=lifeStep(w,{kind:'day'});
 }
 assert.equal(seen.size,10);
});
test('blocked meeting spends no resources and policies respect public opportunities',()=>{
 const w=lifeStep(createLife(),{kind:'environment',environment:'rotating'}),copy=structuredClone(w);
 assert.equal(opportunity(w,'mira','sol'),false);
 assert.throws(()=>lifeStep(w,{kind:'meet',actor:'mira',target:'sol'}),/No public/);
 assert.deepEqual(w,copy);
 for(const id of ids)for(const c of rankEffort(w,id))if(c.move.kind==='meet')assert.ok(opportunity(w,id,c.move.target));
 let state=w;
 for(let i=0;i<100;i++)state=autonomous(state);
 assert.ok(state.people.every(p=>p.time>=0&&p.energy>=0&&p.money>=0));
});
test('open environment preserves original meeting semantics',()=>{
 const w=createLife(),a=lifeStep(w,{kind:'meet',actor:'mira',target:'sol'});
 assert.equal(relation(a,'mira','sol').meetings,1);
 assert.equal(person(a,'mira').time,5);
});
