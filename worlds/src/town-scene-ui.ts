import {parseSceneLayout,regionPixels} from './town-scene.ts';
import type {SceneLayout} from './town-scene.ts';
import riversideLayout from '../art/maps/production/riverside-layout.json';
import campusLayout from '../art/maps/production/hill-campus-layout.json';
// Vite handles the optional artwork as a normal bundled URL (including offline builds).
const plates=import.meta.glob<string>('../art/maps/production/*.webp',{eager:true,query:'?url',import:'default'});
const riversideUrl=plates['../art/maps/production/riverside.webp'];
type LocalScene={layout:SceneLayout;url:string};
let scene:LocalScene|undefined;
const bundledScene:LocalScene|undefined=riversideUrl?{layout:parseSceneLayout(JSON.stringify(riversideLayout)),url:riversideUrl}:undefined;
const campusUrl=plates['../art/maps/production/hill-campus.webp'];
const campusScene:LocalScene|undefined=campusUrl?{layout:parseSceneLayout(JSON.stringify(campusLayout)),url:campusUrl}:undefined;
const activeScenes=new WeakMap<HTMLElement,LocalScene>();
export function hasBundledScene(district:'riverside'|'campus'='riverside'){return district==='campus'?!!campusScene:!!bundledScene;}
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
export function applyLocalScene(root:HTMLElement,enabled:boolean,district:'riverside'|'campus'='riverside'){
  const map=root.querySelector<HTMLElement>('.town-map')!;
  const plate=root.querySelector<HTMLImageElement>('.town-local-plate')!;
  const foreground=root.querySelector<HTMLImageElement>('.town-bridge-foreground')!;
  const local=district==='riverside'?scene:undefined;
  const current=local??(district==='campus'?campusScene:bundledScene);
  const active=enabled&&!!current;
  if(active&&current)activeScenes.set(root,current);else activeScenes.delete(root);
  map.classList.toggle('town-bundled-plate',active&&!local);
  map.classList.toggle('town-campus-plate',active&&district==='campus');
  map.classList.toggle('town-has-plate',active);
  plate.hidden=!active;
  foreground.hidden=!(active&&!local);
  if(active&&!local&&current&&foreground.getAttribute('src')!==current.url) foreground.src=current.url;
  if(!active)foreground.removeAttribute('src');
  for(let venue=0;venue<5;venue++){
    const room=root.querySelector<HTMLElement>('.town-room-'+venue)!;
    if(!active){for(const key of ['left','top','width','height'])room.style.removeProperty(key);}
    else room.querySelector<HTMLImageElement>('.town-venue-art')!.hidden=true;
  }
  if(active&&current){
    plate.style.aspectRatio=current.layout.width+'/'+current.layout.height;
    if(plate.getAttribute('src')!==current.url)plate.src=current.url;
    positionLocalRegions(root);
  }else{plate.removeAttribute('src');}
}
export function positionLocalRegions(root:HTMLElement){
  const current=activeScenes.get(root);
  if(!current||!root.querySelector('.town-has-plate'))return;
  const plate=root.querySelector<HTMLImageElement>('.town-local-plate')!;
  const w=plate.clientWidth,h=plate.clientHeight;
  if(!w||!h)return;
  for(const region of current.layout.regions){
    const room=root.querySelector<HTMLElement>('.town-room-'+region.venue)!;
    const bounds=regionPixels(region,w,h);
    for(const [key,value] of Object.entries(bounds))room.style.setProperty(key,value+'px');
  }
}
