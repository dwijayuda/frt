// Research-only exact checks for VR1–VR3. No imports; all arithmetic integer.
function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield* comp(n-i,k-1,[...p,i])}
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const bit=[0,1],types=[];for(let g0 of bit)for(let g1 of bit)for(let revoke of bit)types.push({g0,g1,revoke});
let checks=0,bad=0,normal=0;
for(const x of types)for(const y of types){const seeds=[x,y];for(let p0=0;p0<3;p0++)for(let p00=0;p00<3;p00++)for(let p10=0;p10<3;p10++)for(let p11=0;p11<3;p11++){
 const actual=new Map(),weights=[p00,p10,p11],prob=(p,a)=>a?p:2-p;
 for(const t of seeds)for(const z0 of bit){let d0=z0*t.g0,w0=prob(p0,z0);for(const z1 of bit){let d1=z1*t.g1*(1-d0*t.revoke),w=w0*prob(weights[z0?1+d0:0],z1),key=[z0,d0,z1,d1].join("");actual.set(key,(actual.get(key)||0)+w)}}
 let mass=0;for(const z0 of bit)for(const d0 of bit)for(const z1 of bit)for(const d1 of bit){let n=seeds.filter(t=>d0===z0*t.g0&&d1===z1*t.g1*(1-d0*t.revoke)).length,pred=n*prob(p0,z0)*prob(weights[z0?1+d0:0],z1),obs=actual.get([z0,d0,z1,d1].join(""))||0;checks++;if(pred!==obs)bad++;mass+=obs}
 if(mass===8)normal++;
}}
assert(checks===82944&&bad===0&&normal===5184,"VR1 counts");console.log({VR1:{checks,bad,normal}});
let maps=new Map(),m=0;
for(let mask=0;mask<64;mask++){let ts=[];for(let i=0;i<2;i++){let v=mask>>(3*i);ts.push({g:v&1,y0:(v>>1)&1,y1:(v>>2)&1})}let p=ts.reduce((a,t)=>a+t.g,0),b=ts.reduce((a,t)=>a+t.y0,0),a=ts.reduce((a,t)=>a+t.g*t.y1,0),c=ts.reduce((a,t)=>a+t.g*(t.y1-t.y0),0),key=[p,b,a].join(","),z=maps.get(key)??new Set();z.add(c);maps.set(key,z);m++}
let errs=0;for(const [key,z] of maps){let [p,b,a]=key.split(",").map(Number),lo=a-Math.min(p,b),hi=a-Math.max(0,b-(2-p));if(z.size!==hi-lo+1||Math.min(...z)!==lo||Math.max(...z)!==hi)errs++}
assert(m===64&&maps.size===18&&errs===0,"VR2 counts");console.log({VR2:{populations:m,classes:maps.size,errs}});
function measures(t){return [t.slice(3).reduce((a,b)=>a+b,0),t.filter((_,i)=>i%3!==0).reduce((a,b)=>a+b,0),t[6]+t[7]+t[8],t[2]+t[5]+t[8],t[4]+t[5]+t[7]+t[8],t[5]-t[7]]}
let tables=0,classes=0,c3=0,b3=0,prefix={};
for(let n=1;n<=7;n++){const map=new Map();for(const t of comp(n,9)){tables++;const [p0,p1,q0,q1,s,num]=measures(t),key=[p0,p1,q0,q1,s].join(","),z=map.get(key)??new Set();z.add(num);map.set(key,z)}classes+=map.size;for(const [key,v] of map){const [p0,p1,q0,q1,s]=key.split(",").map(Number),lo=Math.max(0,q1-p1+s)-Math.min(q0,s),hi=Math.min(q1,s)-Math.max(0,q0-p0+s);c3++;if(v.size!==hi-lo+1||Math.min(...v)!==lo||Math.max(...v)!==hi)b3++;if(n===7&&p0===6&&p1===6&&q0===3&&q1===5)prefix[s]=[...v].sort((a,b)=>a-b)}}
let global={};for(const t of comp(10,9)){const [p0,p1,q0,q1,s,num]=measures(t);if(p0===6&&p1===6&&q0===3&&q1===5)(global[s]??=new Set()).add(num)}
let gl=Object.fromEntries(Object.entries(global).map(([k,v])=>[k,[...v].sort((a,b)=>a-b)]));
assert(tables===11439&&classes===4949&&c3===4949&&b3===0,"VR3 counts");assert(JSON.stringify(prefix)==='{"5":[1,2,3],"6":[2]}',"prefix witness");assert(JSON.stringify(gl)==='{"2":[-1,0,1,2],"3":[-1,0,1,2,3],"4":[0,1,2,3],"5":[1,2,3],"6":[2]}',"global witness");console.log({VR3:{tables,classes,checks:c3,bad:b3,prefix,global:gl}});
