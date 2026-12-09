// XIV research-only exact synthetic checks. No actual protocol adapter, human data, or Lean proof.
// SPDX-License-Identifier: Apache-2.0
function checkXIV(){
const assert=(v,m)=>{if(!v)throw Error(m)},B=[0,1],range=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,x)=>s+x,0),key=a=>a.join(","),bit=(x,k)=>(x>>k)&1;
function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield* comp(n-i,k-1,[...p,i])}
const arms=[[0,0],[0,1],[1,0],[1,1]],M=[[0,0],[0,1],[1,1]],U=[[0,0],[0,1],[1,0],[1,1]];
function project(w,types){let k=types.length,tab=arms.map(()=>[0,0,0,0]);for(let a=0;a<k;a++)for(let b=0;b<k;b++)for(let g=0;g<4;g++){let [i,j]=arms[g];tab[g][2*types[a][i]+types[b][j]]+=w[k*a+b]}return tab}
function invert(tab){let n=sum(tab[0]);if(!tab.every(a=>sum(a)===n&&a.every(x=>x>=0)))return null;
 let pa=tab.map(a=>a[2]+a[3]),pb=tab.map(a=>a[1]+a[3]),q=tab.map(a=>a[3]);
 if(pa[0]!==pa[1]||pa[2]!==pa[3]||pb[0]!==pb[2]||pb[1]!==pb[3])return null;
 let S=[[n,pb[1],pb[0],0],[pa[2],q[3],q[2],0],[pa[0],q[1],q[0],0],[0,0,0,0]],w=[];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)w.push(S[a][b]-S[a+1][b]-S[a][b+1]+S[a+1][b+1]);
 return w.every(x=>x>=0)?w:null;
}
let monoTables=0,compatChecks=0,unrestrictedTables=0,uniformMin=Infinity,uniformMax=-Infinity;
for(let n=0;n<=5;n++)for(let w of comp(n,9)){let tab=project(w,M);assert(key(invert(tab))===key(w),"monotone inversion");assert(tab[3][3]-tab[2][3]-tab[1][3]+tab[0][3]===w[4],"joint positive response");monoTables++}
for(let n=0;n<=2;n++){let v=[...comp(n,4)],support=new Set([...comp(n,9)].map(w=>JSON.stringify(project(w,M))));for(let a of v)for(let b of v)for(let c of v)for(let d of v){let t=[a,b,c,d],w=invert(t);assert(!!w===support.has(JSON.stringify(t)),"compatibility iff");if(w)assert(JSON.stringify(project(w,M))===JSON.stringify(t),"inverse witness");compatChecks++}}
for(let n=0;n<=4;n++)for(let w of comp(n,16)){let t=project(w,U),q=t.map(a=>a[3]),delta=q[3]-q[2]-q[1]+q[0],positive=w[5],negA=sum(w.slice(8,12)),negB=sum([2,6,10,14].map(i=>w[i]));assert(positive>=delta-Math.min(negA,negB)&&positive<=delta+negA+negB,"negative-type sensitivity");if(n===4&&t.every(a=>key(a)==="1,1,1,1")){uniformMin=Math.min(uniformMin,positive);uniformMax=Math.max(uniformMax,positive)}unrestrictedTables++}
assert(uniformMin===0&&uniformMax===1,"uniform nonmonotone example");
let profiles=0;for(let a=0;a<16;a++)for(let b=0;b<16;b++){let A=range(4).map(i=>bit(a,i)),C=range(4).map(i=>bit(b,i)),q=A.map((x,i)=>x*C[i]),k=q[3]-q[2]-q[1]+q[0],da=A[2]-A[0],db=C[1]-C[0],theta=+(da===1&&db===1),na=+(da===-1),nb=+(db===-1),sigma=+(A[1]!==A[0])+(A[3]!==A[2])+(C[2]!==C[0])+(C[3]!==C[1]);assert(theta>=k-sigma-na&&theta>=k-sigma-nb&&theta<=k+sigma+na+nb,"cross-offer sensitivity");profiles++}
let example=project([2,1,0,1,3,1,0,1,1],M);assert(key(example.map(x=>x[3]))==="1,2,2,6","example");
const observed=[...range(16)].map(i=>range(4).map(j=>bit(i,j)));let classificationChecks=0;
// Per-arm joint-event bounds from two partially observed reversal bits, with arbitrary misclassification.
for(let a of [0,1,2])for(let b of [0,1,2])for(let x of B)for(let y of B){let cat=a===0||b===0?0:a===1&&b===1?1:2,J=x*y,e=+(cat!==2&&cat!==J);assert(J>=+(cat===1)-e&&J<=1-+(cat===0)+e,"partial joint bound");classificationChecks++}
// Longitudinal trace equivalence. Seed bits are local send/receive willingness for A,B; all inputs explicit.
// p is supplied scoped permission conjunction, not a restoration of revoked permission.
// Authorised shared expression is distinct from analyst's retained record.
const inputs=range(64).map(k=>({z:k&3,c:(k>>2)&3,p:(k>>4)&3}));
function receipt(old,seed,input){let d=[0,0];for(let i=0;i<2;i++){let j=1-i;d[i]=+(bit(input.z,i)&&(bit(input.c,i)||old[i])&&bit(input.p,i)&&bit(seed,2*i)&&bit(seed,2*j+1))}return d}
function trans(init,seed,seq){let t=init.slice(),old=[0,0],rec=[],changes=0;for(let z of seq){let d=receipt(old,seed,z),next=t.map((x,i)=>d[i]?t[1-i]:x);changes+=sum(next.map((x,i)=>x^t[i]));t=next;rec.push([d,...t.map((x,i)=>!d[i]&&bit(seed,2*i+1)?2:x)]);old=d}return {rec,changes}}
function learn(init,seed,seq){let belief=[1,1],old=[0,0],rec=[];for(let z of seq){let act=init.map((x,i)=>belief[i]?x:1-x),d=receipt(old,seed,z);belief=belief.map((b,i)=>d[i]?+(act[1-i]===init[i]):b);let next=init.map((x,i)=>belief[i]?x:1-x);rec.push([d,...next.map((x,i)=>!d[i]&&bit(seed,2*i+1)?2:x)]);old=d}return rec}
function report(init,seed,seq){let x=init.slice(),old=[0,0],rec=[];for(let z of seq){let d=receipt(old,seed,z);let next=[d[0]?x[1]:x[0],d[1]?x[0]:x[1]];rec.push([d,...next.map((v,i)=>!d[i]&&bit(seed,2*i+1)?2:v)]);x=next;old=d}return rec}
let histories=0,differentLatent=0;for(let u of arms)for(let seed=0;seed<16;seed++)for(let z of inputs)for(let q of inputs){let seq=[z,q],t=trans(u,seed,seq),l=learn(u,seed,seq),r=report(u,seed,seq);assert(JSON.stringify(t.rec)===JSON.stringify(l)&&JSON.stringify(l)===JSON.stringify(r),"same full declared trace");if(t.changes)differentLatent++;histories++}
let cyc=trans([0,1],15,[{z:3,c:3,p:3},{z:3,c:3,p:3}]);assert(JSON.stringify(cyc.rec)==="[[[1,1],1,0],[[1,1],0,1]]"&&cyc.changes===4,"copy cycles");
// Natural selection rival and direct offer response: z*g equals receipt on fixed gate profile.
let readinessChecks=0;for(let a of arms)for(let g of arms){let d=a.map((z,i)=>z*g[i]),influence=d.slice(),direct=a.map((z,i)=>z*g[i]);assert(key(influence)===key(direct),"direct invitation equivalence");if(key(a)==="1,1")assert(key(influence)===key(g),"natural readiness");readinessChecks++}
// Third party C shares only to B, then B to A; no direct A-C receipt. Every transfer independently voluntary.
let networkChecks=0,networkChanged=0;for(let seed=0;seed<16;seed++)for(let z of B){let b=z*bit(seed,0)*bit(seed,1),a=b*bit(seed,2)*bit(seed,3);assert(a===z*bit(seed,0)*bit(seed,1)*bit(seed,2)*bit(seed,3),"path mediation");if(a)networkChanged++;networkChecks++}
return {monoTables,compatChecks,unrestrictedTables,uniformPositiveCount:[uniformMin,uniformMax],profiles,example,classificationChecks,histories,differentLatent,cycle:cyc,readinessChecks,networkChecks,networkChanged}
}
console.log(JSON.stringify(checkXIV(),null,2));
