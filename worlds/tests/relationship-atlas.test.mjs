import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog, entryFor, hasLesson, lessonFor, searchAtlas} from '../src/features/research/atlas/catalog.ts';
import {model, observe, project, rows} from '../src/features/research/atlas/c01-model.ts';
import {resolveRoute} from '../src/app-routing.ts';

const filter = {query:'',namespace:'all',topic:'',availability:'all'};
test('Atlas snapshot preserves the two source namespaces, names, flags, aliases and explicit launch boundary', () => {
  const source = JSON.parse(readFileSync(new URL('../../research/PHENOMENA-REGISTRY.json', import.meta.url),'utf8'));
  const intake = readFileSync(new URL('../../docs/living-town-2/CATALOG.md',import.meta.url),'utf8');
  const escaped = s => s.replace(/\|/g,'\\|').replace(/\n/g,' ');
  const expectedRows = intake.split('\n').filter(l=>/^\| (PHE:|RQ:)/.test(l));
  assert.equal(catalog.length,455);
  assert.equal(new Set(catalog.map(e=>e.id)).size,455);
  assert.equal(expectedRows.length,455);
  assert.equal(catalog.filter(e=>e.id.startsWith('PHE:')).length,332);
  assert.equal(catalog.filter(e=>e.id.startsWith('RQ:')).length,123);
  for(const row of source.records){
    const e=entryFor('PHE:'+row.id);
    assert.ok(e,row.id);
    assert.equal(e.title,row.name);
    assert.deepEqual(e.aliases,row.aliases??[]);
    assert.deepEqual(e.topics,(row.domains??[row.domain]).map(k=>source.domains[k]));
    assert.equal(e.summary,row.definition??'');
    assert.equal(e.scope,row.coverageScope??'');
    assert.equal(e.status,row.status??'');
    assert.equal(e.flags,['mathematicallyVerified','computationallyImplemented','interactivelyDemonstrated'].map(k=>row.coverage[k]===true?'Y':'–').join('/'));
  }
  for(const e of catalog){
    assert.ok(expectedRows.some(l=>l.startsWith('| '+e.id+' | '+escaped(e.title)+' | '+escaped(e.source==='phenomena'?e.flags:e.status)+' | ')),e.id);
  }
  assert.deepEqual(searchAtlas({...filter,availability:'lesson'}).map(e=>e.id).sort(),['PHE:A01','PHE:D01','PHE:D02','PHE:F05','PHE:G21','PHE:G27','PHE:I02','PHE:I04','PHE:L13','RQ:A05','RQ:K01','RQ:K06','RQ:O08','RQ:P07','RQ:S11','RQ:X02','RQ:X09']);
  assert.equal(searchAtlas({...filter,availability:'research'}).length,438);
  assert.equal(hasLesson('PHE:C01'),false); // friends-to-lovers is not the C01 lesson ID
  assert.equal(hasLesson('RQ:D01'),false);
  assert.equal(hasLesson('D01'),false);
  assert.ok(searchAtlas({...filter,namespace:'PHE',query:'romantic attraction'}).some(e=>e.id==='PHE:A01'));
  assert.deepEqual(searchAtlas({...filter,query:'RQ:K01'}).map(e=>e.id),['RQ:K01']);
  assert.equal(searchAtlas({...filter,query:'unregistered-xyz999'}).length,0);
  assert.deepEqual(resolveRoute('#atlas/PHE:D01'),{page:'atlas',detail:'PHE:D01'});
});
test('C01 observation cells reject omniscient, malformed and wrong-bit alternatives', () => {
  // All six actual rows are independently compared to executed Lean in the existing science lane.
  assert.deepEqual(project('Alex',observe('Alex',0)),project('Alex',observe('Alex',1)));
  assert.deepEqual(project('Mira',observe('Mira',0)),project('Mira',observe('Mira',2)));
  const view=project('Alex',true);
  assert.deepEqual(view.possible.map(w=>w.id),[0,1]);
  assert.equal(view.knowsMutual,false);assert.equal(view.knowsNotMutual,false);
  assert.ok(!('h' in view)&&!('actual' in view));
  assert.equal(project('Alex',false).knowsNotMutual,true);
  assert.equal(project('Mira',false).knowsNotMutual,true);
  assert.notDeepEqual(rows(),rows().map(r=>({...r,cell:[r.h],knowsMutual:r.mutual,knowsNotMutual:!r.mutual})));
  const wrong=model.map(w=>({...w}));wrong[1].Mira=true;
  assert.notDeepEqual(rows(),rows(wrong));
  assert.throws(()=>project('Alex',false,model.map(w=>({...w,Alex:true}))),/Contradictory/);
  assert.throws(()=>observe('Alex',3));
});

