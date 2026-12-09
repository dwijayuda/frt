// Research-only exact finite checks; not Lean or production code.
function checkV(){
const assert=(x,m)=>{if(!x)throw Error(m)},key=a=>a.join(",");
const rows=new Map();let exec=0,closedExec=0,changed=0;
function simulate(t,r){
 let E=t[0],stock=1,closed=!E,grants=[t[4],t[5]],H=0,used=0,credit=0;
 if(r!==0&&E&&t[1]&&t[2]){stock--;used++;H=1}
 if(H){if(t[3])closed=true;grants=[t[8],t[9]]}
 let K=H&&(closed||!grants[0]||!grants[1])?1:0;
 const wants=H?[t[10],t[11]]:[t[6],t[7]];
 if(r===2&&H){stock++;credit++}
 let D=0;if(!closed&&grants.every(Boolean)&&wants.every(Boolean)&&stock>0){stock--;used++;D=1}
 const Y=D?t[H?13:12]:0;
 assert(stock+used===1+credit&&stock>=0,"resource balance");
 assert(!D||(!closed&&grants.every(Boolean)&&wants.every(Boolean)),"guard");
 assert(!closed||D===0,"closure");
 return {E,H,K,X:D?1+Y:0,D,Y,stock,closed};
}
for(let mask=0;mask<16384;mask++){
 const t=Array.from({length:14},(_,i)=>+(!!(mask&(1<<i)))),a=simulate(t,0),b=simulate(t,1),c=simulate(t,2);
 exec+=3;if(b.closed)closedExec++;if(a.X!==c.X)changed++;
 assert(b.H===c.H&&b.K===c.K,"same early branch");assert(!b.H?a.X===b.X&&b.X===c.X:b.X===0,"diagnostic identities");
 assert(!c.K||c.X===0,"gate");let v=[a.E,b.H,b.K,a.X,b.X,c.X];rows.set(key(v),v);
}
let ref=[[0,0,0,0,0,0]];for(let x=0;x<=2;x++)ref.push([1,0,0,x,x,x]);
for(let a=0;a<=2;a++)for(let c=0;c<=2;c++)ref.push([1,1,0,a,0,c]);
for(let a=0;a<=2;a++)ref.push([1,1,1,a,0,0]);
assert(rows.size===ref.length&&ref.every(x=>rows.has(key(x))),"support lifting");
function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield* comp(n-i,k-1,[...p,i])}
function stats(row){let [E,H,K,x0,x1,x2]=row,d0=+(x0>0),d1=+(x1>0),d2=+(x2>0),y0=+(x0===2),y1=+(x1===2),y2=+(x2===2);return [E,H,K,d0,d1,d2,y0,y1,y2,H*d0*d2,d0*d2*(y2-y0)]}
const st=ref.map(stats);
function collect(n){let map=new Map(),tables=0;for(let w of comp(n,st.length)){tables++;let a=Array(11).fill(0);for(let j=0;j<w.length;j++)if(w[j])for(let i=0;i<11;i++)a[i]+=w[j]*st[j][i];let k=key(a.slice(0,9)),g=map.get(k)??new Map(),s=g.get(a[9])??new Set();s.add(a[10]);g.set(a[9],s);map.set(k,g)}return {map,tables}}
function pred(a){let [m,h,k,p0,p1,p2,q0,q1,q2]=a,A=p0-p1,B=p2-p1,a0=q0-q1,b=q2-q1;
 if(!(h>=0&&h<=m&&k>=0&&k<=h&&p1>=0&&p1<=m-h&&q1>=0&&q1<=p1&&A>=0&&A<=h&&B>=0&&B<=h-k&&a0>=0&&a0<=A&&b>=0&&b<=B))return null;
 return {lo:Math.max(0,A+B-h),hi:Math.min(A,B),A,B,a0,b}
}
let tables=0,classes=0,overlapChecks=0,numChecks=0,ratioChecks=0,feasChecks=0;
const ratio=(a,u,n)=>[n,a[4]+u],cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
function endpoints(p,u){return [Math.max(0,p.b-p.B+u)-Math.min(p.a0,u),Math.min(p.b,u)-Math.max(0,p.a0-p.A+u)]}
for(let n=0;n<=5;n++){let z=collect(n);tables+=z.tables;classes+=z.map.size;
 for(let [k,g] of z.map){let a=k.split(",").map(Number),p=pred(a);assert(p&&g.size===p.hi-p.lo+1,"overlap count");overlapChecks++;
 let lows=[],highs=[];
 for(let u=p.lo;u<=p.hi;u++){let s=g.get(u),[lo,hi]=endpoints(p,u);assert(s&&s.size===hi-lo+1&&Math.min(...s)===lo&&Math.max(...s)===hi,"numerator");numChecks++;if(a[4]+u){lows.push(ratio(a,u,lo));highs.push(ratio(a,u,hi))}}
 if(lows.length){let pts=[p.lo,p.hi,p.a0,p.B-p.b,p.b,p.A-p.a0,1-a[4]].filter(u=>u>=p.lo&&u<=p.hi&&a[4]+u>0);let actualLo=lows.reduce((a,b)=>cmp(a,b)<=0?a:b),actualHi=highs.reduce((a,b)=>cmp(a,b)>=0?a:b);let candidateLo=pts.map(u=>ratio(a,u,endpoints(p,u)[0])).reduce((a,b)=>cmp(a,b)<=0?a:b),candidateHi=pts.map(u=>ratio(a,u,endpoints(p,u)[1])).reduce((a,b)=>cmp(a,b)>=0?a:b);assert(!cmp(actualLo,candidateLo)&&!cmp(actualHi,candidateHi),"breakpoint extrema");ratioChecks++}
 }
 if(n<=3){const a=Array(9).fill(0);function go(i){if(i===9){assert(!!pred(a)===z.map.has(key(a)),"feasibility");feasChecks++;return}for(let v=0;v<=n;v++){a[i]=v;go(i+1)}}go(0)}
}
const a=[9,5,1,6,2,6,2,1,5],p=pred(a);assert(p.lo===3&&p.hi===4,"worked overlap");
const ex=[];for(let u=p.lo;u<=p.hi;u++)ex.push({u,s:a[4]+u,num:endpoints(p,u)});
assert(ex[0].num.join(",")==="2,3"&&ex[1].num.join(",")==="3,3","worked bounds");
const low=[[0,0,0,0,0,0],[1,0,0,0,0,0],[1,0,0,0,0,0],[1,0,0,1,1,1],[1,0,0,2,2,2],[1,1,0,2,0,2],[1,1,0,1,0,2],[1,1,0,1,0,2],[1,1,0,0,0,2],[1,1,1,1,0,0]];
const high=low.map(x=>[...x]);high[5][3]=1;high[9][3]=2;
const mutant=[[0,0,0,0,0,0],[1,0,0,1,0,0],[1,0,0,1,0,0],[1,0,0,1,1,1],[1,0,0,0,2,2],[1,1,0,2,0,2],[1,1,0,2,0,2],[1,1,0,0,0,2],[1,1,0,0,0,2],[1,1,1,1,0,0]];
function sums(pop){let z=Array(11).fill(0);for(let row of pop){let v=stats(row);for(let j=0;j<11;j++)z[j]+=v[j]}return z}
let l=sums(low),u=sums(high),mut=sums(mutant);assert([l,u,mut].every(z=>key(z.slice(0,9))===key(a)),"witness marginals");
assert(l[9]===3&&l[10]===2&&u[9]===3&&u[10]===3,"sharp witnesses");assert(mut[10]===0,"counterexample");
return {latentTypes:16384,executions:exec,closedCompetitionExecutions:closedExec,changedStatusTypes:changed,projectedTypes:ref.length,tables,classes,overlapChecks,numChecks,ratioChecks,feasChecks,worked:{low:l,high:u,mutant:mut,ex}};
}
console.log(JSON.stringify(checkV(),null,2));
