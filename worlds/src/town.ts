/** Autonomous town. All scales and behavioral parameters are synthetic. */
import {guardedEpisodeStep, idleLedger} from './town-episodes.ts';
import type {EpisodeEvent, Ledger} from './town-episodes.ts';
import {createAffect,decayAffect,eventAffect,separationAffect,requestsSupport,acceptsSupport,deliverSupport} from './town-affect.ts';
import type {AffectState} from './town-affect.ts';
import {createSocialLife,beginSocialSlot,rememberLoss,encounterSocial,markRenewal,finishSocialSlot,chooseSolitude} from './town-social-life.ts';
import type {SocialLife} from './town-social-life.ts';

import {residentCast, profileFor, hasMorningCommitment, castRecordFields, validateCastRecord, isCastArtVersion, CAST_ART_REVISED} from './town-cast.ts';
import {MODEL, LEGACY_MODEL, VENUE_MODEL, CURATED_MODEL, CONNECTED_MODEL, CALENDAR_MODEL, SOCIAL_LIFE_MODEL, AUTONOMY_MODEL, AGREEMENT_MODEL, FAMILY_MODEL, GENERATIONS_MODEL,
  hasAffect, hasAgreements, hasAutonomy, hasCalendar, hasEpisodes, hasFamilies, hasGeography, isAuthoredModel, isTownModel, townLimit} from './town-model-registry.ts';
import type {TownModel} from './town-model-registry.ts';
export {MODEL, LEGACY_MODEL, VENUE_MODEL, CURATED_MODEL, CONNECTED_MODEL, CALENDAR_MODEL, AUTONOMY_MODEL, AGREEMENT_MODEL, FAMILY_MODEL, GENERATIONS_MODEL,
  EMOTIONAL_MODEL, SOCIAL_LIFE_MODEL, townLimit} from './town-model-registry.ts';
export type {TownModel} from './town-model-registry.ts';
import {CALENDAR_VERSION,calendarAt} from './town-calendar.ts';
import {agendaDecision,createAgenda,currentAges} from './town-agenda.ts';
import type {Agenda} from './town-agenda.ts';
import {reviseSchedule} from './town-schedule.ts';
import type {ScheduleChange} from './town-schedule.ts';
import {GEOGRAPHY_VERSION,FAMILY_GEOGRAPHY,REGIONAL_GEOGRAPHY,INSTITUTION_GEOGRAPHY,createGeography,homePlace,homeDistrict,move,place,reserveContact,scheduledGroup,invitationFor,invite,reserveSeat,beginGroupAttendance,recordGroupAttendance,tallyAttendance} from './town-geography.ts';
import type {Geography,Intent,Contact} from './town-geography.ts';
import type {CastArtVersion} from './town-cast.ts';
import {AUTONOMY_VERSION, finishPlan, makePlan, planActivities, plannedActivity, seekAppointment} from './town-autonomy.ts';
import type {ResidentPlan} from './town-autonomy.ts';
import {AGREEMENT_VERSION, agreementLedger, agreementPolicy, civicAppointment, civicIntent, completeCivic} from './town-agreements.ts';
import type {AgreementLedger, Loyalty} from './town-agreements.ts';
import {FAMILY_VERSION, createFamilies, familyIntent, familyPlans, familyResidence, finishFamilyCare, moveOut, planFamilyCare} from './town-families.ts';
import type {Families, FamilyPlan} from './town-families.ts';
import {GENERATIONS_VERSION, createLifeCourse, finishLife, lifeIntent, prepareLife, recordBoarding} from './town-generations.ts';
import type {LifeCourse} from './town-generations.ts';
import {cueText, estimate, evidenceTraits, rememberReport} from './town-evidence.ts';

export const traits = ['fitness', 'presentation', 'education', 'income', 'communication', 'reliability', 'status'] as const;
export type Trait = typeof traits[number];
export const policies = ['mixed', 'similarity', 'preference', 'upward', 'reciprocal', 'exchange', 'opportunity'] as const;
export type Policy = typeof policies[number];
export const venues = ['University', 'Workplace', 'Community', 'Recreation', 'Public Square', 'Online App', 'Home'] as const;
export const DAYS = ['Morning', 'Afternoon', 'Evening', 'Night'];
export const names = 'Ada,Amir,Bea,Cam,Dara,Eli,Fern,Gio,Hana,Inez,Jules,Kai,Lea,Milo,Noor,Oli,Paloma,Quinn,Rafi,Sana,Teo,Uma,Vera,Wren,Xavi,Yara,Zuri,Ari,Kit,Luz,Nico,Remy'.split(',');
export type Config = {
  seed: number; population: number; policy: Policy; access: 'open' | 'grouped'; adaptation: boolean;
  renewal?: boolean;
  affectSupport?: boolean;
  lifeChoices?: boolean;
  lossReminders?: boolean;
  castArtVersion?: CastArtVersion;
  observation?: 'partial' | 'perfect';
  decision?: 'goals' | 'baseline';
  evidenceRetention?: number;
  goalBias?: number;
  loyalty?: Loyalty;
  familyPlan?: FamilyPlan;
};
export const defaults: Config = {seed: 73, population: 32, policy: 'mixed', access: 'open', adaptation: true};
type Vector = Record<Trait, number>;
type Memory = {quality: Vector; seen: number; value: number};
export type Agent = {
  id: number; name: string; age: number; quality: Vector; weights: Vector; value: number; sameValues: boolean;
  social: number; growth: number; autonomy: number; group: number; routine: number; policy: Policy;
  energy: number; money: number; recovery: number; partner: number | null; venue: number;
  exposure: number[]; attention: number[];
  activity: string; mood: string; rationale: string; observations: Record<number, Memory>;
};
type Direction = {responses: number; interest: number; satisfaction: number; commitment: number; declined: boolean};
type EpisodeHistory = {id: number; formedAt: number; endedAt?: number};
type Edge = {
  a: number; b: number; meetings: number; friendship: number; trust: number; strain: number;
  phase: 'open' | 'together' | 'ended'; fromA: Direction; fromB: Direction;
  lastShared: number; rounds: number; prior: number; endedAt?: number;
  episodes?: {ledger: Ledger; history: EpisodeHistory[]};
};
export type Event = {tick: number; kind: string; people: number[]; text: string; private: boolean; episode?: number};
export type EventAudience = 'public' | 'researcher' | readonly number[];
export type EventCapture = (event:Event,audience:EventAudience,placeId?:string)=>void;
const captureEvents=new WeakMap<Town,EventCapture>();
type EventFeeds = {public: Event[]; followed: Record<number, Event[]>; resident: Record<number, Event[]>};
export type TownPerspective = 'observer' | 'resident' | 'researcher';
type Counts = Record<Trait, [number, number, number]>;
export type Intervention =
  | {at: number; agent: number; kind: 'encourage' | 'set'; trait: Trait}
  | {at: number; agent: number; kind: 'opportunity'; venue: number | null}
  | {at: number; agent: number; kind: 'withdraw' | 'refuse'; counterpart: number};
