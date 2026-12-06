import {test} from "node:test";
import assert from "node:assert/strict";
import {anchorResult,fraction} from "./anchor-model.mjs";
test("AH04 exact targets and edge cases",()=>{
  const expected={50:["0","0","0","0","0"],60:["0","0","1/5","1/5","37/125"],75:["0","0","1/2","1/2","11/16"],100:["0","0","1","1","1"]};
  for(const [q,values] of Object.entries(expected))for(let h=0;h<=4;h++)assert.equal(fraction(anchorResult(Number(q),h).tv),values[h]);
  assert.equal(fraction(anchorResult(75,4).error),"5/32");
  assert.equal(fraction(anchorResult(100,8,false).error),"1/2");
  assert.throws(()=>anchorResult(40,2),RangeError);
  assert.throws(()=>anchorResult(75,9),RangeError);
});
