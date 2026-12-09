// MP01 research-only exact synthetic recovery, not an implementation or data-analysis authorization.
// SPDX-License-Identifier: Apache-2.0
function mp01Check(){
 const assert=(b,m)=>{if(!b)throw Error(m)},K=[0,1,2],R=[0,1,2,3,4,5],sum=a=>a.reduce((x,y)=>x+y,0),key=a=>a.join(","),strict=x=>x<2,sw=(a,b)=>+(strict(a)&&strict(b)&&a!==b);
 // record code 2 = explicit nonstrict; 3 = decline; 4 = unavailable; 5 = retained withdrawal status.
 const loss=(r,b,allow)=>r===b||(allow&&(b===4||b===5));
 const err=(r,t)=>+(r<3&&r!==t);
 const wide=[2,2,2,2,2,2,2,2],zero=wide.map(()=>0);
 // type: U,T, early record, two retained baseline records, 4 terminal latent comparisons and 4 final records.
 function type(u,t,r,y,c=y.slice(),b=[r,r]){return {u,t,r,b,y,c}}
 function obs(rows){return [rows.map(x=>[x.c[0]]),rows.map(x=>[x.c[1]]),rows.map(x=>[x.b[0],x.c[2]]),rows.map(x=>[x.b[1],x.c[3]])].map(a=>a.sort((x,y)=>key(x).localeCompare(key(y))))}
 function evalRow(x){let {u,t,r,y,c}=x,V=+(strict(u)&&strict(y[0])&&strict(y[1]));return {cost:[+(u!==t),err(r,t),...y.map((a,i)=>err(c[i],a)),+(y[0]!==y[2]),+(y[1]!==y[3])],metric:[sw(u,y[1])-sw(u,y[0]),sw(t,y[3])-sw(t,y[2]),V,V*(+(u!==y[1])-+(u!==y[0]))]}}
 function total(rows){let a=Array(8).fill(0),m=Array(4).fill(0);for(let x of rows){let z=evalRow(x);a=a.map((v,i)=>v+z.cost[i]);m=m.map((v,i)=>v+z.metric[i])}return {a,m}}
 const within=(a,b)=>a.every((v,i)=>v<=b[i]);
 function* perms(a,p=[]){if(!a.length){yield p;return}let seen=new Set;for(let i=0;i<a.length;i++){if(seen.has(key(a[i])))continue;seen.add(key(a[i]));yield* perms([...a.slice(0,i),...a.slice(i+1)],[...p,a[i]])}}
 // Optimized search: row-state compression, budget pruning, then combine witnesses.
 let rowChecks=0,joins=0,oracleWorlds=0;
 function candidates(c,b,cap,allow){let map=new Map;for(let r of R){if(!b.every(x=>loss(r,x,allow)))continue;for(let u of K)for(let t of K)for(let a of K)for(let d of K)for(let f of K)for(let g of K){
  let x=type(u,t,r,[a,d,f,g],c,b),z=evalRow(x);rowChecks++;if(!within(z.cost,cap))continue;
  let k=key([...z.cost,...z.metric]);if(!map.has(k))map.set(k,{x,...z});
 }}return [...map.values()]}
 function search(o,cap,allow){let out=new Map,n=o[2].length;if(!o.every(a=>a.length===n))return out;
 for(let a of perms(o[0]))for(let d of perms(o[1]))for(let g of perms(o[3])){let lists=o[2].map((f,i)=>candidates([a[i][0],d[i][0],f[1],g[i][1]],[f[0],g[i][0]],cap,allow));if(lists.some(x=>!x.length))continue;
  function go(i,c,m,w){if(i===n){if(!out.has(key(m)))out.set(key(m),w.slice());return}for(let z of lists[i]){joins++;let nc=c.map((v,j)=>v+z.cost[j]);if(within(nc,cap))go(i+1,nc,m.map((v,j)=>v+z.metric[j]),[...w,z.x])}}
  go(0,Array(8).fill(0),Array(4).fill(0),[]);
 }return out}
 // Independent complete-world oracle: uncompressed base-3 assignments of all six latent states per unit,
 // all pair alignments of recorded arms and possible early records. Direct mismatch/target counting.
 function oracle(o,cap,allow){let n=o[2].length,out=new Set;if(n>2||!o.every(a=>a.length===n))throw Error("oracle scope");
 let ix=n===2?[[0,1],[1,0]]:[[0]];
 for(let a of ix)for(let d of ix)for(let g of ix){
  let choices=o[2].map((f,i)=>R.filter(r=>(r===f[0]||(allow&&f[0]>=4))&&(r===o[3][g[i]][0]||(allow&&o[3][g[i]][0]>=4))));
  if(choices.some(x=>!x.length))continue;
  let rs=[];function rr(i,p){if(i===n){rs.push(p);return}for(let r of choices[i])rr(i+1,[...p,r])}rr(0,[]);
  for(let r of rs)for(let code=0;code<3**(6*n);code++){let z=code,co=Array(8).fill(0),v=0,pre=0,den=0,num=0;for(let i=0;i<n;i++){let l=[];for(let k=0;k<6;k++){l.push(z%3);z=Math.floor(z/3)}let [u,t,y0,y1,y2,y3]=l,rec=[o[0][a[i]][0],o[1][d[i]][0],o[2][i][1],o[3][g[i]][1]],y=[y0,y1,y2,y3];
    co[0]+=u!==t;co[1]+=r[i]<=2&&r[i]!==t;for(let j=0;j<4;j++)co[2+j]+=rec[j]<=2&&rec[j]!==y[j];co[6]+=y0!==y2;co[7]+=y1!==y3;
    let a0=(u+y0===1),a1=(u+y1===1),b0=(t+y2===1),b1=(t+y3===1);v+=Number(a1)-Number(a0);pre+=Number(b1)-Number(b0);
    if(u<=1&&y0<=1&&y1<=1){den++;num+=Number(a1)-Number(a0)}
   }oracleWorlds++;if(co.every((x,i)=>x<=cap[i]))out.add(key([v,pre,den,num]));
  }
 }return out}
 const stable=K.slice(0,2).map(u=>type(u,u,u,[u,u,u,u]));
 const changing=K.slice(0,2).map(u=>type(u,u,u,[u,1-u,u,1-u]));
 const carry=K.slice(0,2).map(u=>type(u,u,u,[1-u,u,u,1-u]));
 const reactive=K.slice(0,2).map(u=>type(u,1-u,1-u,[1-u,u,1-u,u]));
 const shift=K.slice(0,2).map(u=>type(u,u,1-u,[u,u,u,u],[1-u,1-u,1-u,1-u]));
 const nonstrict=[type(2,2,2,[2,2,2,2]),type(2,2,2,[2,2,2,2])];
 const attrition=[type(0,0,0,[0,1,0,1],[0,4,0,3]),type(1,1,1,[1,0,1,0],[1,5,1,4])];
 const lost=[type(0,0,0,[0,1,0,1],[0,1,0,1],[0,4]),type(1,1,1,[1,0,1,0])];
 const cases=[
  ["stable",stable,zero,false,true],
  ["transformation",changing,zero,false,true],
  ["carryoverRelaxed",carry,[0,0,0,0,0,0,2,2],false,true],
  ["reactiveBaseline",reactive,[2,0,0,0,0,0,0,0],false,true],
  ["correlatedReportShift",shift,[0,2,2,2,2,2,0,0],false,true],
  ["nonstrictUndefined",nonstrict,zero,false,true],
  ["informativeAttrition",attrition,zero,false,true],
  ["baselineLossAllowed",lost,zero,true,true],
  ["baselineLossForbidden",lost,zero,false,false],
  ["incompatibleNoCarryover",[type(0,0,0,[1,1,0,0]),type(0,0,0,[1,1,0,0])],zero,false,false]
 ];
 let results=[],replays=0,oracleCases=0,sets={};for(let [name,rows,cap,allow,compatible] of cases){let o=obs(rows),s=search(o,cap,allow),v=oracle(o,cap,allow);assert(s.size===v.size&&[...s.keys()].every(x=>v.has(x)),"independent support "+name);oracleCases++;
  assert((s.size>0)===compatible,"compatibility "+name);if(compatible)assert(s.has(key(total(rows).m)),"recover generating target "+name);
  let ms=[];for(let [m,w] of s){let z=total(w);assert(JSON.stringify(obs(w))===JSON.stringify(o)&&within(z.a,cap)&&key(z.m)===m&&w.every(x=>x.b.every(b=>loss(x.r,b,allow))),"replay "+name);ms.push(z.m);replays++}
  let den=ms.filter(x=>x[2]>0),lo=null,hi=null;for(let x of den){if(!lo||x[3]*lo[1]<lo[0]*x[2])lo=[x[3],x[2]];if(!hi||x[3]*hi[1]>hi[0]*x[2])hi=[x[3],x[2]]}
  results.push({name,support:s.size,deltaCount:ms.length?[Math.min(...ms.map(x=>x[0])),Math.max(...ms.map(x=>x[0]))]:null,promptedCount:ms.length?[Math.min(...ms.map(x=>x[1])),Math.max(...ms.map(x=>x[1]))]:null,ratio:den.length?[lo,hi]:null,undefinedPossible:ms.some(x=>x[2]===0),generating:compatible?total(rows).m:null});sets[name]=s
 }
 assert(results[0].deltaCount.join(",")==="0,0"&&results[1].deltaCount.join(",")==="2,2","point recovery");
 assert(JSON.stringify(obs(changing))===JSON.stringify(obs(carry))&&results[2].deltaCount.join(",")==="-2,2","opposite signs");
 assert([...sets.transformation.keys()].every(k=>sets.carryoverRelaxed.has(k)),"monotone relaxation");
 assert(results[5].undefinedPossible&&results[5].ratio===null,"no defined denominator");
 // Observable primary contrasts over all six mutually exclusive categories, regardless of latent state.
 function primary(rows){let o=obs(rows),p=o.map((a,i)=>R.map(r=>sum(a.map(x=>+(x[i>=2?1:0]===r)))));let d0=p[1].map((v,i)=>v-p[0][i]),d1=p[3].map((v,i)=>v-p[2][i]);return {p,d0,interaction:d1.map((v,i)=>v-d0[i])}}
 let primaryChecks=0;for(let [,rows] of cases){let a=primary(rows);assert(a.p.every(p=>sum(p)===rows.length)&&sum(a.d0)===0&&sum(a.interaction)===0,"record partition");primaryChecks++}
 assert(JSON.stringify(primary(changing))===JSON.stringify(primary(carry)),"observable equality");
 // Independently verify exact simultaneous binomial coverage in a small rational illustrative family.
 // Four independent groups n=16, probabilities k/4, radius 2/5 >= sqrt(log(8/.05)/32).
 let N=16n,denom=4n**N,bin=[1n];for(let k=0n;k<N;k++)bin.push(bin[Number(k)]*(N-k)/(k+1n));
 const good=[];for(let p=0n;p<=4n;p++){let g=0n,all=0n;for(let k=0n;k<=N;k++){let w=bin[Number(k)]*p**k*(4n-p)**(N-k);all+=w;if((k*4n-p*N<0n?p*N-k*4n:k*4n-p*N)*5n<=2n*N*4n)g+=w}assert(all===denom,"binomial normalization");good.push(g)}
 let coverage=0;for(let a of good)for(let b of good)for(let c of good)for(let d of good){assert(20n*a*b*c*d>=19n*denom**4n,"joint coverage");coverage++}
 // Sample baseline imbalance is possible with common population law, not structural contradiction.
 const h0=7/16,h1=9/16;assert(h0!==h1&&Math.abs(h0-.5)<=.4&&Math.abs(h1-.5)<=.4,"sampling not incompatibility");
 const n=Math.ceil(Math.max(Math.log(24/.025)/.1**2,2*Math.log(24/.025)/.15**2));
 return {results,oracleCases,oracleWorlds,rowChecks,joins,replayedSupportWitnesses:replays,primaryChecks,coverageChecks:coverage,planning:{perArm:n,total:4*n,mainHalfwidth:Math.sqrt(Math.log(24/.025)/n),interactionHalfwidth:Math.sqrt(2*Math.log(24/.025)/n)}}
}
console.log(JSON.stringify(mp01Check(),null,2));
