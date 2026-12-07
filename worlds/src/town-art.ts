import buildings0 from '../art/reference-kit/prototype/buildings/campus-hall.png?url';
import buildings1 from '../art/reference-kit/prototype/buildings/workplace.png?url';
import buildings2 from '../art/reference-kit/prototype/buildings/community-hall.png?url';
import buildings3 from '../art/reference-kit/prototype/buildings/garden-terrace.png?url';
import buildings4 from '../art/reference-kit/prototype/buildings/cafe.png?url';
import buildings5 from '../art/reference-kit/prototype/buildings/library.png?url';
import buildings6 from '../art/reference-kit/prototype/buildings/studio.png?url';
import buildings7 from '../art/reference-kit/prototype/buildings/amphitheater.png?url';
import buildings8 from '../art/reference-kit/prototype/buildings/bookshop.png?url';
import {artMaps, portraitKey} from './town-presentation.ts';
import type {MapStyle} from './town-presentation.ts';
import {profileFor, isAuthoredModel, castAppearance, castArtFilename, castArtFiles, CAST_ART_VERSIONS, CAST_ART_VERSION} from './town-cast.ts';
import type {CastArtVersion} from './town-cast.ts';
const buildingArt: Record<string,string> = {"campus-hall":buildings0,"workplace":buildings1,"community-hall":buildings2,"garden-terrace":buildings3,"cafe":buildings4,"library":buildings5,"studio":buildings6,"amphitheater":buildings7,"bookshop":buildings8};
const images = import.meta.glob<string>('../art/characters/production/*.png',
  {eager: true, query: '?url', import: 'default'});

function castArt(design: string, version: CastArtVersion = CAST_ART_VERSION) {
  const path = '../art/characters/production/';
  return {
    design,
    atlas: images[path + castArtFilename(design, 'walk', version)],
    activities: images[path + castArtFilename(design, 'activities', version)],
    portrait: images[path + castArtFilename(design, 'portrait', version)],
  };
}

// A presentation assignment for all resident IDs. Existing role keys and names
// remain stable in historical replays, including when the cast repeats.
const riversideCast: Record<ReturnType<typeof portraitKey>, ReturnType<typeof castArt>> = {
  rina: castArt('rina'),
  nadia: castArt('nadia'),
  kaito: castArt('kai'),
  lian: castArt('lian'),
  tessa: castArt('tessa'),
  damar: castArt('damar'),
  vera: castArt('jun'),
  gio: castArt('sora'),
};

// Availability is presentation-only. No engine draw or decision depends on it.
export function castArtVersionInstalled(version:CastArtVersion=CAST_ART_VERSION):boolean {
  return castArtFiles(version).every(file => !!images['../art/characters/production/' + file]);
}
export function latestInstalledCastArtVersion():CastArtVersion {
  return [...CAST_ART_VERSIONS].reverse().find(castArtVersionInstalled)??CAST_ART_VERSION;
}
// Missing new art is intentionally a labeled identity token, never another person's portrait.
export function actorArt(id:number,model?:string,version:CastArtVersion=CAST_ART_VERSION) {
  if(!model||!isAuthoredModel(model))return riversideCast[portraitKey(id)];
  const profile=profileFor(model,id);
  if(!profile)throw Error('Unknown curated resident');
  const key=castAppearance(id,version);
  if(key){const art=castArt(key,version);if(art.atlas&&art.activities&&art.portrait)return art;}
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="18" fill="#f7f1e2"/><circle cx="64" cy="64" r="50" fill="#e5e9d2" stroke="#9da88a"/><text x="64" y="59" font-size="17" text-anchor="middle" fill="#343b36" font-family="serif">'+profile.name+'</text><text x="64" y="81" font-size="11" text-anchor="middle" fill="#59645a" font-family="sans-serif">art pending</text></svg>';
  return {design:profile.key,atlas:undefined,activities:undefined,portrait:'data:image/svg+xml,'+encodeURIComponent(svg)};
}
export function portraitUrl(id:number,model?:string,version?:CastArtVersion) { return actorArt(id,model,version).portrait; }

/** Only changes decoration. Never receives a Town or consumes a simulation draw. */
export function applyTownArt(root: HTMLElement, style: MapStyle, originalVenues: readonly string[]) {
  root.dataset.townMapStyle = style;
  const art = style === 'diagram' ? undefined : artMaps[style];
  const title = root.querySelector<HTMLElement>('[data-town-map-name]')!;
  title.textContent = art?.title ?? 'Venue diagram';
  root.querySelector<HTMLElement>('[data-town-art-notice]')!.hidden = !art;
  for (let i=0;i<originalVenues.length;i++) {
    const room = root.querySelector<HTMLElement>('.town-room-'+i)!;
    const label = room.querySelector<HTMLElement>('[data-town-venue-label]')!;
    const shortLabel = room.querySelector<HTMLElement>('[data-town-venue-short]')!;
    const img = room.querySelector<HTMLImageElement>('.town-venue-art')!;
    const entry = art?.venues[i];
    label.textContent = entry?.label ?? originalVenues[i];
    shortLabel.textContent = entry?.shortLabel ?? label.textContent;
    if (entry?.asset) {
      const src = buildingArt[entry.asset];
      if (img.getAttribute('src') !== src) img.src = src;
      img.hidden = false;
    } else { img.hidden = true; img.removeAttribute('src'); }
  }
}
