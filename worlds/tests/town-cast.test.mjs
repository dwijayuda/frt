import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,defaults,townRecord,replayTown,CURATED_MODEL,MODEL} from '../src/town.ts';
import {residentCast,CAST_VERSION,CAST_ART_VERSION,hasMorningCommitment,profileFor,castAppearance,CAST_ART_BATCH_01,CAST_ART_BATCH_02,CAST_ART_BATCH_03,CAST_ART_BATCH_04,CAST_ART_BATCH_05,CAST_ART_BATCH_06,CAST_ART_BATCH_07,CAST_ART_BATCH_08,CAST_ART_VERSIONS,castArtKeys} from '../src/town-cast.ts';
import {readFileSync,existsSync} from 'node:fs';
import {audit} from '../scripts/import-cast-art.mjs';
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

test('art version is a presentation choice with identical seeded trajectories',()=>{
 let a=createTown(defaults,CURATED_MODEL),b=createTown({...defaults,castArtVersion:CAST_ART_BATCH_01},CURATED_MODEL);
 assert.equal(castAppearance(8,CAST_ART_VERSION),null);
 assert.equal(castAppearance(8,CAST_ART_BATCH_01),'mira');
 assert.equal(castAppearance(9,CAST_ART_BATCH_01),'nara');
 for(let i=0;i<48;i++){a=advanceTown(a);b=advanceTown(b);}
 const {config:ca,...sa}=a,{config:cb,...sb}=b;
 assert.deepEqual(sa,sb);
 const record=JSON.parse(townRecord(b));assert.equal(record.artVersion,CAST_ART_BATCH_01);
 assert.deepEqual(replayTown(JSON.stringify(record)),b);
 assert.throws(()=>replayTown(JSON.stringify({...record,artVersion:CAST_ART_VERSION})));
 assert.throws(()=>createTown({...defaults,castArtVersion:'unknown'},CURATED_MODEL));
});
test('all art batches are absent or complete, in order, with trusted hashes',()=>{
 const reports=audit();
 assert.equal(reports.length,CAST_ART_VERSIONS.length-1);
 assert.deepEqual(reports.map(r=>r.version),CAST_ART_VERSIONS.slice(1));
});
test('cumulative art maps are stable, distinct and behaviorally equivalent',()=>{
 assert.deepEqual(CAST_ART_VERSIONS.map(v=>castArtKeys(v).length),[8,10,12,14,16,18,20,22,24,26,28,30,32,32]);
 assert.equal(castAppearance(10,CAST_ART_BATCH_01),null);
 assert.equal(castAppearance(10,CAST_ART_BATCH_02),'rani');
 assert.equal(castAppearance(11,CAST_ART_BATCH_02),'arden');
 assert.equal(castAppearance(12,CAST_ART_BATCH_02),null);
 assert.equal(castAppearance(13,CAST_ART_BATCH_02),null);
 assert.equal(castAppearance(12,CAST_ART_BATCH_03),'gio');
 assert.equal(castAppearance(13,CAST_ART_BATCH_03),'vera');
 assert.equal(castAppearance(14,CAST_ART_BATCH_03),null);
 assert.equal(castAppearance(15,CAST_ART_BATCH_03),null);
 assert.equal(castAppearance(14,CAST_ART_BATCH_04),'milo');
 assert.equal(castAppearance(15,CAST_ART_BATCH_04),'luz');
 assert.equal(castAppearance(16,CAST_ART_BATCH_04),null);
 assert.equal(castAppearance(17,CAST_ART_BATCH_04),null);
 assert.equal(castAppearance(16,CAST_ART_BATCH_05),'teo');
 assert.equal(castAppearance(17,CAST_ART_BATCH_05),'uma');
 assert.equal(castAppearance(18,CAST_ART_BATCH_05),null);
 assert.equal(castAppearance(19,CAST_ART_BATCH_05),null);
 assert.equal(castAppearance(18,CAST_ART_BATCH_06),'oli');
 assert.equal(castAppearance(19,CAST_ART_BATCH_06),'quinn');
 assert.equal(castAppearance(20,CAST_ART_BATCH_06),null);
 assert.equal(castAppearance(21,CAST_ART_BATCH_06),null);
 assert.equal(castAppearance(20,CAST_ART_BATCH_07),'yara');
 assert.equal(castAppearance(21,CAST_ART_BATCH_07),'nico');
 assert.equal(castAppearance(22,CAST_ART_BATCH_07),null);
 assert.equal(castAppearance(23,CAST_ART_BATCH_07),null);
 assert.equal(castAppearance(22,CAST_ART_BATCH_08),'paloma');
 assert.equal(castAppearance(23,CAST_ART_BATCH_08),'rafi');
 for(const version of CAST_ART_VERSIONS){
  const keys=castArtKeys(version);assert.equal(new Set(keys).size,keys.length);
  let a=createTown(defaults,CURATED_MODEL),b=createTown({...defaults,castArtVersion:version},CURATED_MODEL);
  for(let i=0;i<48;i++){a=advanceTown(a);b=advanceTown(b);}
  const {config:ca,...sa}=a,{config:cb,...sb}=b;assert.deepEqual(sa,sb);
  const record=JSON.parse(townRecord(b));assert.equal(record.artVersion,version);
  assert.deepEqual(replayTown(JSON.stringify(record)),b);
 }
});
