import {venues} from '../../town.ts';
import type {Agent, Town} from '../../town.ts';
import {isAuthoredModel} from '../../town-model-registry.ts';
import {place} from '../../town-geography.ts';
import {townObserverScene} from '../../town-scene-registry.ts';
import {publicCue, cueLabels} from '../../town-lifecycle.ts';
import {positionLocalRegions} from '../../town-scene-ui.ts';
import {isRiversideVenue, riversideRoute} from '../../riverside-paths.ts';
import {campusRoute} from '../../campus-paths.ts';
import {paintedEntries, paintedRoute} from '../../painted-walkways.ts';
import {campusStaging} from '../../campus-staging.ts';
import {leaveRiverside, placeRiverside} from '../../riverside-motion.ts';
import {riversideStaging, riversideWaiting} from '../../riverside-staging.ts';
import {venuePositions} from '../../town-presentation.ts';
import type {MapStyle} from '../../town-presentation.ts';

type ActorCamera = Readonly<{
  mapStyle: MapStyle;
  mapZoom: boolean;
  selected?: number;
  following: boolean;
  playing: boolean;
  speed: number;
  locatePending: boolean;
}>;

const by = <T extends HTMLElement = HTMLElement>(target: HTMLElement, selector: string) => target.querySelector<T>(selector)!;
export const displayedActivity = (person:Agent,ownsPerspective=false) =>
  !ownsPerspective&&person.activity==='Attending an appointment'?'Spending personal time':person.activity;

function arrangeMapControls(root:HTMLElement, compact:boolean){
  const viewport=by(root,'.town-map-viewport'),key=by(root,'.town-map-key');
  const summary=by(root,'[data-town-connected-summary]');
  const summarySlot=by(root,compact?'.town-map-notes':'[data-town-map-summary-slot]');
  if(summary.parentElement!==summarySlot)summarySlot.prepend(summary);
  if(compact?key.nextElementSibling===viewport:viewport.nextElementSibling===key)return;
  const focused=key.contains(document.activeElement)?document.activeElement as HTMLElement:null;
  if(compact)viewport.before(key);else viewport.after(key);
  focused?.focus({preventScroll:true});
}

