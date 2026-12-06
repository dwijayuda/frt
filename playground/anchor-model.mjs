// Exact equal-prior binary sensor error for the restricted AH04 rival pair.
function gcd(a,b){while(b){[a,b]=[b,a%b]}return a;}
function reduce(n,d){const g=gcd(n,d);return [n/g,d/g];}
export function anchorResult(accuracy,horizon,enabled=true){
  if(!Number.isInteger(accuracy)||accuracy<50||accuracy>100||!Number.isInteger(horizon)||horizon<0||horizon>8||typeof enabled!=="boolean")throw new RangeError("Outside synthetic anchor domain");
  if(!enabled||horizon<=1)return {error:[1n,2n],tv:[0n,1n]};
  const n=horizon-1,p=BigInt(accuracy),q=100n-p;
  let count=0n,choose=1n;
  for(let k=0;k<=n;k++){
    const weight=choose*p**BigInt(k)*q**BigInt(n-k);
    if(2*k<n)count+=2n*weight;
    else if(2*k===n)count+=weight;
    if(k<n)choose=choose*BigInt(n-k)/BigInt(k+1);
  }
  const denom=2n*100n**BigInt(n);
  return {error:reduce(count,denom),tv:reduce(denom-2n*count,denom)};
}
export function ratio([n,d]){return Number(n)/Number(d);}
export function fraction([n,d]){return d===1n?String(n):n+"/"+d;}
