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
  assert.deepEqual(searchAtlas({...filter,availability:'lesson'}).map(e=>e.id).sort(),['PHE:A01','PHE:D01','PHE:D02','PHE:F05','PHE:G21','PHE:G27','PHE:I02','PHE:I04','PHE:J01','PHE:J09','PHE:J16','PHE:K01','PHE:K07','PHE:K08','PHE:L13','RQ:A04','RQ:A05','RQ:G01','RQ:G03','RQ:G06','RQ:K01','RQ:K06','RQ:L01','RQ:O08','RQ:O09','RQ:O10','RQ:P07','RQ:S05','RQ:S11','RQ:X02','RQ:X09']);
  assert.equal(searchAtlas({...filter,availability:'research'}).length,424);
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
  assert.equal(lessonFor('PHE:J10'),undefined);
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

import {goodbyeStart,goodbyeMenu,goodbyeStep,goodbyeProjection,goodbyeComparison,renewalCase,optionalActivityCase,allocateWindow,projectProfiles,goalsStart,goalsMenu,goalsStep,careStart,careMenu,careStep,careProjection,careCompatible} from '../src/features/research/atlas/lt4-model.ts';
test('LT4 mixed affect, independent goals, voluntary care and bounded rival controls',()=>{
  assert.deepEqual(['PHE:J09','RQ:G01','RQ:L01'].map(lessonFor),['after-goodbye','two-goals','care-without-debt']);
  const initial=goodbyeStart(),flat=goodbyeStart(0.5,false);
  assert.equal(initial.episode.phase,'idle');assert.equal(initial.episode.closedThrough,1);
  assert.ok(initial.own.values.longing>0&&initial.own.values.relief>0);
  assert.equal(flat.own.values.longing,0);assert.deepEqual(goodbyeMenu(initial),goodbyeMenu(flat));
  assert.deepEqual(goodbyeComparison(0,true,false)[0].values,goodbyeComparison(1,true,false)[0].values);
  assert.ok(goodbyeComparison(1,true,false)[3].values.longing>goodbyeComparison(0,true,false)[3].values.longing);
  const supported=goodbyeStep(initial,'accept-support'),refused=goodbyeStep(initial,'accept-support',false);
  assert.ok(supported.own.values.sadness<initial.own.values.sadness);
  assert.deepEqual(refused.own.values,initial.own.values);
  assert.deepEqual(supported.episode,initial.episode);assert.deepEqual(supported.memory,initial.memory);
  assert.throws(()=>goodbyeStep(supported,'accept-support'),/Unavailable/);
  const seen=goodbyeStep(goodbyeStep(initial,'public-encounter'),'own-project');
  assert.equal(seen.activity,true);assert.equal(seen.episode.phase,'idle');assert.deepEqual(seen.memory,initial.memory);
  assert.ok(!('partner' in goodbyeProjection(seen))&&!('retention' in goodbyeProjection(seen)));
  let later=goodbyeStep(initial,'decline-support');
  for(let i=0;i<3;i++)later=goodbyeStep(later,'advance');
  assert.throws(()=>goodbyeStep(later,'advance'),/Unavailable/);
  for(const row of goodbyeComparison(1,true,true))for(const value of Object.values(row.values))assert.ok(value>=0&&value<=10);
  assert.throws(()=>goodbyeStart(-1),/Retention/);
  assert.deepEqual(optionalActivityCase(1,false),{selected:true,available:false,episode:'idle'});
  assert.deepEqual(optionalActivityCase(1,true),{selected:false,available:true,episode:'idle'});
  assert.deepEqual(optionalActivityCase(0,true),{selected:true,available:false,episode:'idle'});
  assert.equal(renewalCase('stale').phase,'idle');assert.equal(renewalCase('withdrawn').phase,'idle');
  assert.equal(renewalCase('fresh').phase,'active');assert.equal(renewalCase('fresh').closedThrough,1);
  assert.deepEqual(projectProfiles([{credit:1,audioAuthorized:true}]),['00','10','01']);
  assert.deepEqual(projectProfiles([{credit:2,audioAuthorized:true}]),['00','10','01','11']);
  assert.deepEqual(projectProfiles([{credit:2,audioAuthorized:false}]),['00','01']);
  assert.deepEqual(allocateWindow(2,[0,0,1],true),{done:[true,true],remaining:0});
  const one=goalsStep(goalsStart(),'request');assert.deepEqual(one.owned,[true,false]);assert.equal(one.remaining,0);
  const refusedScope=goalsStep(goalsStart(2),'withdraw');assert.ok(!goalsMenu(refusedScope).includes('request'));
  assert.throws(()=>goalsStep(refusedScope,'request'),/Unavailable/);
  assert.deepEqual(goalsStep(refusedScope,'decline').owned,[false,true]);
  const owned=goalsStep(goalsStep(one,'withdraw'),'solo');assert.equal(owned.solo,true);assert.equal(owned.owned[0],true);
  assert.throws(()=>goalsStep(one,'request'),/Unavailable/);
  assert.deepEqual(careCompatible('direct',true,false),careCompatible('private-return',true,false));
  assert.deepEqual(careCompatible('direct',true,true),{help:true,decline:false});
  assert.deepEqual(careCompatible('private-return',true,true),{help:false,decline:true});
  assert.deepEqual(careCompatible('direct',true,false,2),{help:true,decline:true});
  const help=careStart(),rival=careStart('private-return');assert.deepEqual(careProjection(help),careProjection(rival));
  const decline=careStep(help,'decline');assert.equal(decline.providerTime,1);assert.equal(decline.delivered,false);
  assert.equal(careStep(decline,'own-task').ownActivity,true);
  const accepted=careStep(help,'accept');assert.equal(accepted.providerTime,0);assert.equal(accepted.delivered,true);
  assert.throws(()=>careStep(accepted,'accept'),/Unavailable/);
  const noOffer=careStart('private-return',true);assert.deepEqual(careMenu(noOffer),['own-task']);
  assert.ok(!('motive' in careProjection(accepted)));
});