export type Town = {
  model: TownModel;
  config: Config; tick: number; people: Agent[]; ties: Record<string, Edge>; events: Event[];
  totals: Record<string, number>; exposure: Counts; pursuit: Counts; formation: Counts;
  intervention: Intervention[]; encouragement: Record<number, Trait>; opportunities: Record<number, number | null>;
  feeds?: EventFeeds;
  affect?: AffectState[];
  socialLife?: SocialLife[];
  geography?: Geography;
  agenda?:Agenda;
  plans?: ResidentPlan[];
  agreements?: AgreementLedger;
  families?: Families;
  life?: LifeCourse;
};
const clamp = (n: number, max = 10) => Math.max(0, Math.min(max, n));
const vector = (f: (i: number) => number) => Object.fromEntries(traits.map((t, i) => [t, f(i)])) as Vector;
const counts = () => Object.fromEntries(traits.map(t => [t, [0, 0, 0]])) as Counts;
const key = (a: number, b: number) => a < b ? a + ':' + b : b + ':' + a;
export const direction = (e: Edge, a: number) => a === e.a ? e.fromA : e.fromB;
const outward = (): Direction => ({responses: 0, interest: 0, satisfaction: 0, commitment: 0, declined: false});

// Addressed draws keep exogenous schedules and shocks coupled across policies.
function draw(seed: number, tick: number, a: number, b: number, channel: number) {
  let value = seed | 0;
  for (const n of [tick, a, b, channel]) {
    value = Math.imul(value ^ (n + 1), 0x45d9f3b);
    value ^= value >>> 16;
  }
  return (value >>> 0) / 4294967296;
}

const geographyVersion = (model: TownModel) => model === GENERATIONS_MODEL ? REGIONAL_GEOGRAPHY : model === FAMILY_MODEL ? FAMILY_GEOGRAPHY :
  hasAutonomy(model) ? INSTITUTION_GEOGRAPHY : GEOGRAPHY_VERSION;

export function createTown(config: Config = defaults, model: TownModel = MODEL): Town {
  if (!isTownModel(model)) throw Error('Invalid town model');
  if(hasGeography(model)&&config.castArtVersion===undefined)config={...config,castArtVersion:CAST_ART_REVISED};
  if (hasAutonomy(model) &&
      (!['partial', 'perfect'].includes(config.observation ?? 'partial') || !['goals', 'baseline'].includes(config.decision ?? 'goals') ||
       (config.evidenceRetention !== undefined && ![4, 16, 64].includes(config.evidenceRetention)) ||
       (config.goalBias !== undefined && ![.65, 1, 1.35].includes(config.goalBias)))) throw Error('Invalid autonomy settings');
  if (hasAgreements(model) && config.loyalty !== undefined && !['chosen', 'enforced'].includes(config.loyalty)) throw Error('Invalid loyalty policy');
  if (hasFamilies(model) && !familyPlans.includes(config.familyPlan ?? 'independent')) throw Error('Invalid family plan');
  if(isAuthoredModel(model)&&config.castArtVersion!==undefined&&!isCastArtVersion(config.castArtVersion)) throw Error('Invalid curated art version');
  if(isAuthoredModel(model)&&config.population!==residentCast.length) throw Error('Curated town requires exactly 32 residents');
  if (!Number.isInteger(config.seed) || config.seed < 0 || config.seed > 0xffffffff ||
      !Number.isInteger(config.population) || config.population < 2 || config.population > 200 ||
      !policies.includes(config.policy) || !['open', 'grouped'].includes(config.access) ||
      typeof config.adaptation !== 'boolean' ||
      (config.renewal !== undefined && typeof config.renewal !== 'boolean') ||
      (hasAffect(model) && config.affectSupport!==undefined && typeof config.affectSupport!=='boolean') ||
      (model===SOCIAL_LIFE_MODEL && [config.lifeChoices,config.lossReminders].some(v=>v!==undefined&&typeof v!=='boolean'))) throw Error('Invalid town configuration');
  const people = Array.from({length: config.population}, (_, id): Agent => {
    const r = (channel: number) => draw(config.seed, 0, id, 0, channel);
    const profile=profileFor(model,id);
    return {id, name: profile?.name ?? (names[id % names.length] + (id < names.length ? '' : ' ' + (1 + Math.floor(id / names.length)))),
      age: profile?.age ?? (20 + Math.floor(r(0) * 25)), quality: vector(i => 2 + Math.floor(7 * r(10 + i))),
      weights: vector(i => 1 + Math.floor(4 * r(20 + i))), value: Math.floor(r(30) * 3),
      sameValues: r(31) < .25, social: r(32), growth: r(33), autonomy: r(34),
      group: id % 3, routine: profile?.routine ?? (id % 2), policy: config.policy === 'mixed' ? policies[1 + id % (policies.length - 1)] : config.policy,
      energy: 8, money: 8, recovery: 0, partner: null, observations: {},
      venue: 6, exposure: venues.map(() => 0), attention: venues.map(() => 0), activity: 'Preparing for the day', mood: 'calm', rationale: 'Starting the day'};
  });
  const geography=hasGeography(model)?createGeography(geographyVersion(model)):undefined;
  const families=hasFamilies(model)?createFamilies(geography!):undefined;
  return {model, config: {...config}, tick: 0, people, ties: {}, events: [], totals: {}, exposure: counts(),
    pursuit: counts(), formation: counts(), intervention: [], encouragement: {}, opportunities: {},
    ...(hasEpisodes(model) ? {feeds:{public:[], followed:{}, resident:{}}} : {}),
    ...(hasAffect(model)?{affect:people.map(p=>createAffect(draw(config.seed,0,p.id,0,80),draw(config.seed,0,p.id,0,81)))}:{}),
    ...(model===SOCIAL_LIFE_MODEL?{socialLife:people.map(()=>createSocialLife())}:{}),
    ...(geography?{geography}:{}),
    ...(hasCalendar(model)?{agenda:createAgenda(people.map(p=>p.age))}:{}),
    ...(hasAutonomy(model)?{plans:people.map(p=>makePlan(channel=>draw(config.seed,0,p.id,0,channel)))}:{}),
    ...(hasAgreements(model)?{agreements:agreementLedger()}:{}),
    ...(families?{families}:{}),...(model===GENERATIONS_MODEL?{life:createLifeCourse()}:{})};
}

const recentAudienceEvents = 12;
function retain(feed: Event[], event: Event) {
  feed.push(event);
  if (feed.length > recentAudienceEvents) feed.shift();
}

function note(w: Town, kind: string, people: number[], text: string, audience: EventAudience = 'public',
              episode?: number, location?:string|null) {
  w.totals[kind] = (w.totals[kind] ?? 0) + 1;
  const event = {tick:w.tick, kind, people, text, private:audience !== 'public',
    ...(episode === undefined ? {} : {episode})};
  w.events.push(event);
  const capture=captureEvents.get(w);
  if(capture){
    const positions=w.geography?.positions;
    const site=positions?.[people[0]]?.at;
    const shared=site&&people.every(id=>positions?.[id]?.at===site&&!positions[id].online);
    capture(event,audience,location===null?undefined:location??(shared?site:undefined));
  }
  if(w.affect)eventAffect(w.affect,kind,people);
  const feeds = w.feeds;
  if (!feeds || audience === 'researcher') return;
  if (audience === 'public') {
    retain(feeds.public, event);
    for (const id of people) retain(feeds.followed[id] ??= [], event);
  }
  for (const id of audience === 'public' ? people : audience) {
    retain(feeds.resident[id] ??= [], event);
  }
}

