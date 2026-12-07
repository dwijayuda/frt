import test from 'node:test';
import assert from 'node:assert/strict';
import {paintedCorridors,paintedRoute,paintedSegment,onPaintedPath,inPolygon} from '../src/painted-walkways.ts';
test('painted centreline routes stay within union of traced pavement',()=>{
 for(const district of ['riverside','campus'])for(const stepFree of [false,true]){
  const points=paintedCorridors[district].filter(c=>!stepFree||!c.stairs).map(c=>c.waypoint).filter(p=>onPaintedPath(district,p,stepFree));
  let connected=0;
  for(const a of points)for(const b of points){
   const route=paintedRoute(district,a,b,stepFree);
   if(!route.length)continue;
   connected++;assert.deepEqual(route[0],a);assert.deepEqual(route.at(-1),b);
   for(let i=1;i<route.length;i++)assert.ok(paintedSegment(district,route[i-1],route[i],stepFree));
  }
  assert.ok(connected>points.length);
 }
});
test('known stairs, water, garden and untraced shortcuts are rejected',()=>{
 assert.ok(onPaintedPath('riverside',[472,434],false));
 assert.equal(onPaintedPath('riverside',[472,434],true),false);
 assert.ok(onPaintedPath('riverside',[932,682],false));
 assert.equal(onPaintedPath('riverside',[932,682],true),false);
 assert.deepEqual(paintedRoute('riverside',[700,850],[1130,734],true),[]);
 assert.deepEqual(paintedRoute('campus',[800,500],[795,738],true),[]);
 assert.equal(paintedSegment('campus',[550,514],[1045,530],true),false);
 assert.ok(inPolygon([2,0],[[0,0],[4,0],[4,4],[0,4]]));
 // Stair exclusions override overlapping permitted pavement.
 assert.ok(onPaintedPath('riverside',[450,388],false));
 assert.equal(onPaintedPath('riverside',[450,388],true),false);
});
