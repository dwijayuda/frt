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
