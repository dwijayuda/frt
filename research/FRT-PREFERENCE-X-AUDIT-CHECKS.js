// Research-only independent constructive audit; no Lean or human-data claims.
// SPDX-License-Identifier: Apache-2.0
function checkX(){
 const assert=(x,m)=>{if(!x)throw Error(m)}, B=[0,1], key=x=>x.join(","),sum=a=>a.reduce((s,x)=>s+x,0);
 function* comp(n,k,p=[]){if(k===1){yield [...p,n];return}for(let i=0;i<=n;i++)yield* comp(n-i,k-1,[...p,i])}
 const range=n=>Array.from({length:n},(_,i)=>i), err=(r,t,missing=2)=>+(r!==missing&&r!==t);
 // Construct every permitted integer IX-A witness by matching H and D, rather than count-table enumeration.
 let parityWitnesses=0,parityRejects=0;
 for(let n=0;n<=8;n++)for(let f=0;f<=n;f++)for(let g=0;g<=n;g++)for(let d=0;d<=n;d++)for(let s=0;s<=n;s++){
   let a=Math.abs(f-g),b=Math.min(f+g,2*n-f-g),L=Math.max(0,d-b,a-d),U=Math.min(n,d+b,2*n-d-a);
   let ok=s>=L&&s<=U&&(s+d+f+g)%2===0;
   let hs=range(n+1).filter(h=>h>=a&&h<=b&&(h+f+g)%2===0&&Math.abs(d-h)<=s&&s<=Math.min(d+h,2*n-d-h)&&(s+d+h)%2===0);
   assert(ok===(hs.length>0),"parity iff");
   if(!ok){parityRejects++;continue}
   let h=hs[0],fg=(f+g-h)/2,dh=(d+h-s)/2;
   let w=[];for(let [F,G,count] of [[1,1,fg],[1,0,f-fg],[0,1,g-fg],[0,0,n-f-g+fg]])for(let i=0;i<count;i++)w.push({F,G,H:F^G});
   let left=[d-dh,dh];for(let row of w){let D=+(left[row.H]>0);left[row.H]-=D;row.D=D;row.S=D^row.H}
   assert(w.length===n&&key(left)==="0,0"&&key(["F","G","D","S"].map(k=>sum(w.map(x=>x[k]))))===key([f,g,d,s]),"parity lift");parityWitnesses++;
 }
 // VIII-A separate wave upper budgets: independent per-person full latent assignment.
 const O=[0,1,2],pairs=O.flatMap(a=>O.map(b=>[a,b]));let wavePanels=0,waveChecks=0;
 for(let n=0;n<=4;n++)for(let w of comp(n,9)){
   let p=pairs.flatMap((x,i)=>range(w[i]).map(()=>x)),hist=new Map();
   for(let mask=0;mask<4**n;mask++){let e0=0,e1=0,s=0;for(let i=0;i<n;i++){let t=(mask>>(2*i))&1,y=(mask>>(2*i+1))&1;e0+=err(p[i][0],t);e1+=err(p[i][1],y);s+=t^y}let k=key([e0,e1]),v=hist.get(k)??new Set();v.add(s);hist.set(k,v)}
   for(let e0=0;e0<=n;e0++)for(let e1=0;e1<=n;e1++){let v=new Set();for(let [k,x] of hist){let [a,b]=k.split(",").map(Number);if(a<=e0&&b<=e1)for(let s of x)v.add(s)}
     let L=Math.max(0,w[1]+w[3]-e0-e1),U=n-Math.max(0,w[0]+w[4]-e0-e1);assert(key([...v].sort((a,b)=>a-b))===key(range(U-L+1).map(i=>L+i)),"separate budgets");waveChecks++}
   wavePanels++;
 }
 // VIII-B exact 30-unit endpoint construction under asymmetric budgets.
 function base30(sign){let rows=[];for(let [r,n,v0,v1] of [[0,12,3,6],[1,12,9,6],[2,6,0,3]])for(let i=0;i<n;i++){let y0=+(i<v0),y1=+(i<v1);let t=r===2?(sign>0?y0:y1):r;rows.push({r,t,a:y0,b:y1,y0,y1})}return rows}
 let armWitnesses=0;for(let e0=0;e0<=4;e0++)for(let e1=0;e1<=4;e1++)for(let sign of [-1,1]){
   let rows=base30(sign);for(let j of [0,1]){let budget=j?e1:e0, col=j?"y1":"y0";let wanted=sign*(j?1:-1)>0?0:1;for(let row of rows){if(budget&&row.r!==2&&(row.t^row[col])===wanted){row[col]^=1;budget--}}assert(budget===0,"budget spent")}
   let dif=sum(rows.map(x=>(x.t^x.y1)-(x.t^x.y0)));let a=sum(rows.map(x=>err(x.r,x.t)+err(x.a,x.y0))),b=sum(rows.map(x=>err(x.r,x.t)+err(x.b,x.y1)));
   assert(a===e0&&b===e1&&dif===(sign<0?3-e0-e1:9+e0+e1),"VIII endpoint");armWitnesses++;
 }
 // IX-C real-mixture certificate: for each row, repair observed mismatches, all objective values span at most 85.
 const P=[0,1,2,3].flatMap(a=>[0,1,2,3].map(b=>[a,b]));let certChecks=0,ratioWitnesses=0;
 const metric=(t,u)=>{let v=+(t<2&&u<2);return [+(v&&t!==u),v]};
 let counts=new Map([["0,1",10],["1,0",10],["0,0",20],["1,1",20],["0,3",15],["3,3",10],["2,2",15]]);
 for(let E=0;E<=5;E++)for(let sign of [-1,1]){
   let q=sign<0?20-E:45+E, objective=(s,v)=>sign<0?85*s-q*v:q*v-85*s;let rhs=0;
   for(let [a,b] of P){let z=[];for(let t of [0,1,2])for(let u of [0,1,2])z.push({s:metric(t,u)[0],v:metric(t,u)[1],cost:err(a,t,3)+err(b,u,3)});
     let m=Math.min(...z.filter(x=>x.cost===0).map(x=>objective(x.s,x.v)));
     rhs+=(counts.get(key([a,b]))??0)*m;
     for(let x of z){assert(objective(x.s,x.v)>=m-85*x.cost,"ratio certificate");certChecks++}}
   assert(rhs===85*E,"aggregate ratio certificate");
   let rows=[];for(let [k,w] of counts){let [a,b]=k.split(",").map(Number);for(let i=0;i<w;i++){let t=a===3?0:a,u=b===3?(sign>0?1-t:t):b;rows.push({a,b,t,u})}}
   let left=E;for(let x of rows){if(left&&x.a<2&&x.b<2&&(x.a!==x.b)===(sign<0)){x.u^=1;left--}}
   let S=0,V=0,cost=0;for(let x of rows){let [s,v]=metric(x.t,x.u);S+=s;V+=v;cost+=err(x.a,x.t,3)+err(x.b,x.u,3)}
   assert(!left&&cost===E&&S===q&&V===85,"ratio endpoint");ratioWitnesses++;
 }
 // IX-D explicit extremal couplings, then split effective baseline mismatch between k and e.
 function lift(a,b,k,e,sign){let rows=[],h=k+e;for(let r=0;r<3;r++){let m=a[2*r]+a[2*r+1],p=a[2*r+1],q=b[2*r+1];for(let i=0;i<m;i++){let y0=+(i<p),y1=+(i>=m-q),U=r===2?(sign>0?y0:y1):r;rows.push({r,y0,y1,U,T:U})}}
   let K=k,E=e;for(let x of rows){if(h&&x.r!==2&&((x.U^x.y1)-(x.U^x.y0))===-sign){x.U^=1;h--;if(K){K--;x.T=x.r}else{E--;x.T=x.U}}}
   assert(K>=0&&E>=0,"budget split");let obs=[Array(6).fill(0),Array(6).fill(0)],s=0,ke=0,ee=0;for(let x of rows){obs[0][2*x.r+x.y0]++;obs[1][2*x.r+x.y1]++;ke+=x.U^x.T;ee+=err(x.r,x.T);s+=(x.U^x.y1)-(x.U^x.y0)}
   assert(key(obs[0])===key(a)&&key(obs[1])===key(b)&&ke<=k&&ee<=e,"IX-D lift");return s}
 let baselineWitnesses=0;for(let n=0;n<=3;n++){let g=new Map();for(let w of comp(n,6)){let k=key([w[0]+w[1],w[2]+w[3],w[4]+w[5]]);let a=g.get(k)??[];a.push(w);g.set(k,a)}
 for(let v of g.values())for(let a of v)for(let b of v){let delta=0,P=0,Q=0;for(let r=0;r<2;r++){let m=a[2*r]+a[2*r+1],d0=a[2*r+1-r],d1=b[2*r+1-r];delta+=d1-d0;P+=Math.min(d1,m-d0);Q+=Math.min(d0,m-d1)}let K=Math.min(a[5]+b[5],2*(a[4]+a[5])-a[5]-b[5]);for(let k=0;k<=n;k++)for(let e=0;e<=n;e++)for(let sign of [-1,1]){assert(lift(a,b,k,e,sign)===(sign<0?delta-K-2*Math.min(k+e,P):delta+K+2*Math.min(k+e,Q)),"IX-D extrema");baselineWitnesses++}}}
 // Equal marginal terminal laws do not imply pointwise no carryover, even with perfect nonreactive baseline.
 const models=[0,1].map(m=>B.map(U=>({U,T:U,R:U,Y0pre:U,Y1pre:1-U,Y0no:U^m,Y1no:1^(U^m)})));
 function project(rows){return [key(rows.map(x=>key([x.R,x.Y0pre])).sort()),key(rows.map(x=>key([x.R,x.Y1pre])).sort()),key(rows.map(x=>x.Y0no).sort()),key(rows.map(x=>x.Y1no).sort())]}
 function effect(rows){return sum(rows.map(x=>(x.U^x.Y1no)-(x.U^x.Y0no)))}
 assert(key(project(models[0]))===key(project(models[1]))&&effect(models[0])===2&&effect(models[1])===-2,"carryover mutant");
 assert(models.every(rows=>rows.every(x=>x.U===x.R&&x.U===x.T)),"perfect baseline");
 return {parityWitnesses,parityRejects,wavePanels,waveChecks,armWitnesses,certChecks,ratioWitnesses,baselineWitnesses,carryover:{observable:project(models[0]),effectNumerators:models.map(effect),N:2}}
}
console.log(JSON.stringify(checkX(),null,2));