export function renderTownActors(root: HTMLElement, world: Town, camera: ActorCamera, animate = false, previous?: Town): boolean {
  const {mapStyle, mapZoom, selected, following, playing, speed, locatePending} = camera;
  arrangeMapControls(root, !!world.geography && mapStyle !== 'diagram' && matchMedia('(max-width: 850px)').matches);
  positionLocalRegions(root);
  const map = by(root, '.town-map');
  const painted = map.classList.contains('town-bundled-plate');
  const campusPainted=map.classList.contains('town-campus-plate');
  const cast = by(root, '.town-cast');
  const compactOverview = isAuthoredModel(world.model) && painted && !mapZoom
    && matchMedia('(max-width: 850px)').matches;
  if (compactOverview && cast.contains(document.activeElement)) {
    by<HTMLSelectElement>(root, '[data-town-resident]').focus();
  }
  cast.inert = compactOverview;
  by(root, '[data-town-map-zoom-hint]').hidden = !compactOverview;
  const zoom = by(root, '[data-town=zoom]');
  if(compactOverview)zoom.setAttribute('aria-describedby','town-map-zoom-hint');
  else zoom.removeAttribute('aria-describedby');
  const plate = by<HTMLImageElement>(map, '.town-local-plate');
  const district=world.geography&&painted&&mapStyle!=='diagram'?mapStyle:undefined;
  const entry=by(map,'[data-town-district-entry]');
  entry.hidden=!district;
  if(district){
    const [x,y]=paintedEntries[district];
    entry.style.left=x*plate.clientWidth/1536+'px';
    entry.style.top=y*plate.clientHeight/1024+'px';
    entry.textContent=district==='riverside'?'East bank path':'South campus path';
  }
  const arrivalFor=(id:number)=>{
    const last=previous?.geography;
    if(!district||!last||!previous)return;
    const prior=townObserverScene(last,id);
    if(prior.kind==='scene'&&prior.scene.id===district)return;
    const trip=last.positions[id].trip;
    return trip&&place(trip.from).district!==district?paintedEntries[district]:'off-map' as const;
  };
  const bounds = map.getBoundingClientRect();
  const groups = venues.map((): Agent[] => []);
  const projected=world.geography?world.people.map(p=>townObserverScene(world.geography!,p.id)):undefined;
  const isVisibleInMap=(id:number)=>{
    if(!projected||mapStyle==='diagram')return true;
    const location=projected[id];
    return location.kind==='scene'&&location.scene.id===mapStyle;
  };
  for (const person of world.people) {
    if(isVisibleInMap(person.id))groups[person.venue].push(person);
  }
  const staged = painted&&!campusPainted ? riversideStaging(world) : undefined;
  const campusStages=campusPainted?campusStaging(world):undefined;
  const motionDuration=!animate?0:world.geography?(playing?2150:3100)/speed:Math.min(1150,1200/speed);
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-town-agent]')];
  if(projected)for(const p of world.people){const btn=buttons[p.id];if(!isVisibleInMap(p.id)){if(document.activeElement===btn)by<HTMLSelectElement>(root,'[data-town-resident]').focus();btn.hidden=true;leaveRiverside(btn);}}
  const connected = selected === undefined ? [] : Object.values(world.ties)
    .filter(t => (t.a === selected || t.b === selected) && (t.friendship >= 2 || t.phase === 'together'))
    .map(t => t.a === selected ? t.b : t.a);
  for (const [venue, people] of groups.entries()) {
    const roomElement = by(root, '.town-room-' + venue);
    const count = by(roomElement, '.town-room-count');
    count.hidden = !painted || isRiversideVenue(venue);
    if (!count.hidden) {
      const total=projected?projected.filter(location=>venue===5?location.kind==='online':location.kind==='private'||location.kind==='off-map').length:people.length;
      count.textContent=' · '+total;
    }
    const room = roomElement.getBoundingClientRect();
    const header = mapStyle === 'diagram' || venue >= 5 || map.classList.contains('town-has-plate') ? 25 : 65;
    const positions = venuePositions(people.length, room.width, room.height, header);
    const waiting = staged && isRiversideVenue(venue)
      ? riversideWaiting(venue, people.map(p => p.id), staged) : undefined;
    people.forEach((p, i) => {
      const btn = buttons[p.id];
      btn.hidden = painted && !isRiversideVenue(venue);
      if (btn.hidden && document.activeElement === btn) {
        by<HTMLSelectElement>(root, '[data-town-resident]').focus();
      }
      const pos = positions[i];
      if(campusPainted&&isRiversideVenue(venue)&&plate.clientWidth){
        const stage=campusStages!.get(p.id)!;
        btn.dataset.riversidePose=stage.pose;
        placeRiverside(btn,venue,stage.point,plate,motionDuration,stage.facing,campusRoute,(a,b)=>paintedRoute('campus',a,b,p.id===6),arrivalFor(p.id));
      }else if (waiting && plate.clientWidth) {
        const scene = staged?.get(p.id);
        btn.dataset.riversidePose = scene?.pose ?? 'idle';
        placeRiverside(btn, venue, scene?.point ?? waiting.get(p.id)!, plate,
          motionDuration, scene?.facing,
          world.geography&&p.id===6?(from,to)=>riversideRoute(from,to,true):riversideRoute,
          world.geography?(a,b)=>paintedRoute('riverside',a,b,p.id===6):undefined,arrivalFor(p.id));
      } else {
        leaveRiverside(btn);
        btn.style.setProperty('--x', (room.left - bounds.left + pos.x) + 'px');
        btn.style.setProperty('--y', (room.top - bounds.top + pos.y) + 'px');
        btn.style.setProperty('--person-size', pos.size + 'px');
      }
      // Do not map latent mood directly to a publicly visible face.
      const cue=publicCue(world,p.id);
      btn.dataset.mood = 'calm';
      btn.dataset.publicCue=cue;
      const marker=by(btn,'.town-event-cue');
      marker.hidden=mapStyle==='diagram'||cue==='neutral'||
        (!!world.geography&&compactOverview&&p.id!==selected)||
        (painted&&cue==='meeting'&&(campusStages??staged)?.get(p.id)?.pose!=='greet');
      marker.textContent=({neutral:'',meeting:painted?'⋯':'·',friendship:'✿',formation:'♡',separation:'↔',conflict:'!',repair:'↺'})[cue];
      btn.classList.toggle('town-connected', connected.includes(p.id));
      btn.classList.toggle('town-followed', following && p.id === selected);
      btn.setAttribute('aria-pressed', String(p.id === selected));
      btn.title = p.name + ' · ' + displayedActivity(p) + (cue==='neutral'?'':' · '+cueLabels[cue]);
    });
  }
  // Camera motion is presentation only. Center the horizontal viewport on
  // the authored destination anchor, not on a private location or a trip.
  if(world.geography&&mapZoom&&selected!==undefined&&(locatePending||following)){
    const actor=buttons[selected];
    if(actor&&!actor.hidden&&painted&&plate.clientWidth){
      const viewport=by(root,'.town-map-viewport');
      const x=Number.parseFloat(actor.style.getPropertyValue('--x'));
      if(Number.isFinite(x)){
        viewport.scrollLeft=Math.max(0,x-viewport.clientWidth/2);
        return false;
      }
    }
  }
  return locatePending;
}
