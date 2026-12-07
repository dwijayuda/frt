import {townFeed} from './town.ts';
import type {Town} from './town.ts';

export type PublicCue = 'neutral'|'meeting'|'friendship'|'formation'|'separation'|'conflict'|'repair';
const cueKinds:readonly PublicCue[]=['meeting','friendship','formation','separation','conflict','repair'];
export const cueLabels:Record<PublicCue,string>={neutral:'',meeting:'New encounter',friendship:'New friendship',formation:'Relationship began',separation:'Relationship ended',conflict:'Disagreement',repair:'Repair attempt'};
/** Public events only: a symbol describes an event, never a person's emotion. */
export function publicCue(w:Town,id:number):PublicCue{
  const events=townFeed(w,'observer',id);
  const event=[...events].reverse().find(e=>e.tick===w.tick&&cueKinds.includes(e.kind as PublicCue));
  return event?event.kind as PublicCue:'neutral';
}
export type PublicEpisodeHistory = {other:number;episodes:{id:number;formedAt:number|undefined;endedAt:number|undefined}[];complete:boolean};
export function relationshipEpisodes(w:Town,id:number):PublicEpisodeHistory[]{
  if(!w.people[id])return [];
  return Object.values(w.ties).filter(e=>e.a===id||e.b===id).flatMap<PublicEpisodeHistory>(e=>{
    const other=e.a===id?e.b:e.a;
    const history=e.episodes?.history;
    if(history?.length)return [{other,episodes:history.map(h=>({id:h.id,formedAt:h.formedAt,endedAt:h.endedAt})),complete:true}];
    // Legacy models have no complete episode ledger; do not invent formation dates.
    if(!history&&(e.phase==='together'||e.phase==='ended'))return [{
      other,episodes:[{id:1,formedAt:undefined,endedAt:e.phase==='ended'?e.endedAt:undefined}],complete:false}];
    return [];
  }).sort((a,b)=>a.other-b.other);
}
export function ownAffect(w:Town,id:number,view:'observer'|'resident'|'researcher',viewer?:number){
  if(view==='observer'||(view==='resident'&&id!==viewer)||!w.affect?.[id])return undefined;
  return structuredClone(w.affect[id]);
}
export function ownState(w:Town,id:number,view:'observer'|'resident'|'researcher',viewer?:number){
  if(view==='observer'||(view==='resident'&&id!==viewer)||!w.people[id])return undefined;
  const p=w.people[id];
  return {mood:p.mood,recovery:p.recovery};
}

export function ownSocialLife(w:Town,id:number,view:'observer'|'resident'|'researcher',viewer?:number){
  if(view==='observer'||(view==='resident'&&id!==viewer)||!w.socialLife?.[id])return undefined;
  return structuredClone(w.socialLife[id]);
}
