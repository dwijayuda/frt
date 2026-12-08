import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarTick,parseDateKey} from '../src/town-calendar.ts';
import {byPriority,canSchedule,chooseObligation,occurrences,openDuring,reviseSchedule} from '../src/town-schedule.ts';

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

test('test-only environments share one schedule and travel contract',()=>{
  const start=calendarTick(parseDateKey('2028-12-31'),3);
  const registered=[
    ['clinic',4,2,undefined],['hospital',8,3,undefined],['civic-office',12,1,undefined],
    ['worship',16,1,28],['workplace',20,3,28],['business',24,2,28],['school',28,2,28],
    ['childcare',32,1,28],['home',36,2,4],['ceremony',40,2,undefined],
    ['rail',44,1,4],['market',48,2,28],['other-town',52,2,undefined],
  ].map(([id,offset,duration,every])=>({id,activity:id,place:`fixture:${id}`,start:start+offset,duration,priority:1,every}));
  const opening=new Map(registered.map(plan=>[plan.place,[{weekdays:[0,1,2,3,4,5,6],from:0,until:4}]]));
  const access={slotBudget:4,travel:(from,to)=>from===to?0:6,isOpen:(place,tick)=>openDuring(opening.get(place)??[],tick)};
  for(const plan of registered){
    assert.equal(chooseObligation([plan],'fixture:origin',plan.start-1,access)?.plan.id,plan.id);
    assert.equal(chooseObligation([plan],'fixture:origin',plan.start,access),undefined);
    const moved=reviseSchedule([plan],plan.id,start,plan.start+4);
    assert.equal(chooseObligation(moved,'fixture:origin',plan.start+3,access)?.start,plan.start+4);
    assert.deepEqual(reviseSchedule(moved,plan.id,start,null),[]);
    if(plan.every)assert.equal(occurrences(plan,plan.start,plan.start+plan.every).length,2);
  }
});

test('a lower-priority commitment yields to an upcoming feasible conflict',()=>{
  const today=calendarTick(parseDateKey('2028-03-06'));
  const market={id:'market',activity:'Market',start:today,duration:2,place:'market',priority:1};
  const clinic={id:'clinic',activity:'Clinic',start:today+2,duration:1,place:'clinic',priority:2};
  const access={slotBudget:4,travel:(from,to)=>from===to||to==='market'?0:4,isOpen:()=>true};
  assert.equal(chooseObligation([market,clinic],'home',today,access),undefined);
  assert.equal(chooseObligation([market,clinic],'home',today+1,access)?.plan.id,'clinic');
  assert.equal(chooseObligation([market,clinic],'home',today,{...access,isOpen:place=>place!=='clinic'})?.plan.id,'market');
  assert.equal(chooseObligation([{...market,duration:1},clinic],'home',today,access)?.plan.id,'market');
  const [booking]=occurrences(clinic,today+2,today+2);
  assert.equal(canSchedule(booking,today+1,4,4,(_place,tick)=>tick===booking.start),false);
});
