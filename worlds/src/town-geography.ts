/** Versioned synthetic geography. Four travel units per existing simulation slot.
 * These are abstract durations, not clock minutes or empirical estimates.
 * Neither the camera nor artwork is an input to this module. */
import {residentCast} from './town-cast.ts';
export const GEOGRAPHY_VERSION = 'riverside-campus-network-v1';
export const REGIONAL_GEOGRAPHY = 'riverside-bay-regional-v1';
export const FAMILY_GEOGRAPHY = 'riverside-campus-family-v1';
export const INSTITUTION_GEOGRAPHY = 'riverside-campus-institutions-v1';
export const districts = ['riverside','campus'] as const;
export type District = typeof districts[number];
export const districtLabels:Readonly<Record<District,string>>={riverside:'Riverside',campus:'Hill Campus'};
export const SLOT_BUDGET = 4;
export type PlaceExposure = 'public'|'private'|'off-map';
export type Place = Readonly<{id:string;district:District;venue:number;label:string;region?:string;capacity:number;open:readonly number[];exposure:PlaceExposure}>;
const allSlots=[0,1,2,3];
const publicLabels = {
 riverside:['Campus annex','Coworking studio','Community hall','Garden terrace','Riverside café'],
 campus:['Lecture hall','Creative studio','Club hall','Amphitheater','Campus bookshop'],
} as const;
export function homeDistrict(id:number):District {return id%2===0?'riverside':'campus';}
export function homePlace(id:number):string {return homeDistrict(id)+':home:'+id;}
export const institutionPlaces = {
 clinic: {id:'riverside:clinic',district:'riverside',venue:4,label:'Riverside Clinic',capacity:2,open:[0,1],exposure:'private'},
 civic: {id:'riverside:civic',district:'riverside',venue:4,label:'Civic Service Room',capacity:4,open:[0,1],exposure:'public'},
 commons: {id:'campus:commons',district:'campus',venue:3,label:'Hill Campus Commons',capacity:6,open:[1,2],exposure:'public'},
} as const satisfies Readonly<Record<string,Place>>;
export const familyPlaces = {
 quarter: {id:'riverside:quarter',district:'riverside',venue:3,label:'Residential Quarter',capacity:8,open:allSlots,exposure:'public'},
 junHome: {id:'riverside:shared-home',district:'riverside',venue:6,label:'Shared home',capacity:4,open:allSlots,exposure:'private'},
 singleHome: {id:'riverside:individual-home',district:'riverside',venue:6,label:'Individual home',capacity:3,open:allSlots,exposure:'private'},
 school: {id:'riverside:school',district:'riverside',venue:4,label:'Riverside School',capacity:4,open:[0,1],exposure:'private'},
 childcare: {id:'riverside:childcare',district:'riverside',venue:4,label:'Community Childcare',capacity:4,open:[1,2],exposure:'private'},
} as const satisfies Readonly<Record<string,Place>>;
export const regionalPlaces = {
 station: {id:'riverside:station',district:'riverside',venue:4,label:'Riverside Station',capacity:8,open:allSlots,exposure:'public'},
 bay: {id:'bay:station',district:'riverside',region:'Willow Bay',venue:4,label:'Willow Bay Station',capacity:8,open:allSlots,exposure:'public'},
 market: {id:'bay:market',district:'riverside',region:'Willow Bay',venue:3,label:'Night Market',capacity:8,open:[1,2,3],exposure:'public'},
 workshop: {id:'bay:workshop',district:'riverside',region:'Willow Bay',venue:1,label:'Bay Workshop',capacity:5,open:[0,1,2],exposure:'public'},
 lodging: {id:'bay:home',district:'riverside',region:'Willow Bay',venue:6,label:'Temporary lodging',capacity:3,open:allSlots,exposure:'private'},
 care: {id:'riverside:care',district:'riverside',venue:4,label:'Supported living',capacity:3,open:[0,1,2],exposure:'private'},
} as const satisfies Readonly<Record<string,Place>>;
export type RegionalPlace = keyof typeof regionalPlaces;
export type FamilyPlace = keyof typeof familyPlaces;
export type Institution = keyof typeof institutionPlaces;
const householdNetwork: readonly Place[] = Object.values(familyPlaces);
const regionSites: readonly Place[] = Object.values(regionalPlaces);
const institutions = Object.values(institutionPlaces);
export const places:readonly Place[]=Object.freeze([
 ...districts.flatMap(d=>publicLabels[d].map((label,venue)=>Object.freeze({
  id:d+':'+venue,district:d,venue,label,capacity:venue<2?12:8,open:venue<2?[0,1]:[0,1,2],exposure:'public' as const
 }))),
 ...districts.map(d=>Object.freeze({id:d+':hub',district:d,venue:6,label:'District arrival area',capacity:32,open:allSlots,exposure:'off-map' as const})),
 ...Array.from({length:32},(_,id)=>Object.freeze({id:homePlace(id),district:homeDistrict(id),venue:6,label:'Home',capacity:1,open:allSlots,exposure:'private' as const})),
]);
const placesById=new Map([...places,...institutions,...householdNetwork,...regionSites].map(p=>[p.id,p]));
export function place(id:string):Place {const p=placesById.get(id);if(!p)throw Error('Unknown place '+id);return p;}
type Link=Readonly<{a:string;b:string;duration:number;accessible:boolean;circulation:'off-map'|'stair-shortcut'|'rail'}>;
export const links:readonly Link[]=Object.freeze([
 ...places.filter(p=>!p.id.endsWith(':hub')).map(p=>Object.freeze({a:p.id,b:p.district+':hub',duration:1,accessible:true,circulation:'off-map' as const})),
 Object.freeze({a:'riverside:hub',b:'campus:hub',duration:4,accessible:true,circulation:'off-map' as const}),
 Object.freeze({a:'campus:0',b:'campus:3',duration:1,accessible:false,circulation:'stair-shortcut' as const})
]);
export type Route={nodes:string[];duration:number};
const routes=new Map<string,Route>();
const institutionLinks:readonly Link[]=institutions.map(p=>({a:p.id,b:p.district+':hub',duration:1,accessible:true,circulation:'off-map'}));
const familyLinks:readonly Link[]=householdNetwork.map(p=>({a:p.id,b:'riverside:hub',duration:1,accessible:true,circulation:'off-map'}));
const regionalLinks:readonly Link[]=[
 {a:'riverside:hub',b:regionalPlaces.station.id,duration:1,accessible:true,circulation:'off-map'},
 {a:regionalPlaces.station.id,b:regionalPlaces.bay.id,duration:7,accessible:true,circulation:'rail'},
 ...[regionalPlaces.market,regionalPlaces.lodging,regionalPlaces.workshop].map(p=>({
   a:regionalPlaces.bay.id,b:p.id,duration:1,accessible:true,circulation:'off-map' as const,
 })),
 {a:'riverside:hub',b:regionalPlaces.care.id,duration:1,accessible:true,circulation:'off-map'},
];
export function route(from:string,to:string,accessible:boolean):Route {
 place(from);place(to);
 const key=JSON.stringify([from,to,accessible]);
 const cached=routes.get(key);
 if(cached)return {nodes:[...cached.nodes],duration:cached.duration};
 const expanded=institutions.some(p=>p.id===from||p.id===to);
 const family=householdNetwork.some(p=>p.id===from||p.id===to);
 const regional=regionSites.some(p=>p.id===from||p.id===to);
 const network=regional?[...links,...institutionLinks,...familyLinks,...regionalLinks]:family?[...links,...institutionLinks,...familyLinks]:expanded?[...links,...institutionLinks]:links;
 const sites=regional?[...places,...institutions,...householdNetwork,...regionSites]:family?[...places,...institutions,...householdNetwork]:expanded?[...places,...institutions]:places;
 const pending=new Set(sites.map(p=>p.id));
 const dist=new Map([[from,0]]),prev=new Map<string,string>();
 while(pending.size){
  const current=[...pending].sort((a,b)=>(dist.get(a)??Infinity)-(dist.get(b)??Infinity)||(a<b?-1:a>b?1:0))[0];
  const distance=dist.get(current);if(distance===undefined)break;
  pending.delete(current);if(current===to)break;
  for(const e of network){if(accessible&&!e.accessible)continue;const next=e.a===current?e.b:e.b===current?e.a:null;
   if(!next||!pending.has(next))continue;const cost=distance+e.duration;
   if(cost<(dist.get(next)??Infinity)){dist.set(next,cost);prev.set(next,current);}
  }
 }
 const duration=dist.get(to);if(duration===undefined)throw Error('No feasible route');
 const nodes=[to];while(nodes[0]!==from){const p=prev.get(nodes[0]);if(!p)throw Error('Broken route');nodes.unshift(p);}
 routes.set(key,{nodes:[...nodes],duration});
 return {nodes,duration};
}
export type Intent={destination:string;venue:number;activity:string;growth?:number;stepFree?:boolean};
export type Position={at:string|null;trip?:{from:string;to:string;remaining:number;route:Route;intent:Intent};available:boolean;online:boolean};
export type Contact={people:[number,number];channel:'in-person'|'online';place:string|null;kind:'encounter'|'maintenance'|'invitation';tick:number};
export type SocialGroup={id:string;site:string;members:number[];kind:'study'|'work'|'community'};
export type Invitation={from:number;to:number;proposed:number;due:number;site:string;status:'accepted'|'declined'|'met'|'missed'};
export type SeatTask='study'|'work';
export type SeatReservation={resident:number;site:string;index:number;task:SeatTask;tick:number};
/** Replay-derived attendance: actual activity in the right place, not mere
 * membership or inferred social interaction. Community sessions record
 * scheduled absences as well as attendance. */
