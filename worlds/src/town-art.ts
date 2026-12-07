import buildings0 from '../art/reference-kit/prototype/buildings/campus-hall.png?url';
import buildings1 from '../art/reference-kit/prototype/buildings/workplace.png?url';
import buildings2 from '../art/reference-kit/prototype/buildings/community-hall.png?url';
import buildings3 from '../art/reference-kit/prototype/buildings/garden-terrace.png?url';
import buildings4 from '../art/reference-kit/prototype/buildings/cafe.png?url';
import buildings5 from '../art/reference-kit/prototype/buildings/library.png?url';
import buildings6 from '../art/reference-kit/prototype/buildings/studio.png?url';
import buildings7 from '../art/reference-kit/prototype/buildings/amphitheater.png?url';
import buildings8 from '../art/reference-kit/prototype/buildings/bookshop.png?url';
import portraits0 from '../art/reference-kit/prototype/portraits/rina.png?url';
import portraits1 from '../art/reference-kit/prototype/portraits/nadia.png?url';
import portraits2 from '../art/reference-kit/prototype/portraits/kaito.png?url';
import portraits3 from '../art/reference-kit/prototype/portraits/lian.png?url';
import portraits4 from '../art/reference-kit/prototype/portraits/tessa.png?url';
import portraits5 from '../art/reference-kit/prototype/portraits/damar.png?url';
import portraits6 from '../art/reference-kit/prototype/portraits/vera.png?url';
import portraits7 from '../art/reference-kit/prototype/portraits/gio.png?url';
import rinaPortrait from '../art/characters/production/rina-portrait.png?url';
import rinaWalk from '../art/characters/production/rina-walk.png?url';
import tessaPortrait from '../art/characters/production/tessa-portrait.png?url';
import tessaWalk from '../art/characters/production/tessa-walk.png?url';
import {artMaps, portraitKey} from './town-presentation.ts';
import type {MapStyle} from './town-presentation.ts';
const buildingArt: Record<string,string> = {"campus-hall":buildings0,"workplace":buildings1,"community-hall":buildings2,"garden-terrace":buildings3,"cafe":buildings4,"library":buildings5,"studio":buildings6,"amphitheater":buildings7,"bookshop":buildings8};
const portraits: Record<string,string> = {"rina":portraits0,"nadia":portraits1,"kaito":portraits2,"lian":portraits3,"tessa":portraits4,"damar":portraits5,"vera":portraits6,"gio":portraits7};
const riversideCast: Readonly<Partial<Record<number, {atlas:string; portrait:string}>>> = {
  0: {atlas:rinaWalk, portrait:rinaPortrait},
  4: {atlas:tessaWalk, portrait:tessaPortrait},
};
export function actorArt(id:number) { return riversideCast[id]; }
export function portraitUrl(id:number) { return actorArt(id)?.portrait ?? portraits[portraitKey(id)]; }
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
