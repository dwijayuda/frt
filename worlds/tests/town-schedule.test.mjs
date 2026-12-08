import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarTick,parseDateKey} from '../src/town-calendar.ts';
import {byPriority,canSchedule,occurrences,openDuring,reviseSchedule} from '../src/town-schedule.ts';

test('test-only places register duration, recurring windows and travel across years',()=>{
  const start=calendarTick(parseDateKey('2029-01-01'));
  const obligation={id:'appointment',activity:'Visit',place:'test-only:office',start,duration:2,priority:2,every:28};
  const [first,second]=occurrences(obligation,start,start+28);
  assert.equal(second.start,start+28);
  const open=(place,tick)=>place===obligation.place&&openDuring([{weekdays:[1],from:0,until:2}],tick);
  assert.equal(canSchedule(first,start-1,6,4,open),true);
  assert.equal(canSchedule(first,start,4,4,open),false);
  assert.equal(canSchedule(first,start,0,4,()=>true,[second]),true);
  assert.equal(canSchedule(first,start-1,6,4,open,[{...second,start:start-1,end:start+1}]),false);
  assert.equal(canSchedule({...first,end:start+3},start-1,6,4,open),false);
  assert.equal([first,{...first,plan:{...obligation,id:'urgent',priority:3}}].sort(byPriority)[0].plan.id,'urgent');
  assert.deepEqual(reviseSchedule([obligation],obligation.id,start-1,null),[]);
  assert.equal(reviseSchedule([obligation],obligation.id,start-1,start+7)[0].start,start+7);
  assert.throws(()=>reviseSchedule([obligation],obligation.id,start,start-1));
});
