import {ageOn, calendarAt, CALENDAR_START, daysInMonth} from './town-calendar.ts';
import type {CivilDate} from './town-calendar.ts';
import {byPriority, canSchedule, occurrences} from './town-schedule.ts';
import type {Obligation, Occurrence, ScheduleChange} from './town-schedule.ts';
import {openAt, route, SLOT_BUDGET} from './town-geography.ts';
import type {Geography} from './town-geography.ts';

export type Agenda = {
  births: CivilDate[];
  plans: Obligation[][];
  active: Record<number, Occurrence>;
  changes: ScheduleChange[];
};

function birthDate(id:number,age:number):CivilDate {
  const month=id===0?2:1+(id*5)%12;
  const day=id===0?29:1+(id*11)%28;
  const beforeBirthday=month>CALENDAR_START.month||month===CALENDAR_START.month&&day>CALENDAR_START.day;
  const year=CALENDAR_START.year-age-Number(beforeBirthday);
  return {year,month,day:Math.min(day,daysInMonth(year,month))};
}

export function createAgenda(ages:readonly number[]):Agenda {
  const births=ages.map((age,id)=>birthDate(id,age));
  const plans:Obligation[][]=ages.map(()=>[]);
  plans[0].push(
    {id:'book-review',activity:'Bookshop appointment',place:'campus:4',start:6,duration:2,priority:20},
    {id:'terrace-check',activity:'Garden terrace appointment',place:'riverside:3',start:18,duration:1,priority:10,every:28},
  );
  return {births,plans,active:{},changes:[]};
}

export function currentAges(agenda:Agenda,tick:number):number[] {
  const {date}=calendarAt(tick);
  return agenda.births.map(birth=>ageOn(birth,date));
}

export function agendaDecision(agenda:Agenda,g:Geography,id:number,tick:number):{selected?:Occurrence; missed:Occurrence[]} {
  const current=agenda.active[id];
  const missed:Occurrence[]=[];
  if(current&&tick>=current.end)delete agenda.active[id];
  const p=g.positions[id];
  const plans=agenda.plans[id];
  const due=plans.flatMap(plan=>occurrences(plan,tick,tick));
  let selected=agenda.active[id];
  const origin=p.at;
  const ready=selected||p.trip||!origin?[]:plans.flatMap(plan=>{
    const cost=route(origin,plan.place,id===6).duration;
    const start=tick+Math.floor(cost/SLOT_BUDGET);
    return occurrences(plan,start,start).filter(candidate=>canSchedule(candidate,tick,cost,SLOT_BUDGET,openAt));
  }).sort(byPriority);
  if(!selected&&ready.length){selected=ready[0];agenda.active[id]=selected;}
  for(const candidate of due)if(candidate.start===tick&&(candidate.plan.id!==selected?.plan.id||candidate.start!==selected.start))missed.push(candidate);
  return {selected,missed};
}
