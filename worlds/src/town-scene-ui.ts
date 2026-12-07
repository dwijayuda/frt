import {parseSceneLayout,regionPixels} from './town-scene.ts';
import type {SceneLayout} from './town-scene.ts';
type LocalScene={layout:SceneLayout;url:string};
let scene:LocalScene|undefined;
let request=0;
export function clearLocalScene(){
  request++;
  if(scene) URL.revokeObjectURL(scene.url);
  scene=undefined;
}
export function hasLocalScene(){return scene!==undefined;}
export function localSceneTitle(){return scene?.layout.title;}
/** Browser-only local art preview; image bytes never enter a replay or network request. */
export async function loadLocalScene(image:File, layoutFile:File){
  const ticket=++request;
  if(!['image/png','image/webp','image/jpeg'].includes(image.type)||image.size>16*1024*1024)
    throw Error('Choose a PNG, WebP or JPEG no larger than 16 MiB.');
  if(layoutFile.size>16384) throw Error('Scene layout is too large.');
  const layout=parseSceneLayout(await layoutFile.text());
  const url=URL.createObjectURL(image);
  let accepted=false;
  try{
    const img=new Image();
    img.src=url;
    await img.decode();
    if(img.naturalWidth!==layout.width||img.naturalHeight!==layout.height)
      throw Error('Image dimensions do not match the layout.');
    if(ticket!==request)return false;
    if(scene) URL.revokeObjectURL(scene.url);
    scene={layout,url};
    accepted=true;
    return true;
  }finally{if(!accepted)URL.revokeObjectURL(url);}
}
export function applyLocalScene(root:HTMLElement,enabled:boolean){
  const map=root.querySelector<HTMLElement>('.town-map')!;
  const plate=root.querySelector<HTMLImageElement>('.town-local-plate')!;
  const active=enabled&&!!scene;
  map.classList.toggle('town-has-plate',active);
  plate.hidden=!active;
  for(let venue=0;venue<5;venue++){
    const room=root.querySelector<HTMLElement>('.town-room-'+venue)!;
    if(!active){for(const key of ['left','top','width','height'])room.style.removeProperty(key);}
    else room.querySelector<HTMLImageElement>('.town-venue-art')!.hidden=true;
  }
  if(active&&scene){
    plate.style.aspectRatio=scene.layout.width+'/'+scene.layout.height;
    if(plate.getAttribute('src')!==scene.url)plate.src=scene.url;
    positionLocalRegions(root);
  }else{plate.removeAttribute('src');}
}
export function positionLocalRegions(root:HTMLElement){
  if(!scene||!root.querySelector('.town-has-plate'))return;
  const plate=root.querySelector<HTMLImageElement>('.town-local-plate')!;
  const w=plate.clientWidth,h=plate.clientHeight;
  if(!w||!h)return;
  for(const region of scene.layout.regions){
    const room=root.querySelector<HTMLElement>('.town-room-'+region.venue)!;
    const bounds=regionPixels(region,w,h);
    for(const [key,value] of Object.entries(bounds))room.style.setProperty(key,value+'px');
  }
}
