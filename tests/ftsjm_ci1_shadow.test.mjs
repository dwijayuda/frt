import {same,classify,aggregate,transition,FLOOR} from "../tools/ftsjm_ci1/shadow.mjs";
function runControls(){
  const id={repository:"1484996755",base:"b",head:"h",tested:"h",tree:"t",event:"push",policy:"p"};
  const mk=(paths,extra={})=>({complete:true,ancestry:true,identity:id,inventoryDigest:"d",closureId:"c",claim:"bounded",changes:paths.map(path=>({path,oldMode:"100644",newMode:"100644"})),...extra});
  const route=(f,expected)=>classify(f,{verified:true,complete:true,identity:f.identity,inventoryDigest:f.inventoryDigest,closureId:f.closureId,claim:f.claim,lanes:expected});
  const ctx={identity:id,claim:"bounded",closure:"c",activeDisposition:false};
  const ev={run:"r",job:"j",attempt:1,source:"trusted",event:"push",tested:"h"};
  const a={path:"evidence",size:1,sha256:"a".repeat(64),verifiedBytes:true};
  const receipt={id:"s",identity:id,execution:ev,claim:"bounded",closure:"c",status:"PASS",exit:0,artifacts:[a]};
  const observation={...receipt,verified:true,archiveRequired:true,executed:true,semanticComplete:true,kind:"science"};
  const expectation={verified:true,identity:id,execution:ev,claim:"bounded",closure:"c",archiveRequired:true,freshRequired:false,kind:"science",artifacts:[a]};
  ctx.expected={s:expectation};ctx.requiredIds=["s"];ctx.expectedSetVerified=true;
  const agg=(r=[receipt],o={s:observation},x=ctx,req=["s"])=>aggregate(req,r,o,x);
  const eq=(a,b)=>same(a,b);
  const full=["D","S","I","W"];
  const docs=mk(["docs/ftsjm/note.md"]);
  const sci=mk(["FTSJM/SJ7/Core.lean"]);
  const originalIdentity={...id,head:"old",tested:"old"};
  const producingExecution={...ev,run:"old",tested:"old"};
  const reuse={validated:true,originalStatus:"PASS",claim:"bounded",closure:"c",originalIdentity,producingExecution};
  const reuseR={...receipt,status:"REUSED",reuse};
  const reuseO={...observation,status:"REUSED",reuse,freshRequired:false};
  ctx.reuseExpected={s:{verified:true,claim:"bounded",closure:"c",originalIdentity,producingExecution,artifacts:[a]}};
  const badR={...receipt,status:"FAIL",exit:1};
  const productO={...observation,status:"FAIL",exit:1,kind:"pure-product",mixed:false};
  const productCtx={...ctx,expected:{s:{...expectation,kind:"pure-product"}}};
  const disp={verified:true,productOnly:true,disjoint:true,scope:"bounded",identity:id};
  const tr={separateAuthority:true,trustedPolicy:true,coverage:true,uniqueSource:true,eventsCovered:true,priorChecksVerified:true,newChecksVerified:true,rollbackVerified:true};
  // Expected results stated directly from CI07, not derived from actual output.
  const cases=[
    ["A01",()=>eq(route(mk(["docs/ftsjm/AI-ONLY-COMPLETION-SCOPE-AMENDMENT.md"]),full).conservative,full)&&eq(route(docs,["D"]).conservative,["D"])&&eq(route({...docs,claimExpansion:true},["D","S"]).conservative,["D","S"])&&eq(classify(docs).conservative,full)],
    ["A02",()=>eq(route({...docs,machineConsumed:true,mixed:true},["D","S","W"]).conservative,["D","S","W"])],
    ["A03",()=>eq(route(mk(["FTSJM/SJ7/Core.lean","docs/ftsjm/renamed.md"]),["D","S"]).conservative,["D","S"])],
    ["A04",()=>agg([reuseR],{s:{...reuseO,reuse:{...reuseO.reuse,closure:"changed"}}}).status==="BLOCKED"],
    ["A05",()=>eq(route({...docs,complete:false},full).conservative,full)&&eq(route({...docs,unknownDependency:true},full).conservative,full)],
    ["A06",()=>eq(route({...sci,oracleChangedTogether:true},full).conservative,full)],
    ["A07",()=>eq(route(mk(["tools/ftsjm_ci1/shadow.mjs"]),full).conservative,full)&&agg([receipt],{s:{...observation,verified:false}}).status==="BLOCKED"&&agg([receipt],{s:observation},{...ctx,expected:{}}).status==="BLOCKED"],
    ["A08",()=>agg([{...receipt,status:"SKIPPED"}],{s:{...observation,status:"SKIPPED"}}).status==="BLOCKED"],
    ["A09",()=>agg([],{}).status==="BLOCKED"&&agg([],{},ctx,[]).status==="BLOCKED"&&agg([receipt],{s:observation},{...ctx,requiredIds:["s","missing"],expected:{s:expectation,missing:expectation}}).status==="BLOCKED"],
    ["A10",()=>agg([receipt,receipt]).status==="BLOCKED"&&agg([receipt,{...receipt,id:"unknown"}]).status==="BLOCKED"],
    ["A11",()=>eq(route({...docs,testedDiff:true},full).conservative,full)&&agg([receipt],{s:observation},{...ctx,identity:{...id,tested:"merge"}}).status==="BLOCKED"],
    ["A12",()=>agg([{...receipt,execution:{...ev,attempt:2}}]).status==="BLOCKED"&&agg([{...receipt,artifacts:[{...a,sha256:"b".repeat(64)}]}]).status==="BLOCKED"&&agg([{...receipt,execution:{...ev,source:"spoof"}}],{s:{...observation,execution:{...ev,source:"spoof"}}}).status==="BLOCKED"&&agg([{...reuseR,reuse:{...reuse,producingExecution:{...producingExecution,attempt:2}}}],{s:{...reuseO,reuse:{...reuse,producingExecution:{...producingExecution,attempt:2}}}}).status==="BLOCKED"],
    ["A13",()=>agg([{...receipt,status:"CANCELLED"}],{s:{...observation,status:"CANCELLED"}}).status==="BLOCKED"&&agg([reuseR],{s:reuseO}).status==="TECHNICALLY_READY"],
    ["A14",()=>agg([badR],{s:productO},{...productCtx,dispositionSimulation:true,activeDisposition:true,dispositions:{s:disp}}).status==="TECHNICALLY_READY"&&agg([badR],{s:productO},{...ctx,dispositions:{s:disp}}).status==="FAIL"],
    ["A15",()=>agg([badR],{s:productO}).status==="FAIL"],
    ["A16",()=>agg([badR],{s:{...productO,mixed:true}},{...productCtx,dispositionSimulation:true,activeDisposition:true,dispositions:{s:disp}}).status==="FAIL"],
    ["A17",()=>agg([badR],{s:{...observation,status:"FAIL",exit:1}}).status==="FAIL"],
    ["A18",()=>agg([receipt],{s:{...observation,semanticComplete:false}}).status==="BLOCKED"],
    ["A19",()=>agg([receipt],{s:{...observation,executed:false,semanticComplete:false}}).status==="BLOCKED"],
    ["A20",()=>route(mk(["FTSJM/SJ8/Bridge.lean"],{release:true,adapter:true,interchangeClaim:true}),["D","S","I","W","R"]).conservative.includes("W")],
    ["A21",()=>eq(route({...sci,toolchainChanged:true},full).conservative,full)&&agg([reuseR],{s:reuseO},{...ctx,closure:"new"}).status==="BLOCKED"],
    ["A22",()=>agg([reuseR],{s:{...reuseO,freshRequired:true}}).status==="BLOCKED"&&agg([reuseR],{s:{...reuseO,freshRequired:false}},{...ctx,expected:{s:{...expectation,freshRequired:true}}}).status==="BLOCKED"],
    ["A23",()=>{const x=agg([receipt],{s:observation},{...ctx,reviewRequired:true,reviewSatisfied:false});return x.status==="TECHNICALLY_READY"&&x.ownerDecision==="PENDING"&&x.qualifiedReview==="PENDING"&&!x.accepted;}],
    ["A24",()=>agg([receipt],{s:observation},{...ctx,claim:"expanded"}).status==="BLOCKED"&&agg([receipt],{s:observation},{...ctx,identity:{...id,head:"new"}}).status==="BLOCKED"],
    ["A25",()=>eq(route(sci,["D","S"]).conservative,["D","S"])&&eq(classify(sci).currentFloor,FLOOR)],
    ["A26",()=>agg([{...receipt,artifacts:[]}],{s:{...observation,archiveRequired:false,artifacts:[]}}).status==="BLOCKED"&&agg([{...receipt,artifacts:[a,a]}],{s:{...observation,artifacts:[a,a]}}).status==="BLOCKED"],
    ["A27",()=>!transition({...tr,uniqueSource:false}).ready&&!transition({...tr,eventsCovered:false}).ready&&transition(tr).ready],
    ["A28",()=>!transition({...tr,unresolvedRed:true}).ready&&!transition({...tr,rollbackVerified:false}).ready&&!transition({...tr,partialCutover:true}).ready]
  ];
  return cases.map(([id,fn])=>{try{return {id,pass:fn()===true}}catch(e){return {id,pass:false,error:String(e)}}});
}
const rows=runControls();
for(const r of rows) console.log(JSON.stringify(r));
if(rows.some(r=>!r.pass)) process.exitCode=1;
console.log("CI1_CONTROLS",rows.filter(r=>r.pass).length,rows.length);
