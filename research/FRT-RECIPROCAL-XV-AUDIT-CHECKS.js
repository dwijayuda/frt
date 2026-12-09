// XV independent research-only witness audit; no implementation or empirical data.
// SPDX-License-Identifier: Apache-2.0
function auditXV(){
 const ok=(b,m)=>{if(!b)throw Error(m)},R=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,x)=>s+x,0),key=x=>JSON.stringify(x),bits=[0,1],arms=[[0,0],[0,1],[1,0],[1,1]];
 function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield*comp(n-i,k-1,[...p,i])}
 function hist(rows){let h=[0,0,0,0];for(let [a,b] of rows)h[2*a+b]++;return h}
 // Construct actual directed sends, simultaneous snapshots, and private receiver transitions.
 function one(types,z){let prev=[0,1],d=types.map((t,i)=>+(t===1&&z[i]===1)),payload=d.map((v,i)=>v?prev[1-i]:null),T=prev.map((x,i)=>types[i]===2?1-x:payload[i]===null?x:payload[i]);let L=prev.map((x,i)=>({desired:x,orientation:T[i]===x})),act=L.map(l=>l.orientation?l.desired:1-l.desired);return {d,T,act,report:T.slice(),S:T.map((v,i)=>v^prev[i])}}
 let liftChecks=0;const typePairs=R(9).map(k=>[Math.floor(k/3),k%3]);
 for(let n=0;n<=5;n++)for(let w of comp(n,9)){
  let rows=typePairs.flatMap((t,k)=>R(w[k]).map(()=>t)),h=arms.map(z=>hist(rows.map(t=>{let x=one(t,z);ok(key(x.T)===key(x.act)&&key(x.T)===key(x.report),"expression replay");return x.S})));
  let q=h.map(x=>x[3]),A0=h[0][2]+q[0],A1=h[2][2]+q[2],B0=h[0][1]+q[0],B1=h[1][1]+q[1];
  let cells=[n-A1-B1+q[3], B1-B0-q[3]+q[2],B0-q[2],A1-A0-q[3]+q[1],q[3]-q[2]-q[1]+q[0],q[2]-q[0],A0-q[1],q[1]-q[0],q[0]];
  ok(key(cells)===key(w),"nine cell explicit inversion");liftChecks++;
 }
 // Match same complete four-arm tables WITHOUT unitwise separability. Three event sets of size 7 in N=10.
 const n=10,all=R(n),comb=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)comb.push([i,j,k]);
 const target=[[7,1,1,1],[3,5,0,2],[3,0,5,2],[2,1,1,6]],witness=new Map();let couplingChecks=0;
 for(let x of comb)for(let y of comb){let c0=[0,1,2],E0=all.filter(i=>!c0.includes(i)),E1=all.filter(i=>!x.includes(i)),E2=all.filter(i=>!y.includes(i)),s=E0.filter(i=>E1.includes(i)&&E2.includes(i)).length;ok(s>=1&&s<=7,"Frechet intersection");if(!witness.has(s)){
  let r0=all.map(i=>i>=3?[0,0]:[[0,1],[1,0],[1,1]][i]),r1=all.map(i=>!E2.includes(i)?[0,0]:E2.indexOf(i)<5?[0,1]:[1,1]),r2=all.map(i=>!E1.includes(i)?[0,0]:E1.indexOf(i)<5?[1,0]:[1,1]),r3=[[0,0],[0,0],[0,1],[1,0],...R(6).map(()=>[1,1])],rows=[r0,r1,r2,r3];
  ok(key(rows.map(hist))===key(target),"all four laws");ok(sum(all.map(i=>+(r0[i][0]===0&&r0[i][1]===0&&r2[i][0]===1&&r1[i][1]===1)))===s,"target witness");witness.set(s,rows)
 }couplingChecks++}
 ok(key([...witness.keys()].sort((a,b)=>a-b))===key([1,2,3,4,5,6,7]),"all counts attainable");
 // Equal marginals, monotonic compatibility passes, but actual nonseparable functions can violate.
 let separatedLaw=arms.map(z=>hist(arms.map(t=>t))),crossLaw=arms.map(([i,j])=>hist(arms.map(([a,b])=>[a^j,b^i])));ok(key(separatedLaw)===key(crossLaw),"marginal equality not unitwise separability");
 // Uniform pair marginals alone insufficient even for existence of separated response functions:
 // equal bits in 00,01,10 and opposite in 11 impossible by transitivity.
 let feasibleParity=0;for(let a0 of bits)for(let a1 of bits)for(let b0 of bits)for(let b1 of bits)if(a0===b0&&a0===b1&&a1===b0&&a1!==b1)feasibleParity++;
 ok(feasibleParity===0,"global compatibility parity");
 // Joint definite label table: enumerate full 3x2 counts independently and compare sharp interval per budget.
 let labelTables=0;for(let N=0;N<=5;N++)for(let labels of comp(N,3))for(let e=0;e<=N;e++){
 let possible=new Set();for(let a=0;a<=labels[0];a++)for(let b=0;b<=labels[1];b++)for(let u=0;u<=labels[2];u++)if(a+labels[1]-b<=e)possible.add(a+b+u);
 let lo=Math.max(0,labels[1]-e),hi=Math.min(N,N-labels[0]+e);ok(key([...possible].sort((a,b)=>a-b))===key(R(hi-lo+1).map(i=>lo+i)),"sharp label completion");labelTables++
 }
 // Verify separate direct reaction and contact-copy SCMs over content, not duplicate formulas.
 let mediationChecks=0,contentSeparations=0;for(let z of bits)for(let g of bits)for(let payload of bits){let d=+(z&&g),copy=d?payload:0,direct=z?g:0; if(payload===1)ok(copy===direct,"fixed-content equivalence");if(copy!==direct){ok(z===1&&g===1&&payload===0,"content separation");contentSeparations++}mediationChecks++}
 // Explicit independent 3-node replay: A=0,B=0,C=1. C->B, then B->A.
 function path(z,s,r,t,u,p,q){let X=[0,0,1],first=+(z&&s&&r&&p),firstPayload=first?X[2]:null;if(first)X[1]=firstPayload;let second=+(t&&u&&q),secondPayload=second?X[1]:null;if(second)X[0]=secondPayload;return {X,first,second,secondPayload}}
 let pathChecks=0,pathSeparation=0;for(let k=0;k<64;k++){let v=R(6).map(i=>(k>>i)&1),a=path(0,...v),b=path(1,...v);ok(a.second===b.second,"fixed A receipt");ok(a.X[0]===0,"no first offer");ok(b.X[0]===Number(v.every(Boolean)),"actual spillover");if(b.X[0]!==a.X[0]){ok(a.secondPayload===0&&b.secondPayload===1,"different content");pathSeparation++}pathChecks++}
 // Four-way preceding-state copy with correlated copy flags; no normalization needed.
 let copyChecks=0;for(let [a,b] of arms)for(let [x,y] of arms){let A=x?b:a,B=y?a:b;ok((A!==B)===(a!==b&&x===y),"disagreement formula");copyChecks++}
 return {liftChecks,couplingChecks,attainableCounts:[...witness.keys()].sort((a,b)=>a-b),lowerWitness:witness.get(1),upperWitness:witness.get(7),labelTables,mediationChecks,contentSeparations,pathChecks,pathSeparation,copyChecks,feasibleParity};
}
console.log(JSON.stringify(auditXV(),null,2));