/** Select a display history. A resident sees own public events and addressed notices. */
export function townFeed(w: Town, perspective: TownPerspective, id?: number): readonly Event[] {
  if (perspective === 'resident' && id === undefined) return [];
  if (w.feeds && perspective !== 'researcher') {
    if (id === undefined) return w.feeds.public;
    return (perspective === 'resident' ? w.feeds.resident[id] : w.feeds.followed[id]) ?? [];
  }
  return w.events.filter(event => (perspective === 'researcher' || !event.private) &&
    (id === undefined || event.people.includes(id)));
}
const sample = (w: Town, a: number, b: number, channel: number) => draw(w.config.seed, w.tick, a, b, channel);

export function evaluate(p: Agent, target: number, receivedResponses: number, ownInterest: number) {
  const seen = p.observations[target];
  if (!seen || (p.sameValues && p.value !== seen.value)) return null;
  const match = traits.reduce((sum, t) => sum + p.weights[t] * seen.quality[t], 0) /
    traits.reduce((sum, t) => sum + p.weights[t], 0);
  const similarity = 10 - traits.reduce((sum, t) => sum + Math.abs(p.quality[t] - seen.quality[t]), 0) / traits.length;
  if (p.policy === 'similarity') return similarity;
  if (p.policy === 'upward') return clamp(match + .8 * (seen.quality.status - p.quality.status));
  if (p.policy === 'reciprocal') return clamp(match + .35 * receivedResponses - .18 * ownInterest);
  if (p.policy === 'exchange') return clamp(.55 * match + .45 * (seen.quality.income + seen.quality.education) / 2);
  if (p.policy === 'opportunity') return .65 * match + .35 * similarity;
  return match;
}

function activity(w: Town, p: Agent, places: Agent[][]) {
  const slot = (w.tick - 1) % DAYS.length;
  const r = sample(w, p.id, 0, 40);
  p.mood = 'calm';
  if (slot === 0 || p.energy < 2) {
    if (slot===0 && p.energy>=2 && w.model===CURATED_MODEL && !hasMorningCommitment(p.id,Math.floor((w.tick-1)/DAYS.length))) {
      p.venue=6; p.activity='Personal time'; p.rationale='No scheduled morning commitment'; p.energy=clamp(p.energy+2);
    } else if (slot === 0 && p.energy >= 2) {
      p.venue = p.routine;
      p.activity = p.routine ? 'Working' : 'Studying';
      p.rationale = 'Following a regular morning routine';
      p.energy -= 2;
      if (p.routine) p.money += 3;
    } else {
      p.venue = 6; p.activity = 'Resting'; p.mood = 'tired';
      p.rationale = 'Low energy makes rest the feasible choice';
      p.energy = clamp(p.energy + 3);
    }
  } else if (slot === 3) {
    p.venue = 6; p.activity = p.recovery ? 'Taking time to recover' : 'Resting';
    p.rationale = 'Rest restores energy and leaves time for recovery';
    p.energy = clamp(p.energy + 5); p.recovery = Math.max(0, p.recovery - 1);
  } else if (p.money > 0 && r < .07 + .19 * p.growth + (w.encouragement[p.id] ? .22 : 0)) {
    const t = w.encouragement[p.id] ?? traits[Math.floor(sample(w, p.id, 0, 41) * traits.length)];
    p.venue = t === 'fitness' ? 3 : t === 'education' ? 0 : 6;
    p.activity = 'Developing ' + t;
    p.rationale = 'Development competes with other uses of this time and energy';
    p.energy -= 2; p.money--;
    if (sample(w, p.id, 0, 42) < .7 && p.quality[t] < 10) {
      p.quality[t] = clamp(p.quality[t] + .5);
      note(w, 'growth', [p.id], p.name + ' developed ' + t + '. Acquaintances update their impressions only at an encounter.', [p.id]);
    }
    // Old exports retain the encounter schedule used to generate their history.
    if (w.model === LEGACY_MODEL) return;
  } else {
    const preferred = w.opportunities[p.id];
    const life=w.socialLife?.[p.id];
    // Explicit optional action only in the discretionary branch. Never targets another person.
    if(life&&w.config.lifeChoices===true&&preferred==null&&chooseSolitude(life,p.autonomy,sample(w,p.id,0,85))){
      p.venue=6;p.activity='Taking quiet personal time';p.rationale='Choosing a solitary activity in available discretionary time';
      life.chosenSolitude=true;
      return;
    }
    p.venue = preferred != null && r < .65 ? preferred : 2 + Math.floor(4 * sample(w, p.id, 0, 43));
    p.activity = ['Studying', 'Working', 'At a community event', 'Recreation', 'Visiting the square', 'Checking the Online App'][p.venue];
    p.rationale = preferred === p.venue ? 'Using an available opportunity' : 'Choosing a social setting within the current routine';
    p.energy--;
  }
  if (p.activity === 'Working' || p.activity === 'Studying') p.mood = 'focused';
  if (p.venue !== 6) places[p.venue].push(p);
}