export type GroupAttendance={group:string;site:string;tick:number;present:number[]};
type AttendanceTotal={sessions:number;byResident:Record<number,{attended:number;lastAttended:number}>};
export type Geography={version:typeof GEOGRAPHY_VERSION|typeof INSTITUTION_GEOGRAPHY|typeof FAMILY_GEOGRAPHY|typeof REGIONAL_GEOGRAPHY;positions:Position[];contacts:Contact[];socialGroups:SocialGroup[];invitations:Invitation[];seats:SeatReservation[];attendance:GroupAttendance[];attendanceTotals?:Record<string,AttendanceTotal>};
/** Synthetic portable chairs, separate from building occupancy. No claim of
 * an accessible desk or extra mobility equipment. Task completion can occur
 * standing; seating does not change utility, encounters or random draws. */
export function seatingCapacity(site:string):number {
 const p=place(site);return p.venue===0||p.venue===1?2:0;
}
export function seatFor(g:Geography,id:number):SeatReservation|undefined {
 return g.seats.find(s=>s.resident===id);
}
export function reserveSeat(g:Geography,id:number,task:SeatTask,tick:number):SeatReservation|undefined {
 const p=g.positions[id];
 // Damar uses his own mobility device, not an additional portable chair.
 if(id===6||!p?.available||!p.at||p.trip||p.online||seatFor(g,id))return;
 const site=p.at,venue=place(site).venue;
 if((task==='study'?0:1)!==venue||!openAt(site,tick))return;
 const used=new Set(g.seats.filter(s=>s.site===site).map(s=>s.index));
 const index=Array.from({length:seatingCapacity(site)},(_,i)=>i).find(i=>!used.has(i));
 if(index===undefined)return;
 const seat={resident:id,site,index,task,tick};
 g.seats.push(seat);return seat;
}
export function createGeography(version:Geography['version']=GEOGRAPHY_VERSION):Geography {
 const socialGroups:SocialGroup[]=[
  {id:'campus-study',site:'campus:0',kind:'study',members:residentCast.filter(p=>p.routine===0).map(p=>p.id)},
  ...districts.flatMap(d=>[
   {id:d+'-work',site:d+':1',kind:'work' as const,members:residentCast.filter(p=>p.routine===1&&homeDistrict(p.id)===d).map(p=>p.id)},
   {id:d+'-community',site:d+':2',kind:'community' as const,members:residentCast.filter(p=>homeDistrict(p.id)===d).map(p=>p.id)}
  ])
 ];
 return {version,positions:Array.from({length:32},(_,id)=>({at:homePlace(id),available:false,online:false})),contacts:[],socialGroups,invitations:[],seats:[],attendance:[]};
}
export function scheduledGroup(g:Geography,id:number,tick:number):SocialGroup|undefined {
 const day=Math.floor((tick-1)/4)%7,slot=(tick-1)%4;
 if(slot!==1||(day!==2&&day!==5))return undefined;
 return g.socialGroups.find(group=>group.kind==='community'&&group.members.includes(id));
}
/** Initialize scheduled community sessions even when nobody can arrive.
 * Work/study sessions are recorded only when a member actually participates. */
