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
export const campusCapacities=[12,12,8,8,8] as const;
export function campusPosition(venue:number,index:number):Point {
 const c=approaches[venue]?.[0],cap=campusCapacities[venue];
 if(!c||!Number.isInteger(index)||index<0||index>=cap)throw Error('Invalid campus approach slot');
 const columns=cap===12?6:4;
 return [c[0]+(index%columns-(columns-1)/2)*30,c[1]+Math.floor(index/columns)*18];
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
