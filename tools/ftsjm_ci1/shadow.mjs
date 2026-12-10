// CI1 M2 shadow only. No acceptance or policy activation.
const LANES=["D","S","I","W"];
const FLOOR=["general.lean","general.browser","general.worlds"];
function same(a,b){if(a===b)return true;if(a===null||b===null||typeof a!=="object"||typeof b!=="object")return false;if(Array.isArray(a)!==Array.isArray(b))return false;const ak=Object.keys(a).sort(),bk=Object.keys(b).sort();return ak.length===bk.length&&ak.every((k,i)=>k===bk[i]&&same(a[k],b[k]));}
function classify(f,proof=null){
  const issues=[], changed=Array.isArray(f.changes)?f.changes:[];
  let hypothesis=new Set(["D"]),seen=new Set();
  const all=()=>LANES.forEach(x=>hypothesis.add(x));
  if(!f.complete||!f.ancestry||!f.inventoryDigest||!f.identity||!f.closureId||f.testedDiff||!changed.length){issues.push("incomplete-or-different-tree");all();}
  for(const d of changed){
    const p=d.path;
    if(typeof p!=="string"||!p||seen.has(p)||p.includes("\0")||p.split("/").some(x=>x===".."||x===""||x===".")){issues.push("invalid-inventory");all();continue;}
    seen.add(p);
    if(!["100644","100755",null].includes(d.oldMode)||!["100644","100755",null].includes(d.newMode)||(!d.oldMode&&!d.newMode)){issues.push("unclassified-mode");all();continue;}
    if(p==="docs/ftsjm/AI-ONLY-COMPLETION-SCOPE-AMENDMENT.md"||p==="docs/ftsjm/CI1-SHADOW-IMPLEMENTATION.md"||p.startsWith(".github/")||p.startsWith("tools/ftsjm_ci1/")||p==="tests/ftsjm_ci1_shadow.test.mjs"||["lakefile.toml","lake-manifest.json","lean-toolchain"].includes(p)){
      issues.push("shared-or-verifier-input");all();
    }else if(p.startsWith("docs/ftsjm/")){
      if(f.machineConsumed||f.claimExpansion){hypothesis.add("S");if(f.interchangeClaim)hypothesis.add("I");if(f.mixed||f.adapter)hypothesis.add("W");}
    }else if(p==="FTSJM.lean"||p.startsWith("FTSJM/SJ7/")||/^tests\/(FTSJMSJ7[^/]*\.lean|ftsjm_sj7_oracle\.py)$/.test(p)){
      hypothesis.add("S");
    }else if(p.startsWith("FTSJM/SJ8/")||p.startsWith("tools/ftsjm_sj8b/")||p.startsWith("tools/ftsjm_sj8b_g6/")||/^tests\/(FTSJMSJ8[^/]*\.lean|ftsjm_sj8b[^/]*\.py)$/.test(p)){
      hypothesis.add("S");hypothesis.add("I");
    }else if(p.startsWith("worlds/")){hypothesis.add("S");hypothesis.add("W");}
    else {issues.push("unknown-path");all();}
  }
  if(f.unknownDependency||f.oracleChangedTogether||f.policyChanged||f.toolchainChanged){issues.push("unknown-or-changed-trust-closure");all();}
  if(f.mixed||f.adapter||f.integration){hypothesis.add("S");hypothesis.add("W");}
  if(f.release){hypothesis.add("R");hypothesis.add("S");if(f.interchangeClaim)hypothesis.add("I");}
  const order=[...LANES,"R"],proposed=order.filter(x=>hypothesis.has(x));
  // Only separately authenticated independent evidence may be supplied as proof.
  // The live shadow caller never has that authority: it passes null.
  const proofOK=!!proof&&proof.verified===true&&proof.complete===true&&same(proof.identity,f.identity)&&proof.inventoryDigest===f.inventoryDigest&&proof.closureId===f.closureId&&proof.claim===f.claim&&same(proof.lanes,proposed);
  if(!proofOK)issues.push("no-independent-closure-review");
  const conservative=issues.length?order.filter(x=>LANES.includes(x)||(x==="R"&&f.release)):proposed;
  return {hypothesis:proposed,conservative,issues:[...new Set(issues)],closureReview:proofOK,
    // The original general CI floor cannot be removed by a shadow result.
    currentFloor:[...FLOOR],advisoryOnly:true,authority:"NONE"};
}
function aggregate(required,receipts,observed,context){
  const errors=[], failures=[], reused=[], passed=[], deferred=[];
  if(!Array.isArray(required)||!required.length||new Set(required).size!==required.length){return {status:"BLOCKED",errors:["invalid-required-set"],failures:[],authority:"NONE"};}
  if(!Array.isArray(receipts)||!observed||typeof observed!=="object"||!context||!context.identity)return {status:"BLOCKED",errors:["missing-evidence"],failures:[],authority:"NONE"};
  const reportedFailures=receipts.filter(r=>r&&["FAIL","CANCELLED"].includes(r.status)).map(r=>({id:r.id,status:r.status}));
  if(context.expectedSetVerified!==true||!Array.isArray(context.requiredIds)||
    !same([...required].sort(),[...context.requiredIds].sort())||
    !context.expected||!same([...required].sort(),Object.keys(context.expected).sort()))
    return {status:"BLOCKED",errors:["required-set-not-independently-established"],failures:[],reportedFailures,originalRequired:[...required],authority:"NONE",accepted:false};
  const by=new Map();
  for(const r of receipts){
    if(!r||!required.includes(r.id)||by.has(r.id)){errors.push("unknown-or-duplicate-receipt");continue;}by.set(r.id,r);
  }
  for(const id of required){
    const r=by.get(id), o=Object.hasOwn(observed,id)?observed[id]:null, e=context.expected&&Object.hasOwn(context.expected,id)?context.expected[id]:null;
    if(!r||!o||!e){errors.push(id+":missing-independent-expectation-or-receipt");continue;}
    if(e.verified!==true||!same(e.identity,context.identity)||e.claim!==context.claim||e.closure!==context.closure||
       !same(e.execution,o.execution)||!same(e.artifacts,o.artifacts)||typeof e.archiveRequired!=="boolean"||typeof e.freshRequired!=="boolean"||
       !["science","pure-product","mixed"].includes(e.kind)){
      errors.push(id+":unexpected-check-source-or-policy");continue;
    }
    // Independent observation is supplied by the verifier, never inferred from
    // a candidate's claim of verification or platform-level success.
    if(o.verified!==true||!same(r.identity,o.identity)||!same(o.identity,context.identity)||
       !same(r.execution,o.execution)||!same(r.claim,o.claim)||r.claim!==context.claim||
       r.closure!==o.closure||o.closure!==context.closure||
       r.status!==o.status||r.exit!==o.exit||
       !same(r.artifacts,o.artifacts)||!Array.isArray(o.artifacts)||
       o.artifacts.some(a=>!a||a.verifiedBytes!==true||!Number.isSafeInteger(a.size)||a.size<=0||!/^[a-f0-9]{64}$/.test(a.sha256)||!a.path)||
       (e.archiveRequired&&o.artifacts.length===0)||new Set(o.artifacts.map(a=>a.path)).size!==o.artifacts.length){
      errors.push(id+":unverified-or-mismatched");continue;
    }
    const ex=o.execution;
    if(!ex||!ex.run||!ex.job||!Number.isInteger(ex.attempt)||ex.attempt<1||!ex.source||
      !["push","pull_request"].includes(ex.event)||ex.event!==context.identity.event||
      !ex.tested||ex.tested!==context.identity.tested){
      errors.push(id+":bad-execution-identity");continue;
    }
    if(r.status==="FAIL"){
      // Future disposition simulation is explicitly separate from this policy.
      // Live shadow always uses activeDisposition=false.
      const q=context.dispositions?.[id];
      if(context.dispositionSimulation===true&&context.activeDisposition===true&&q?.verified===true&&q.productOnly===true&&q.disjoint===true&&q.scope===context.claim&&same(q.identity,context.identity)&&e.kind==="pure-product"&&!o.mixed){
        deferred.push(id);continue;
      }
      failures.push(id);continue;
    }
    if(r.status==="REUSED"){
      const p=context.reuseExpected&&Object.hasOwn(context.reuseExpected,id)?context.reuseExpected[id]:null;
      if(e.freshRequired||o.freshRequired||!o.reuse||!p||p.verified!==true||!same(r.reuse,o.reuse)||o.reuse.validated!==true||o.reuse.originalStatus!=="PASS"||
        o.reuse.claim!==context.claim||p.claim!==context.claim||o.reuse.closure!==context.closure||p.closure!==context.closure||
        !same(o.reuse.producingExecution,p.producingExecution)||!same(o.reuse.originalIdentity,p.originalIdentity)||
        !same(o.artifacts,p.artifacts)||!p.originalIdentity||!p.producingExecution||
        p.producingExecution.tested!==p.originalIdentity.tested||p.producingExecution.event!==p.originalIdentity.event||
        p.originalIdentity.repository!==context.identity.repository||p.originalIdentity.policy!==context.identity.policy||
        o.exit!==0){errors.push(id+":invalid-reuse");continue;}
      reused.push(id);continue;
    }
    if(r.status!=="PASS"||r.exit!==0||o.executed!==true||o.semanticComplete!==true){errors.push(id+":not-complete-success");continue;}
    passed.push(id);
  }
  const status=failures.length?"FAIL":errors.length?"BLOCKED":"TECHNICALLY_READY";
  return {status,errors,failures,reportedFailures,passed,reused,deferred,originalRequired:[...required],
    ownerDecision:context.ownerAccepted===true?"RECORDED":"PENDING",
    qualifiedReview:context.reviewRequired&&!context.reviewSatisfied?"PENDING":"NOT_BLOCKING",
    // This module is advisory only, even when a synthetic future case is green.
    authority:"NONE",accepted:false};
}
function transition(f){
  const errors=[];
  for(const k of ["separateAuthority","trustedPolicy","coverage","uniqueSource","eventsCovered","priorChecksVerified","newChecksVerified","rollbackVerified"])if(f[k]!==true)errors.push(k);
  if(f.unresolvedRed||f.partialCutover||f.unclassified)errors.push("unsafe-transition");
  return {ready:errors.length===0,errors,activation:"NOT_PERFORMED"};
}
export {same,classify,aggregate,transition,LANES,FLOOR};
