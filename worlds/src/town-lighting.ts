import {calendarAt,dateKey} from './town-calendar.ts';
export const daylightPhases=['morning','afternoon','evening','night'] as const;
export type DaylightPhase=typeof daylightPhases[number];
/** Presentation derived solely from the accepted four-slot calendar. No wall
 * clock, RNG, model changes, astronomical or seasonal lighting claims. */
export function daylightAt(tick:number):DaylightPhase {
 return daylightPhases[calendarAt(tick).slot];
}
export function calendarClock(tick:number):string{
 const time=calendarAt(tick),phase=daylightAt(tick);
 return time.weekdayName+' · '+dateKey(time.date)+' · '+phase[0].toUpperCase()+phase.slice(1);
}
