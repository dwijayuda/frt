// Research-only MP01 v0.2 audit. Not a study implementation or validated inference engine.
// SPDX-License-Identifier: Apache-2.0
function auditXII(){
 const assert=(b,m)=>{if(!b)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0),seq=n=>Array.from({length:n},(_,i)=>i),key=a=>a.join(",");
 // Independent randomization calculation for fixed roster, 8 units, four arms of size 2.
 const y=Array.from({length:8},(_,i)=>[i%2,(i>>1)%2,(i>>2)%2,+(i===0||i===1||i===7)]);
 let counts=0,tot=[0,0,0,0],cross=0,aa=0,bb=0;const hist=Array.from({length:4},()=>[0,0,0]);
 function rec(i,groups){if(i===8){counts++;let x=groups.map((g,j)=>sum(g.map(k=>y[k][j])));for(let j=0;j<4;j++){tot[j]+=x[j];hist[j][x[j]]++}cross+=x[0]*x[1];aa+=x[0];bb+=x[1];return}for(let j=0;j<4;j++)if(groups[j].length<2){groups[j].push(i);rec(i+1,groups);groups[j].pop()}}
 rec(0,[[],[],[],[]]);assert(counts===2520,"balanced assignment count");
 function choose(n,k){if(k<0||k>n)return 0n;let v=1n;for(let i=1;i<=k;i++)v=v*BigInt(n-i+1)/BigInt(i);return v}
 for(let j=0;j<4;j++){let m=sum(y.map(x=>x[j]));assert(tot[j]*8===counts*2*m,"arm unbiased");for(let k=0;k<=2;k++)assert(BigInt(hist[j][k])*choose(8,2)===BigInt(counts)*choose(m,k)*choose(8-m,2-k),"hypergeometric")}
 // Fixed common potential outcomes: arm 0,1 sample means negatively correlated.
 let c=0,sa=0,sb=0,ab=0;function covariance(i,g){if(i===8){c++;let a=sum(g[0].map(k=>k%2)),b=sum(g[1].map(k=>k%2));sa+=a;sb+=b;ab+=a*b;return}for(let j=0;j<4;j++)if(g[j].length<2){g[j].push(i);covariance(i+1,g);g[j].pop()}}
 covariance(0,[[],[],[],[]]);assert(ab*c<sa*sb,"dependent arms");
 // Hypergeometric coverage: exact tail sums, radius 1/3, n=32, single-cell alpha .002 (Hoeffding 2 exp(-64/9)<.002).
 let hyper=0,maxBad=0n,den=choose(128,32);
 for(let k=0;k<=128;k++){let bad=0n,all=0n;for(let s=0;s<=32;s++){let w=choose(k,s)*choose(128-k,32-s);all+=w;if(3*Math.abs(128*s-32*k)>128*32)bad+=w}assert(all===den,"hyper normalization");assert(500n*bad<=den,"hyper tail");if(bad>maxBad)maxBad=bad;hyper++}
 // Suppressed count intervals: enumerate all count completions, check deterministic outer interval logic.
 let suppressed=0;for(let n=1;n<=8;n++)for(let l=0;l<=n;l++)for(let u=l;u<=n;u++)for(let k=l;k<=u;k++){let lo=Math.max(0,l/n-.1),hi=Math.min(1,u/n+.1),p=k/n;assert(lo<=Math.max(0,p-.1)+1e-12&&hi+1e-12>=Math.min(1,p+.1),"suppression outer");suppressed++}
 // Continuous restricted example: common T=R=0, Y0=0, Y1=1 all schedules.
 // U=0,1,N; L=p0-p1; J=p0+p1; k budget p1+pN<=k. All rational weights on denominator 1..32.
 let rationalChecks=0,endpointChecks=0;for(let n=1;n<=32;n++)for(let k=0;k<=n;k++){
  let low=Infinity,hi=-Infinity,minJ=n,undefinedPossible=false,loRatio=null,hiRatio=null;
  for(let p1=0;p1<=k;p1++)for(let pN=0;p1+pN<=k;pN++){let p0=n-p1-pN,L=p0-p1,J=p0+p1;assert(L>=n-2*k&&L<=n&&J>=n-k,"linear certificate");
   if(J){assert(n*L>=(n-2*k)*J&&L<=J,"ratio certificate");if(!loRatio||L*loRatio[1]<loRatio[0]*J)loRatio=[L,J];if(!hiRatio||L*hiRatio[1]>hiRatio[0]*J)hiRatio=[L,J]}else{assert(L===0,"zero denominator");undefinedPossible=true}
   low=Math.min(low,L);hi=Math.max(hi,L);minJ=Math.min(minJ,J);rationalChecks++
  }
  assert(low===n-2*k&&hi===n&&minJ===n-k&&undefinedPossible===(k===n),"endpoints");
  assert(loRatio[0]*n===(n-2*k)*loRatio[1]&&hiRatio[0]===hiRatio[1],"ratio endpoints");endpointChecks++
 }
 // k=.25: integer two-unit fixture permits no baseline changes, whereas fractional real weights attain .5.
 assert(1-2/4===.5&&Math.floor(2/4)===0,"grid gap");
 // Baseline erasure ambiguity, distinct record semantics and lack of lawful linkage.
 const P=[[0,0],[1,1]],Q=[[0,1],[1,0]];const marginal=rows=>[0,1].map(j=>[0,1].map(v=>sum(rows.map(x=>+(x[j]===v)))));
 assert(JSON.stringify(marginal(P))===JSON.stringify(marginal(Q))&&sum(P.map(x=>+(x[0]!==x[1])))===0&&sum(Q.map(x=>+(x[0]!==x[1])))===2,"unlinked pair gap");
 // Calibration transport: 80% in validated stratum, upper .1+.05, remaining .2 unknown.
 assert(80*15+20*100===3200,"transport worst case .32");
 let n=Math.ceil(Math.max(2*Math.log(48/.05)/.1**2,8*Math.log(48/.05)/.15**2)),r=Math.sqrt(Math.log(48/.05)/(2*n));
 assert(n===2442&&2*r<=.1&&4*r<=.15,"planning");
 let old=Math.ceil(Math.max(Math.log(24/.025)/.1**2,2*Math.log(24/.025)/.15**2));assert(old===687,"original planning");
 return {balancedAssignments:counts,armHistogramChecks:12,armMeansNumerators:tot,negativeCovarianceNumerator:ab*c-sa*sb,hypergeometricCases:hyper,maximumTailNumerator:maxBad.toString(),tailDenominator:den.toString(),suppressedCountChecks:suppressed,realRationalCertificateChecks:rationalChecks,endpointChecks,gridGap:{twoUnitMinimum:1,realMinimum:.5},unlinkedPair:{sameMarginals:true,switchRates:[0,1]},transportUpper:.32,planning:{originalPerArm:old,revisedPerArm:n,total:4*n,cellRadius:r,A:2*r,I:4*r}}
}
console.log(JSON.stringify(auditXII(),null,2));
