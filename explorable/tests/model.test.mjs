import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model,rows,project,observe,analyst} from '../src/model.ts';

function parseFixture(path){
 assert.ok(path,'FRT_C01_FIXTURE must point to executed Lean output');
 const lines=readFileSync(path,'utf8').trim().split(/\r?\n/);
 const bool=s=>{assert.ok(['true','false'].includes(s));return s==='true'};
 return lines.map(line=>{
  const a=line.split(',');assert.equal(a.length,7);
  const [agent,h,own,cell,mutual,km,kn]=a;
  assert.ok(['Alex','Mira'].includes(agent));assert.ok(['0','1','2'].includes(h));
  assert.match(cell,/^[012](\|[012])*$/);
  return {agent,h:Number(h),own:bool(own),cell:cell.split('|').map(Number),mutual:bool(mutual),knowsMutual:bool(km),knowsNotMutual:bool(kn)};
 });
}
test('finite projection equals independently computed direct reference, including negative knowledge',()=>{
 const expected=[
 ['Alex',0,true,[0,1],true,false,false],['Alex',1,true,[0,1],false,false,false],['Alex',2,false,[2],false,false,true],
 ['Mira',0,true,[0,2],true,false,false],['Mira',1,false,[1],false,false,true],['Mira',2,true,[0,2],false,false,false]];
 assert.deepEqual(rows().map(r=>[r.agent,r.h,r.own,r.cell,r.mutual,r.knowsMutual,r.knowsNotMutual]),expected);
});
test('actual executed Lean oracle parity, all six rows',()=>{
 const expected=parseFixture(process.env.FRT_C01_FIXTURE);
 assert.equal(expected.length,6);assert.equal(new Set(expected.map(x=>x.agent+x.h)).size,6);
 assert.deepEqual(rows(),expected);
});
test('adversarial wrong bit and actual-only observation are rejected by oracle',()=>{
 const expected=parseFixture(process.env.FRT_C01_FIXTURE);
 const changed=model.map(w=>({...w}));changed[1].Mira=true;
 assert.throws(()=>assert.deepEqual(rows(changed),expected),assert.AssertionError);
 const collapsed=rows().map(r=>({...r,cell:[r.h],knowsMutual:r.mutual,knowsNotMutual:!r.mutual}));
 assert.throws(()=>assert.deepEqual(collapsed,expected),assert.AssertionError);
});
test('indistinguishable actual worlds produce identical learner projections',()=>{
 assert.deepEqual(project('Alex',observe('Alex',0)),project('Alex',observe('Alex',1)));
 assert.deepEqual(project('Mira',observe('Mira',0)),project('Mira',observe('Mira',2)));
 const v=project('Alex',true);assert.ok(!('actual' in v)&&!('h' in v));
 assert.deepEqual(v.possible.map(w=>w.id),[0,1]);
 assert.equal(v.knowsMutual,false);assert.equal(v.knowsNotMutual,false);
 assert.equal(project('Alex',false).knowsNotMutual,true);
});
test('invalid input and impossible observation rejected rather than vacuous knowledge',()=>{
 assert.throws(()=>observe('Alex',3));assert.throws(()=>observe('Unknown',0));assert.throws(()=>project('Unknown',true));
 assert.throws(()=>project('Alex','yes'));assert.throws(()=>project('Alex',true,[]));
 assert.throws(()=>project('Alex',false,model.map(w=>({...w,Alex:true}))),/Contradictory/);
 assert.throws(()=>analyst(3));assert.equal(analyst(0).mutual,true);
 assert.equal(analyst(1).mutual,false);assert.equal(analyst(2).mutual,false);
});
