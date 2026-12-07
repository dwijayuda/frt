/** Foreground slices copy pixels from the exact pinned plate. Depth is the
 * approximate ground contact y in plate coordinates, not the top of an object.
 * Presentation only; do not infer a real-world 3D model or change replay state. */
import type {Point} from './riverside-paths.ts';
import type {District} from './town-geography.ts';
export type ForegroundSlice=Readonly<{id:string;depth:number;polygon:readonly Point[]}>;
export const foregroundSlices:Readonly<Record<District,readonly ForegroundSlice[]>>={
 riverside:[
  {id:'bridge-west-parapet',depth:635,polygon:[[614,635],[640,622],[682,619],[729,620],[748,626],[748,646],[721,643],[681,640],[638,650],[614,661]]},
  {id:'bridge-east-parapet',depth:669,polygon:[[748,626],[789,632],[827,642],[862,656],[874,665],[870,684],[843,675],[806,659],[769,648],[748,646]]},
  {id:'bridge-stair-parapet',depth:722,polygon:[[874,665],[895,673],[932,692],[964,716],[977,732],[963,743],[941,725],[912,706],[881,689],[870,684]]},
  {id:'riverbank-fence',depth:855,polygon:[[899,735],[916,740],[916,767],[969,785],[1010,803],[1056,816],[1100,830],[1144,842],[1148,864],[1101,851],[1053,836],[1007,825],[960,805],[915,787],[901,773]]}
 ],
 campus:[
  {id:'ramp-upper-rail',depth:646,polygon:[[1136,585],[1113,588],[1061,603],[1016,619],[976,636],[951,655],[940,669],[933,669],[937,650],[973,628],[1015,612],[1060,596],[1113,580],[1136,578]]},
  {id:'ramp-bend-rail',depth:745,polygon:[[933,659],[942,650],[941,673],[945,690],[958,706],[978,723],[1002,740],[1029,761],[1026,768],[998,748],[974,731],[953,712],[939,697],[933,678]]},
  {id:'ramp-lower-rail',depth:859,polygon:[[1029,761],[1059,777],[1078,787],[1081,795],[1074,799],[1074,859],[1068,860],[1068,795],[1055,787],[1026,768]]}
 ]
};
export function sliceClip(slice:ForegroundSlice):string{
 return 'polygon('+slice.polygon.map(([x,y])=>100*x/1536+'% '+100*y/1024+'%').join(',')+')';
}
export function actorDepth(y:number):number{return Math.round(y);}
export function paintedPersonSize(width:number,y:number,connected=false):number{
 // Slightly larger connected preview, with the original perspective gradient.
 // The minimum preserves the nominal 24px wide actor target in zoomed maps.
 return Math.max(22,width*(.02+y/65000)*(connected?1.12:1));
}