/** New model only: the intended activity is not executed until travel and capacity permit it. */
function connectedActivity(w:Town,p:Agent,groups:Map<string,Agent[]>){
 const time=w.agenda?calendarAt(w.tick):undefined;
 const slot=time?.slot??(w.tick-1)%4,day=time?.dayIndex??Math.floor((w.tick-1)/4),district=homeDistrict(p.id);
 const g=w.geography!;const home=w.families?familyResidence(w.families,p.id):homePlace(p.id);
 const previousSite=w.agenda?g.positions[p.id].at:undefined;
 const previousActivity=w.agenda?p.activity:undefined;
 const appointment=w.agenda?agendaDecision(w.agenda,g,p.id,w.tick):undefined;
 for(const missed of appointment?.missed??[])note(w,'appointment-missed',[p.id],missed.plan.activity+' could not be attended.',[p.id]);
 const scheduled=appointment?.selected;
 let intent:Intent={destination:home,venue:6,activity:'Personal time'};
 if(slot===3||p.energy<2)intent.activity='Resting';
 else if(slot===0&&hasMorningCommitment(p.id,day)){
  const d=p.routine===0?'campus':district;
  intent={destination:d+':'+p.routine,venue:p.routine,activity:p.routine?'Working':'Studying'};
 }else if(slot!==0){
  const invitation=invitationFor(g,p.id,w.tick),group=scheduledGroup(g,p.id,w.tick);
  const r=sample(w,p.id,0,40);
  if(invitation)intent={destination:invitation.site,venue:place(invitation.site).venue,activity:'Attending an arranged meeting'};
  else if(group)intent={destination:group.site,venue:2,activity:'Attending a recurring community group'};
  else if(p.money>0&&r<.07+.19*p.growth+(w.encouragement[p.id]? .22:0)){
   const trait=w.encouragement[p.id]??traits[Math.floor(sample(w,p.id,0,41)*traits.length)];
   const venue=trait==='fitness'?3:trait==='education'?0:6;
   intent={destination:venue===6?home:(venue===0?'campus':district)+':'+venue,venue,activity:'Developing '+trait,growth:traits.indexOf(trait)};
  }else{
  const preferred=w.opportunities[p.id];
  const venue=preferred!=null&&sample(w,p.id,0,40)<.65?preferred:2+Math.floor(4*sample(w,p.id,0,43));
  const d=sample(w,p.id,0,90)<.2?(district==='campus'?'riverside':'campus'):district;
  intent=venue===5?{destination:home,venue:5,activity:'Checking the Online App'}:
    {destination:d+':'+venue,venue,activity:['Studying','Working','At a community event','Recreation','Visiting the square'][venue]};
  }
 }
 if(scheduled)intent={destination:scheduled.plan.place,venue:place(scheduled.plan.place).venue,activity:'Attending an appointment'};
 const plan=w.plans?.[p.id];
 if(plan&&w.config.decision!=='baseline'){
  if(plan.bookedFor!==undefined&&plan.bookedFor<w.tick){
   delete plan.bookedFor;
   note(w,'clinic-missed',[p.id],'The routine clinic appointment did not take place.',[p.id]);
  }
  if(!scheduled&&!g.positions[p.id].trip){
   if(slot!==3&&seekAppointment(w.plans!,g,p,w.tick))note(w,'clinic-booking',[p.id],'Booked a routine clinic appointment.',[p.id]);
   const committed=slot===0&&hasMorningCommitment(p.id,day);
   const arranged=intent.activity==='Attending an arranged meeting'||
     intent.activity==='Attending a recurring community group'&&(plan.aspiration==='community'||p.social>.6);
   const discretionary=plannedActivity(g,p,plan,w.tick,w.config.goalBias??1,sample(w,p.id,0,126),w.opportunities[p.id]);
   if(!committed&&!arranged||discretionary.activity===planActivities.clinic||p.energy<2)intent=discretionary;
  }
 }
 if(w.agreements&&!scheduled&&intent.activity!==planActivities.clinic){
  intent=civicIntent(w.agreements,g,p.id,w.tick,p.energy)??intent;
 }
 const careIntent=w.families&&familyIntent(w.families,p.id);
 if(careIntent&&!scheduled&&![planActivities.clinic,civicAppointment].includes(intent.activity))intent=careIntent;
 if(w.families&&intent.destination===homePlace(p.id)&&(intent.venue===6||intent.venue===5)&&home!==intent.destination)intent={...intent,destination:home};
 const travellingCareer=w.life?.careers.some(c=>c.id===p.id&&c.stage!=='local');
 const lifeTask=w.life&&!careIntent&&(travellingCareer||!scheduled&&![planActivities.clinic,civicAppointment].includes(intent.activity))?
   lifeIntent(w.life,g,p,w.tick):undefined;
 if(lifeTask)intent=lifeTask;
 const result=move(g,p.id,intent,w.tick);
 if(w.life&&previousSite)recordBoarding(w.life,p.id,previousSite,g,p,lifeEvent(w));
 if(w.agenda){
  const position=g.positions[p.id];
  if(result.travel>0&&previousSite)note(w,'departure',[p.id],p.name+' left for another place.',[p.id],undefined,previousSite);
  if(position.at&&position.at!==previousSite){
   const site=place(position.at);
   note(w,'arrival',[p.id],p.name+' arrived'+(site.exposure==='public'?' at '+site.label:'')+'.',site.exposure==='public'?'public':[p.id]);
  }
  if(scheduled&&w.tick===scheduled.start){
   const attended=position.at===scheduled.plan.place&&!!result.intent;
   note(w,attended?'appointment':'appointment-missed',[p.id],scheduled.plan.activity+(attended?' began.':' could not be attended.'),[p.id]);
   if(!attended)delete w.agenda.active[p.id];
  }
 }
 p.mood='calm';
 if(!result.intent){p.venue=g.positions[p.id].at?place(g.positions[p.id].at!).venue:6;p.activity=g.positions[p.id].trip?'Travelling':'Arriving';p.rationale='Travel or opening hours leave no activity window';return;}
 const actual=result.intent;
 p.venue=actual.venue;p.activity=actual.activity;p.rationale='Feasible scheduled activity after travel';
 const privateActivity=plan&&(p.activity===planActivities.clinic||p.activity===planActivities.spiritual||p.activity===planActivities.secular);
 if(w.agenda&&p.activity!==previousActivity&&p.venue<5){
  note(w,'activity',[p.id],p.name+' · '+p.activity+'.',
    scheduled||privateActivity||careIntent===actual||w.families&&place(actual.destination).exposure==='private'?[p.id]:'public');
 }
 recordGroupAttendance(g,p.id,actual,w.tick);
 if(actual.activity==='Studying'||actual.activity==='Working')reserveSeat(g,p.id,actual.activity==='Studying'?'study':'work',w.tick);
 if(actual.growth!==undefined){
  const trait=traits[actual.growth];p.energy=Math.max(0,p.energy-2);p.money=Math.max(0,p.money-1);
  if(sample(w,p.id,0,42)<.7&&p.quality[trait]<10){p.quality[trait]=clamp(p.quality[trait]+.5);note(w,'growth',[p.id],p.name+' developed '+trait+'.',[p.id]);}
 }
 else if(p.venue===6){p.energy=clamp(p.energy+(slot===3?5:3));if(slot===3)p.recovery=Math.max(0,p.recovery-1);}
 else if(p.venue<2){p.energy=Math.max(0,p.energy-2);p.mood='focused';if(p.venue===1&&(!w.life||!place(actual.destination).region))p.money+=3;}
 else p.energy=Math.max(0,p.energy-1);
 if(plan&&w.config.decision!=='baseline'){
  if(p.activity===planActivities.clinic&&plan.bookedFor!==w.tick)throw Error('Clinic service outside reserved slot');
  p.money=clamp(p.money-finishPlan(plan,p.activity,w.tick),16);
  if(p.activity===planActivities.clinic)note(w,'clinic-visit',[p.id],'Attended the routine clinic appointment.',[p.id]);
  if(p.activity===planActivities.civic)note(w,'civic-service',[p.id],'Completed a routine errand at the civic service counter.',[p.id]);
  if(p.activity===planActivities.spiritual||p.activity===planActivities.secular)note(w,'quiet-visit',[p.id],p.activity+'.',[p.id]);
  if(p.activity===planActivities.project||p.activity===planActivities.clinic||p.activity===planActivities.civic||
     p.activity===planActivities.spiritual||p.activity===planActivities.secular)g.positions[p.id].available=false;
 }
 if(careIntent===actual)return;
 if(p.activity===civicAppointment)g.positions[p.id].available=false;
 if(scheduled&&w.tick>=scheduled.start&&p.activity==='Attending an appointment')g.positions[p.id].available=false;
 if(p.venue!==6&&g.positions[p.id].available){
  const k=p.venue===5?'online':g.positions[p.id].at!;
  const group=groups.get(k)??[];group.push(p);groups.set(k,group);
 }
}
function observe(w: Town, actor: Agent, target: Agent, edge: Edge) {
  const plan=w.plans?.[actor.id];
  if(plan&&w.config.observation!=='perfect'){
    const belief=plan.evidence[target.id]??={reports:[]};
    const cue=evidenceTraits[Math.floor(sample(w,actor.id,target.id,130)*evidenceTraits.length)];
    const behavior=sample(w,target.id,actor.id,131)<target.quality[cue]/10;
    const misread=sample(w,actor.id,target.id,132)<(actor.venue===5?.3:.18);
    const report={tick:w.tick,cue,favorable:behavior!==misread,source:actor.venue===5?'online':'in-person'} as const;
    rememberReport(belief,report);
    note(w,'evidence',[actor.id,target.id],target.name+' · '+cueText(report),[actor.id]);
    if(!belief.disclosure&&edge.friendship>=2&&sample(w,target.id,actor.id,133)<.35*target.social){
      belief.disclosure={value:target.value,tick:w.tick};
      note(w,'disclosure',[target.id,actor.id],target.name+' shared a stated preference with '+actor.name+'.',[target.id,actor.id]);
    }
    return;
  }
  const prior = actor.observations[target.id];
  if (prior && traits.some(t => prior.quality[t] !== target.quality[t])) {
    note(w, 'updated', [actor.id, target.id], actor.name + ' encountered ' + target.name + ' after a quality changed.', [actor.id]);
  }
  actor.observations[target.id] = {quality: {...target.quality}, seen: w.tick, value: target.value};
}

