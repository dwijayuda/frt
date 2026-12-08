import test from 'node:test';
import assert from 'node:assert/strict';
import {paintedCoverage} from '../src/painted-coverage.ts';
import {createGeography,move,travelView,links,route} from '../src/town-geography.ts';
test('all public approaches in both painted districts share a step-free network',()=>{
 for(const district of ['riverside','campus'])for(const stepFree of [false,true]){
  assert.deepEqual(paintedCoverage(district,stepFree),[{anchors:48,venues:[0,1,2,3,4]}]);
 }
});
test('abstract itinerary labels preserve durations, accessibility and destination privacy',()=>{
 assert.ok(links.every(e=>e.circulation==='off-map'?e.accessible:!e.accessible));
 const g=createGeography();move(g,6,{destination:'campus:0',venue:0,activity:'Studying'},1);
 const view=travelView(g,6);
 assert.equal(view.mode,'off-map');assert.equal(view.stepFree,true);assert.equal(view.destination,undefined);
 assert.equal(view.total,route('riverside:home:6','campus:0',true).duration);
 assert.equal(view.remaining,2);assert.equal(view.slotsRemaining,1);
 assert.equal(travelView(g,6,true).destination,'Lecture hall · Hill Campus');
 move(g,6,{destination:'campus:0',venue:0,activity:'Studying'},2);
 assert.equal(travelView(g,6),undefined);
});
