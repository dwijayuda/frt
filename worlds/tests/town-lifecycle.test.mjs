import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTown,advanceTown,replayTown,townRecord} from '../src/town.ts';
import {publicCue,relationshipEpisodes,ownState} from '../src/town-lifecycle.ts';
test('known renewed episode retains both dates, history and independent consent boundary',()=>{
  const w=replayTown(JSON.stringify({model:'frt-town-v3',config:{seed:74,population:32,policy:'mixed',access:'open',adaptation:true},tick:171,interventions:[]}));
  const before=townRecord(w);
  const pair=relationshipEpisodes(w,4).find(x=>x.other===12);
  assert.ok(pair);
  assert.ok(pair.episodes.length>=2);
  assert.ok(pair.episodes[0].endedAt!==undefined);
  assert.ok(pair.episodes.at(-1).formedAt>=pair.episodes[0].endedAt);
  assert.equal(townRecord(w),before);
});
test('private interest, refusal and mood do not create public cues',()=>{
  const w=createTown();
  w.tick=10;
  w.people[0].mood='upset';w.people[0].recovery=3;
  w.events.push({tick:10,kind:'refusal',people:[0,1],text:'private',private:true});
  w.feeds.resident[0]=w.events.slice();
  assert.equal(publicCue(w,0),'neutral');
  assert.equal(ownState(w,0,'observer'),undefined);
  assert.equal(ownState(w,0,'resident',1),undefined);
  assert.deepEqual(ownState(w,0,'resident',0),{mood:'upset',recovery:3});
  assert.deepEqual(ownState(w,0,'researcher'),{mood:'upset',recovery:3});
  const e={tick:10,kind:'separation',people:[0,1],text:'public',private:false};
  w.feeds.followed[0]=[e];
  assert.equal(publicCue(w,0),'separation');
  w.tick++;
  assert.equal(publicCue(w,0),'neutral');
});
test('lifecycle presentation is read-only across seeded slots',()=>{
  let w=createTown();
  for(let i=0;i<24;i++){
    w=advanceTown(w);const before=structuredClone(w);
    for(const p of w.people){publicCue(w,p.id);relationshipEpisodes(w,p.id);ownState(w,p.id,'observer');}
    assert.deepEqual(w,before);
  }
});