export function beginGroupAttendance(g:Geography,tick:number){
 for(const group of g.socialGroups)if(group.kind==='community'&&group.members.some(id=>scheduledGroup(g,id,tick)?.id===group.id)){
  if(!g.attendance.some(s=>s.tick===tick&&s.group===group.id))g.attendance.push({group:group.id,site:group.site,tick,present:[]});
 }
}
export function recordGroupAttendance(g:Geography,id:number,intent:Intent,tick:number){
 const p=g.positions[id];
 if(!p?.available||p.online||p.trip||p.at!==intent.destination)return;
 const kind=intent.activity==='Studying'?'study':intent.activity==='Working'?'work':
  intent.activity==='Attending a recurring community group'?'community':undefined;
 if(!kind)return;
 const group=g.socialGroups.find(s=>s.kind===kind&&s.site===p.at&&s.members.includes(id));
 if(!group||(kind==='community'&&scheduledGroup(g,id,tick)?.id!==group.id))return;
 let session=g.attendance.find(s=>s.tick===tick&&s.group===group.id);
 if(!session){session={group:group.id,site:group.site,tick,present:[]};g.attendance.push(session);}
 if(!session.present.includes(id))session.present.push(id);
}
/** Resident/research projection only. Never expose other attendees or a
 * private invitation through the public observer inspector. */
