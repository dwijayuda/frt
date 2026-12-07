/** Conservative manually traced pavement on the pinned 1536x1024 plates.
 * A polygon is a presentation corridor, NOT surveyed width, slope, or accessibility.
 * Unknown terrain is excluded. No relationship or travel-state inputs.
 */
import type {Point} from './riverside-paths.ts';
import type {District} from './town-geography.ts';
import {riversideAnchor,riversideCapacities} from './riverside-anchors.ts';
import {campusPosition,campusCapacities} from './campus-paths.ts';
type Polygon=readonly Point[];
type Corridor={id:string;polygon:Polygon;waypoint:Point;stairs?:boolean};
export const paintedCorridors:Readonly<Record<District,readonly Corridor[]>>={
 riverside:[
  {id:'upper-forecourt',polygon:[[235,295],[302,292],[369,294],[397,303],[421,315],[414,334],[390,322],[362,314],[303,312],[235,313]],waypoint:[350,305]},
  {id:'upper-approach',polygon:[[302,301],[384,301],[453,324],[472,352],[453,390],[422,393],[427,350],[385,326],[302,318]],waypoint:[435,344]},
  {id:'upper-stairs',stairs:true,polygon:[[422,383],[464,383],[526,462],[493,488],[466,459]],waypoint:[472,434]},
  {id:'lower-stair-exit',polygon:[[488,464],[526,466],[546,503],[575,518],[560,547],[519,532],[485,501]],waypoint:[519,504]},
  {id:'lower-plaza',polygon:[[517,521],[575,522],[627,548],[690,570],[796,569],[857,555],[892,515],[926,518],[921,565],[880,590],[789,604],[681,596],[608,577],[555,571],[519,552]],waypoint:[675,581]},
  {id:'central-bend',polygon:[[868,550],[903,511],[945,469],[972,443],[973,401],[1031,377],[1089,380],[1094,409],[1030,419],[1010,451],[974,493],[931,550],[905,568]],waypoint:[983,466]},
  {id:'hall-plaza',polygon:[[1019,371],[1090,354],[1145,357],[1190,366],[1285,368],[1300,366],[1282,378],[1234,389],[1198,391],[1175,377],[1140,377],[1110,379],[1080,392],[1055,410],[1015,424]],waypoint:[1110,367]},
  {id:'studio-approach',polygon:[[766,366],[878,354],[947,367],[1027,360],[1052,380],[1031,402],[948,390],[878,393],[787,386]],waypoint:[930,378]},
  {id:'terrace-path',polygon:[[100,589],[170,583],[260,575],[325,567],[335,585],[260,605],[172,625],[108,631]],waypoint:[205,600]},
  {id:'bridge-deck',polygon:[[616,608],[673,592],[746,594],[822,608],[876,635],[862,652],[809,628],[744,615],[679,613],[628,625]],waypoint:[748,606]},
  {id:'bridge-east-stairs',stairs:true,polygon:[[850,624],[889,635],[925,657],[980,691],[1001,714],[970,736],[930,695],[887,663],[855,648]],waypoint:[932,682]},
  {id:'cafe-plaza',polygon:[[969,709],[1035,689],[1107,698],[1168,722],[1290,733],[1385,758],[1455,765],[1440,798],[1280,784],[1154,760],[1064,747],[993,749]],waypoint:[1130,734]}
 ],
 campus:[
  {id:'lecture-ramp',polygon:[[140,343],[185,322],[229,315],[283,307],[311,316],[271,334],[235,348],[215,369],[239,385],[222,399],[180,386],[143,367]],waypoint:[184,357]},
  {id:'lecture-front-path',polygon:[[145,365],[221,385],[300,397],[397,398],[491,399],[535,390],[588,391],[600,415],[543,435],[475,422],[395,415],[294,415],[205,398],[143,387]],waypoint:[395,407]},
  {id:'west-garden-bend',polygon:[[526,413],[571,407],[607,415],[590,456],[557,491],[560,523],[604,548],[591,570],[547,550],[528,526],[526,491],[554,453],[570,427]],waypoint:[550,514]},
  {id:'west-to-plaza',polygon:[[551,530],[588,541],[641,563],[689,584],[718,600],[702,622],[659,606],[619,591],[574,568],[546,551]],waypoint:[634,579]},
  {id:'central-plaza',polygon:[[652,608],[711,612],[760,633],[841,640],[916,624],[961,600],[984,620],[950,651],[928,692],[906,733],[899,781],[922,827],[951,861],[926,884],[850,859],[757,851],[654,842],[550,840],[545,811],[628,789],[665,746],[678,695],[669,653]],waypoint:[795,738]},
  {id:'east-garden-bend',polygon:[[931,619],[974,590],[1016,562],[1033,535],[1025,512],[1003,481],[988,459],[1017,448],[1045,480],[1065,516],[1070,549],[1046,583],[1001,610],[958,640]],waypoint:[1045,530]},
  {id:'club-approach',polygon:[[997,445],[1060,446],[1120,442],[1191,414],[1230,390],[1248,365],[1210,342],[1197,322],[1266,319],[1307,327],[1291,351],[1317,374],[1280,396],[1240,425],[1190,452],[1125,470],[1060,472],[1018,467]],waypoint:[1230,420]},
  {id:'studio-front',polygon:[[750,318],[799,315],[930,317],[993,319],[1013,330],[992,346],[917,339],[835,339],[786,340],[751,335]],waypoint:[876,328]},
  {id:'bookshop-ramp',polygon:[[937,655],[977,634],[1056,609],[1078,619],[1050,643],[1000,659],[968,688],[974,719],[1019,756],[1073,795],[1090,823],[1070,853],[1043,844],[1038,815],[985,773],[953,735],[939,704]],waypoint:[963,702]},
  {id:'bookshop-lower',polygon:[[1070,825],[1100,805],[1138,821],[1199,849],[1252,868],[1305,878],[1300,908],[1241,901],[1180,877],[1128,850],[1090,855],[1060,870],[1029,879],[1018,858]],waypoint:[1162,849]}
 ]
};
function onEdge(p:Point,a:Point,b:Point):boolean{
 const cross=(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]);
 return Math.abs(cross)<1e-6&&p[0]>=Math.min(a[0],b[0])-1e-6&&p[0]<=Math.max(a[0],b[0])+1e-6&&p[1]>=Math.min(a[1],b[1])-1e-6&&p[1]<=Math.max(a[1],b[1])+1e-6;
}
export function inPolygon(p:Point,poly:Polygon):boolean{
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[j],b=poly[i];if(onEdge(p,a,b))return true;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return inside;
}
const allowed=(d:District,stepFree:boolean)=>paintedCorridors[d].filter(c=>!stepFree||!c.stairs);
export function onPaintedPath(d:District,p:Point,stepFree:boolean):boolean{
 return allowed(d,stepFree).some(c=>inPolygon(p,c.polygon))&&(!stepFree||!paintedCorridors[d].some(c=>c.stairs&&inPolygon(p,c.polygon)));
}
/** Check every segment interval split by all polygon-boundary intersections.
 * This is a centreline containment check, not a clearance certificate. */
