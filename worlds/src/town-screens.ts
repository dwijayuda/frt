import {DAYS, townFeed} from './town.ts';
import {calendarClock} from './town-lighting.ts';
import {queryChronicle} from './town-chronicle.ts';
import type {Chronicle} from './town-chronicle.ts';
import type {Event, Town} from './town.ts';
import {relationshipEpisodes} from './town-lifecycle.ts';
import {portraitUrl, actorArt} from './town-art.ts';
import {profileFor} from './town-cast.ts';
import {escape, icon} from './view.ts';
import hall from '../art/reference-kit/prototype/buildings/community-hall.png?url';

export const townSections = {
  town: ['Town', 'home'],
  residents: ['Residents', 'people'],
  relationships: ['Relationships', 'network'],
  events: ['Events', 'history'],
  research: ['Research Desk', 'book'],
} as const;
export type TownSection = keyof typeof townSections;

export function townSectionFromHash(value?: string): TownSection {
  return value && Object.hasOwn(townSections, value) ? value as TownSection : 'town';
}

export function townHeader() {
  return `<header class="town-masthead">
    <a href="#town" data-route class="town-brand"><img src="${hall}" alt="" width="52" height="45">
      <span>FRT Worlds <small>Living Town</small></span></a>
    <nav class="town-game-nav" aria-label="Town navigation">
      ${Object.entries(townSections).map(([id, [label, mark]]) => `<a href="#town${id === 'town' ? '' : '/' + id}"
        data-route data-town-nav="${id}">${icon(mark)}<span>${label}</span></a>`).join('')}
    </nav>
  </header>`;
}

export function townDirectory(world: Town) {
  return world.people.map(p => `<li><button type="button" data-town-pick="${p.id}" aria-pressed="false">
    <img src="${portraitUrl(p.id,world.model,world.config.castArtVersion)}" alt="" width="44" height="44" loading="lazy"><span>${escape(p.name)}${profileFor(world.model,p.id)&&!actorArt(p.id,world.model,world.config.castArtVersion).atlas?' <small class="town-art-pending">Art pending</small>':''}</span></button></li>`).join('');
}

export function townDate(tick: number) {
  const slot = Math.max(0, tick - 1);
  return `Day ${1 + Math.floor(slot / DAYS.length)} · ${DAYS[slot % DAYS.length]}`;
}

export function townEntries(events: readonly Event[], empty: string, civil=false) {
  if (!events.length) return `<p>${empty}</p>`;
  return `<ol class="town-record-list">${events.map(event => `<li>
    <span class="town-record-icon">${icon(event.kind === 'meeting' ? 'people' : 'book')}</span>
    <div><strong>${civil?calendarClock(event.tick):townDate(event.tick)}</strong><p>${escape(event.text)}</p></div>
  </li>`).join('')}</ol>`;
}

export function publicConnections(world: Town, id: number, chronicle?:Chronicle, view:'observer'|'resident'='observer') {
  const mentioned = (chronicle?queryChronicle(chronicle,{view,resident:view==='resident'?id:undefined,person:id,until:world.tick,limit:Number.MAX_SAFE_INTEGER}).map(row=>row.event):townFeed(world, 'observer', id)).filter(event => event.people.includes(id))
    .flatMap(event => event.people);
  const episodes = relationshipEpisodes(world, id).map(entry => entry.other);
  return [...new Set([...mentioned, ...episodes])].filter(other => other !== id && world.people[other])
    .sort((a, b) => world.people[a].name.localeCompare(world.people[b].name));
}

export function publicRelationship(world: Town, id: number, other: number, chronicle?:Chronicle, view:'observer'|'resident'='observer', recordMarkup?:string) {
  const a = world.people[id], b = world.people[other];
  const history = relationshipEpisodes(world, id).find(entry => entry.other === other);
  const events = chronicle?[]:townFeed(world, 'observer', id)
    .filter(e => e.people.includes(id) && e.people.includes(other));
  const date=chronicle?calendarClock:townDate;
  return `<div class="town-pair-portraits">
    <figure><img src="${portraitUrl(a.id,world.model,world.config.castArtVersion)}" alt="" width="92" height="92"><figcaption>${escape(a.name)}</figcaption></figure>
    ${icon('network', 24)}
    <figure><img src="${portraitUrl(b.id,world.model,world.config.castArtVersion)}" alt="" width="92" height="92"><figcaption>${escape(b.name)}</figcaption></figure>
    </div>
    <h3>${chronicle?(view==='resident'?escape(a.name)+'’s known moments with '+escape(b.name):'Recorded public moments'):'Recent public moments'}</h3>${recordMarkup??townEntries(events, 'The recent public feed has no entries for this pair.')}
    ${history ? `<h3>Relationship episodes</h3><ol class="town-episode-list">${history.episodes.map(episode =>
      `<li><strong>Episode ${episode.id}</strong> · ${episode.formedAt === undefined ? 'Start date unavailable' : date(episode.formedAt)} · ${episode.endedAt === undefined ? 'Ongoing' : 'Ended ' + date(episode.endedAt)}</li>`).join('')}</ol>` : ''}`;
}