export function ownGroupAttendance(g:Geography,id:number,authorized:boolean){
 if(!authorized)return [];
 return g.socialGroups.filter(group=>group.members.includes(id)).map(group=>{
  if(g.attendanceTotals){
   const total=g.attendanceTotals[group.id],row=total?.byResident[id];
   return {group:group.id,kind:group.kind,site:place(group.site).label,scheduled:group.kind==='community'?total?.sessions??0:undefined,attended:row?.attended??0,lastAttended:row?.lastAttended};
  }
  const sessions=g.attendance.filter(s=>s.group===group.id);
  const attended=sessions.filter(s=>s.present.includes(id));
  return {group:group.id,kind:group.kind,site:place(group.site).label,scheduled:group.kind==='community'?sessions.length:undefined,attended:attended.length,lastAttended:attended.at(-1)?.tick};
 });
}

export function tallyAttendance(g:Geography){
 const totals=g.attendanceTotals??={};
 for(const attendance of g.attendance){
  const summary=totals[attendance.group]??={sessions:0,byResident:{}};
  summary.sessions++;
  for(const resident of attendance.present){
   const row=summary.byResident[resident]??={attended:0,lastAttended:attendance.tick};
   row.attended++;row.lastAttended=attendance.tick;
  }
 }
}
export function invitationFor(g:Geography,id:number,tick:number):Invitation|undefined {
 return g.invitations.find(i=>i.status==='accepted'&&i.due===tick&&(i.from===id||i.to===id));
}
/** An invitation is an offer of shared time, not romantic consent. A decline reserves nothing. */
export function invite(g:Geography,from:number,to:number,tick:number,due:number,site:string,accepted:boolean):Invitation|null {
 if(from===to||!g.positions[from]||!g.positions[to]||due<=tick||place(site).venue>=5||
   !openAt(site,due)||g.invitations.some(i=>i.status==='accepted'&&i.due===due&&[from,to].some(id=>i.from===id||i.to===id)))return null;
 const invitation:Invitation={from,to,proposed:tick,due,site,status:accepted?'accepted':'declined'};
 g.invitations.push(invitation);return invitation;
}
function reserved(p:Position){return p.trip?.to??p.at;}
export function occupancy(g:Geography,id:string){return g.positions.filter(p=>reserved(p)===id).length;}
export function openAt(id:string,tick:number){return place(id).open.includes((tick-1)%4);}
export function destination(g:Geography,id:number,intent:Intent,tick:number, fallback=homePlace(id)):Intent {
 const current=g.positions[id].at;
 if(!current)throw Error('Resident already travelling');
 const acceptable=(v:Intent)=>{
  if(g.version===GEOGRAPHY_VERSION&&institutions.some(p=>p.id===v.destination))return false;
  if(g.version!==FAMILY_GEOGRAPHY&&g.version!==REGIONAL_GEOGRAPHY&&householdNetwork.some(p=>p.id===v.destination))return false;
  if(g.version!==REGIONAL_GEOGRAPHY&&regionSites.some(p=>p.id===v.destination))return false;
  const path=route(current,v.destination,id===6||v.stepFree===true);
  const arrival=tick+Math.max(0,Math.floor((path.duration-1)/SLOT_BUDGET));
  return openAt(v.destination,arrival)&&(current===v.destination||occupancy(g,v.destination)<place(v.destination).capacity);
 };
 return acceptable(intent)?intent:{destination:fallback,venue:place(fallback).venue,activity:'Personal time'};
}
/** A reservation belongs to exactly one resident, either at a place or en route to it.
 * A trip cannot be replaced mid-route. Travel consumes slot budget before activity. */