const segmentCache=new Map<string,boolean>();
export function paintedSegment(d:District,a:Point,b:Point,stepFree:boolean):boolean{
 const p=a.join(','),q=b.join(',');const key=d+':'+Number(stepFree)+':'+(p<q?p+'|'+q:q+'|'+p);
 const cached=segmentCache.get(key);if(cached!==undefined)return cached;
 const result=computeSegment(d,a,b,stepFree);
 if(segmentCache.size>=60000)segmentCache.clear();
 segmentCache.set(key,result);return result;
}
function computeSegment(d:District,a:Point,b:Point,stepFree:boolean):boolean{
 const corridors=paintedCorridors[d],contains=(p:Point)=>onPaintedPath(d,p,stepFree);
 if(!contains(a)||!contains(b))return false;
 const dx=b[0]-a[0],dy=b[1]-a[1],cuts=[0,1];
 for(const c of corridors)for(let i=0;i<c.polygon.length;i++){
  const p=c.polygon[i],q=c.polygon[(i+1)%c.polygon.length],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;
  if(Math.abs(den)<1e-9)continue;
  const ox=p[0]-a[0],oy=p[1]-a[1],t=(ox*ey-oy*ex)/den,v=(ox*dy-oy*dx)/den;
  if(t>0&&t<1&&v>=0&&v<=1)cuts.push(t);
 }
 cuts.sort((x,y)=>x-y);
 return cuts.every(t=>contains([a[0]+t*dx,a[1]+t*dy]))&&cuts.slice(1).every((t,i)=>{const mid=(t+cuts[i])/2;return contains([a[0]+mid*dx,a[1]+mid*dy]);});
}
/** Fixed visibility vertices shared by the renderer and coverage audit.
 * Approach anchors are valid pavement waypoints, not collision-free promises.
 * De-duplicate them with polygon vertices to keep the graph small. */
export function paintedVertices(d:District,stepFree:boolean):readonly Point[]{
 const caps=d==='riverside'?riversideCapacities:campusCapacities;
 const position=d==='riverside'?riversideAnchor:campusPosition;
 const points=[...caps.flatMap((n,v)=>Array.from({length:n},(_,i)=>position(v,i))),...allowed(d,stepFree).flatMap(c=>[c.waypoint,...c.polygon])];
 return [...new Map(points.filter(p=>onPaintedPath(d,p,stepFree)).map(p=>[p.join(','),p])).values()];
}
/** Visibility graph over author waypoints. No straight-line fallback through
 * unknown terrain: empty result means an off-map arrival presentation. */
export function paintedRoute(d:District,a:Point,b:Point,stepFree=false):readonly Point[]{
 if(!onPaintedPath(d,a,stepFree)||!onPaintedPath(d,b,stepFree))return [];
 if(paintedSegment(d,a,b,stepFree))return [a,b];
 const points=[a,b,...paintedVertices(d,stepFree).filter(p=>p.join(',')!==a.join(',')&&p.join(',')!==b.join(','))];
 const distances=new Map<number,number>([[0,0]]),prev=new Map<number,number>(),pending=new Set(points.map((_,i)=>i));
 while(pending.size){
  let id=-1,best=Infinity;
  for(const i of pending){const v=distances.get(i)??Infinity;if(v<best){id=i;best=v;}}
  if(id<0)break;if(id===1)break;pending.delete(id);
  for(const j of pending){
   const p=points[id],q=points[j],cost=best+Math.hypot(p[0]-q[0],p[1]-q[1]);
   if(cost>=(distances.get(j)??Infinity)||!paintedSegment(d,p,q,stepFree))continue;
   distances.set(j,cost);prev.set(j,id);
  }
 }
 if(!distances.has(1))return [];
 const result:Point[]=[b];let i=1;
 while(i!==0){i=prev.get(i)!;result.unshift(points[i]);}return result;
}
