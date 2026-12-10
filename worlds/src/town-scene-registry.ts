import {districts,institutionPlaces,INSTITUTION_GEOGRAPHY,places,privateInstitutionTravel} from './town-geography.ts';
import type {District,Geography,PlaceExposure} from './town-geography.ts';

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
const exposure=new Map(places.map(site=>[site.id,site.exposure]));
const registry=sceneRegistry(districts.map(id=>({
  id,
  artworkVersion:townSceneArtwork[id],
  placeIds:places.filter(site=>site.exposure==='public'&&site.district===id).map(site=>site.id),
})));

export function townObserverScene(geography:Geography,resident:number):SceneResolution<District> {
  return resolveObserverScene(geography,resident,registry,id=>exposure.get(id));
}

const civicScenes = sceneRegistry([
  {id:'civic',artworkVersion:'civic-room-v1',placeIds:[institutionPlaces.civic.id]},
  {id:'commons',artworkVersion:'commons-room-v1',placeIds:[institutionPlaces.commons.id]},
] as const);
export type PublicInstitution = 'civic' | 'commons';

export function townFollowScene(geography:Geography,resident:number):SceneResolution<District|PublicInstitution> {
  if(geography.version!==INSTITUTION_GEOGRAPHY)return townObserverScene(geography,resident);
  if(privateInstitutionTravel(geography,resident))return {kind:'private'};
  const position=geography.positions[resident];
  if(position?.at===institutionPlaces.clinic.id)return {kind:'private'};
  const scene=position?.at&&!position.trip&&!position.online?civicScenes.get(position.at):undefined;
  return scene?{kind:'scene',scene}:townObserverScene(geography,resident);
}
