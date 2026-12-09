// Research-only exact checks; not a Lean-verified compiler or production implementation.
function verifyVI(){
const assert=(ok,label)=>{if(!ok)throw Error(label)},key=x=>x.join(","),bits=[0,1];
const rowset=new Map(), reps=new Map();let directRuns=0;
function run(t,r){
 let [E,cg,cw,cl,gA0,gB0,wA0,wB0,gA1,gB1,wA1,wB1,y0,y1]=t;
 let stock=1,used=0,credit=0,closed=!E,H=0;
 if(r!==0&&E&&cg&&cw){stock--;used++;H=1}
 if(H&&cl)closed=true;
 let gA=H?gA1:gA0,gB=H?gB1:gB0,wA=H?wA1:wA0,wB=H?wB1:wB0,K=+(H&&(closed||!gA||!gB));
 if(r===2&&H){stock++;credit++}
 let X=0;if(!closed&&gA&&gB&&wA&&wB&&stock){stock--;used++;X=1+(H?y1:y0)}
 assert(stock>=0&&stock+used===1+credit,"balance");assert(!X||(!closed&&gA&&gB&&wA&&wB),"execution guard");directRuns++;return {E,H,K,X};
}
for(let mask=0;mask<16384;mask++){let t=Array.from({length:14},(_,i)=>(mask>>i)&1),[a,b,c]=[0,1,2].map(r=>run(t,r)),row=[a.E,b.H,b.K,a.X,b.X,c.X];assert(b.H===c.H&&b.K===c.K,"same early gate");rowset.set(key(row),row);reps.set(key(row),t)}
function traces(r,split=false){
 const out=[];for(let E of bits)for(let cg of (r?bits:[0]))for(let cw of (r?bits:[0])){
 let H=+(r!==0&&E&&cg&&cw);
 for(let cl of H?bits:[0])for(let ga of bits)for(let gb of bits)for(let wa of bits)for(let wb of bits){
  let K=+(H&&(cl||!ga||!gb)),D=+(E&&!cl&&ga&&gb&&wa&&wb&&(!H||r===2));
  for(let y of D?bits:[0]){
   let cell=split&&r===0?"baseline":String(H),assignment={E};
   if(r){assignment["C:grant:early"]=cg;assignment["C:willing:early"]=cw}
   if(H)assignment["A:close:old:1"]=cl;
   assignment["A:grant:old:"+cell]=ga;assignment["B:grant:old:"+cell]=gb;
   assignment["A:willing:old:"+cell]=wa;assignment["B:willing:old:"+cell]=wb;
   if(D)assignment["outcome:old:"+cell]=y;
   out.push({E,H,K,X:D?1+y:0,assignment});
  }
 }
 }return out;
}
function merge(a,b){let v={...a};for(let [k,x] of Object.entries(b)){if(k in v&&v[k]!==x)return null;v[k]=x}return v}
function join(split=false){let [a,b,c]=[0,1,2].map(r=>traces(r,split)),rows=new Map(),pairChecks=0,tripleChecks=0,valid=0;
 for(let x of a)for(let y of b){pairChecks++;let ab=merge(x.assignment,y.assignment);if(!ab)continue;for(let z of c){tripleChecks++;let abc=merge(ab,z.assignment);if(!abc)continue;valid++;assert(y.H===z.H&&y.K===z.K,"common branch");let row=[x.E,y.H,y.K,x.X,y.X,z.X];rows.set(key(row),row)}}
 return {rows,counts:[a.length,b.length,c.length],pairChecks,tripleChecks,valid};
}
const j=join(),mut=join(true);
assert(j.rows.size===rowset.size&&[...j.rows.keys()].every(k=>rowset.has(k)),"two-way projection");assert(rowset.size===16&&mut.rows.size===22,"split mutation");
for(let row of j.rows.values()){let [a,b,c]=[0,1,2].map(r=>run(reps.get(key(row)),r));assert(key([a.E,b.H,b.K,a.X,b.X,c.X])===key(row),"replay")}
function col(row){let [E,H,K,x0,x1,x2]=row,d0=+(x0>0),d1=+(x1>0),d2=+(x2>0),y0=+(x0===2),y1=+(x1===2),y2=+(x2===2);return {obs:[1,E,H,K,d0,d1,d2,y0,y1,y2],S:d0*d2,N:d0*d2*(y2-y0)}}
const dot=(a,b)=>a.reduce((s,x,i)=>s+BigInt(x)*BigInt(b[i]),0n);
const certs=[
 {name:"denominator",coef:[0,0,-1,0,1,-1,1,0,0,0],obj:c=>c.S},
 {name:"lower 2/5",coef:[0,0,-3,0,3,-3,-2,-5,0,5],obj:c=>5*c.N-2*c.S},
 {name:"upper 3/5",coef:[0,0,0,0,-2,5,0,2,-2,0],obj:c=>3*c.S-5*c.N},
 {name:"gate feasibility",coef:[0,0,-1,1,0,-1,1,0,0,0],obj:c=>0}
];
let checks=0;function check(cert,rs){return [...rs].every(row=>{checks++;let c=col(row);return BigInt(cert.obj(c))>=dot(cert.coef,c.obs)})}
for(let c of certs)assert(check(c,j.rows.values()),"valid certificate "+c.name);
const obs=[10,9,5,1,6,2,6,2,1,5],v=certs.map(c=>Number(dot(c.coef,obs)));assert(v.join(",")==="5,0,0,0","aggregate rhs");
const badObs=[...obs];badObs[6]=7;assert(dot(certs[3].coef,badObs)===1n,"infeasible data certificate");
const low=[[0,0,0,0,0,0],[1,0,0,0,0,0],[1,0,0,0,0,0],[1,0,0,1,1,1],[1,0,0,2,2,2],[1,1,0,2,0,2],[1,1,0,1,0,2],[1,1,0,1,0,2],[1,1,0,0,0,2],[1,1,1,1,0,0]];
const high=low.map(x=>[...x]);high[5][3]=1;high[9][3]=2;
const mutant=[[0,0,0,0,0,0],[1,0,0,1,0,0],[1,0,0,1,0,0],[1,0,0,1,1,1],[1,0,0,0,2,2],[1,1,0,2,0,2],[1,1,0,2,0,2],[1,1,0,0,0,2],[1,1,0,0,0,2],[1,1,1,1,0,0]];
function sum(pop,rs){let obs=Array(10).fill(0),S=0,N=0;for(let row of pop){assert(rs.has(key(row)),"population lift");let c=col(row);c.obs.forEach((x,i)=>obs[i]+=x);S+=c.S;N+=c.N}return {obs,S,N}}
let witnesses=[sum(low,j.rows),sum(high,j.rows),sum(mutant,mut.rows)];assert(witnesses.every(w=>key(w.obs)===key(obs)),"same data");assert(witnesses[0].S===5&&witnesses[0].N===2&&witnesses[1].S===5&&witnesses[1].N===3&&witnesses[2].N===0,"endpoint and mutant");
assert(!check(certs[1],mut.rows.values()),"reject old lower in relaxed model");
let forged={...certs[1],coef:[...certs[1].coef]};forged.coef[0]=1;assert(!check(forged,j.rows.values()),"forged multiplier");
let missing=new Map(j.rows);missing.delete(key(low[5]));assert(!missing.has(key(low[5]))&&rowset.has(key(low[5])),"incomplete compiler");assert(!j.rows.has("0,0,0,1,1,1"),"closed impossible");
let couples=[[[0,0],[1,1]],[[0,1],[1,0]]];let marg=couples.map(p=>[p.reduce((s,x)=>s+x[0],0),p.reduce((s,x)=>s+x[1],0),p.reduce((s,x)=>s+x[0]*x[1],0)]);assert(marg[0][0]===marg[1][0]&&marg[0][1]===marg[1][1]&&marg[0][2]!==marg[1][2],"joint target");
let feasibleJoint=[];for(let w=0;w<=2;w++){let p00=w,p01=2-w,p10=2-w,p11=w;assert(p00+p01+p10+p11===4,"normalization");if(p00*p11===p01*p10)feasibleJoint.push(w)}assert(feasibleJoint.join(",")==="1","independence not saturated");
return {directTypes:16384,directRuns,traceCounts:j.counts,pairChecks:j.pairChecks,tripleChecks:j.tripleChecks,consistentTriples:j.valid,support:j.rows.size,mutantSupport:mut.rows.size,certificateColumnChecks:checks,aggregateRhs:v,witnesses,independence:{freeOverlapNumerators:[0,1,2],independentOverlapNumerators:feasibleJoint,denominator:4}}
}
console.log(JSON.stringify(verifyVI(),null,2));