import {visitStart,visitStep,visitMenu,visitArrival,visitProjection,visitScene,visitSourceRows,visitComparison} from '../src/features/research/atlas/lt5-model.ts';
import {homePlace as visitHome,occupancy as visitOccupancy} from '../src/town-geography.ts';
test('LT5 actual arrival, finite resources, independent contact and authorized follow',()=>{
  assert.deepEqual(['PHE:K01','PHE:K07','PHE:K08','RQ:S05'].map(lessonFor),Array(4).fill('day-of-possibilities'));
  for(const id of ['cafe','studio','terrace']){
    const initial=visitStart(id);assert.deepEqual(visitScene(initial),{kind:'private'});
    const arrival=visitArrival(id);assert.equal(arrival.phase,'arrived');assert.equal(arrival.travel,id==='studio'?6:2);
    assert.equal(arrival.remaining,2);assert.equal(visitScene(arrival).kind,'scene');
    const copy=visitProjection(arrival),task=visitStep(arrival,'task');
    assert.deepEqual(visitProjection(arrival),copy);assert.equal(task.taskDone,true);
    assert.equal(task.credit,id==='terrace'?1:0);assert.equal(task.remaining,1);
    assert.throws(()=>visitStep(task,'task'),/Unavailable/);
    const accepted=visitStep(task,'conversation');assert.equal(accepted.contacts,1);assert.equal(accepted.remaining,0);
    assert.ok(!visitMenu(accepted).includes('conversation'));
    let left=visitStep(accepted,'leave');if(left.phase==='returning')left=visitStep(left,'continue');
    assert.equal(left.phase,'done');assert.equal(left.geo.positions[0].at,visitHome(0));assert.equal(left.travel,2*arrival.travel);
    assert.deepEqual(visitScene(left),{kind:'private'});
    const absent=visitArrival(id,'absent'),declines=visitArrival(id,'ordinary',false);
    assert.ok(!visitMenu(absent).includes('conversation'));
    assert.deepEqual(visitScene(declines),visitScene(arrival));
    assert.deepEqual(visitProjection(declines),visitProjection(arrival));
    assert.equal(visitStep(declines,'conversation').contacts,0);
    for(const context of ['closed','full']){
      const blocked=visitArrival(id,context);assert.equal(blocked.phase,'blocked');assert.equal(visitProjection(blocked).advertised,visitProjection(arrival).advertised);
      assert.equal(blocked.geo.positions[0].at,visitHome(0));assert.ok(!visitMenu(blocked).includes('conversation'));
      assert.equal(visitScene(blocked).kind,'private');assert.equal(visitStep(blocked,'task').credit,1);
    }
    const full=visitStart(id,'full');assert.ok(visitOccupancy(full.geo,id==='studio'?'campus:1':id==='cafe'?'riverside:4':'riverside:3')>=8);
    assert.equal(visitStep(arrival,'leave').contacts,0);
  }
  const travelling=visitStep(visitStart('studio'),'begin');
  assert.equal(travelling.phase,'outward');assert.equal(travelling.geo.positions[0].at,null);
  assert.equal(travelling.remaining,0);assert.deepEqual(visitMenu(travelling),['continue']);
  assert.deepEqual(visitScene(travelling),{kind:'travel'});
  assert.ok(!JSON.stringify(visitProjection(travelling)).includes('campus:1'));
  const online=visitArrival('online');assert.equal(online.geo.positions[0].at,visitHome(0));
  assert.deepEqual(visitScene(online),{kind:'online'});
  const submitted=visitStep(online,'send');assert.equal(submitted.message,'pending');assert.equal(submitted.contacts,0);
  assert.equal(submitted.credit,0);assert.throws(()=>visitStep(submitted,'send'),/Unavailable/);
  const delivered=visitStep(submitted,'deliver');assert.equal(delivered.message,'delivered');assert.equal(delivered.contacts,1);
  assert.equal(delivered.geo.positions[0].at,visitHome(0));assert.equal(delivered.travel,0);
  assert.equal(visitStep(submitted,'leave').message,'cancelled');
  assert.ok(!visitMenu(visitArrival('online','withheld')).includes('send'));
  for(const context of ['withdrawn','absent']){
    const noDelivery=visitStep(visitStep(visitArrival('online',context),'send'),'deliver');
    assert.equal(noDelivery.message,'not-delivered');assert.equal(noDelivery.contacts,0);
    assert.equal(noDelivery.geo.positions[0].at,visitHome(0));
    assert.ok(!JSON.stringify(visitProjection(noDelivery)).includes(context==='absent'?'absent':'withdrawn'));
  }
  assert.deepEqual(visitSourceRows(),['S11,false,false,false','S11,false,true,false','S11,true,false,false','S11,true,true,true']);
  assert.equal(visitComparison('online').length,4);assert.equal(visitComparison('studio').length,5);
  assert.ok(visitComparison('studio').every(row=>row.advertised));
  assert.deepEqual(visitStep(visitStep(visitArrival('cafe'),'task'),'conversation'),visitStep(visitStep(visitArrival('cafe'),'task'),'conversation'));
});
