// Research-only synthetic exact checks, not a Lean proof or human-data analysis.
// SPDX-License-Identifier: Apache-2.0
function checkIX(){
 const B=[0,1],R=[0,1,2],assert=(v,m)=>{if(!v)throw Error(m)},key=a=>a.join(","),err=(r,t)=>+(r!==2&&r!==t),seq=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i),sorted=s=>[...s].sort((a,b)=>a-b).join(",");
 function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield* comp(n-i,k-1,[...p,i])}
 function* perm(a,p=[]){if(!a.length){yield p;return}let seen=new Set();for(let i=0;i<a.length;i++){if(seen.has(a[i]))continue;seen.add(a[i]);yield* perm([...a.slice(0,i),...a.slice(i+1)],[...p,a[i]])}}
 let corrTables=0,corrClasses=0;
 for(let n=0;n<=8;n++){let obs=new Map();for(let w of comp(n,8)){let e0=0,e1=0,d=0,s=0;for(let i=0;i<8;i++){let S=i>>2,F=(i>>1)&1,G=i&1;e0+=w[i]*F;e1+=w[i]*G;d+=w[i]*(S^F^G);s+=w[i]*S}let k=key([e0,e1,d]),v=obs.get(k)??new Set();v.add(s);obs.set(k,v);corrTables++}
 for(let [k,v] of obs){let [e0,e1,d]=k.split(",").map(Number),lo=Math.abs(e0-e1),hi=Math.min(e0+e1,2*n-e0-e1);let expected=seq(Math.max(0,d-hi,lo-d),Math.min(n,d+hi,2*n-d-lo)).filter(s=>(s+d+e0+e1)%2===0);assert(sorted(v)===expected.join(","),"correlation sharpness");corrClasses++}}
 function cal(types){let hist=[0,0,0,0],c0=[0,0,0,0],c1=[0,0,0,0],sw=0;for(let t of B)for(let [s,f,g,w] of types){let u=t^s,a=t^f,b=u^g;hist[2*a+b]+=w;c0[2*t+a]+=w;c1[2*u+b]+=w;sw+=s*w}return {hist,c0,c1,sw}}
 let ca=cal([[0,0,0,80],[0,1,0,10],[0,0,1,10]]),cb=cal([[0,0,0,60],[1,0,0,20],[1,1,0,10],[1,0,1,10]]);
 assert(key(ca.hist)==="80,20,20,80"&&key(ca.hist)===key(cb.hist)&&ca.sw===0&&cb.sw===80,"correlated endpoints");
 assert([ca.c0,ca.c1,cb.c0,cb.c1].every(v=>key(v)==="90,10,10,90"),"exact marginal calibration");
 // B: 2 = latent nonstrict, 3 = missing report; do not equate them.
 const O=[0,1,2,3],pairs=O.flatMap(a=>O.map(b=>[a,b])),ec=(r,t)=>+(r!==3&&r!==t);
 function metrics(a,b){let V=+(a!==2&&b!==2),S=+(V&&a!==b);return [S,V]}
 function costDP(p,cap){let m=new Map([["0,0",0]]);for(let [a,b] of p){let next=new Map();for(let [k,c] of m){let [s,v]=k.split(",").map(Number);for(let t of R)for(let u of R){let e=c+ec(a,t)+ec(b,u);if(e>cap)continue;let [x,y]=metrics(t,u),q=key([s+x,v+y]);if(!next.has(q)||e<next.get(q))next.set(q,e)}}m=next}return m}
 function complete(p){let m=new Map();function rec(i,s,v,e){if(i===p.length){let k=key([s,v]);if(!m.has(k)||e<m.get(k))m.set(k,e);return}let [a,b]=p[i];for(let t of R)for(let u of R){let [x,y]=metrics(t,u);rec(i+1,s+x,v+y,e+ec(a,t)+ec(b,u))}}rec(0,0,0,0);return m}
 function support(m,e){return [...m].filter(([_,c])=>c<=e).map(([k])=>k).sort().join(";")}
 function ratio(m,e){let lo=null,hi=null,undef=false;for(let [k,c] of m){if(c>e)continue;let [s,v]=k.split(",").map(Number);if(!v){undef=true;continue}if(!lo||s*lo[1]<lo[0]*v)lo=[s,v];if(!hi||s*hi[1]>hi[0]*v)hi=[s,v]}return {lo,hi,undef}}
 let ternaryPanels=0,ternaryBudgetChecks=0,ternaryWorlds=0;
 for(let n=0;n<=3;n++)for(let w of comp(n,16)){let p=pairs.flatMap((x,i)=>Array.from({length:w[i]},()=>x)),dp=costDP(p,2*n),oracle=complete(p);ternaryPanels++;ternaryWorlds+=9**n;let d=w[1]+w[4],c=w[0]+w[5],costs=p.map(([a,b])=>Math.min(ec(a,0)+ec(b,1),ec(a,1)+ec(b,0))).sort((a,b)=>a-b);for(let e=0;e<=2*n;e++){assert(support(dp,e)===support(oracle,e),"ternary joint support");let left=e,hi=0;for(let x of costs){if(x>left)break;left-=x;hi++}let sv=[...dp].filter(([_,x])=>x<=e).map(([k])=>k.split(",").map(Number));assert(Math.min(...sv.map(x=>x[0]))===Math.max(0,d-e)&&Math.max(...sv.map(x=>x[0]))===hi,"strict switch interval");assert(Math.min(...sv.map(x=>x[1]))===Math.max(0,c+d-e),"denominator positivity");ternaryBudgetChecks++}}
 let p=[];for(let [a,b,w] of [[0,1,10],[1,0,10],[0,0,20],[1,1,20],[0,3,15],[3,3,10],[2,2,15]])for(let i=0;i<w;i++)p.push([a,b]);let m=costDP(p,5),ternaryExample=[];for(let e=0;e<=5;e++){let v=[...m].filter(([_,c])=>c<=e).map(([k])=>+k.split(",")[0]);ternaryExample.push({e,switch:[Math.min(...v),Math.max(...v)],ratio:ratio(m,e)})}
 // C: common potential baseline report, separate error/reactivity budgets, complete perfect posttest and no carryover.
 function postTable(w){return R.flatMap(a=>B.flatMap(y=>Array.from({length:w[2*a+y]},()=>[a,y])))}
 function bas(w){return R.map(a=>w[2*a]+w[2*a+1])}
 function bounds(a,b,k,e){let h=k+e,delta=0,cp=0,cm=0,K=0;for(let r of R){let n=bas(a)[r];if(r===2){let sum=a[5]+b[5];K=Math.min(sum,2*n-sum);continue}let d0=a[2*r+(1-r)],d1=b[2*r+(1-r)];delta+=d1-d0;cp+=Math.min(d1,n-d0);cm+=Math.min(d0,n-d1)}return [delta-K-2*Math.min(h,cp),delta+K+2*Math.min(h,cm)]}
 function oracle(a,b){let p=postTable(a),q=postTable(b),g=R.map(r=>q.filter(x=>x[0]===r).map(x=>x[1])),n=p.length,tab=new Map(),worlds=0;for(let v of perm(g[0]))for(let w of perm(g[1]))for(let x of perm(g[2])){let f=[...v,...w,...x];for(let mask=0;mask<4**n;mask++){let k=0,e=0,d=0;for(let i=0;i<n;i++){let U=(mask>>(2*i))&1,T=(mask>>(2*i+1))&1,[r,y]=p[i];k+=U^T;e+=err(r,T);d+=(U^f[i])-(U^y)}let q=key([k,e]),s=tab.get(q)??new Set();s.add(d);tab.set(q,s);worlds++}}return {tab,worlds}}
 let panels=0,checks=0,worlds=0;for(let n=0;n<=4;n++){let groups=new Map();for(let w of comp(n,6)){let k=key(bas(w)),g=groups.get(k)??[];g.push(w);groups.set(k,g)}for(let g of groups.values())for(let a of g)for(let b of g){panels++;let o=oracle(a,b);worlds+=o.worlds;for(let k=0;k<=n;k++)for(let e=0;e<=n;e++){let s=new Set();for(let [ij,v] of o.tab){let [i,j]=ij.split(",").map(Number);if(i<=k&&j<=e)for(let x of v)s.add(x)}let [l,u]=bounds(a,b,k,e);assert(s.size&&Math.min(...s)===l&&Math.max(...s)===u,"reactivity sharp endpoints");checks++}}}
 let example=[];for(let h=0;h<=13;h++)example.push({h,counts:bounds([9,3,3,9,6,0],[6,6,6,6,3,3],h,0)});
 assert(key(example[0].counts)==="3,9"&&key(example[1].counts)==="1,11"&&key(example[2].counts)==="-1,13","reactivity example");
 let chain=0;for(let t of B)for(let u of B)for(let b of B)for(let bh of B)for(let flip of B){let action=t^(1-b),rec=action^flip,decoded=rec^(1-bh);assert((decoded^u)===((t^u)^(b^bh)^flip),"anchor parity");chain++}
 let worldsA=[{u:0,t:0,v0:0,v1:1,w0:0,w1:1}],worldsB=[{u:1,t:0,v0:0,v1:1,w0:0,w1:1}];const obs=w=>w.map(x=>[x.t,x.v0,x.v1,x.w0,x.w1]),target=w=>w.reduce((s,x)=>s+(x.u^x.w1)-(x.u^x.w0),0);assert(JSON.stringify(obs(worldsA))===JSON.stringify(obs(worldsB))&&target(worldsA)===1&&target(worldsB)===-1,"factorial impossibility");
 return {corrTables,corrClasses,calibration:{stable:ca,transformed:cb},ternaryPanels,ternaryBudgetChecks,ternaryWorlds,ternaryExample,reactivityPanels:panels,reactivityBudgetChecks:checks,reactivityWorlds:worlds,example,anchorParityChecks:chain,factorial:{a:target(worldsA),b:target(worldsB)}}
}
console.log(JSON.stringify(checkIX(),null,2));