function tally(counter: Counts, actor: Agent, other: Vector) {
  for (const t of traits) counter[t][Math.sign(other[t] - actor.quality[t]) + 1]++;
}

const willing = (a: Agent, score: number | null) => score !== null && score >= 4.2 + a.autonomy * 1.2;

function currentScore(w:Town,actor:Agent,target:number,responses:number,interest:number){
  const plan=w.plans?.[actor.id];
  if(!plan||w.config.observation==='perfect')return evaluate(actor,target,responses,interest);
  const belief=plan.evidence[target];
  if(!belief||(actor.sameValues&&belief.disclosure?.value!==actor.value))return null;
  const readings=evidenceTraits.flatMap(cue=>{
    const reading=estimate(belief,cue,w.tick,w.config.evidenceRetention??16);
    return reading?[{...reading,cue}]:[];
  });
  const weight=readings.reduce((sum,row)=>sum+actor.weights[row.cue]*row.support,0);
  if(weight<.05)return null;
  const score=readings.reduce((sum,row)=>sum+actor.weights[row.cue]*row.support*row.score,0)/weight;
  const similar=10-readings.reduce((sum,row)=>sum+Math.abs(actor.quality[row.cue]-row.score),0)/readings.length;
  if(actor.policy==='similarity')return similar;
  if(actor.policy==='reciprocal')return clamp(score+.35*responses-.18*interest);
  if(actor.policy==='opportunity')return .65*score+.35*similar;
  return score;
}

const permitsScope=(w:Town,actor:Agent)=>w.plans?.[actor.id].welcomesRomance??true;

function reopen(w: Town, e: Edge, p: Agent, q: Agent) {
  if (!e.episodes || w.config.renewal === false || e.phase !== 'ended' || e.endedAt === undefined ||
      w.tick - e.endedAt < 8 || e.fromA.declined || e.fromB.declined) return;
  // Each resident can opt into a fresh opportunity only during an ordinary encounter.
  // Earlier effort, assent and relationship satisfaction do not supply either choice.
  const optsIn = (actor: Agent, other: Agent) =>
    permitsScope(w,actor)&&willing(actor, currentScore(w,actor, other.id, 0, 0)) &&
    sample(w, actor.id, other.id, 53) < .18 + .32 * actor.social;
  if (!optsIn(p, q) || !optsIn(q, p)) return;
  e.phase = 'open';
  e.fromA = outward(); e.fromB = outward();
  e.trust = 0; e.strain = 0; e.rounds = 0; e.lastShared = 0;
  note(w, 'reopened', [p.id, q.id], p.name + ' and ' + q.name + ' each chose to reopen a romantic possibility.',
    'researcher', e.episodes.ledger.closedThrough + 1);
}

function encounter(w: Town, p: Agent, q: Agent, kind:Contact['kind']='encounter') {
  if(w.geography){
    const accepted=sample(w,p.id,q.id,91)<.5+.5*p.social&&sample(w,q.id,p.id,91)<.5+.5*q.social;
    if(!reserveContact(w.geography,p.id,q.id,kind,w.tick,accepted))return;
    recordConnectedContact(w,p,q);
  }
  const pair = key(p.id, q.id);
  const e = w.ties[pair] ??= {a: p.id, b: q.id, meetings: 0, friendship: 0, trust: 0, strain: 0,
    phase: 'open', fromA: outward(), fromB: outward(), lastShared: 0, rounds: 0, prior: 0,
    ...(hasEpisodes(w.model) ? {episodes:{ledger:idleLedger(), history:[]}} : {})};
  e.meetings++;
  if(w.socialLife){
    encounterSocial(w.socialLife[p.id],q.id,w.tick,w.affect![p.id].reactivity,w.config.lossReminders!==false);
    encounterSocial(w.socialLife[q.id],p.id,w.tick,w.affect![q.id].reactivity,w.config.lossReminders!==false);
  }
  observe(w, p, q, e); observe(w, q, p, e);
  if (e.meetings === 1) note(w, 'meeting', [p.id, q.id], p.name + ' met ' + q.name + ' at ' + (w.geography&&p.venue<5?place(w.geography.positions[p.id].at!).label:venues[p.venue]) + '.');
  if (e.meetings > 1 && sample(w, p.id, q.id, 50) < .65) {
    e.friendship++;
    if (e.friendship === 2) {
      p.mood = q.mood = 'happy';
      note(w, 'friendship', [p.id, q.id], p.name + ' and ' + q.name + ' became friends.');
    }
  }
  // Optional, independent, private support during an established nonromantic friendship.
  // No automatic disclosure, no contact with a former partner or declined invitation.
  if(w.affect&&w.config.affectSupport!==false&&p.venue<5&&e.friendship>=2&&e.phase==='open'&&
      !e.episodes?.history.length&&!e.fromA.declined&&!e.fromB.declined&&
      e.fromA.interest===0&&e.fromB.interest===0){
    const offer=(receiver:Agent,provider:Agent)=>{
      if(requestsSupport(w.affect![receiver.id],sample(w,receiver.id,provider.id,82))&&
        acceptsSupport(provider.social,provider.energy,sample(w,provider.id,receiver.id,83))){
        deliverSupport(w.affect![receiver.id],w.affect![provider.id],w.tick,receiver.id,provider.id);
        if(w.plans){
          provider.energy=Math.max(0,provider.energy-1);
          note(w,'voluntary-care',[provider.id,receiver.id],provider.name+' made time to support '+receiver.name+'.',[provider.id,receiver.id]);
        }
      }
    };
    offer(p,q);offer(q,p);
  }
  if (p.partner !== null || q.partner !== null || p.recovery || q.recovery) return;
  if (e.phase === 'ended') reopen(w, e, p, q);
  if (e.phase !== 'open') return;
  if (e.episodes && (e.fromA.declined || e.fromB.declined)) return;
  p.exposure[p.venue]++; q.exposure[q.venue]++;
  tally(w.exposure, p, q.quality); tally(w.exposure, q, p.quality);
  const left = e.fromA.interest >= 2 && e.fromB.interest >= 2;
  const eligible = (a: Agent, b: Agent) => {
    const d = direction(e, a.id);
    return d.declined||!permitsScope(w,a) ? null : currentScore(w,a,b.id,d.responses,d.interest);
  };
  const pScore = eligible(p, q), qScore = eligible(q, p);
  const pWilling = willing(p, pScore), qWilling = willing(q, qScore);
  const pursue = (a: Agent, b: Agent, want: boolean) => {
    const d = direction(e, a.id);
    if (!want || direction(e, b.id).declined || a.energy < 1) return;
    if (sample(w, a.id, b.id, 51) >= .3 + a.social * .45) return;
    a.energy--; d.interest++; b.attention[b.venue]++;
    // Tally only in the research counters. It never feeds an agent's policy.
    tally(w.pursuit, a, a.observations[b.id]?.quality??b.quality);
    if (d.interest === 1) note(w, 'interest', [a.id, b.id], a.name + ' showed private interest in ' + b.name + '.', [a.id]);
    if (d.interest % 2 === 0) {
      if (a.id === p.id ? qWilling : pWilling) d.responses++;
      else {
        direction(e, b.id).declined = true;
        note(w, 'refusal', [a.id, b.id], b.name + ' declined a romantic invitation from ' + a.name + '.', [a.id, b.id]);
      }
    }
  };
  pursue(p, q, pWilling); pursue(q, p, qWilling);
  const mutual = e.fromA.interest >= 2 && e.fromB.interest >= 2;
  if (mutual && !left) note(w, 'mutual', [p.id, q.id], p.name + ' and ' + q.name + ' both developed private interest.', 'researcher');
  if (mutual && p.energy && q.energy && sample(w, p.id, q.id, 52) < .55) {
    const episodes = e.episodes;
    // The autonomous policies must affirmatively opt into this exchange.
    // Pursuit can change evidence used by a reciprocal evaluator in this slot.
    const leftAgrees = episodes ? willing(p, eligible(p, q)) : pWilling;
    const rightAgrees = episodes ? willing(q, eligible(q, p)) : qWilling;
    let episode: number | undefined;
    const renewed = Boolean(episodes?.history.length);
    if (episodes) {
      episode = episodes.ledger.closedThrough + 1;
      const apply = (event: EpisodeEvent) => {
        episodes.ledger = guardedEpisodeStep(episodes.ledger, event, leftAgrees, rightAgrees);
      };
      apply({kind:'propose', id:episode});
      if (leftAgrees) apply({kind:'approve', id:episode, side:'left'});
      if (rightAgrees) apply({kind:'approve', id:episode, side:'right'});
      apply({kind:'form', id:episode});
      if (episodes.ledger.phase !== 'active') return;
      episodes.history.push({id:episode, formedAt:w.tick});
      if (renewed) {
        w.totals.renewal = (w.totals.renewal ?? 0) + 1;
        if(w.socialLife){markRenewal(w.socialLife[p.id],q.id,w.tick);markRenewal(w.socialLife[q.id],p.id,w.tick);}
      }
    } else if (!leftAgrees || !rightAgrees) return;
    p.energy--; q.energy--;
    p.partner = q.id; q.partner = p.id; p.mood = q.mood = 'happy'; e.phase = 'together'; e.lastShared = w.tick;
    e.trust = 3; e.fromA.satisfaction = e.fromB.satisfaction = 5;
    tally(w.formation, p, q.quality); tally(w.formation, q, p.quality);
    note(w, 'formation', [p.id, q.id], p.name + ' and ' + q.name +
      (renewed ? ' agreed to get back together.' :
        ' agreed to start a relationship.'), 'public', episode);
  }
}

