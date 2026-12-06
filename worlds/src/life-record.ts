/** Versioned fictional experiment interchange. Never trust imported snapshots. */
import {ids,axes,motives,policies,environments} from './life.ts';
import {advanceLife,startLife,currentBranch,currentLife} from './life-history.ts';
import type {LifeInput,LifeSession} from './life-history.ts';
export const LIFE_RECORD_LIMIT=262144;
const fail=():never=>{throw Error('Invalid or unsupported Living World experiment record')};
function obj(v:unknown):Record<string,unknown>{
 if(v===null||typeof v!=='object'||Array.isArray(v))return fail();
 return v as Record<string,unknown>;
}
function exact(v:Record<string,unknown>,keys:readonly string[]){
 if(Object.keys(v).length!==keys.length||!keys.every(k=>Object.hasOwn(v,k)))fail();
}
function one(v:unknown,allowed:readonly string[]){if(typeof v!=='string'||!allowed.includes(v))fail()}
function levels(v:unknown,keys:readonly string[]){
 const o=obj(v);exact(o,keys);
 for(const k of keys){const x=o[k];if(typeof x!=='number'||!Number.isInteger(x)||x<0||x>10)fail()}
}
export function validateInput(value:unknown):LifeInput{
 const o=obj(value),k=o.kind;
 if(k==='auto'||k==='day'){exact(o,['kind']);}
 else if(k==='environment'){exact(o,['kind','environment']);one(o.environment,environments);}
 else{
   one(o.actor,ids);
   if(k==='policy'){exact(o,['kind','actor','policy']);one(o.policy,policies)}
   else if(k==='develop'||k==='reflect'){exact(o,['kind','actor','axis']);one(o.axis,axes)}
   else if(k==='work'||k==='rest'||k==='seek'||k==='recover'){exact(o,['kind','actor'])}
   else if(k==='motive'){exact(o,['kind','actor','motive','delta']);one(o.motive,motives);if(o.delta!==1&&o.delta!==-1)fail()}
   else if(k==='edit'){
     exact(o,['kind','actor','profile']);const p=obj(o.profile);
     exact(p,['quality','preference','motive','values','sameValues']);levels(p.quality,axes);levels(p.preference,axes);levels(p.motive,motives);one(p.values,['A','B']);if(typeof p.sameValues!=='boolean')fail();
   }else{
     one(k,['introduce','meet','form','support','end','reopen','reopen-support','reassess','renew','discuss','repair','reopen-discussion','reopen-repair']);
     exact(o,['kind','actor','target']);one(o.target,ids);if(o.actor===o.target)fail();
   }
 }
 return value as LifeInput;
}
export function exportLife(s:LifeSession,mode:'observer'|'researcher'):string{
 if(mode==='observer'){
   const w=currentLife(s);
   return JSON.stringify({format:'frt-life-public',version:1,day:w.day,events:w.events,relationships:w.relations.map(r=>({a:r.a,b:r.b,phase:r.phase,meetings:r.meetings,introductions:r.introductions,disagreements:r.disagreements,repairs:r.repairs}))},null,2);
 }
 if(mode!=='researcher')return fail();
 return JSON.stringify({format:'frt-life',version:1,inputs:currentBranch(s).inputs.slice(0,s.cursor).map(validateInput)},null,2);
}
export function importLife(source:string):LifeSession{
 if(new TextEncoder().encode(source).length>LIFE_RECORD_LIMIT)throw Error('Living World files are limited to 256 KiB');
 let v:unknown;try{v=JSON.parse(source)}catch{return fail()}
 const o=obj(v);exact(o,['format','version','inputs']);
 if(o.format!=='frt-life'||o.version!==1||!Array.isArray(o.inputs)||o.inputs.length>300)return fail();
 // Recompute every state through the same guarded transition functions.
 return o.inputs.map(validateInput).reduce(advanceLife,startLife());
}