export function move(g:Geography,id:number,wanted:Intent,tick:number,fallback?:string):{intent:Intent|null;travel:number}{
 const p=g.positions[id];p.available=false;p.online=false;
 let intent=wanted;
 if(!p.trip){
  intent=destination(g,id,wanted,tick,fallback);
  if(p.at!==intent.destination){
   const from=p.at!;const path=route(from,intent.destination,id===6||intent.stepFree===true);
   p.trip={from,to:intent.destination,remaining:path.duration,route:path,intent};p.at=null;
  }
 }
 let travel=0;
 if(p.trip){
  intent=p.trip.intent;travel=Math.min(SLOT_BUDGET,p.trip.remaining);p.trip.remaining-=travel;
  if(p.trip.remaining>0)return {intent:null,travel};
  p.at=p.trip.to;delete p.trip;
 }
 // A full travel slot has no remaining activity/contact window.
 if(travel===SLOT_BUDGET||!openAt(p.at!,tick))return {intent:null,travel};
 p.available=true;p.online=intent.venue===5;
 return {intent,travel};
}
export function contactChannel(g:Geography,a:number,b:number):Contact['channel']|null {
 if(a===b||g.contacts.some(c=>c.people.includes(a)||c.people.includes(b)))return null;
 const p=g.positions[a],q=g.positions[b];
 if(!p?.available||!q?.available||!p.at||!q.at)return null;
 if(p.online&&q.online)return 'online';
 if(!p.online&&!q.online&&p.at===q.at&&place(p.at).venue<5&&place(p.at).exposure==='public')return 'in-person';
 return null;
}
export function reserveContact(g:Geography,a:number,b:number,kind:Contact['kind'],tick:number,onlineAccepted:boolean):boolean {
 const channel=contactChannel(g,a,b);
 if(!channel||(channel==='online'&&!onlineAccepted))return false;
 g.contacts.push({people:[a,b],channel,place:channel==='in-person'?g.positions[a].at:null,kind,tick});
 return true;
}
export function residentDistrict(g:Geography,id:number):District|null {
 const at=g.positions[id]?.at;return at?place(at).district:null;
}
const protectedFamilySites: ReadonlySet<string> = new Set(householdNetwork.filter(p=>p.exposure==='private').map(p=>p.id));
export function privateInstitutionTravel(g:Geography,id:number):boolean {
 const trip=g.positions[id]?.trip;
 return !!trip&&(trip.from===institutionPlaces.clinic.id||trip.to===institutionPlaces.clinic.id||
   (g.version===FAMILY_GEOGRAPHY||g.version===REGIONAL_GEOGRAPHY)&&(protectedFamilySites.has(trip.from)||protectedFamilySites.has(trip.to))||
   g.version===REGIONAL_GEOGRAPHY&&(trip.from===regionalPlaces.care.id||trip.to===regionalPlaces.care.id));
}
export function publicLocation(g:Geography,id:number,ownOrResearch=false):string {
 const p=g.positions[id];if(!p.at)return !ownOrResearch&&privateInstitutionTravel(g,id)?'Private context':'Travelling between places';
 if(p.online)return 'Online App';
 const site=place(p.at);
 if(site.exposure==='private'&&!ownOrResearch)return g.version!==GEOGRAPHY_VERSION?'Private context':'Home (private context)';
 if(site.exposure==='off-map'&&!ownOrResearch)return 'Off-map location';
 return site.label+' · '+(site.region??districtLabels[site.district]);
}