function recordConnectedContact(w:Town,p:Agent,q:Agent){
 const c=w.geography!.contacts.at(-1)!;
 note(w,'contact',[p.id,q.id],c.kind+' via '+(c.channel==='online'?'Online App':place(c.place!).label+' ('+place(c.place!).district+')')+'.','researcher');
}

function closeRelationship(w:Town,e:Edge,pExit:boolean,qExit:boolean){
  const p=w.people[e.a],q=w.people[e.b];
  const episode = e.episodes?.history.at(-1);
  if (e.episodes) {
    const ledger = e.episodes.ledger;
    if (!episode || ledger.phase !== 'active' || episode.id !== ledger.closedThrough + 1) {
      throw Error('Active relationship has no current episode');
    }
    e.episodes.ledger = guardedEpisodeStep(ledger, {kind:'close', id:episode.id}, false, false);
    episode.endedAt = w.tick;
  }
  e.phase = 'ended'; e.endedAt = w.tick;
  p.partner = q.partner = null;
  p.mood = e.fromA.satisfaction < 2 ? 'calm' : 'upset';
  q.mood = e.fromB.satisfaction < 2 ? 'calm' : 'upset';
  p.recovery = e.fromA.satisfaction < 2 ? 1 : 3;
  q.recovery = e.fromB.satisfaction < 2 ? 1 : 3;
  if(w.affect){
    separationAffect(w.affect[p.id],e.fromA.satisfaction,e.fromA.commitment,pExit);
    separationAffect(w.affect[q.id],e.fromB.satisfaction,e.fromB.commitment,qExit);
  }
  if(w.socialLife&&episode){
    rememberLoss(w.socialLife[p.id],q.id,episode.id,w.tick,e.fromA.commitment,e.fromA.satisfaction,pExit,w.affect![p.id].reactivity);
    rememberLoss(w.socialLife[q.id],p.id,episode.id,w.tick,e.fromB.commitment,e.fromB.satisfaction,qExit,w.affect![q.id].reactivity);
  }
  note(w, 'separation', [p.id, q.id], pExit && qExit ? p.name + ' and ' + q.name + ' ended their relationship.' :
    (pExit ? p.name : q.name) + ' ended the relationship. They can pursue separate lives.', 'public', episode?.id);
}

function relationship(w: Town, e: Edge) {
  const p = w.people[e.a], q = w.people[e.b];
  const maintenanceDue = w.tick - e.lastShared >= 3 && (w.tick - 1) % DAYS.length !== 0;
  if (!e.episodes && !maintenanceDue) return;
  const wantsExit=(actor:Agent,other:Agent,d:Direction)=>w.plans?
    !permitsScope(w,actor)||sample(w,actor.id,other.id,134)<.002+actor.autonomy*.006||
      (d.satisfaction+d.commitment<2+actor.autonomy*4):
    e.strain>=6&&d.satisfaction+d.commitment<4+4*actor.autonomy;
  const pExit=wantsExit(p,q,e.fromA),qExit=wantsExit(q,p,e.fromB);
  if (pExit || qExit) {
    closeRelationship(w,e,pExit,qExit);
    return;
  }
  if (!maintenanceDue) return;
  const pEffort = p.energy >= 1 && sample(w, p.id, q.id, 60) > p.autonomy * .7;
  const qEffort = q.energy >= 1 && sample(w, q.id, p.id, 60) > q.autonomy * .7;
  if (!pEffort || !qEffort || (w.geography&&!reserveContact(w.geography,p.id,q.id,'maintenance',w.tick,pEffort&&qEffort))) {
    if (w.tick - e.lastShared > 6) {
      e.strain = clamp(e.strain + 1);
      e.fromA.satisfaction = clamp(e.fromA.satisfaction - .5);
      e.fromB.satisfaction = clamp(e.fromB.satisfaction - .5);
    }
    return;
  }
  if(w.geography)recordConnectedContact(w,p,q);
  p.energy--; q.energy--; e.lastShared = w.tick; e.rounds++;
  if(w.socialLife){w.socialLife[p.id].contacts++;w.socialLife[q.id].contacts++;}
  observe(w, p, q, e); observe(w, q, p, e);
  if (sample(w, p.id, q.id, 61) < .20 + Math.abs(p.autonomy - q.autonomy) * .37) {
    e.strain = clamp(e.strain + 3);
    e.fromA.satisfaction = clamp(e.fromA.satisfaction - 2 - p.autonomy);
    e.fromB.satisfaction = clamp(e.fromB.satisfaction - 2 - q.autonomy);
    p.mood = q.mood = 'upset';
    note(w, 'conflict', [p.id, q.id], p.name + ' and ' + q.name + ' disagreed about how to spend their time.');
  } else if (e.strain && sample(w, p.id, q.id, 62) < (p.quality.communication + q.quality.communication) / 20) {
    e.strain = clamp(e.strain - 2); e.trust = clamp(e.trust + 1);
    e.fromA.satisfaction = clamp(e.fromA.satisfaction + 1);
    e.fromB.satisfaction = clamp(e.fromB.satisfaction + 1);
    p.mood = q.mood = 'happy';
    note(w, 'repair', [p.id, q.id], p.name + ' and ' + q.name + ' agreed to make time to reconnect.');
  } else {
    e.trust = clamp(e.trust + .5);
    e.fromA.satisfaction = clamp(e.fromA.satisfaction + .4);
    e.fromB.satisfaction = clamp(e.fromB.satisfaction + .4);
    e.fromA.commitment = clamp(e.fromA.commitment + .25, 4);
    e.fromB.commitment = clamp(e.fromB.commitment + .25, 4);
    if (w.config.adaptation && e.rounds % 4 === 0) {
      p.weights.communication = clamp(p.weights.communication + .25);
      q.weights.communication = clamp(q.weights.communication + .25);
    }
  }
}

