// Exact finite teaching models. No personal data or psychological calibration.
function count(x) { return Number.isSafeInteger(x) && x >= 0; }
function ensure(condition, message) { if (!condition) throw new RangeError(message); }
export function latentInterval(n,r,q,e) {
  ensure([n,r,q,e].every(count) && q<=r && r<=n, "Require 0 ≤ q ≤ r ≤ n, nonnegative error budget.");
  return [Math.max(0,q-e),Math.min(r,q+e)+n-r];
}
export function pairedRange(n,p,q) {
  ensure([n,p,q].every(count) && p<=n && q<=n && n<=Math.floor(Number.MAX_SAFE_INTEGER/2),"Invalid paired counts.");
  return {lo:Math.max(0,p+q-n),hi:Math.min(p,q),min:Math.abs(p-q),max:Math.min(p+q,2*n-p-q)};
}
export function pairedCells(n,p,q,k) {
  const range=pairedRange(n,p,q);
  ensure(count(k)&&k>=range.lo&&k<=range.hi,"Overlap outside attainable range.");
  return {both:k,first:p-k,second:q-k,neither:n-p-q+k,changed:p+q-2*k};
}
export function strictChoice(d,a,n,p) {
  ensure(count(n)&&count(p)&&p<=n,"Invalid belief weights.");
  const score=x=>x===d?p:n-p;
  return score(a)>score(!a);
}
export function decodeEvaluator(a,n,p) { return p>n-p?a:!a; }
export function evaluatorStep(s,signal,mode) {
  ensure(typeof signal==="boolean"&&["learn","transform"].includes(mode),"Invalid update.");
  return mode==="learn"?{desired:s.desired,likely:signal===s.desired}:{desired:signal,likely:s.likely};
}
export function chosen(s) { return s.likely?s.desired:!s.desired; }
export function trace(signals,mode,initial={desired:false,likely:true}) {
  let state={...initial};
  return signals.map(signal=>{
    state=evaluatorStep(state,signal,mode);
    return {signal,choice:chosen(state),anchor:state.desired,belief:state.likely};
  });
}
export function reportDistance(n,p,q,s,f) {
  ensure([n,p,q,s,f].every(count)&&p<=n&&q<=n&&Number.isSafeInteger(n*Math.max(s,f)),"Invalid calibration counts.");
  return Math.abs(s*p+f*(n-p)-s*q-f*(n-q));
}
const worlds=[[false,false],[false,true],[true,false],[true,true]];
function policies(keys) {
  return Array.from({length:2**keys.length},(_,mask)=>new Map(keys.map((key,i)=>[key,Boolean(mask&(1<<i))])));
}
export function decentralized(shareA,shareB) {
  // shareA means A voluntarily supplies its task bit to B, and vice versa.
  const obsA=w=>shareB?String(w):String(w[0]);
  const obsB=w=>shareA?String(w):String(w[1]);
  const ps=policies([...new Set(worlds.map(obsA))]),qs=policies([...new Set(worlds.map(obsB))]);
  let successful=0;
  for(const a of ps) for(const b of qs) {
    if(worlds.every(w=>a.get(obsA(w))===w[1]&&b.get(obsB(w))===w[0])) successful++;
  }
  return {successful,total:ps.length*qs.length};
}


// Integer mass models on deliberately short histories; reject unsafe arithmetic.
function safeMass(values){ensure(values.every(count)&&count(values.reduce((a,b)=>a+b,0)),"Mass exceeds exact integer range.");return values;}
export function bayesMass(signals,m=3,f=1){
  ensure(count(m)&&count(f)&&m>0&&f>0,"Positive likelihood weights required.");
  let w=[1,1];
  for(const s of signals){ensure(typeof s==="boolean","Binary input required.");
    w=safeMass(s?[w[0]*m,w[1]*f]:[w[0]*f,w[1]*m]);}
  return w;
}
export function formationMass(signals,c=1,r=1){
  ensure(count(c)&&count(r)&&c+r>0,"Positive transition weights required.");
  let w=[1,0];
  for(const s of signals){ensure(typeof s==="boolean","Binary input required.");
    const t=w[0]+w[1];w=safeMass([w[0]*r+(s?t*c:0),w[1]*r+(s?0:t*c)]);}
  return w;
}
export function mixtureMoments(a,b,x,y,n=3){
  ensure([a,b,x,y,n].every(count)&&n<=10,"Invalid integer moment parameters.");
  return safeMass(Array.from({length:n},(_,k)=>a*x**k+b*y**k));
}
export function mixtureContrast(p,q,share,g,k){
  ensure([p,q,share,g].every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&count(k),"Invalid mixture parameters.");
  return g*(share*p*p*(1-p)**k+(1-share)*q*q*(1-q)**k);
}
export function reciprocalMass(w,a,b,c,d,accept=[true,true]){
  ensure(w.length===4&&[...w,a,b,c,d].every(count)&&(a+b)*(c+d)>0&&accept.length===2&&accept.every(v=>typeof v==="boolean"),"Invalid joint mass or action weights.");
  const t=(a+b)*(c+d),[ff,ft,tf,tt]=w;
  if(!accept.every(Boolean))return safeMass(w.map(v=>v*t));
  return safeMass([ff*t+ft*b*c+tf*a*d,ft*b*d+tf*a*c,tf*b*d+ft*a*c,tt*t+ft*a*d+tf*b*c]);
}
export function selectedMass(w,offer,policyA,policyB){
  ensure(w.length===4&&w.every(count),"Invalid joint masses.");
  return w.map((v,i)=>offer[0]&&offer[1]&&policyA(i>=2)&&policyB(i%2===1)?v:0);
}

export function attributeChoice(weights, gains) {
  const scores = [2 * weights[0] * gains[0], 3 * weights[1] * gains[1]];
  return scores[0] === scores[1] ? "Tie" : scores[0] > scores[1] ? "Bundle A" : "Bundle B";
}

export function anchoredCandidates(total, comparisons) {
  return Array.from({length: total + 1}, (_, w) => w).filter(w =>
    comparisons.every(([u, v, leftChosen]) =>
      leftChosen ? w * u >= (total - w) * v : (total - w) * v >= w * u));
}

export function ordinaryChoiceMass(path, copy, retain, initial) {
  let state = [...initial];
  for (const [signal, choice] of path) {
    const total = state[0] + state[1];
    state = [choice ? retain * state[0] + (signal ? copy * total : 0) : 0,
      choice ? 0 : retain * state[1] + (signal ? 0 : copy * total)];
  }
  return state[0] + state[1];
}
