// Research-only, exact synthetic checks; not a Lean proof, production engine or human-data analysis.
// SPDX-License-Identifier: Apache-2.0
function checkVIII(){
const assert=(x,m)=>{if(!x)throw Error(m)},B=[0,1],R=[0,1,2],cells=R.flatMap(a=>R.map(b=>[a,b])),err=(r,t)=>+(r!==2&&r!==t);
function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let x=0;x<=n;x++)yield* comp(n-x,k-1,[...p,x])}
function panel(counts){return cells.flatMap((r,i)=>Array.from({length:counts[i]},()=>r))}
function base(counts){return R.map(a=>counts[3*a]+counts[3*a+1]+counts[3*a+2])}
function put(map,key,e){let old=map.get(key);if(old===undefined||e<old)map.set(key,e)}
function costTable(p,cap=2*p.length){let M=new Map([["0,0,0,0",0]]);for(let [a,b] of p){let next=new Map();for(let [k,e] of M){let q=k.split(",").map(Number);for(let t of B)for(let y of B){let c=e+err(a,t)+err(b,y);if(c>cap)continue;let z=[...q];z[a]+=t;z[3]+=t^y;put(next,z.join(","),c)}}M=next}return M}
function combine(M,N,e0,e1){let by=new Map(),s=new Set();for(let [k,e] of M){if(e>e0)continue;let z=k.split(","),w=z.slice(0,3).join(","),a=by.get(w)??[];a.push(+z[3]);by.set(w,a)}for(let [k,e] of N){if(e>e1)continue;let z=k.split(","),w=z.slice(0,3).join(",");for(let a of by.get(w)??[])s.add(+z[3]-a)}return s}
function extremes(s){return s.size?[Math.min(...s),Math.max(...s)]:null}
const seq=(lo,hi)=>Array.from({length:Math.max(0,hi-lo+1)},(_,i)=>lo+i);
const sorted=s=>[...s].sort((a,b)=>a-b).join(",");
let singlePanels=0,singleBudgets=0,latentChecks=0,directionalChecks=0;
for(let n=0;n<=5;n++)for(let c of comp(n,9)){singlePanels++;let p=panel(c),discord=c[1]+c[3],concord=c[0]+c[4],map=new Map(),up=new Map(),down=new Map();
function walk(i,e,s,u,d){if(i===n){latentChecks++;put(map,s,e);put(up,u,e);put(down,d,e);return}let [a,b]=p[i];for(let t of B)for(let y of B)walk(i+1,e+err(a,t)+err(b,y),s+(t^y),u+ +(t===0&&y===1),d+ +(t===1&&y===0))}
walk(0,0,0,0,0);
for(let e=0;e<=2*n;e++){singleBudgets++;let vals=new Set([...map].filter(([s,c])=>c<=e).map(([s])=>s));assert(sorted(vals)===seq(Math.max(0,discord-e),n-Math.max(0,concord-e)).join(","),"switch bounds");for(let [a,b,M] of [[0,1,up],[1,0,down]]){let forced=c[3*a+b],costs=p.map(([r,s])=>err(r,a)+err(s,b)).sort((a,b)=>a-b),m=0,left=e;for(let cost of costs){if(cost>left)break;left-=cost;m++}let v=new Set([...M].filter(([_,c])=>c<=e).map(([x])=>x));assert(sorted(v)===seq(Math.max(0,forced-e),m).join(","),"direction bounds");directionalChecks++}}
}
function* perm(a,p=[]){if(!a.length){yield p;return}let used=new Set();for(let i=0;i<a.length;i++){if(used.has(a[i]))continue;used.add(a[i]);yield* perm([...a.slice(0,i),...a.slice(i+1)],[...p,a[i]])}}
function completeWorld(p,q,n){let costs=new Map();let groups=R.map(a=>q.filter(x=>x[0]===a).map(x=>x[1]));let worlds=0;
for(let a of perm(groups[0]))for(let b of perm(groups[1]))for(let c of perm(groups[2])){let follow=[...a,...b,...c];for(let mask=0;mask<(1<<(3*n));mask++){let e0=0,e1=0,S=0;for(let i=0;i<n;i++){let t=(mask>>i)&1,y=(mask>>(n+i))&1,z=(mask>>(2*n+i))&1,[r,s]=p[i],eb=err(r,t);e0+=eb+err(s,y);e1+=eb+err(follow[i],z);S+=(t^z)-(t^y)}worlds++;let k=e0+","+e1;let set=costs.get(k)??new Set();set.add(S);costs.set(k,set)}}return {costs,worlds}}
let pairedPanels=0,pairedBudgets=0,worlds=0,zeroChecks=0;
function zeroFormula(a,b){let L=0,U=0;for(let r of R){let m=base(a)[r],l0=a[3*r+1],u0=l0+a[3*r+2],l1=b[3*r+1],u1=l1+b[3*r+2];if(r===0){L+=l1-u0;U+=u1-l0}else if(r===1){L+=l0-u1;U+=u0-l1}else{let K=Math.min(m,u0+u1,2*m-l0-l1);L-=K;U+=K}}return [L,U]}
for(let n=0;n<=3;n++){let groups=new Map();for(let c of comp(n,9)){let k=base(c).join(","),g=groups.get(k)??[];let p=panel(c);g.push({c,p,m:costTable(p)});groups.set(k,g)}
for(let group of groups.values())for(let a of group)for(let b of group){pairedPanels++;let z=completeWorld(a.p,b.p,n);worlds+=z.worlds;assert(extremes(combine(a.m,b.m,0,0)).join(",")===zeroFormula(a.c,b.c).join(","),"zero-error closed form");zeroChecks++;
for(let e0=0;e0<=2*n;e0++)for(let e1=0;e1<=2*n;e1++){let expected=new Set();for(let [k,s] of z.costs){let [x,y]=k.split(",").map(Number);if(x<=e0&&y<=e1)for(let v of s)expected.add(v)}assert(sorted(expected)===sorted(combine(a.m,b.m,e0,e1)),"joint shared baseline");pairedBudgets++}}}
let p0=panel([9,3,0,3,9,0,6,0,0]),p1=panel([6,6,0,6,6,0,3,3,0]),M=costTable(p0,4),N=costTable(p1,4),example=[];
for(let e=0;e<=4;e++){let a=extremes(new Set([...M].filter(([k,c])=>c<=e).map(([k])=>+k.split(",")[3]))),b=extremes(new Set([...N].filter(([k,c])=>c<=e).map(([k])=>+k.split(",")[3])));example.push({e,independent:[b[0]-a[1],b[1]-a[0]],joint:extremes(combine(M,N,e,e))})}
assert(example[0].joint.join(",")==="3,9"&&example[1].joint.join(",")==="1,11","worked example");
const edges=[[0,3],[0,4],[1,4],[1,5],[2,5],[2,3]];
function fit(values,eps,drop=false){let arcs=[];for(let i=0;i<edges.length-(drop?1:0);i++){let [a,b]=edges[i];arcs.push([b,a,values[i]+eps],[a,b,-values[i]+eps])}let d=Array(6).fill(0);for(let k=0;k<6;k++){let changed=false;for(let [a,b,w] of arcs)if(d[b]>d[a]+w){d[b]=d[a]+w;changed=true}if(!changed){assert(arcs.every(([a,b,w])=>d[b]<=d[a]+w),"potential witness");return d}}return null}
let cycles=0,forest=0;
for(let z=0;z<729;z++){let x=Array.from({length:6},(_,i)=>Math.floor(z/3**i)%3-1);let a=x.reduce((s,v,i)=>s+(i%2?-v:v),0);for(let e=0;e<=1;e++){assert(!!fit(x,e)===(Math.abs(a)<=6*e),"cycle fit");cycles++}assert(!!fit(x,0,true),"forest always fit");forest++}
assert(!fit([2,0,2,0,2,0],0)&&!!fit([2,0,2,0,2,0],1),"strict cycle");
// Same paired report law and exactly calibrated single-wave channels, different true switch mass.
function correlated(transformed){let hist=[0,0,0,0],latent=[0,0],errors=[0,0],byTruth=[[0,0,0,0],[0,0,0,0]],sw=0,total=0;
let switches=transformed?[[0,8],[1,2]]:[[0,10]],flips=transformed?[[0,0,9],[1,1,1]]:[[0,0,8],[1,0,1],[0,1,1]];
for(let t of B)for(let [s,ws] of switches)for(let [f0,f1,wf] of flips){let w=ws*wf,y=t^s,r0=t^f0,r1=y^f1;hist[2*r0+r1]+=w;sw+=s*w;total+=w;byTruth[0][2*t+r0]+=w;byTruth[1][2*y+r1]+=w}
for(let table of byTruth){assert(table.join(",")==="90,10,10,90","calibration");}
return {hist,sw,total,byTruth}}
let stable=correlated(false),transform=correlated(true);assert(stable.hist.join(",")==="80,20,20,80"&&stable.hist.join(",")===transform.hist.join(",")&&stable.sw===0&&transform.sw===40,"correlation counterexample");
return {singlePanels,singleBudgets,latentChecks,directionalChecks,pairedPanels,pairedBudgets,worlds,zeroChecks,example,cycles,forest,calibration:{stable,transform}};
}
console.log(JSON.stringify(checkVIII(),null,2));
