import {calendarAt, SLOTS_PER_DAY} from './town-calendar.ts';

export type Obligation = Readonly<{
  id: string; activity: string; place: string; start: number; duration: number; priority: number;
  every?: number;
}>;
export type Occurrence = {plan: Obligation; start: number; end: number};
export type ScheduleChange = Readonly<{at: number; resident: number; id: string; start: number | null}>;
export type WeeklyWindow = Readonly<{weekdays: readonly number[]; from: number; until: number}>;

export function validObligation(plan: Obligation): boolean {
  return !!plan.id && !!plan.activity && !!plan.place && Number.isSafeInteger(plan.start) && plan.start > 0 &&
    Number.isSafeInteger(plan.duration) && plan.duration > 0 &&
    Number.isSafeInteger(plan.start + plan.duration) && Number.isSafeInteger(plan.priority) &&
    (plan.every === undefined || Number.isSafeInteger(plan.every) && plan.every >= plan.duration);
}

export function openDuring(windows: readonly WeeklyWindow[], tick: number): boolean {
  const {weekday,slot}=calendarAt(tick);
  return windows.some(window=>window.weekdays.includes(weekday)&&window.from<=slot&&slot<window.until&&window.until<=SLOTS_PER_DAY);
}

export function occurrences(plan: Obligation, from: number, to: number): Occurrence[] {
  if (!validObligation(plan) || !Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from>to) throw Error('Invalid schedule range');
  const offset=plan.every===undefined ? 0 : Math.max(0,Math.ceil((from-plan.start)/plan.every))*plan.every;
  const result:Occurrence[]=[];
  for (let start=plan.start+offset;start<=to;start+=plan.every??Infinity) {
    if (start>=from) result.push({plan,start,end:start+plan.duration});
  }
  return result;
}

export function canSchedule(occurrence:Occurrence, now:number, travel:number, slotBudget:number,
  isOpen:(place:string,tick:number)=>boolean, existing:readonly Occurrence[]=[]):boolean {
  if (!Number.isSafeInteger(travel)||travel<0||!Number.isSafeInteger(slotBudget)||slotBudget<1) return false;
  if (now+Math.floor(travel/slotBudget)>occurrence.start) return false;
  if (existing.some(other=>other.start<occurrence.end&&now<other.end)) return false;
  for(let tick=occurrence.start;tick<occurrence.end;tick++)if(!isOpen(occurrence.plan.place,tick))return false;
  return true;
}

export function byPriority(a:Occurrence,b:Occurrence):number {
  return b.plan.priority-a.plan.priority||a.start-b.start||(a.plan.id<b.plan.id?-1:a.plan.id>b.plan.id?1:0);
}

/** Replace or cancel future occurrences without rewriting previously recorded ones. */
export function reviseSchedule(plans:readonly Obligation[],id:string,at:number,start:number|null):Obligation[] {
  const target=plans.find(plan=>plan.id===id);
  if(!target||!occurrences(target,at+1,at+Math.max(1,target.every??target.start-at)).length||
    (start!==null&&(!Number.isSafeInteger(start)||start<=at)))throw Error('Invalid schedule revision');
  return plans.flatMap(plan=>plan.id!==id?[plan]:start===null?[]:[{...plan,start}]);
}