// Immutable entry point. Matching partitions by venue, with independently drawn order each slot.
export function advanceTown(previous: Town): Town {
  return advanceTownOwned(structuredClone(previous));
}

/** Internal batch transition. The caller must exclusively own this snapshot. */
export function advanceTownOwned(w:Town,capture?:EventCapture):Town {
  if(capture)captureEvents.set(w,capture);
  try{return advanceSlot(w);}finally{if(capture)captureEvents.delete(w);}
}

function agreementEvent(w: Town) {
  return (kind: string, ids: readonly [number, number], text: string, audience: EventAudience, site?: string) => {
    const [actor, other] = ids.map(id => w.people[id].name);
    note(w, kind, [...ids], `${actor} / ${other} · ${text}`, audience, undefined, site??null);
  };
}

function lifeEvent(w: Town) {
  return (kind:string, id:number, text:string, site?:string, shared=false) =>
    note(w,kind,[id],w.people[id].name+' · '+text,shared?'public':[id],undefined,site??null);
}

function advanceSlot(w:Town):Town {
  w.tick++;
  if(w.plans&&w.config.decision!=='baseline'&&calendarAt(w.tick).slot===0){
    for(const p of w.people)p.money=Math.max(0,p.money-1);
  }
  if(w.agenda&&calendarAt(w.tick).slot===0){
    const ages=currentAges(w.agenda,w.tick);
    for(const p of w.people)if(p.age!==ages[p.id]){
      p.age=ages[p.id];
      note(w,'birthday',[p.id],p.name+' turned '+p.age+'.');
    }
  }
  if(w.affect)for(const state of w.affect)decayAffect(state);
  if(w.socialLife)for(const p of w.people)beginSocialSlot(w.socialLife[p.id],p.social,sample(w,p.id,0,84),w.affect![p.id].retention);
  if(w.agreements)agreementPolicy(w.agreements,w.tick,w.people,(a,b,channel)=>sample(w,a,b,channel),
    agreementEvent(w),w.config.loyalty??'chosen',w.config.observation??'partial');
  const places = venues.map((): Agent[] => []);
  const connectedGroups=new Map<string,Agent[]>();
  if(w.geography){
    const g=w.geography;
    g.contacts=[];g.seats=[];
    if(w.agenda)g.attendance=[];
    beginGroupAttendance(g,w.tick);
    const familyNote = (kind:string, ids:number[], text:string, site?:string) => note(w,kind,ids,text,ids,undefined,site??null);
    if(w.life&&w.families)prepareLife(w.life,w.families,w.people,g,w.tick,(a,c)=>sample(w,a,0,c),lifeEvent(w));
    if(w.families)planFamilyCare(w.families,w.people,g,w.tick,w.config.familyPlan??'independent',familyNote,Boolean(w.life));
    for(const p of w.people)connectedActivity(w,p,connectedGroups);
    if(w.agreements){
      const attended=new Set(w.people.filter(p=>p.activity===civicAppointment).map(p=>p.id));
      completeCivic(w.agreements,w.tick,attended,(kind, ids, text, audience, site) => {
        agreementEvent(w)(kind, ids, text, audience, site);
        if(w.families&&kind==='agreement-divorce')moveOut(w.families,ids[0],familyNote);
      });
    }
    if(w.families)finishFamilyCare(w.families,w.people,g,w.tick,familyNote,Boolean(w.life));
    if(w.life)finishLife(w.life,w.people,g,w.tick,lifeEvent(w));
    if(w.agenda){
      tallyAttendance(g);
      for(const session of g.attendance){
        for(const id of session.present)note(w,'group',[id],w.people[id].name+' took part in a group session at '+place(session.site).label+'.',[id]);
      }
    }
  }
  else for (const p of w.people) activity(w, p, places);
  for (const e of Object.values(w.ties)) if (e.phase === 'together') relationship(w, e);
  if(w.geography){
    const g=w.geography;
    for(const i of g.invitations.filter(i=>i.status==='accepted'&&i.due===w.tick)){
      const p=w.people[i.from],q=w.people[i.to];
      if(g.positions[p.id].at===i.site&&g.positions[q.id].at===i.site&&!g.positions[p.id].online&&!g.positions[q.id].online){
        encounter(w,p.id<q.id?p:q,p.id<q.id?q:p,'invitation');
      }
      i.status=g.contacts.some(c=>c.channel==='in-person'&&c.place===i.site&&c.people.includes(p.id)&&c.people.includes(q.id))?'met':'missed';
      note(w,'invitation-outcome',[p.id,q.id],i.status==='met'?'An arranged meeting took place.':'An arranged meeting did not take place.',[p.id,q.id]);
    }
  }
  for (const group of w.geography?connectedGroups.values():places) {
    const people=w.geography?group.filter(p=>!w.geography!.contacts.some(c=>c.people.includes(p.id))):group;
    const cohorts = w.config.access === 'open' ? [people] : [0, 1, 2].map(group => people.filter(p => p.group === group));
    for (const cohort of cohorts) {
      const ordered = cohort.map(p => ({p, order: sample(w, p.id, 0, 70)})).sort((a, b) => a.order - b.order || a.p.id - b.p.id);
      for (let i = 1; i < ordered.length; i += 2) {
        const a = ordered[i - 1].p, b = ordered[i].p;
        encounter(w, a.id < b.id ? a : b, a.id < b.id ? b : a);
      }
    }
  }
  if(w.geography){
    const g=w.geography;
    // Offer the next discretionary slot only; never displace a morning commitment.
    if([1,2].includes(w.tick%4))for(const c of g.contacts){
      const [a,b]=c.people,p=w.people[a],q=w.people[b];
      if(sample(w,a,b,92)>=.25+.4*p.social)continue;
      const site=homeDistrict(a)+':2';
      const accepted=sample(w,b,a,93)<.25+.55*q.social&&q.energy>=2;
      const i=invite(g,a,b,w.tick,w.tick+1,site,accepted);
      if(i)note(w,'invitation',[a,b],p.name+' invited '+q.name+' to a community meeting. '+(accepted?'Invitation accepted.':'Invitation declined.'),[a,b]);
    }
    // Durable history is a later stage; retain all live reservations and recent outcomes.
    g.invitations=g.invitations.filter(i=>i.status==='accepted'||w.tick-i.due<=28);
  }
  if(w.socialLife)for(const state of w.socialLife)finishSocialSlot(state);
  w.events = w.events.slice(-180);
  return w;
}

