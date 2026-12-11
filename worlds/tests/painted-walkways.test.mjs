import test from 'node:test';
import assert from 'node:assert/strict';
import {paintedCorridors,paintedEntries,paintedRoute,paintedSegment,onPaintedPath,inPolygon} from '../src/painted-walkways.ts';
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
 assert.ok(onPaintedPath('riverside',[947,701],true));
 assert.deepEqual(paintedRoute('riverside',[700,850],[1130,734],true),[]);
 assert.deepEqual(paintedRoute('campus',[800,500],[795,738],true),[]);
 assert.equal(paintedSegment('campus',[550,514],[1045,530],true),false);
 assert.ok(inPolygon([2,0],[[0,0],[4,0],[4,4],[0,4]]));
 // The upper forecourt's left edge retains its tolerance outside the bounds.
 assert.ok(paintedSegment('riverside',[235-5e-10,300],[235-5e-10,308],true));
 assert.equal(onPaintedPath('riverside',[235-1e-4,304],true),false);
 // Stair exclusions override overlapping permitted pavement.
 assert.ok(onPaintedPath('riverside',[460,491],false));
 assert.equal(onPaintedPath('riverside',[460,491],true),false);
});

test('specific painted repairs connect through their new pavement without garden or stair shortcuts',()=>{
 const cases=[
  ['riverside',[389,385],[141,404],'annex-ramp-upper'],
  ['riverside',[141,404],[215,597],'annex-ramp-lower'],
  ['riverside',[350,304],[865,401],'annex-studio-walk'],
  ['riverside',[675,581],[1135,735],'bridge-east-ramp'],
  ['campus',[918,320],[1105,462],'studio-garden-path'],
 ];
 for(const [district,from,to,through] of cases){
  const route=paintedRoute(district,from,to,true);
  const landmark=paintedCorridors[district].find(c=>c.id===through);
  assert.ok(route.length>2,through);
  assert.ok(route.slice(1,-1).some(p=>inPolygon(p,landmark.polygon)),through);
  for(let i=1;i<route.length;i++)assert.ok(paintedSegment(district,route[i-1],route[i],true),through);
 }
 assert.equal(paintedSegment('riverside',[141,404],[418,530],true),false);
 assert.equal(paintedSegment('riverside',[675,581],[1135,735],true),false);
 const upper=paintedRoute('riverside',[389,385],[141,404],true);
 assert.ok(upper.length>1&&upper.every(([,y])=>y<=428),'upper ramp joins the landing without going around the district');
 assert.equal(paintedSegment('campus',[918,320],[1078,478],true),false);
 assert.equal(onPaintedPath('campus',[1230,390],true),false);
 assert.equal(paintedSegment('campus',[913,715],[1048,762],true),false);
});

test('both district entries attach to the step-free network',()=>{
 assert.ok(paintedRoute('riverside',paintedEntries.riverside,[1135,735],true).length>=2);
 assert.ok(paintedRoute('campus',paintedEntries.campus,[918,320],true).length>=2);
});
