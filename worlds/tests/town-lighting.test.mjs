import test from 'node:test';
import assert from 'node:assert/strict';
import {daylightAt,calendarClock,daylightPhases} from '../src/town-lighting.ts';
import {calendarTick} from '../src/town-calendar.ts';
test('daylight follows civil calendar slots, including leap-day rollover',()=>{
 assert.equal(daylightAt(0),'morning');
 for(const date of [{year:2028,month:2,day:28},{year:2028,month:2,day:29},{year:2028,month:3,day:1}]){
  for(let i=0;i<4;i++){
   const tick=calendarTick(date,i);
   assert.equal(daylightAt(tick),daylightPhases[i]);
   assert.ok(calendarClock(tick).toLowerCase().endsWith(daylightPhases[i]));
  }
 }
 assert.equal(calendarClock(4),'Monday · 2028-02-28 · Night');
 assert.equal(calendarClock(5),'Tuesday · 2028-02-29 · Morning');
});
