/** Candidate Hill Campus painted approach geometry, never a simulation input.
 * Visual and accessibility review against the installed plate remains required. */
import type {Point} from './riverside-paths.ts';
const approaches: readonly (readonly Point[])[] = [
 [[230,389],[365,409],[510,423],[558,473],[554,512],[620,565],[694,636],[785,672]],
 [[877,334],[1008,342],[1070,369],[1129,452],[1058,493],[1069,551],[1001,607],[909,661],[785,672]],
 [[1295,345],[1270,391],[1226,429],[1129,452],[1058,493],[1069,551],[1001,607],[909,661],[785,672]],
 [[693,643],[738,665],[785,672]],
 [[1168,848],[1100,821],[1035,773],[997,733],[965,688],[909,661],[785,672]],
];
// Hand-calibrated foot anchors on paved approaches; no generic grids over planting beds.
const slots:readonly (readonly Point[])[]=[
 [[143,365],[193,374],[241,392],[295,400],[350,406],[405,409],[462,411],[519,408],[575,408],[535,439],[594,436],[218,350]],
 [[660,326],[711,330],[762,334],[812,334],[863,334],[914,334],[965,333],[1007,327],[735,350],[790,350],[850,350],[925,350]],
 [[1196,337],[1248,340],[1300,341],[1350,340],[1229,370],[1280,375],[1295,401],[1240,424]],
 [[651,578],[696,596],[741,621],[692,645],[748,661],[804,680],[745,702],[802,725]],
 [[1056,768],[1094,815],[1145,838],[1199,859],[1245,879],[1162,884],[1102,865],[1049,854]]
];
export const campusCapacities=[12,12,8,8,8] as const;
/** Portable-chair staging pads; the activity atlas includes its own chair.
 * Deliberately do not overlay the painted benches or cafe furniture. */
export const campusSeatSlots:Readonly<Partial<Record<number,readonly number[]>>>={
 0:[9,10],1:[8,11]
};
export function campusPosition(venue:number,index:number):Point {
 const point=slots[venue]?.[index];
 if(!point||!Number.isInteger(index))throw Error('Invalid campus approach slot');
 return point;
}
/** Standing approach points, not assigned chairs or evidence of interior access. */
export function campusRoute(from:number,to:number):readonly Point[] {
 const a=approaches[from],b=approaches[to];
 if(!a||!b)return [];
 if(from===to)return [a[0]];
 let ai=a.length-1,bi=b.length-1;
 while(ai>0&&bi>0&&a[ai-1][0]===b[bi-1][0]&&a[ai-1][1]===b[bi-1][1]){ai--;bi--;}
 return [...a.slice(0,ai+1),...b.slice(0,bi).reverse()];
}
