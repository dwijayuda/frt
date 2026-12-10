import {districts,familyPlaces,institutionPlaces,regionalPlaces,FAMILY_GEOGRAPHY,INSTITUTION_GEOGRAPHY,REGIONAL_GEOGRAPHY,onRegionalRail,places,privateInstitutionTravel} from './town-geography.ts';
import type {District,Geography,Institution,PlaceExposure} from './town-geography.ts';

export type SceneEntry<Id extends string> = Readonly<{
  id:Id;
  artworkVersion:string;
  placeIds:readonly string[];
}>;

export function sceneRegistry<Id extends string>(entries:readonly SceneEntry<Id>[]):ReadonlyMap<string,SceneEntry<Id>> {
  const byPlace=new Map<string,SceneEntry<Id>>();
  for (const entry of entries) {
    for (const id of entry.placeIds) {
      if (byPlace.has(id)) throw Error('Ambiguous scene for place '+id);
      byPlace.set(id,entry);
    }
  }
  return byPlace;
}

type SceneFallback = 'travel'|'private'|'online'|'off-map'|'unavailable';
export type SceneResolution<Id extends string> = {kind:'scene';scene:SceneEntry<Id>}|{kind:SceneFallback};

/** Resolve an observer camera from arrived public presence. No itinerary,
 * private place ID, or unsupported scene key escapes this projection. */
export function resolveObserverScene<Id extends string>(
  geography:Pick<Geography,'positions'>, resident:number,
  registry:ReadonlyMap<string,SceneEntry<Id>>, exposure:(id:string)=>PlaceExposure|undefined,
):SceneResolution<Id> {
  const position=geography.positions[resident];
  if (position?.trip) return {kind:'travel'};
  if (position?.online) return {kind:'online'};
  if (!position?.at) return {kind:'unavailable'};
  const scope=exposure(position.at);
  if (scope==='private') return {kind:'private'};
  if (scope!=='public') return {kind:scope==='off-map'?'off-map':'unavailable'};
  const scene=registry.get(position.at);
  return scene?{kind:'scene',scene}:{kind:'off-map'};
}

export const townSceneArtwork={riverside:'riverside-circulation',campus:'hill-campus-circulation'} as const satisfies Readonly<Record<District,string>>;
export type TownSceneArtwork = typeof townSceneArtwork[District];
const exposure=new Map([...places,...Object.values(familyPlaces),...Object.values(regionalPlaces)].map(site=>[site.id,site.exposure]));
const registry=sceneRegistry(districts.map(id=>({
  id,
  artworkVersion:townSceneArtwork[id],
  placeIds:places.filter(site=>site.exposure==='public'&&site.district===id).map(site=>site.id),
})));

export function townObserverScene(geography:Geography,resident:number):SceneResolution<District> {
  return resolveObserverScene(geography,resident,registry,id=>exposure.get(id));
}

const institutionScenes = sceneRegistry([
  {id:'civic',artworkVersion:'civic-room-v1',placeIds:[institutionPlaces.civic.id]},
  {id:'commons',artworkVersion:'commons-room-v1',placeIds:[institutionPlaces.commons.id]},
  {id:'quarter',artworkVersion:'residential-quarter-v1',placeIds:[familyPlaces.quarter.id]},
  {id:'station',artworkVersion:'regional-station-v1',placeIds:[regionalPlaces.station.id]},
  {id:'bay',artworkVersion:'regional-station-v1',placeIds:[regionalPlaces.bay.id]},
  {id:'market',artworkVersion:'regional-market-v1',placeIds:[regionalPlaces.market.id]},
  {id:'workshop',artworkVersion:'regional-workshop-v1',placeIds:[regionalPlaces.workshop.id]},
  {id:'care',artworkVersion:'clinic-reception-v1',placeIds:[regionalPlaces.care.id]},
  {id:'clinic',artworkVersion:'clinic-reception-v1',placeIds:[institutionPlaces.clinic.id]},
] as const);
const railScene = {id:'train',artworkVersion:'regional-train-v1',placeIds:[]} as const;
export type PublicInstitution = Exclude<Institution,'clinic'> | 'quarter' | 'station' | 'bay' | 'market' | 'workshop' | 'train';

export function townFollowScene(geography:Geography,resident:number):SceneResolution<District|PublicInstitution> {
  if(geography.version!==INSTITUTION_GEOGRAPHY&&geography.version!==FAMILY_GEOGRAPHY&&geography.version!==REGIONAL_GEOGRAPHY)return townObserverScene(geography,resident);
  if(privateInstitutionTravel(geography,resident))return {kind:'private'};
  if(onRegionalRail(geography,resident))return {kind:'scene',scene:railScene};
  const position=geography.positions[resident];
  if(position?.at===institutionPlaces.clinic.id||position?.at===regionalPlaces.care.id)return {kind:'private'};
  const scene=position?.at&&!position.trip&&!position.online?institutionScenes.get(position.at):undefined;
  return scene&&scene.id!=='clinic'&&scene.id!=='care'?{kind:'scene',scene:{...scene,id:scene.id}}:townObserverScene(geography,resident);
}

/** Call only inside the explicitly selected resident's perspective. Includes no other occupants. */
export function townOwnInstitution(geography:Geography,resident:number):SceneEntry<Institution|'care'>|undefined {
  if(geography.version!==INSTITUTION_GEOGRAPHY&&geography.version!==FAMILY_GEOGRAPHY&&geography.version!==REGIONAL_GEOGRAPHY)return;
  const position=geography.positions[resident];
  const scene=position?.at&&!position.trip&&!position.online?institutionScenes.get(position.at):undefined;
  if(scene&&(scene.id==='clinic'||scene.id==='civic'||scene.id==='commons'||scene.id==='care'))return {...scene,id:scene.id};
}
