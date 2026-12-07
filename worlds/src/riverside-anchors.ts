/** Connected Riverside approach anchors. These are distinct screen foot
 * positions on the traced pavement, not measured real-world clearance. */
import type {Point} from './riverside-paths.ts';
const slots:readonly (readonly Point[])[]=[
 [[245,304],[278,304],[311,304],[345,304],[378,307],[406,317],[431,335],[453,348],[439,365],[438,378],[320,315],[386,319]],
 [[780,375],[806,374],[832,373],[858,373],[884,374],[910,377],[936,379],[962,379],[988,378],[1014,378],[1036,384],[1000,389]],
 [[1050,394],[1080,371],[1110,367],[1140,365],[1170,370],[1200,374],[1230,376],[1260,374]],
 [[125,610],[155,605],[185,601],[215,597],[245,592],[275,587],[305,580],[327,577]],
 [[1000,727],[1045,725],[1090,725],[1135,735],[1180,749],[1225,755],[1270,765],[1315,770]]
];
export const riversideCapacities=[12,12,8,8,8] as const;
export const riversideSeatSlots:Readonly<Partial<Record<number,readonly number[]>>>={0:[0,4],1:[0,4]};
export function riversideAnchor(venue:number,index:number):Point{
 const point=slots[venue]?.[index];
 if(!point||!Number.isInteger(index))throw Error('Invalid Riverside approach slot');
 return point;
}
