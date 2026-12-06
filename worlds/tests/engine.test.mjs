import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaultConfig} from '../src/domain.ts';
import {journey, lessons, theories} from '../src/scenarios.ts';
import {available, inspect, project, signalTransition} from '../src/models.ts';
import {actions, branch, current, divergence, exportRecord, FRAME_LIMIT, importExperiment, position,
  replay, start, step, switchBranch} from '../src/runtime.ts';
import {batchRecord, format, optimal, readBatch, runBatch, seedRange, traceProbability} from '../src/statistics.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/ah04.json',import.meta.url)));
const alphabet = ['zero','one','anchor'];

test('the AH04 browser trace probabilities and horizon targets match the exact Python matrices', () => {
  assert.equal(fixture.reference.ordinary_actions_equivalent, true);
  assert.equal(fixture.reference.ordinary_certificate_rank, 1);
  for (const row of fixture.checks) {
    const reference = fixture.reference.anchor_sensitivity.find(e =>
      e.anchor_accuracy === ({50:'1/2',60:'3/5',75:'3/4',100:'1'}[row.calibration]));
    for (const [i, word] of fixture.words.entries()) {
      const actual = traceProbability(word.map(([action, report]) => [alphabet[action],report]), row.calibration);
      assert.deepEqual(actual.map(format), row.traces[i], JSON.stringify(word));
      if (word.every(([action]) => action < 2)) assert.equal(row.traces[i][0], row.traces[i][1]);
    }
    for (const [i, h] of reference.horizons.entries()) {
      const info = optimal(h,row.calibration);
      assert.equal(format(info.tv),reference.max_tv[i]);
      assert.equal(format(info.error),reference.min_equal_prior_error[i]);
    }
  }
});

test('a calibrated read is non-mutating and exact latent divergence stays out of observer projections', () => {
  const base = step(start(), 'one');
  assert.deepEqual(current(base).state.truth,[0,1]);
  const [a,b] = project(current(base),'observer');
  assert.deepEqual({...a,title:b.title},b);
  assert.match(inspect(current(base).state,'sol','observer').join(' '),/^Sends task/);
  assert.match(inspect(current(base).state,'sol','sol').join(' '),/A = 0, B = 1/);
  assert.notEqual(project(current(base),'researcher')[0].right,project(current(base),'researcher')[1].right);
  const after = step(base, 'anchor');
  assert.deepEqual(current(after).state.truth,[0,1]);
  assert.equal(divergence(after),2);
  const publicRecord = JSON.parse(exportRecord(base,'observer'));
  assert.equal(publicRecord.config,undefined);
  assert.equal(publicRecord.seed,undefined);
  assert.doesNotMatch(JSON.stringify(publicRecord),/truth|local task bits|random|changes to input/i);
  assert.throws(() => importExperiment(JSON.stringify(publicRecord)));
});

test('shared uniforms agree at a fair sensor and generate the exact marginal calibration', () => {
  for (const calibration of [50,60,75,100]) {
    let left = 0, right = 0, different = 0;
    for (let roll=0;roll<100;roll++) {
      const readings = signalTransition([0,1],'anchor',roll,calibration).reports;
      left += readings[0]; right += readings[1]; different += Number(readings[0]!==readings[1]);
    }
    assert.deepEqual([left,right,different],[100-calibration,calibration,2*calibration-100]);
  }
});

test('seeded replay, rewind and alternate branches preserve the original future', () => {
  const cfg = {...defaultConfig,calibration:60};
  const left = replay(cfg,['one','anchor','zero']);
  const right = step(position(left,1),'one');
  assert.deepEqual(actions(left),['one','anchor','zero']);
  assert.deepEqual(actions(right),['one','one']);
  assert.equal(right.branches.length,2);
  assert.deepEqual(current(switchBranch(right,1)),current(left));
  assert.deepEqual(current(importExperiment(exportRecord(right,'researcher'))),current(right));
  assert.deepEqual(runBatch(cfg,[13,14,15,16],5,true),runBatch(cfg,[13,14,15,16],5,true));
  assert.throws(() => replay(cfg,Array(FRAME_LIMIT+1).fill('one')), /120/);
  assert.throws(() => importExperiment('{"version":1,"scope":"researcher","config":{},"actions":["one"]}'));
  assert.throws(() => importExperiment(' '.repeat(65537)), /64 KiB/);
  assert.throws(() => step(left,'leave-mira'), /unavailable/);
});

test('different observation partitions can represent mutual interest and asymmetric information', () => {
  const cfg = {...defaultConfig,scene:'knowledge'};
  const s = start(cfg);
  assert.deepEqual(current(s).state.truth,[1,1]);
  assert.deepEqual(project(current(s),'observer').map(c=>[c.left,c.right]),[['Private bit','Private bit']]);
  assert.match(inspect(current(s).state,'mira','mira')[1],/not been disclosed/);
  const reveal = step(s,'share-sol');
  assert.equal(project(current(reveal),'mira')[0].right,'Bit 1');
  assert.equal(project(current(reveal),'observer')[0].left,'Private bit');
  assert.throws(() => step(reveal,'share-sol'), /unavailable/);
});

