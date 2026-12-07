import test from 'node:test';
import assert from 'node:assert/strict';
import {foregroundSlices,sliceClip,actorDepth,paintedPersonSize} from '../src/painted-depth.ts';
test('foreground slices have bounded coordinates, unique names and monotonic depth',()=>{
 for(const slices of Object.values(foregroundSlices)){
  assert.equal(new Set(slices.map(s=>s.id)).size,slices.length);
  for(const s of slices){assert.ok(s.polygon.length>=3);assert.ok(s.depth>0&&s.depth<=1024);
   for(const [x,y] of s.polygon)assert.ok(x>=0&&x<=1536&&y>=0&&y<=1024);
   assert.ok(sliceClip(s).startsWith('polygon('));assert.ok(actorDepth(s.depth-1)<s.depth);assert.ok(actorDepth(s.depth+1)>s.depth);
  }
  assert.deepEqual(slices.map(s=>s.depth),slices.map(s=>s.depth).sort((a,b)=>a-b));
 }
});
test('connected visual scale remains perspective-consistent without changing legacy sizes',()=>{
 assert.equal(paintedPersonSize(900,600),Math.max(22,900*(.02+600/65000)));
 assert.ok(paintedPersonSize(900,600,true)>paintedPersonSize(900,600));
 assert.ok(paintedPersonSize(900,850,true)>paintedPersonSize(900,320,true));
 assert.ok(paintedPersonSize(390,320,true)>=22);
});
