import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {classify,aggregate} from "./shadow.mjs";
const BASE="ad13f30a6309f251e7860fe32986e226886912d9";
const digest=x=>createHash("sha256").update(typeof x==="string"?x:JSON.stringify(x)).digest("hex");
const sha=x=>{if(typeof x!=="string"||!/^[a-f0-9]{40}$/.test(x)||/^0+$/.test(x))throw Error("invalid commit SHA");return x;};
const git=(...args)=>execFileSync("git",args,{maxBuffer:64*1024*1024});
const g=(...args)=>git(...args).toString("utf8").trim();
const decode=new TextDecoder("utf-8",{fatal:true});
function tree(ref){
  sha(ref);
  const out=decode.decode(git("ls-tree","-r","-z","--full-tree",ref));
  if(!out.endsWith("\0"))throw Error("incomplete tree");
  const m=new Map();
  for(const entry of out.slice(0,-1).split("\0")){
    const ix=entry.indexOf("\t"), hdr=entry.slice(0,ix).split(" "), p=entry.slice(ix+1);
    if(ix<0||hdr.length!==3||m.has(p)||!/^[a-f0-9]{40}$/.test(hdr[2]))throw Error("invalid tree row");
    m.set(p,{mode:hdr[0],type:hdr[1],sha:hdr[2]});
  }
  return m;
}
function changes(a,b){
  const keys=[...new Set([...a.keys(),...b.keys()])].sort();
  return keys.flatMap(path=>{const x=a.get(path),y=b.get(path);return JSON.stringify(x)===JSON.stringify(y)?[]:[{path,oldMode:x?.mode??null,newMode:y?.mode??null,old:x??null,new:y??null}];});
}
function inventoryDigest(m){return digest([...m].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));}
function ancestor(a,b){try{git("merge-base","--is-ancestor",sha(a),sha(b));return true;}catch{return false;}}
function inspect(base,head,tested,event,eventBase){
  const b=tree(base),h=tree(head),t=tree(tested),e=tree(eventBase);
  const bh=changes(b,h),bt=changes(b,t),ht=changes(h,t),eh=changes(e,h),et=changes(e,t);
  const identity={repository:"1484996755",base,head,tested,tree:g("rev-parse",tested+"^{tree}"),event,policy:"shadow-untrusted-v1"};
  const facts={identity,complete:true,ancestry:ancestor(base,head)&&ancestor(eventBase,tested),inventoryDigest:digest({bh,bt,ht,eh,et}),closureId:inventoryDigest(t),claim:"shadow-only",changes:bh,testedDiff:ht.length!==0};
  // Whole-tree identity is not proof of transitive independence. No certificate
  // of closure/non-consumption is supplied by the candidate itself.
  const route=classify(facts,null);
  return {identity,eventBase,counts:{baseHead:bh.length,baseTested:bt.length,headTested:ht.length,eventBaseHead:eh.length,eventBaseTested:et.length},inventory:{bh,bt,ht,eh,et},inventoryDigest:facts.inventoryDigest,wholeTreeDigest:facts.closureId,route};
}
function main(){
  const ev=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  if(String(ev.repository?.id)!=="1484996755")throw Error("unexpected repository");
  const event=process.env.GITHUB_EVENT_NAME;
  const tested=sha(g("rev-parse","HEAD"));
  if(tested!==sha(process.env.GITHUB_SHA))throw Error("checkout differs from event");
  let head,eventBase,unresolved=[];
  if(event==="pull_request"){
    if(String(ev.pull_request?.head?.repo?.id)!=="1484996755")throw Error("external PR not in this scope");
    head=sha(ev.pull_request.head.sha);eventBase=sha(ev.pull_request.base.sha);
    if(eventBase!==BASE)unresolved.push("moving-event-base");
  }else if(event==="push"){
    head=sha(ev.after);
    if(head!==tested)throw Error("push checkout mismatch");
    if(/^0+$/.test(ev.before??"")){eventBase=BASE;unresolved.push("new-ref-no-event-base");}
    else eventBase=sha(ev.before);
  }else throw Error("unsupported trigger");
  const crosswalk=JSON.parse(readFileSync("tools/ftsjm_ci1/original-workflow-inventory.json","utf8"));
  for(const w of crosswalk){
    if(g("rev-parse",BASE+":"+w.path)!==w.blob||g("rev-parse",tested+":"+w.path)!==w.blob)throw Error("original workflow differs: "+w.path);
  }
  // Preserve every pre-existing workflow, even unrelated tracks not yet
  // mapped in the narrow CI1 inventory. Any difference is a blocker.
  const baselineWorkflows=[...tree(BASE)].filter(([p])=>p.startsWith(".github/workflows/"));
  const testedTree=tree(tested);
  for(const [p,v] of baselineWorkflows){
    if(JSON.stringify(testedTree.get(p))!==JSON.stringify(v))throw Error("pre-existing workflow differs: "+p);
  }
  const candidate=inspect(BASE,head,tested,event,eventBase);
  const samples=[
    inspect("3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6",BASE,BASE,"historical-documentation","3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6"),
    inspect("66460a9f5dc92e82bfa3d2addcf782a2ecdecba9","3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6","3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6","historical-G6","66460a9f5dc92e82bfa3d2addcf782a2ecdecba9")
  ];
  const report={status:"ADVISORY_ONLY",run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,unresolved,candidate,samples,
    originalSteps:crosswalk.reduce((n,w)=>n+w.steps.length,0),
    originalWorkflowCount:baselineWorkflows.length,
    unmappedOriginalWorkflows:baselineWorkflows.map(([p])=>p).filter(p=>!crosswalk.some(w=>w.path===p)),
    sourceTrust:"CANDIDATE_ADVISORY_ONLY",
    currentReadiness:aggregate(candidate.route.currentFloor,[],{},{identity:candidate.identity,claim:"shadow-only",closure:candidate.wholeTreeDigest,activeDisposition:false}),
    trustedEvaluator:"UNESTABLISHED",activation:"NOT_PERFORMED"};
  writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n");
  console.log("CI1_SHADOW",JSON.stringify({candidate:candidate.route,samples:samples.map(s=>({identity:s.identity,route:s.route,counts:s.counts})),readiness:report.currentReadiness,originalSteps:report.originalSteps,unresolved}));
}
main();
