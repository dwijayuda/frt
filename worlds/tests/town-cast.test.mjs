import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,defaults,townRecord,replayTown,CURATED_MODEL,MODEL} from '../src/town.ts';
import {residentCast,CAST_VERSION,CAST_ART_VERSION,hasMorningCommitment,profileFor} from '../src/town-cast.ts';
import {readFileSync,existsSync} from 'node:fs';
test('authored identities have stable keys, adult ages, coherent schedules and no borrowed art',()=>{
 assert.equal(residentCast.length,32);
 for(const key of ['id','key','name'])assert.equal(new Set(residentCast.map(p=>p[key])).size,32);
 assert.equal(residentCast.filter(p=>p.appearance).length,8);
 assert.equal(new Set(residentCast.filter(p=>p.appearance).map(p=>p.appearance)).size,8);
 for(const p of residentCast){
  assert.ok(p.age>=18&&p.age<=80);
  assert.match(p.morningDays,/^[01]{7}$/);
  assert.ok(p.occupation&&p.education&&p.goal&&p.pronouns);
  if(p.appearance){assert.equal(p.key,p.appearance);for(const kind of ['portrait','walk','activities'])assert.ok(existsSync(new URL('../art/characters/production/'+p.appearance+'-'+kind+'.png',import.meta.url)));}
 }
 assert.equal(profileFor(MODEL,0),undefined);
});
test('curated model has separately pinned records and no legacy relabeling',()=>{
 let w=createTown(defaults,CURATED_MODEL);
 assert.equal(w.people[0].name,'Rina');
 assert.equal(createTown().people[0].name,'Ada');
 assert.throws(()=>createTown({...defaults,population:31},CURATED_MODEL));
 for(const p of w.people){const r=residentCast[p.id];assert.equal(p.name,r.name);assert.equal(p.age,r.age);assert.equal(p.routine,r.routine);}
 for(let i=0;i<32;i++){
  w=advanceTown(w);
  if((w.tick-1)%4===0)for(const p of w.people){
   if(!hasMorningCommitment(p.id,Math.floor((w.tick-1)/4)))assert.ok(['Personal time','Resting'].includes(p.activity));
  }
 }
 const record=JSON.parse(townRecord(w));
 assert.equal(record.castVersion,CAST_VERSION);assert.equal(record.artVersion,CAST_ART_VERSION);
 assert.deepEqual(replayTown(JSON.stringify(record)),w);
 for(const field of ['castVersion','artVersion']){assert.throws(()=>replayTown(JSON.stringify({...record,[field]:'unknown'})));const missing={...record};delete missing[field];assert.throws(()=>replayTown(JSON.stringify(missing)));}
 assert.equal(JSON.parse(townRecord(createTown())).castVersion,undefined);
});
