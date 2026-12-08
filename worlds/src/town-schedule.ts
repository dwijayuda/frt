import {calendarAt, SLOTS_PER_DAY} from './town-calendar.ts';

export type Obligation = Readonly<{
  id: string; activity: string; place: string; start: number; duration: number; priority: number;
  every?: number;
}>;
export type Occurrence = {plan: Obligation; start: number; end: number};
export type ScheduleChange = Readonly<{at: number; resident: number; id: string; start: number | null}>;
export type WeeklyWindow = Readonly<{weekdays: readonly number[]; from: number; until: number}>;
type Access = Readonly<{
  slotBudget: number;
  travel: (from: string, to: string) => number;
  isOpen: (place: string, tick: number) => boolean;
}>;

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
  const arrival=now+Math.max(0,Math.floor((travel-1)/slotBudget));
  if(!isOpen(occurrence.plan.place,arrival))return false;
  for(let tick=occurrence.start;tick<occurrence.end;tick++)if(!isOpen(occurrence.plan.place,tick))return false;
  return true;
}

export function byPriority(a:Occurrence,b:Occurrence):number {
  return b.plan.priority-a.plan.priority||a.start-b.start||(a.plan.id<b.plan.id?-1:a.plan.id>b.plan.id?1:0);
}

/** Choose a feasible departure. Leave room for higher-priority bookings
 * that can still be reached from the current place. Active bookings are
 * handled by the caller and stay reserved for their full duration. */
export function chooseObligation(plans:readonly Obligation[],origin:string,now:number,access:Access):Occurrence|undefined {
  const {slotBudget,travel,isOpen}=access;
  const departures=plans.map(plan=>({plan,cost:travel(origin,plan.place)}))
    .filter(({cost})=>Number.isSafeInteger(cost)&&cost>=0);
  const ready=departures.flatMap(({plan,cost})=>{
    const start=now+Math.floor(cost/slotBudget);
    return occurrences(plan,start,start).filter(item=>canSchedule(item,now,cost,slotBudget,isOpen));
  }).sort(byPriority);
  return ready.find(item=>!departures.some(({plan,cost})=>{
    if(plan.id===item.plan.id||plan.priority<item.plan.priority)return false;
    const laterCost=travel(item.plan.place,plan.place);
    // Even an unreachable connecting route prevents doing both in sequence.
    const readyFrom=now+Math.floor(cost/slotBudget);
    const readyAfter=item.end+Math.floor(laterCost/slotBudget);
    const last=Number.isSafeInteger(readyAfter)?readyAfter-1:
      Math.max(item.end,readyFrom,plan.start)+(plan.every??0);
    if(last<readyFrom)return false;
    return occurrences(plan,readyFrom,last).some(other=>byPriority(other,item)<0&&
      canSchedule(other,other.start-Math.floor(cost/slotBudget),cost,slotBudget,isOpen));
  }));
}

/** Replace or cancel future occurrences without rewriting previously recorded ones. */
export function reviseSchedule(plans:readonly Obligation[],id:string,at:number,start:number|null):Obligation[] {
  const target=plans.find(plan=>plan.id===id);
  if(!target||(target.start<=at&&target.every===undefined)||
    (start!==null&&(!validObligation({...target,start})||start<=at)))throw Error('Invalid schedule revision');
  return plans.flatMap(plan=>plan.id!==id?[plan]:start===null?[]:[{...plan,start}]);
}