/** A model route is an abstract itinerary, not a promise of a painted walkway.
 * The off-map links are explicitly authored synthetic circulation assumptions.
 * No private home identifier is exposed in this presentation projection. */
export type TravelView=Readonly<{remaining:number;total:number;slotsRemaining:number;mode:'off-map'|'stair-shortcut'|'mixed'|'rail';stepFree:boolean;destination?:string}>;
export function travelView(g:Geography,id:number,ownOrResearch=false):TravelView|undefined{
 const trip=g.positions[id]?.trip;
 if(!trip)return;
 const segments=trip.route.nodes.slice(1).map((to,i)=>{
  const from=trip.route.nodes[i];
  const matches=(e:Link)=>(e.a===from&&e.b===to)||(e.b===from&&e.a===to);
  const edge=links.find(matches)??institutionLinks.find(matches)??familyLinks.find(matches)??regionalLinks.find(matches);
  if(!edge)throw Error('Invalid itinerary link');
  return edge;
 });
 const kinds=new Set(segments.map(e=>e.circulation));
 const mode=kinds.size>1?'mixed':segments[0]?.circulation??'off-map';
 const site=place(trip.to);
 return {remaining:trip.remaining,total:trip.route.duration,slotsRemaining:Math.ceil(trip.remaining/SLOT_BUDGET),
  mode,stepFree:segments.every(e=>e.accessible),
  ...(ownOrResearch?{destination:site.label+' · '+districtLabels[site.district]}:{})};
}

/** Public rail scene applies only while the traveller occupies the rail segment. */
export function onRegionalRail(g: Geography, id:number):boolean {
 const trip=g.positions[id]?.trip;
 if(g.version!==REGIONAL_GEOGRAPHY||!trip)return false;
 const index=trip.route.nodes.findIndex((node,i)=>
  (node===regionalPlaces.station.id&&trip.route.nodes[i+1]===regionalPlaces.bay.id)||
  (node===regionalPlaces.bay.id&&trip.route.nodes[i+1]===regionalPlaces.station.id));
 if(index<0)return false;
 const passed=trip.route.duration-trip.remaining;
 let start=0;
 for(let i=0;i<index;i++)start+=route(trip.route.nodes[i],trip.route.nodes[i+1],true).duration;
 return passed>=start&&passed<start+regionalLinks[1].duration;
}