import {slowStart,slowMenu,slowStep,slowRun,pathStart,pathStep,pathExperiment,silenceStart,silenceStep,silenceProjection,silenceCases,reconcileReceipts,observedLinks,evaluatorTrace} from '../src/features/research/atlas/lt2-model.ts';
test('LT2 bounded initiation: independent choices, actual opportunity, and observed communication',()=>{
  assert.deepEqual(['PHE:D01','PHE:A01','RQ:S11','PHE:D02'].map(lessonFor),['c01','slow-burn','missed-paths','silence']);
  assert.equal(lessonFor('PHE:J09'),undefined);
  assert.equal(lessonFor('__proto__'),undefined);
  const first=slowStep(slowStart(),'shared');
  assert.equal(first.interest,false);
  assert.deepEqual(slowMenu(first),['solo']);
  assert.throws(()=>slowStep(first,'shared'),/Unavailable/);
  const actions=['shared','solo','shared'];
  const interest=slowRun(actions);
  assert.equal(interest.interest,true);assert.equal(interest.invitation,false);assert.equal(interest.assent,false);
  const declined=slowStep(interest,'invite'), accepted=slowStep(interest,'invite','accept');
  assert.equal(declined.outcome,'declined');assert.equal(declined.assent,false);
  assert.equal(accepted.outcome,'accepted');assert.equal(accepted.assent,true);
  assert.throws(()=>slowStep(declined,'invite'),/Unavailable/);
  assert.equal(slowStep(interest,'friendship').invitation,false);
  assert.equal(slowRun(['solo','solo','solo','friendship']).interest,false);
  const trace=['learning','formation','reporting'].map(r=>evaluatorTrace(r,false,[true,false,true]));
  assert.deepEqual(trace[0].map(x=>x.selected),trace[1].map(x=>x.selected));
  assert.notDeepEqual(trace[0].map(x=>x.desired),trace[1].map(x=>x.desired));
  assert.deepEqual(trace[1].map(x=>x.report),trace[2].map(x=>x.report));
  assert.notDeepEqual(trace[1].map(x=>x.selected),trace[2].map(x=>x.selected));
  const blocked=pathExperiment('opportunity',false),unwilling=pathExperiment('willingness',false);
  assert.equal(blocked.reportedOpen,unwilling.reportedOpen);assert.equal(blocked.edge,unwilling.edge);
  assert.equal(blocked.result.paired,0);assert.equal(unwilling.result.paired,0);
  assert.equal(blocked.result.arrivals,0);assert.equal(unwilling.result.arrivals,1);
  assert.equal(blocked.result.invitations,0);assert.equal(unwilling.result.invitations,1);
  const reopened=pathExperiment('opportunity',true);
  assert.equal(reopened.willing,blocked.willing);assert.equal(reopened.result.paired,1);
  assert.equal(pathExperiment('willingness',true).result.paired,0);
  assert.throws(()=>pathStep(pathStart(),'invite'),/Unavailable/);
  assert.throws(()=>pathStep(blocked.result,'invite'),/Unavailable/);
  const histories=silenceCases.map(kind=>['wait','project','wait'].reduce((s,a)=>silenceStep(s,a,kind),silenceStart()));
  assert.deepEqual(silenceProjection(histories[0]),silenceProjection(histories[1]));
  assert.deepEqual(silenceProjection(histories[1]),silenceProjection(histories[2]));
  assert.equal(silenceProjection(histories[1]).compatible.length,3);
  assert.throws(()=>silenceStep(histories[1],'wait'),/ended/);
  const received=silenceStep(histories[1],'receipt','unavailable');
  assert.deepEqual(silenceProjection(received).compatible,['unavailable','no-reply']);
  assert.deepEqual(silenceStep(received,'receipt','unavailable'),received);
  assert.deepEqual(silenceProjection(silenceStep(histories[0],'receipt','undelivered')).compatible,['undelivered']);
  assert.throws(()=>reconcileReceipts([{source:'channel:message-1',delivered:true},{source:'channel:message-1',delivered:false}]),/Conflicting/);
  assert.throws(()=>reconcileReceipts([{source:'untrusted',delivered:true}]),/Untrusted/);
  assert.deepEqual(observedLinks([0,1,4],4,[{parent:0,child:1},{parent:1,child:2},{parent:1,child:4},{parent:1,child:0}]),[{parent:0,child:1}]);
});

