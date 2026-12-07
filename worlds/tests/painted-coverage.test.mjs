import test from 'node:test';
import assert from 'node:assert/strict';
import {paintedCoverage} from '../src/painted-coverage.ts';
import {createGeography,move,travelView,links,route} from '../src/town-geography.ts';
test('painted coverage audit distinguishes disconnected pavement from model circulation',()=>{
 assert.deepEqual(paintedCoverage('riverside',false),[{anchors:40,venues:[0,1,2,4]},{anchors:8,venues:[3]}]);
 assert.deepEqual(paintedCoverage('riverside',true),[{anchors:12,venues:[0]},{anchors:20,venues:[1,2]},{anchors:8,venues:[3]},{anchors:8,venues:[4]}]);
 for(const stepFree of [false,true])assert.deepEqual(paintedCoverage('campus',stepFree),[{anchors:36,venues:[0,2,3,4]},{anchors:12,venues:[1]}]);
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
