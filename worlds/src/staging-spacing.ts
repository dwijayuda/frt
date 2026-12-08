import type {Point} from './riverside-paths.ts';
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/** Greedy maximum minimum separation among allowed anchor candidates. When
 * there are no fixed occupants, choose a central anchor for a lone resident
 * or a peripheral anchor for a group, so the next allocation can spread out.
 * A visual heuristic in plate coordinates, not a collision or clearance proof.
 */
export function spacedSlot(candidates:readonly number[],position:(slot:number)=>Point,occupied:readonly Point[],groupSize:number):number|undefined{
 if(!candidates.length)return;
 const points=candidates.map(position);
 const center:Point=[points.reduce((n,p)=>n+p[0],0)/points.length,points.reduce((n,p)=>n+p[1],0)/points.length];
 let best=candidates[0],score=-Infinity;
 for(const slot of candidates){
  const p=position(slot);
  const value=occupied.length?Math.min(...occupied.map(q=>distance(p,q))):distance(p,center)*(groupSize===1?-1:1);
  if(value>score||(value===score&&slot<best)){best=slot;score=value;}
 }
 return best;
}
/** Choose an adjacent facing pair with the most room from already placed
 * actors. Retain the existing eligibility rule and fixed model seats. */
export function spacedPair(candidates:readonly number[],position:(slot:number)=>Point,occupied:readonly Point[]):number|undefined{
 const pairs=candidates.filter(i=>candidates.includes(i+1)&&Math.abs(position(i)[1]-position(i+1)[1])<=25&&position(i+1)[0]>position(i)[0]);
 let best:number|undefined,score=-Infinity;
 for(const i of pairs){
  const a=position(i),b=position(i+1);
  const clearance=occupied.length?Math.min(...occupied.flatMap(q=>[distance(a,q),distance(b,q)])):Infinity;
  const value=Math.min(clearance,distance(a,b));
  if(value>score||(value===score&&(best===undefined||i<best))){best=i;score=value;}
 }
 return best;
}
