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

/** Visible approaches to circulation beyond the illustrated frame. */
export const paintedEntries:Readonly<Record<District,Point>>={
 riverside:[1516,810],
 campus:[839,884],
};
export const paintedCorridors:Readonly<Record<District,readonly Corridor[]>>={
 riverside:[
  {id:'upper-forecourt',polygon:[[235,295],[302,292],[369,294],[397,303],[421,315],[414,334],[390,322],[362,314],[303,312],[235,313]],waypoint:[350,305]},
  {id:'upper-approach',polygon:[[302,301],[384,301],[453,324],[472,352],[453,390],[422,393],[427,350],[385,326],[302,318]],waypoint:[435,344]},
  {id:'upper-stairs',stairs:true,polygon:[[398,396],[486,390],[512,427],[543,478],[458,496],[439,455]],waypoint:[469,438]},
  {id:'lower-stair-exit',polygon:[[447,489],[534,475],[546,503],[575,518],[560,547],[519,532],[477,516],[452,531]],waypoint:[519,504]},
  {id:'annex-ramp-entry',polygon:[[427,369],[442,381],[423,393],[373,396],[337,408],[282,414],[260,410],[269,393],[330,388],[392,380]],waypoint:[389,385]},
  {id:'annex-ramp-upper',polygon:[[307,386],[280,396],[229,399],[163,397],[147,401],[148,407],[164,415],[185,418],[183,428],[154,423],[133,415],[129,402],[136,396],[159,391],[223,390],[257,389],[281,388]],waypoint:[141,404]},
  {id:'annex-ramp-middle',polygon:[[165,413],[215,417],[278,424],[334,434],[355,441],[365,449],[358,458],[334,467],[283,476],[252,482],[233,487],[221,483],[237,474],[279,463],[329,455],[343,449],[327,444],[273,435],[212,428],[163,424]],waypoint:[351,449]},
  {id:'annex-ramp-lower',polygon:[[230,474],[240,483],[229,490],[236,496],[264,501],[328,511],[385,519],[417,527],[426,538],[419,547],[390,555],[375,566],[363,560],[370,545],[387,539],[397,534],[380,530],[320,523],[259,513],[231,508],[219,500],[217,490],[222,482]],waypoint:[225,491]},
  {id:'terrace-ramp-landing',polygon:[[298,575],[337,570],[360,557],[383,546],[414,543],[439,531],[449,515],[476,502],[491,504],[483,517],[463,527],[452,550],[428,563],[395,567],[368,579],[340,592],[304,594]],waypoint:[400,555]},
  {id:'annex-studio-walk',polygon:[[450,327],[488,333],[510,349],[542,357],[595,360],[647,362],[692,371],[737,378],[781,383],[798,393],[779,402],[731,393],[689,389],[642,380],[593,375],[542,368],[498,357],[471,347],[452,350]],waypoint:[652,372]},
  {id:'lower-plaza',polygon:[[517,521],[575,522],[627,548],[690,570],[796,569],[857,555],[892,515],[926,518],[921,565],[880,590],[789,604],[681,596],[608,577],[555,571],[519,552]],waypoint:[675,581]},
  {id:'central-bend',polygon:[[878,550],[916,511],[957,469],[982,443],[981,401],[1031,377],[1089,380],[1094,409],[1030,419],[1010,451],[974,493],[931,550],[905,568]],waypoint:[994,456]},
  {id:'hall-plaza',polygon:[[1019,371],[1090,354],[1145,357],[1190,366],[1285,368],[1300,366],[1282,378],[1234,389],[1198,391],[1175,377],[1140,377],[1110,379],[1080,392],[1055,410],[1015,424]],waypoint:[1110,367]},
  {id:'studio-approach',polygon:[[710,373],[751,377],[780,382],[830,389],[901,391],[956,382],[1018,369],[1040,352],[1060,373],[1039,394],[979,402],[913,409],[840,408],[784,401],[737,392],[709,386]],waypoint:[911,399]},
  {id:'terrace-path',polygon:[[100,589],[170,583],[260,575],[325,567],[335,585],[260,605],[172,625],[108,631]],waypoint:[205,600]},
  {id:'bridge-west-landing',polygon:[[628,575],[673,578],[686,594],[682,610],[655,620],[629,613]],waypoint:[657,600]},
  {id:'bridge-deck',polygon:[[628,606],[675,603],[729,608],[778,614],[826,625],[871,637],[901,651],[898,660],[863,645],[821,633],[770,625],[727,619],[675,617],[629,620]],waypoint:[764,621]},
  {id:'bridge-east-ramp',polygon:[[868,638],[911,655],[938,676],[958,693],[975,704],[1000,716],[1028,726],[1032,748],[995,741],[966,731],[944,715],[926,696],[902,671],[866,646]],waypoint:[947,701]},
  {id:'cafe-plaza',polygon:[[969,709],[1035,689],[1107,698],[1168,722],[1290,733],[1385,758],[1455,765],[1440,798],[1280,784],[1154,760],[1064,747],[993,749]],waypoint:[1130,734]},
  {id:'east-bank-entry',polygon:[[1412,769],[1468,766],[1493,753],[1527,764],[1535,813],[1504,822],[1495,784],[1474,788],[1440,789],[1411,783]],waypoint:paintedEntries.riverside}
 ],
 campus:[
  {id:'lecture-ramp',polygon:[[140,343],[185,322],[229,315],[283,307],[311,316],[271,334],[235,348],[215,369],[239,385],[222,399],[180,386],[143,367]],waypoint:[184,357]},
  {id:'lecture-front-path',polygon:[[145,365],[221,385],[300,397],[397,398],[491,399],[535,390],[588,391],[600,415],[543,435],[475,422],[395,415],[294,415],[205,398],[143,387]],waypoint:[395,407]},
  {id:'west-garden-bend',polygon:[[526,413],[571,407],[607,415],[590,456],[557,491],[560,523],[604,548],[591,570],[547,550],[528,526],[526,491],[554,453],[570,427]],waypoint:[550,514]},
  {id:'west-to-plaza',polygon:[[551,530],[588,541],[641,563],[689,584],[718,600],[702,622],[659,606],[619,591],[574,568],[546,551]],waypoint:[634,579]},
  {id:'central-plaza',polygon:[[652,608],[711,612],[760,633],[841,640],[916,624],[953,608],[976,620],[928,654],[908,692],[887,738],[895,786],[919,827],[951,861],[926,884],[850,859],[757,851],[654,842],[550,840],[545,811],[628,789],[665,746],[678,695],[669,653]],waypoint:[795,738]},
  {id:'east-garden-bend',polygon:[[947,623],[989,597],[1032,568],[1048,544],[1048,524],[1030,499],[1002,470],[1011,454],[1041,473],[1066,506],[1083,536],[1080,561],[1062,584],[1012,615],[976,644]],waypoint:[1063,538]},
  {id:'club-approach',polygon:[[1009,447],[1045,447],[1066,456],[1120,456],[1159,449],[1185,439],[1210,423],[1239,411],[1260,389],[1264,375],[1251,360],[1228,346],[1197,334],[1197,322],[1266,319],[1307,327],[1296,349],[1322,363],[1331,375],[1304,385],[1284,399],[1256,416],[1231,430],[1207,445],[1174,457],[1126,472],[1063,478],[1018,467]],waypoint:[1258,407]},
  {id:'studio-front',polygon:[[772,315],[826,314],[965,314],[986,319],[978,328],[963,336],[945,348],[906,340],[862,334],[814,331],[772,325]],waypoint:[887,324]},
  {id:'studio-garden-path',polygon:[[918,330],[954,330],[960,344],[975,357],[1007,373],[1028,391],[1043,411],[1048,433],[1054,447],[1071,458],[1068,475],[1031,476],[1001,460],[995,438],[991,421],[978,402],[966,384],[943,367],[929,353]],waypoint:[1019,421]},
  {id:'bookshop-ramp',polygon:[[997,673],[1036,651],[1080,637],[1087,650],[1054,675],[1017,694],[1014,718],[1056,751],[1109,792],[1128,818],[1117,841],[1093,839],[1072,809],[1039,781],[997,748],[983,719],[986,692]],waypoint:[1048,762]},
  {id:'bookshop-lower',polygon:[[1090,832],[1100,805],[1138,821],[1199,849],[1252,868],[1305,878],[1300,908],[1241,901],[1180,877],[1128,850],[1098,861],[1086,863]],waypoint:[1162,849]},
  {id:'bookshop-lower-entry',polygon:[[892,886],[949,888],[1000,884],[1040,886],[1074,884],[1088,868],[1108,843],[1128,851],[1110,897],[1078,909],[1038,906],[994,906],[934,910],[891,905]],waypoint:[1050,894]},
  {id:'south-campus-entry',polygon:[[764,825],[886,827],[936,879],[912,904],[770,904],[728,875]],waypoint:paintedEntries.campus}
 ]
};
const edgeTolerance = 1e-6;
function onEdge(p:Point,a:Point,b:Point):boolean{
 const cross=(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]);
 return Math.abs(cross)<edgeTolerance&&p[0]>=Math.min(a[0],b[0])-edgeTolerance&&p[0]<=Math.max(a[0],b[0])+edgeTolerance&&p[1]>=Math.min(a[1],b[1])-edgeTolerance&&p[1]<=Math.max(a[1],b[1])+edgeTolerance;
}
export function inPolygon(p:Point,poly:Polygon):boolean{
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[j],b=poly[i];if(onEdge(p,a,b))return true;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return inside;
}
function traceBounds({ polygon, stairs }: Corridor) {
  const x = polygon.map(point => point[0]), y = polygon.map(point => point[1]);
  return { polygon, stairs, minX: Math.min(...x), maxX: Math.max(...x),
    minY: Math.min(...y), maxY: Math.max(...y) };
}
const traced = {
  riverside: paintedCorridors.riverside.map(traceBounds),
  campus: paintedCorridors.campus.map(traceBounds),
};
type Trace = ReturnType<typeof traceBounds>;
function traceContains(p: Point, trace: Trace) {
  return p[0] >= trace.minX - edgeTolerance && p[0] <= trace.maxX + edgeTolerance &&
    p[1] >= trace.minY - edgeTolerance && p[1] <= trace.maxY + edgeTolerance &&
    inPolygon(p, trace.polygon);
}
export function onPaintedPath(d:District,p:Point,stepFree:boolean):boolean{
 return traced[d].some(c=>(!stepFree||!c.stairs)&&traceContains(p,c))&&
  (!stepFree||!traced[d].some(c=>c.stairs&&traceContains(p,c)));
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
 const contains=(p:Point)=>onPaintedPath(d,p,stepFree);
 if(!contains(a)||!contains(b))return false;
 const dx=b[0]-a[0],dy=b[1]-a[1],cuts=[0,1];
 const minX=Math.min(a[0],b[0])-edgeTolerance,maxX=Math.max(a[0],b[0])+edgeTolerance;
 const minY=Math.min(a[1],b[1])-edgeTolerance,maxY=Math.max(a[1],b[1])+edgeTolerance;
 for(const c of traced[d]){
  // Disjoint rectangles cannot add a cut. The polygon remains the authority.
  if(maxX<c.minX||minX>c.maxX||maxY<c.minY||minY>c.maxY)continue;
  for(let i=0;i<c.polygon.length;i++){
   const p=c.polygon[i],q=c.polygon[(i+1)%c.polygon.length],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;
   if(Math.abs(den)<1e-9)continue;
   const ox=p[0]-a[0],oy=p[1]-a[1],t=(ox*ey-oy*ex)/den,v=(ox*dy-oy*dx)/den;
   if(t>0&&t<1&&v>=0&&v<=1)cuts.push(t);
  }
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
 const corridors=paintedCorridors[d].filter(c=>!stepFree||!c.stairs);
 const points=[...caps.flatMap((n,v)=>Array.from({length:n},(_,i)=>position(v,i))),...corridors.flatMap(c=>[c.waypoint,...c.polygon])];
 return [...new Map(points.filter(p=>onPaintedPath(d,p,stepFree)).map(p=>[p.join(','),p])).values()];
}
const routeVertices = new Map<string, readonly Point[]>();
/** Visibility graph over author waypoints. No straight-line fallback through
 * unknown terrain: empty result means an off-map arrival presentation. */
export function paintedRoute(d:District,a:Point,b:Point,stepFree=false):readonly Point[]{
 if(!onPaintedPath(d,a,stepFree)||!onPaintedPath(d,b,stepFree))return [];
 if(paintedSegment(d,a,b,stepFree))return [a,b];
 const key=d+':'+stepFree;
 let vertices=routeVertices.get(key);
 if(!vertices){
  vertices=paintedVertices(d,stepFree);
  routeVertices.set(key,vertices);
 }
 const points=[a,b,...vertices.filter(([x,y])=>(x!==a[0]||y!==a[1])&&(x!==b[0]||y!==b[1]))];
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