test('order changes an evaluator and leaves the fixed posterior equivalent', () => {
  const cfg = {...defaultConfig,scene:'order'};
  const a = replay(cfg,['one','zero']), b = replay(cfg,['zero','one']);
  assert.deepEqual(current(a).state.evidence,current(b).state.evidence);
  assert.deepEqual(current(a).state.evaluator,[2n,2n]);
  assert.deepEqual(current(b).state.evaluator,[3n,1n]);
});

test('a network executes a shared task only after both local acceptances and never after an agent exits', () => {
  for (const population of [2,3,5]) {
    for (const policy of ['steady','explore','reciprocal']) {
      for (let seed=0;seed<8;seed++) {
        const cfg = {...defaultConfig,scene:'circle',population,policy,seed};
        let s = start(cfg);
        const nextId = ['mira','sol','ren','ika','jo'][population-1];
        for(let tick=0;tick<25;tick++) {
          if(tick===3) {s = step(s,'leave-'+nextId); continue;}
          if(!available(current(s).state).includes('tick')) break;
          const before = current(s).state;
          s = step(s,'tick');
          const after = current(s).state;
          const event = current(s).events[0][0];
          if(tick>3) assert.ok(![event.from,event.to].includes(nextId));
          if(event.kind==='decline') {
            assert.deepEqual(after.meetings,before.meetings);
            assert.deepEqual(after.people,before.people);
            assert.equal(after.offer.accepted.every(Boolean),false);
          } else assert.equal(after.offer.accepted.every(Boolean),true);
        }
        assert.deepEqual(current(importExperiment(exportRecord(s,'researcher'))),current(s));
      }
    }
  }
});

test('the source lesson distinguishes duplicate, independent, and conflicting evidence', () => {
  const cfg = {...defaultConfig,scene:'provenance'};
  for (const [action, value] of [['mirror','3/4'],['independent','9/10'],['conflict','abstain']]) {
    assert.ok(project(current(replay(cfg,[action])),'observer')[0].description.includes(value));
  }
});

test('seeded batch settings round-trip and reject out-of-scope files', () => {
  const config = {calibration:75,horizon:4,seed:4294967294,count:3,enabled:true};
  assert.deepEqual(readBatch(JSON.parse(batchRecord(config))),config);
  assert.deepEqual(seedRange(config),[4294967294,4294967295,0]);
  assert.equal(readBatch({version:1,scope:'observer'}),undefined);
  assert.throws(()=>readBatch({version:1,scope:'researcher',kind:'seeded-batch',config:{...config,count:129}}));
});

test('scoped disclosure and private changes can coexist with identical observed communication', () => {
  const cfg = {...defaultConfig,scene:'communication'};
  const scoped = replay(cfg,['reply','clarify','boundary','disclose']);
  assert.equal(current(scoped).state.scope,false);
  assert.equal(divergence(scoped),undefined);
  assert.match(current(scoped).events[0][0].text,/shares no detail/);
  const reopened = step(step(scoped,'boundary'),'disclose');
  assert.match(current(reopened).events[0][0].text,/chooses to share/);
});

test('changed sandbox preferences cannot be recovered from the same observer frame', () => {
  const initial = current(start({...defaultConfig,scene:'circle'}));
  const rival = {...initial,state:{...initial.state,people:initial.state.people.map(person => ({
    ...person, preference:person.preference==='map' ? 'build' : 'map',
  }))}};
  assert.deepEqual(project(initial,'observer'),project(rival,'observer'));
  assert.deepEqual(inspect(initial.state,'mira','observer'),inspect(rival.state,'mira','observer'));
  assert.notDeepEqual(inspect(initial.state,'mira','mira'),inspect(rival.state,'mira','mira'));
});

test('the registered journeys link to theory and anchored choices separate the stated rivals', () => {
  assert.equal(new Set(journey).size,journey.length);
  for (const id of journey) {
    const theory = theories.find(t => t.id===lessons[id].theory);
    assert.ok(theory?.assumptions && theory.path);
    assert.ok(project(current(start({...defaultConfig,scene:id})),'observer').length>0);
  }
  const cfg = {...defaultConfig,scene:'priorities'};
  const changed = replay(cfg,['shift']);
  assert.equal(divergence(changed),undefined);
  assert.ok(current(changed).events.every(events=>events[0].text.endsWith('A.')));
  const guaranteed = step(changed,'guarantee');
  assert.deepEqual(current(guaranteed).events.map(events=>events[0].text.slice(-2)),['A.','B.']);
});
