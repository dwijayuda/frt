/** LW01–LW04: finite illustrative relationship-life model; not a calibrated human model. */
export const ids = ['mira','sol','ren','ika','jo'] as const;
export type Id = typeof ids[number];
export const axes = ['health','skills','resources','communication','status'] as const;
export type Axis = typeof axes[number];
export const motives = ['affection','family','spirituality','security','growth','autonomy','material','status'] as const;
export type Motive = typeof motives[number];
export type Vector<K extends string> = Record<K,number>;
export type Profile = {quality:Vector<Axis>; preference:Vector<Axis>; motive:Vector<Motive>; values:'A'|'B'; sameValues:boolean};
export type Person = Profile & {id:Id; time:number; energy:number; money:number; seeking:boolean; known:Partial<Record<Id,{quality:Vector<Axis>; values:Profile['values']}>>};
export type Relation = {a:Id;b:Id;phase:'pre'|'in'|'post'; meetings:number; investment:Record<Id,number>; support:Record<Id,number>; declined:Id[]; supportDeclined:Id[]};
export type World = {turn:number;day:number; people:Person[]; relations:Relation[]; events:string[]; actorIndex:number};
export type Move = {kind:'develop'|'reflect';actor:Id;axis:Axis}|{kind:'work'|'rest'|'seek';actor:Id}|{kind:'meet'|'form'|'support'|'end'|'reopen'|'reopen-support';actor:Id;target:Id}|{kind:'day'}|{kind:'edit';actor:Id;profile:Profile};
const vector = <K extends string>(keys:readonly K[], values:number[]) => Object.fromEntries(keys.map((k,i)=>[k,values[i]])) as Vector<K>;
const clone = <T>(v:T):T => structuredClone(v);
const cap = (x:number) => Math.min(10,Math.max(0,x));
const levels = [[6,8,5,7,5],[7,5,8,7,6],[5,9,4,6,4],[8,6,6,8,7],[6,7,7,5,8]];
const weights = [[1,2,1,3,1],[2,1,3,1,1],[1,3,1,2,0],[2,1,1,3,1],[1,1,3,2,3]];
const motivations = [[8,6,4,5,8,5,4,3],[7,9,8,8,4,4,7,5],[5,3,3,4,10,8,3,4],[9,7,6,6,6,4,5,5],[4,5,2,9,5,9,9,10]];
function record(n=0):Record<Id,number>{return Object.fromEntries(ids.map(id=>[id,n])) as Record<Id,number>}
export function createLife():World{
  const people:Person[]=ids.map((id,i)=>({id,quality:vector(axes,levels[i]),preference:vector(axes,weights[i]),motive:vector(motives,motivations[i]),values:i===2||i===4?'B':'A',sameValues:i===1,time:6,energy:6,money:8,seeking:i!==4,known:{}}));
  return {turn:0,day:1,people,relations:ids.flatMap((a,i)=>ids.slice(i+1).map(b=>({a,b,phase:'pre' as const,meetings:0,investment:record(),support:record(),declined:[],supportDeclined:[]}))),events:[],actorIndex:0};
}
export function person(w:World,id:Id):Person{const p=w.people.find(x=>x.id===id);if(!p)throw Error('Unknown agent');return p}
export function relation(w:World,a:Id,b:Id):Relation{const r=w.relations.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));if(!r)throw Error('Choose a different agent');return r}
export const active = (w:World,id:Id) => w.relations.some(r=>r.phase==='in'&&(r.a===id||r.b===id));
export function localEvaluation(p:Person,target:Id):{score:number|null;eligible:boolean}{
  const known=p.known[target];if(!known)return {score:null,eligible:false};
  const sum=axes.reduce((s,a)=>s+p.preference[a],0);
  if(!sum)return {score:null,eligible:false};
  const score=axes.reduce((s,a)=>s+p.preference[a]*known.quality[a],0)/sum;
  return {score,eligible:(!p.sameValues||p.values===known.values)&&score>=5};
}
function validProfile(p:Profile){
  const valid=(x:unknown)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=10;
  if(!axes.every(a=>valid(p.quality[a])&&valid(p.preference[a]))||!motives.every(m=>valid(p.motive[m]))||!['A','B'].includes(p.values)||typeof p.sameValues!=='boolean')throw Error('Profile values must be integers 0–10 and valid categories');
}
function pay(p:Person,t:number,e:number,m=0){if(p.time<t||p.energy<e||p.money<m)throw Error('Insufficient time, energy or money');p.time-=t;p.energy-=e;p.money-=m}
function affordable(p:Person,t:number,e:number,m=0){return p.time>=t&&p.energy>=e&&p.money>=m}
function log(w:World,s:string){w.turn++;w.events.push(s)}
const pairName=(r:Relation)=>r.a+' / '+r.b;
export function lifeStep(previous:World,move:Move):World{
  if(previous.turn>=300)throw Error('This world is limited to 300 events; restart to explore again.');
  const w=clone(previous);
  if(move.kind==='day'){
    w.day++; for(const p of w.people){p.time=6;p.energy=cap(p.energy+3)}
    log(w,'Day '+w.day+': time replenished and energy partly recovered.');return w;
  }
  const p=person(w,move.actor);
  if(move.kind==='edit'){
    validProfile(move.profile);const profile=clone(move.profile);
    // Explicit researcher intervention; no instant update of another agent's memory.
    Object.assign(p,{quality:profile.quality,preference:profile.preference,motive:profile.motive,values:profile.values,sameValues:profile.sameValues});
    log(w,'Researcher intervenes on '+p.id+'’s profile; existing observations are unchanged.');return w;
  }
  if(move.kind==='develop'){
    if(!axes.includes(move.axis))throw Error('Unknown quality');
    if(p.quality[move.axis]>=10)throw Error('Quality already at model ceiling');
    pay(p,2,2,1);p.quality[move.axis]=cap(p.quality[move.axis]+1);
    log(w,p.id+' spends effort developing '+move.axis+'.');return w;
  }
  if(move.kind==='reflect'){
    if(!axes.includes(move.axis)||p.preference[move.axis]>=10)throw Error('Preference at model ceiling');
    pay(p,1,1);p.preference[move.axis]++;
    log(w,p.id+' voluntarily revises a personal preference weight.');return w;
  }
  if(move.kind==='work'){pay(p,2,2);p.money+=3;log(w,p.id+' works and earns 3 resource units.');return w;}
  if(move.kind==='rest'){pay(p,1,0);p.energy=cap(p.energy+3);log(w,p.id+' rests.');return w;}
  if(move.kind==='seek'){p.seeking=!p.seeking;log(w,p.id+(p.seeking?' is open to new relationships.':' chooses not to seek new relationships.'));return w;}
  if(!('target' in move))throw Error('Unsupported move');
  const q=person(w,move.target),r=relation(w,p.id,q.id);
  if(move.kind==='end'){
    if(r.phase!=='in')throw Error('No active relationship to end');
    r.phase='post';log(w,p.id+' ends the relationship with '+q.id+'. The history remains.');return w;
  }
  if(r.phase==='post')throw Error('This ended relationship is closed in this model. Explore another connection.');
  if(move.kind==='reopen'){
    if(r.phase!=='pre'||!r.declined.includes(p.id))throw Error('Only the person who declined may reopen this offer');
    r.declined=r.declined.filter(id=>id!==p.id);log(w,p.id+' voluntarily reopens formation offers with '+q.id+'.');return w;
  }
  if(move.kind==='meet'){
    if(r.declined.length)throw Error('This connection is closed until the declining participant reopens offers');
    if(!p.seeking&&r.phase==='pre')throw Error('The initiating agent is not seeking');
    pay(p,1,1);
    if((r.phase==='pre'&&!q.seeking)||!affordable(q,1,1)){
      log(w,q.id+' passes on the meeting; no joint interaction.');return w;
    }
    pay(q,1,1);r.meetings++;
    p.known[q.id]={quality:clone(q.quality),values:q.values};
    q.known[p.id]={quality:clone(p.quality),values:p.values};
    log(w,p.id+' and '+q.id+' both meet and voluntarily exchange a modeled profile observation.');return w;
  }
  if(move.kind==='form'){
    if(r.phase!=='pre'||r.declined.length||active(w,p.id)||active(w,q.id)||!p.seeking)throw Error('Formation not currently available');
    if(!p.known[q.id]||!q.known[p.id])throw Error('Meet before making a formation offer');
    if(!localEvaluation(p,q.id).eligible)throw Error('Initiating agent’s declared preference rule does not accept this match');
    pay(p,1,1);
    if(!q.seeking||!localEvaluation(q,p.id).eligible||!affordable(q,1,1)){
      r.declined.push(q.id);log(w,q.id+' declines the formation offer. Only '+q.id+' may reopen it.');return w;
    }
    pay(q,1,1);r.phase='in';log(w,'Mutual formation: '+pairName(r)+'.');return w;
  }
  if(move.kind==='reopen-support'){
    if(r.phase!=='in'||!r.supportDeclined.includes(p.id))throw Error('Only the declining person may reopen shared support offers');
    r.supportDeclined=r.supportDeclined.filter(id=>id!==p.id);log(w,p.id+' voluntarily reopens shared support offers.');return w;
  }
  if(move.kind==='support'){
    if(r.supportDeclined.length)throw Error('Shared support offers are closed until the declining person reopens');
    if(r.phase!=='in')throw Error('Shared maintenance requires an active relationship');
    pay(p,1,2,1);
    if(!affordable(q,1,1)||q.motive.autonomy>q.motive.affection+2){
      r.supportDeclined.push(q.id);log(w,q.id+' declines the proposed shared activity. No shared maintenance occurs.');return w;
    }
    pay(q,1,1);r.investment[p.id]+=1;r.investment[q.id]+=1;r.support[q.id]=cap(r.support[q.id]+1);
    log(w,p.id+' offers support; '+q.id+' accepts. Both spend capacity.');return w;
  }
  throw Error('Unsupported move');
}
export function autonomous(w:World):World{
  if(w.turn>=300)throw Error('Event limit reached');
  const p=w.people[w.actorIndex%w.people.length];const next=clone(w);next.actorIndex=(w.actorIndex+1)%w.people.length;
  if(p.time===0||p.energy===0)return lifeStep(next,{kind:'day'});
  const paired=w.relations.find(r=>r.phase==='in'&&(r.a===p.id||r.b===p.id));
  const other=paired&&(paired.a===p.id?paired.b:paired.a);
  if(other&&paired&&!paired.supportDeclined.length&&p.motive.affection>=p.motive.growth&&affordable(p,1,2,1))return lifeStep(next,{kind:'support',actor:p.id,target:other});
  const candidates=w.people.filter(q=>q.id!==p.id&&!active(w,q.id)&&relation(w,p.id,q.id).phase==='pre'&&!relation(w,p.id,q.id).declined.length);
  const known=candidates.filter(q=>localEvaluation(p,q.id).eligible).sort((a,b)=>(localEvaluation(p,b.id).score??0)-(localEvaluation(p,a.id).score??0));
  if(p.seeking&&!active(w,p.id)&&known.length&&affordable(p,1,1)&&Math.max(p.motive.affection,p.motive.family,p.motive.spirituality)>p.motive.autonomy)return lifeStep(next,{kind:'form',actor:p.id,target:known[0].id});
  const unobserved=candidates.find(q=>!p.known[q.id]&&q.seeking);
  if(p.seeking&&!active(w,p.id)&&unobserved&&affordable(p,1,1))return lifeStep(next,{kind:'meet',actor:p.id,target:unobserved.id});
  if(Math.max(p.motive.security,p.motive.material)>=p.motive.growth&&affordable(p,2,2))return lifeStep(next,{kind:'work',actor:p.id});
  const weakest=p.motive.status>p.motive.growth&&p.quality.status<10?'status':[...axes].sort((a,b)=>p.quality[a]-p.quality[b])[0];
  if(p.quality[weakest]<10&&affordable(p,2,2,1))return lifeStep(next,{kind:'develop',actor:p.id,axis:weakest});
  return lifeStep(next,{kind:'rest',actor:p.id});
}