import {activeEpisode,leaveCurrent,stayStart,stayStep,stayMenu,breachStart,breachStep,breachProjection,actualIssues,repairStart,repairStep,repairMenu,repairComparison,withdrawRepair} from '../src/features/research/atlas/lt3-model.ts';
import {guardedEpisodeStep} from '../src/town-episodes.ts';
test('LT3 closure, actual agreement breach, scoped records and independent repair choices',()=>{
  assert.deepEqual(['PHE:F05','PHE:I02','PHE:G27'].map(lessonFor),['staying','breach-or-suspicion','repair']);
  const continued=stayStep(stayStart(false),'continue');
  const closed=stayStep(stayStart(false),'leave');
  assert.equal(continued.moved,closed.moved);assert.equal(continued.episode.phase,'active');assert.equal(closed.episode.phase,'idle');
  assert.equal(closed.episode.closedThrough,1);assert.equal(closed.moved,false);
  assert.deepEqual(stayMenu(continued),['leave']);
  assert.throws(()=>stayStep(closed,'relocate'),/Unavailable/);
  const moved=stayStep(stayStep(closed,'housing'),'relocate');
  assert.equal(moved.moved,true);assert.deepEqual(moved.episode,closed.episode);
  assert.equal(leaveCurrent(activeEpisode(),1,true).moved,true);
  assert.throws(()=>leaveCurrent(activeEpisode(),0,true),/current live/);
  assert.deepEqual(guardedEpisodeStep(closed.episode,{kind:'propose',id:1},true,true),closed.episode);
  assert.deepEqual(guardedEpisodeStep(closed.episode,{kind:'propose',id:2},false,true),closed.episode);
  const fresh=guardedEpisodeStep(closed.episode,{kind:'propose',id:2},true,true);
  assert.equal(guardedEpisodeStep(fresh,{kind:'form',id:2},true,true).phase,'proposed');
  for(const terms of ['exclusive','shared-funds']){
    const kept=breachStart(terms,'kept'),breached=breachStart(terms,'breached'),excluded=breachStart(terms,'excluded');
    assert.equal(actualIssues(kept),0);assert.equal(actualIssues(breached),1);assert.equal(actualIssues(excluded),0);
    assert.deepEqual(breachProjection(kept),breachProjection(breached));
    assert.deepEqual(breachProjection(excluded),breachProjection(breached));
    assert.equal(breachProjection(breached).known,'not established');
    assert.ok(!breachProjection(breached).records.some(text=>/Felt private attraction|Accepted a conflicting|Spent a unit/.test(text)));
    const disclosed=breachStep(breached,'clarify');
    assert.equal(breachProjection(disclosed).known,'disclosed breach');
    assert.equal(breachProjection(breachStep(kept,'clarify')).known,'scripted truthful compliance record');
    assert.throws(()=>breachStep(disclosed,'clarify'),/Unavailable/);
    const withdrawn=breachStep(breached,'leave');
    assert.equal(withdrawn.episode.phase,'idle');assert.equal(actualIssues(withdrawn),1);
    assert.equal(breachProjection(withdrawn).known,'not established');
    assert.throws(()=>breachStep(withdrawn,'clarify'),/Unavailable/);
    for(const s of [kept,breached,excluded,disclosed,withdrawn])
      assert.equal(s.budget.reserved+s.budget.sharedSpent+s.budget.privateSpent,terms==='shared-funds'?1:0);
    if(terms==='shared-funds'){
      assert.deepEqual(kept.budget,{reserved:0,sharedSpent:1,privateSpent:0});
      assert.deepEqual(breached.budget,{reserved:0,sharedSpent:0,privateSpent:1});
      assert.deepEqual(excluded.budget,{reserved:1,sharedSpent:0,privateSpent:0});
    }
  }
  const initial=repairStart(),forgiven=repairStep(initial,'forgive');
  assert.equal(forgiven.forgiveness,'forgiven');assert.equal(forgiven.trust,'low');assert.equal(forgiven.reliance,false);
  assert.equal(forgiven.leftContact,initial.leftContact);assert.deepEqual(forgiven.episode,initial.episode);
  assert.throws(()=>repairStep(forgiven,'raise-trust'),/Unavailable/);
  const failed=repairStep(initial,'observe',false);
  assert.equal(repairMenu(failed).includes('raise-trust'),false);
  const refusal=repairStep(repairStep(initial,'decline-apology'),'not-forgive');
  const higher=repairStep(repairStep(refusal,'observe',true),'raise-trust');
  assert.equal(higher.forgiveness,'not-forgiven');assert.equal(higher.apology,'declined');
  assert.equal(higher.trust,'higher');assert.equal(higher.reliance,false);
  const reliance=repairStep(higher,'rely');
  const revoked=withdrawRepair(reliance,'right');
  assert.equal(revoked.reliance,false);assert.equal(revoked.rightContact,false);assert.equal(revoked.episode.phase,'active');
  assert.throws(()=>repairStep(revoked,'observe'),/Unavailable/);assert.throws(()=>repairStep(revoked,'rely'),/Unavailable/);
  const separated=repairStep(revoked,'separate');
  assert.equal(separated.episode.phase,'idle');assert.equal(separated.leftContact,false);
  assert.equal(separated.trust,'higher');assert.equal(separated.forgiveness,'not-forgiven');
  assert.throws(()=>repairStep(separated,'observe'),/Unavailable/);
  assert.equal(repairComparison(false,true).trust,'low');assert.equal(repairComparison(true,false).trust,'higher');
  assert.equal(repairComparison(true,false).episode.phase,'idle');
  assert.equal(repairStep(repairStep(repairStart(),'separate'),'forgive').leftContact,false);
});
