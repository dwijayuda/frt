import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ageOn,calendarAt,calendarTick,dateKey,leapYear,parseDateKey} from '../src/town-calendar.ts';

test('civil slots retain weekday, month and year boundaries without local time',()=>{
  assert.equal(calendarAt(0).weekdayName,'Monday');
  assert.equal(calendarAt(4).slot,3);
  assert.equal(dateKey(calendarAt(5).date),'2028-02-29');
  assert.equal(calendarAt(5).weekdayName,'Tuesday');
  assert.equal(dateKey(calendarAt(9).date),'2028-03-01');
  const year=calendarTick(parseDateKey('2029-01-01'));
  assert.equal(dateKey(calendarAt(year-1).date),'2028-12-31');
  assert.equal(dateKey(calendarAt(year).date),'2029-01-01');
  assert.equal(leapYear(2100),false);
  assert.equal(leapYear(2000),true);
  assert.throws(()=>parseDateKey('2029-02-29'));
  assert.throws(()=>calendarAt(-1));
});

test('leap birthday consistently uses February 28 in non-leap years',()=>{
  const birth=parseDateKey('2000-02-29');
  assert.equal(ageOn(birth,parseDateKey('2028-02-28')),27);
  assert.equal(ageOn(birth,parseDateKey('2028-02-29')),28);
  assert.equal(ageOn(birth,parseDateKey('2029-02-27')),28);
  assert.equal(ageOn(birth,parseDateKey('2029-02-28')),29);
});
