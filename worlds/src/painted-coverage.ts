/** Offline presentation audit. No geometry becomes an engine input.
 * Union-find over the same visibility vertices used by paintedRoute.
 * Distinct components may require modeled off-map circulation.
 */
import type {District} from './town-geography.ts';
import {paintedCorridors,onPaintedPath,paintedSegment} from './painted-walkways.ts';
import {riversideAnchor,riversideCapacities} from './riverside-anchors.ts';
import {campusPosition,campusCapacities} from './campus-paths.ts';
export function paintedCoverage(district:District,stepFree:boolean){
 const caps=district==='riverside'?riversideCapacities:campusCapacities;
 const position=district==='riverside'?riversideAnchor:campusPosition;
 const anchors=caps.flatMap((n,venue)=>Array.from({length:n},(_,slot)=>({venue,slot,point:position(venue,slot)})));
 if(anchors.some(a=>!onPaintedPath(district,a.point,stepFree)))throw Error('Untraced anchor');
 const points=[...anchors.map(a=>a.point),...paintedCorridors[district].filter(c=>!stepFree||!c.stairs).flatMap(c=>[c.waypoint,...c.polygon]).filter(p=>onPaintedPath(district,p,stepFree))];
 const parent=points.map((_,i)=>i);
 const root=(i:number)=>{while(parent[i]!==i)i=parent[i];return i;};
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  if(root(i)!==root(j)&&paintedSegment(district,points[i],points[j],stepFree))parent[root(j)]=root(i);
 }
 const groups=new Map<number,typeof anchors>();
 anchors.forEach((a,i)=>{const k=root(i);const list=groups.get(k)??[];list.push(a);groups.set(k,list);});
 return [...groups.values()].map(group=>({anchors:group.length,venues:[...new Set(group.map(a=>a.venue))].sort((a,b)=>a-b)})).sort((a,b)=>a.venues[0]-b.venues[0]);
}
