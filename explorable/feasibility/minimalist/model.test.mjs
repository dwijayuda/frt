import assert from 'node:assert/strict';
import {test} from 'node:test';
import {start,step,replay,projection,signature} from './model.mjs';
import {render} from './view.mjs';
import {createTown,advanceTown,townRecord,replayTown,defaults,MODEL,CONNECTED_MODEL,CALENDAR_MODEL} from '../../../worlds/src/town.ts';
import {townProjection} from './town-adapter.mjs';
const expected={
 '000':['02,46;13,57','02,46;13,57',12,4,4],
 '001':['02,46;13,57','02,46;13,57',12,4,4],
 '010':['02;13,45,47,57','02;13,45',12,5,3],
 '011':['02;13,45,47,57','02;13,45',12,5,3],
 '100':['02;57','02;57',13,2,2],
 '101':['02;57','02;57',13,2,2],
 '110':['02;34,57','02;34,57',13,3,3],
 '111':['02;34,57','02;57',13,3,2]};
const list=(w,key)=>w.ledger.map(e=>e[key].map(p=>p.join('')).join(',')).join(';');
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(freeze)}return o};
for(const [id,want] of Object.entries(expected))test('R0.1 exact pair slots and renderer invariance '+id,()=>{
 const config=Object.fromEntries(['bridge','align','decline'].map((k,i)=>[k,id[i]==='1']));
 const reference=replay(config);let state=start(config);
 for(let t=0;t<2;t++){
  const before=signature(state);freeze(state);
  const v=projection(state);freeze(v);
  render(v,'places',0);render(v,'people',7);render(v,'places',-1);
  assert.equal(signature(state),before);state=step(state);
 }
 assert.equal(signature(state),signature(reference));assert.equal(step(state),state);
 const m=projection(state).metrics;
 assert.deepEqual([list(state,'pairs'),list(state,'contacts'),m.eligible,m.presence,m.conversations],want);
});
test('projection omits private proposals, configuration and mutable references',()=>{
 const a=step(start({bridge:true,align:false,decline:false})),b=step(start({bridge:true,align:false,decline:true}));
 assert.deepEqual(projection(a),projection(b));
 const v=projection(a),sig=signature(a);v.agents[0].venue='wrong';v.contacts.push([0,7]);assert.equal(signature(a),sig);
 assert.throws(()=>start({bridge:true,align:1,decline:false}));assert.throws(()=>start({...defaults}));
});
for(const model of [MODEL,CONNECTED_MODEL,CALENDAR_MODEL])for(const seed of [7,73])test('Town projected rendering invariant '+model+' '+seed,()=>{
 const config={...defaults,seed,population:32};let a=createTown(config,model),b=createTown(config,model);
 for(let t=0;t<24;t++){
  const before=JSON.stringify(b),v=townProjection(b);
  freeze(v);render(v,'people',t%32);render(v,'places',-1);
  assert.equal(JSON.stringify(b),before);
  assert.equal(v.agents.length,32);assert.equal(v.metrics,null);assert.deepEqual(v.contacts,[]);
  assert.ok(!JSON.stringify(v).includes('"observations"'));
  a=advanceTown(a);b=advanceTown(b);
  assert.deepEqual(b,a);
 }
 assert.deepEqual(replayTown(townRecord(b)),b);
});
test('Town privacy: change latent qualities and private event, public view unchanged',()=>{
 const a=createTown({...defaults},MODEL),b=structuredClone(a);
 b.people[0].quality.income=99;b.people[0].mood='secret';b.people[0].rationale='secret';
 b.events.push({tick:b.tick,kind:'secret',people:[0,1],private:true,text:'secret'});
 assert.deepEqual(townProjection(a),townProjection(b));
});
