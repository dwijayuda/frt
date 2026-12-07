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
const buildingArt: Record<string,string> = {"campus-hall":buildings0,"workplace":buildings1,"community-hall":buildings2,"garden-terrace":buildings3,"cafe":buildings4,"library":buildings5,"studio":buildings6,"amphitheater":buildings7,"bookshop":buildings8};
const images = import.meta.glob<string>('../art/characters/production/*.png',
  {eager: true, query: '?url', import: 'default'});

function castArt(design: string) {
  return {
    design,
    atlas: images[`../art/characters/production/${design}-walk.png`],
    activities: images[`../art/characters/production/${design}-activities.png`],
    portrait: images[`../art/characters/production/${design}-portrait.png`],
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

export function actorArt(id: number) { return riversideCast[portraitKey(id)]; }
export function portraitUrl(id: number) { return actorArt(id).portrait; }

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
    const img = room.querySelector<HTMLImageElement>('.town-venue-art')!;
    const entry = art?.venues[i];
    label.textContent = entry?.label ?? originalVenues[i];
    if (entry?.asset) {
      const src = buildingArt[entry.asset];
      if (img.getAttribute('src') !== src) img.src = src;
      img.hidden = false;
    } else { img.hidden = true; img.removeAttribute('src'); }
  }
}
