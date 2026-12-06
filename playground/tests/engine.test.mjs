import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {attractionFrame,cell,hasDecoder,identicalFrame,mutual,knows,nestedFrame,everyone} from '../src/engine/epistemic.ts';
import {decodeReplay,dyadDefault,encode,equalLaws,exactLaw,mechanisms,replay,seedAwareCounterexample,validateConfig} from '../src/engine/dyad.ts';
import {bounds,pathHistory} from '../src/engine/finite.ts';
import {sandboxDefault,sandboxReplay} from '../src/engine/sandbox.ts';

const f = JSON.parse(readFileSync(new URL('../fixtures/lean.json',import.meta.url),'utf8'));
const manifest = JSON.parse(readFileSync(new URL('../public/lesson-manifest.json',import.meta.url),'utf8'));

test('four worlds and all perspective/evidence cells agree with Lean', () => {
  assert.deepEqual(['private','disclosed','forgotten'].map(stage=> {
    const frame=attractionFrame(stage);
    return [0,1,2,3].map(w=>[cell(frame,0,w),cell(frame,1,w)]);
  }),f.worlds);
  assert.equal(f.decoder,!hasDecoder(identicalFrame,1,w=>identicalFrame.worlds[w][0]));
  assert.equal(knows(attractionFrame(),0,0,w=>mutual(attractionFrame().worlds[w])),false);
  const p=w=>mutual(nestedFrame.worlds[w]);
  assert.equal(everyone(nestedFrame,0,p),true);
  assert.equal(everyone(nestedFrame,0,w=>everyone(nestedFrame,w,p)),false);
});

test('every exported transcript weight is computed exactly in JavaScript', () => {
  const cached=new Map();
  for(const row of f.weights){
    const policy=row.feedback?'feedback':'positive';
    const key=`${policy}:${row.history.length}:${row.flip}`;
    if(!cached.has(key))cached.set(key,mechanisms.map(k=>exactLaw(k,row.history.length,row.flip,policy)));
    const path=encode(row.history.map(([action,report])=>({action,report})));
    assert.deepEqual(cached.get(key).map(l=>Number(l.masses.get(path)??0n)),row.weights);
  }
  for (const law of [...cached.values()].flat())
    assert.equal([...law.masses.values()].reduce((a,b)=>a+b,0n),law.total);
});

test('feedback equivalence holds, while a stipulated anchor can distinguish mechanisms', () => {
  assert.equal(equalLaws(exactLaw('transformation',4,1,'feedback'),exactLaw('reporting shift',4,1,'feedback')),true);
  const key=encode([{action:true,report:true,anchor:true}]);
  for(const [i,k] of ['transformation','reporting shift'].entries()) {
    const law=exactLaw(k,1,0,'positive',true);
    assert.equal((law.masses.get(key)??0n)*2n,BigInt(f.anchor[i])*law.total);
  }
  assert.deepEqual(seedAwareCounterexample(),f.seedAware);
  assert.throws(()=>exactLaw('discovery',99,1,'feedback'),/horizon/);
  assert.throws(()=>validateConfig({...dyadDefault,seed:-1}),/seed/);
});

test('bounds, order and binary preference agree with the Lean export', () => {
  for(let q=0;q<=11;q++) for(let e=0;e<=10;e++){
    const interval=bounds(q,e);
    assert.deepEqual(interval?[interval.low,interval.high]:[],f.bounds[q][e]);
  }
  assert.deepEqual([pathHistory(['set','toggle']).at(-1),pathHistory(['toggle','set']).at(-1)],f.order);
  assert.deepEqual([pathHistory(['toggle']).at(-1),pathHistory(['toggle','toggle']).at(-1)],f.preference);
});

test('all lesson fixture ids and source revisions are resolvable', () => {
  assert.equal(manifest.lessons.length,7);
  for(const m of manifest.lessons){
    assert.match(m.sourceRevision,/^[0-9a-f]{40}$/);
    for(const fixture of m.fixtureIdentifiers)assert.ok(fixture in f);
  }
});

test('replay is reproducible, with a separate observer state and public record', () => {
  const original={config:dyadDefault,choices:[true,false,'policy']};
  const loaded=decodeReplay(JSON.parse(JSON.stringify(original)));
  assert.deepEqual(replay(original.config,original.choices),replay(loaded.config,loaded.choices));
  const x=replay(original.config,original.choices);
  assert.deepEqual(x.transformation.public,x['reporting shift'].public);
  assert.ok(x.transformation.public.every(row=>!('anchor' in row) && !('state' in row)));
});

test('sandbox commands honor refusal, changes, and exit', () => {
  const refused=[{kind:'rule',id:1,rule:'avoid'},{kind:'turn',id:0,action:'share'}];
  assert.deepEqual(sandboxReplay(sandboxDefault,refused).messages,[]);
  const next=[...refused,{kind:'turn',id:0,action:'reflect'},{kind:'turn',id:0,action:'exit'}];
  const state=sandboxReplay(sandboxDefault,next);
  assert.equal(state.actors[0].active,false);
  assert.notEqual(state.actors[0].prefersPair,sandboxReplay(sandboxDefault,[]).actors[0].prefersPair);
  assert.deepEqual(state,sandboxReplay(sandboxDefault,JSON.parse(JSON.stringify(next))));
});
