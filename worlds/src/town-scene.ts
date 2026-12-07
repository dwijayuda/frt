/** Normalized layout for a clean painted plate. No model rules or private state. */
export type SceneRegion = Readonly<{venue: number; x:number; y:number; width:number; height:number}>;
export type SceneLayout = Readonly<{version:1; title:string; width:number; height:number; regions:readonly SceneRegion[]}>;
const finite = (v:unknown):v is number => typeof v === 'number' && Number.isFinite(v);
const integer = (v:unknown):v is number => finite(v) && Number.isInteger(v);
const object = (v:unknown):v is Record<string,unknown> => typeof v==='object' && v!==null && !Array.isArray(v);
export function parseSceneLayout(source:string):SceneLayout {
  if(source.length>16384) throw Error('Scene layout is too large.');
  const raw:unknown=JSON.parse(source);
  if(!object(raw)||raw.version!==1||typeof raw.title!=='string'||!raw.title.trim()||raw.title.length>80||
      !integer(raw.width)||!integer(raw.height)||raw.width<640||raw.width>4096||
      raw.height<400||raw.height>4096||raw.width/raw.height<1.2||raw.width/raw.height>2.5||
      !Array.isArray(raw.regions)||raw.regions.length!==5) throw Error('Invalid scene layout header.');
  const regions:SceneRegion[]=[];
  for(const item of raw.regions){
    if(!object(item)||!integer(item.venue)||item.venue<0||item.venue>4||
        !finite(item.x)||!finite(item.y)||!finite(item.width)||!finite(item.height)||
        item.x<0||item.y<0||item.width<.12||item.height<.14||
        item.x+item.width>1.00000001||item.y+item.height>1.00000001) throw Error('Invalid physical venue region.');
    const region:SceneRegion={venue:item.venue,x:item.x,y:item.y,width:item.width,height:item.height};
    if(regions.some(r=>r.venue===region.venue)) throw Error('Duplicate venue.');
    if(regions.some(r=>Math.min(r.x+r.width,region.x+region.width)-Math.max(r.x,region.x)>1e-8&&
      Math.min(r.y+r.height,region.y+region.height)-Math.max(r.y,region.y)>1e-8)) throw Error('Venue regions overlap.');
    regions.push(Object.freeze(region));
  }
  return Object.freeze({version:1,title:raw.title.trim(),width:raw.width,height:raw.height,
    regions:Object.freeze(regions.sort((a,b)=>a.venue-b.venue))});
}
export function regionPixels(region:SceneRegion,width:number,height:number) {
  return {left:region.x*width,top:region.y*height,width:region.width*width,height:region.height*height};
}
/** Calibration scaffold only. Replace coordinates after checking the actual plate. */
export const exampleSceneLayout:SceneLayout=Object.freeze({
  version:1,title:'Riverside calibration',width:1600,height:1000,
  regions:Object.freeze([
    Object.freeze({venue:0,x:.04,y:.06,width:.27,height:.32}),
    Object.freeze({venue:1,x:.36,y:.06,width:.27,height:.32}),
    Object.freeze({venue:2,x:.69,y:.06,width:.27,height:.32}),
    Object.freeze({venue:3,x:.04,y:.48,width:.41,height:.43}),
    Object.freeze({venue:4,x:.52,y:.48,width:.44,height:.43}),
  ]),
});
