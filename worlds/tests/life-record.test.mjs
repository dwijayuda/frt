import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startLife,advanceLife,currentLife,seekLife} from '../src/life-history.ts';
import {exportLife,importLife} from '../src/life-record.ts';
test('researcher record replays exact prefix including interventions and automatic turns',()=>{
 let s=startLife();
 for(const x of [{kind:'environment',environment:'rotating'},{kind:'policy',actor:'mira',policy:'tradeoff'},{kind:'day'},{kind:'auto'},{kind:'work',actor:'mira'}])s=advanceLife(s,x);
 s=seekLife(s,4);
 const record=exportLife(s,'researcher');
 assert.deepEqual(currentLife(importLife(record)),currentLife(s));
 assert.equal(JSON.parse(record).inputs.length,4);
});
test('public export omits private states, profiles, policy input and replay secrets',()=>{
 let s=advanceLife(startLife(),{kind:'policy',actor:'mira',policy:'tradeoff'});
 const record=JSON.parse(exportLife(s,'observer'));
 assert.deepEqual(Object.keys(record).sort(),['day','events','format','relationships','version']);
 assert.ok(!JSON.stringify(record).includes('tradeoff'));
 assert.throws(()=>importLife(JSON.stringify(record)),/Invalid/);
});
test('rejects unknown fields, unsupported versions, impossible actions, and oversized inputs',()=>{
 const make=inputs=>JSON.stringify({format:'frt-life',version:1,inputs});
 assert.throws(()=>importLife(make([{kind:'auto',secret:1}])),/Invalid/);
 assert.throws(()=>importLife(make([{kind:'meet',actor:'mira',target:'mira'}])),/Invalid/);
 assert.throws(()=>importLife(make([{kind:'policy',actor:'mira',policy:'unknown'}])),/Invalid/);
 assert.throws(()=>importLife(make([{kind:'form',actor:'mira',target:'sol'}])),/Meet/);
 assert.throws(()=>importLife(make(Array(301).fill({kind:'auto'}))),/Invalid/);
 assert.throws(()=>importLife(' '.repeat(262145)),/256 KiB/);
 assert.throws(()=>importLife(JSON.stringify({format:'frt-life',version:2,inputs:[]})),/Invalid/);
});