export function intervene(previous: Town, move: Intervention, capture?:EventCapture): Town {
  if (!Number.isInteger(move.agent) || !previous.people[move.agent] || move.at !== previous.tick ||
      previous.intervention.length >= 200) throw Error('Invalid town intervention');
  const w = structuredClone(previous);
  const base = {at: move.at, agent: move.agent};
  if(move.kind==='withdraw'||move.kind==='refuse'){
    const edge=w.ties[key(move.agent,move.counterpart)];
    if(!w.plans||!Number.isInteger(move.counterpart)||move.agent===move.counterpart||!edge||
       (move.kind==='withdraw'?edge.phase!=='together':edge.phase!=='open'||direction(edge,move.agent).declined))throw Error('No current relationship scope for this choice');
    w.intervention.push({...base,kind:move.kind,counterpart:move.counterpart});
    direction(edge,move.agent).declined=true;
    if(capture)captureEvents.set(w,capture);
    try{
      if(move.kind==='withdraw')closeRelationship(w,edge,edge.a===move.agent,edge.b===move.agent);
      else note(w,'refusal',[move.agent,move.counterpart],w.people[move.agent].name+' declined romantic contact.',[move.agent,move.counterpart]);
      return w;
    }finally{if(capture)captureEvents.delete(w);}
  }
  if(move.kind==='opportunity'){
    if(move.venue!==null&&![2,3,4,5].includes(move.venue))throw Error('Invalid town intervention');
    w.intervention.push({...base,kind:move.kind,venue:move.venue});
    w.opportunities[move.agent]=move.venue;
    return w;
  }
  if(!('trait' in move)||!['set','encourage'].includes(move.kind)||!traits.includes(move.trait))throw Error('Invalid town intervention');
  w.intervention.push({...base,kind:move.kind,trait:move.trait});
  const person = w.people[move.agent];
  if (move.kind === 'set') person.quality[move.trait] = clamp(person.quality[move.trait] + 1);
  else if (move.kind === 'encourage') w.encouragement[move.agent] = move.trait;
  return w;
}

export function townRecord(w: Town) {
  return JSON.stringify({model: w.model, config: w.config, tick: w.tick, interventions: w.intervention,...castRecordFields(w.model,w.config),...(w.geography?{geographyVersion:w.geography.version}:{}),...(w.agenda?{calendarVersion:CALENDAR_VERSION,scheduleChanges:w.agenda.changes}:{}),...(w.plans?{autonomyVersion:AUTONOMY_VERSION}:{}),...(w.agreements?{agreementVersion:AGREEMENT_VERSION}:{}),...(w.families?{familyVersion:FAMILY_VERSION}:{}),...(w.life?{lifeVersion:GENERATIONS_VERSION}:{})});
}

export function changeTownSchedule(w:Town,change:ScheduleChange,capture?:EventCapture):Town {
  if(!w.agenda||change.at!==w.tick||!Number.isInteger(change.resident)||!w.people[change.resident]||
    typeof change.id!=='string'||(change.start!==null&&(!Number.isSafeInteger(change.start)||change.start>townLimit(w.model)))||
    w.agenda.active[change.resident]?.plan.id===change.id||w.agenda.changes.length>=200)throw Error('Invalid calendar change');
  const next=structuredClone(w);
  const agenda=next.agenda!;
  const plan=agenda.plans[change.resident].find(p=>p.id===change.id);
  agenda.plans[change.resident]=reviseSchedule(agenda.plans[change.resident],change.id,change.at,change.start);
  agenda.changes.push({at:change.at,resident:change.resident,id:change.id,start:change.start});
  if(capture)captureEvents.set(next,capture);
  try {
    note(next,'appointment-revision',[change.resident],plan!.activity+(change.start===null?' was cancelled.':' was rescheduled.'),[change.resident]);
    return next;
  } finally { if(capture)captureEvents.delete(next); }
}

export function replayTown(source: string,capture?:EventCapture,checkpoint?:(world:Town)=>void) {
  if (source.length > 65_536) throw Error('Town record too large');
  const record = JSON.parse(source);
  if (!record || !isTownModel(record.model) ||
      !record.config || !Number.isInteger(record.tick) || record.tick < 0 ||
      record.tick > townLimit(record.model) || !Array.isArray(record.interventions) || record.interventions.length > 200 ||
      !record.interventions.every((move: Intervention, i: number) => move && Number.isInteger(move.at) &&
        move.at >= (i ? record.interventions[i - 1].at : 0) && move.at <= record.tick)) throw Error('Invalid town record');
  validateCastRecord(record);
  if(hasGeography(record.model)&&record.geographyVersion!==geographyVersion(record.model))throw Error('Unsupported geography version');
  if(hasAutonomy(record.model)&&record.autonomyVersion!==AUTONOMY_VERSION)throw Error('Unsupported autonomy version');
  if(hasAgreements(record.model)&&record.agreementVersion!==AGREEMENT_VERSION)throw Error('Unsupported agreement version');
  if(hasFamilies(record.model)&&record.familyVersion!==FAMILY_VERSION)throw Error('Unsupported family version');
  if(record.model===GENERATIONS_MODEL&&record.lifeVersion!==GENERATIONS_VERSION)throw Error('Unsupported life-course version');
  const changes:ScheduleChange[]=hasCalendar(record.model)?record.scheduleChanges:[];
  if(hasCalendar(record.model)&&(record.calendarVersion!==CALENDAR_VERSION||!Array.isArray(changes)||changes.length>200||
    !changes.every((move,j)=>move&&Number.isInteger(move.at)&&move.at>=(j?changes[j-1].at:0)&&move.at<=record.tick)))throw Error('Unsupported calendar record');
  let w = createTown(record.config, record.model);
  let i = 0,j=0;
  while (true) {
    while (record.interventions[i]?.at === w.tick) w = intervene(w, record.interventions[i++],capture);
    while (changes[j]?.at===w.tick)w=changeTownSchedule(w,changes[j++],capture);
    checkpoint?.(w);
    if (w.tick === record.tick) return w;
    w = advanceTownOwned(w,capture);
  }
}

export function experiment(config: Config, alternate: Partial<Config>, seeds: number[], horizon: number,
                           model: TownModel = MODEL) {
  return seeds.map(seed => {
    const scenarios = [{...config, seed}, {...config, ...alternate, seed}];
    const results = scenarios.map(scenario => {
      let w = createTown(scenario, model);
      for (let i = 0; i < horizon; i++) w = advanceTown(w);
      return {formations: w.totals.formation ?? 0, separations: w.totals.separation ?? 0,
        exposure: w.exposure, pursuit: w.pursuit, formation: w.formation};
    });
    return {seed, reference: results[0], alternate: results[1]};
  });
}
