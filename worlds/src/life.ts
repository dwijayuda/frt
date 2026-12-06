/** LW01–LW12: finite illustrative relationship-life model; not a calibrated human model. */
export const ids = ['mira','sol','ren','ika','jo'] as const;
export type Id = typeof ids[number];
export const axes = ['health','skills','resources','communication','status'] as const;
export type Axis = typeof axes[number];
export const motives = ['affection','family','spirituality','security','growth','autonomy','material','status'] as const;
export type Motive = typeof motives[number];
export type Vector<K extends string> = Record<K,number>;
export type Profile = {quality:Vector<Axis>; preference:Vector<Axis>; motive:Vector<Motive>; values:'A'|'B'; sameValues:boolean};
export const policies = ['priority','tradeoff'] as const;
export type Policy = typeof policies[number];
export type Person = Profile & {id:Id; time:number; energy:number; money:number; seeking:boolean; recovery:number; policy:Policy; spent:{time:number;energy:number;money:number}; known:Partial<Record<Id,{quality:Vector<Axis>; values:Profile['values']}>>};
export const dimensions = ['interest','trust','satisfaction','commitment','strain'] as const;
export type Dimension = typeof dimensions[number];
export type Directed = Vector<Dimension>;
export type Relation = {a:Id;b:Id;phase:'pre'|'in'|'post'; meetings:number; introductions:number; investment:Record<Id,number>; support:Record<Id,number>; declined:Id[]; supportDeclined:Id[]; discussionDeclined:Id[]; repairDeclined:Id[]; disagreements:number; repairs:number; directed:Record<Id,Directed>; lastSharedDay:number};
export const environments=['open','rotating'] as const;
export type Environment=typeof environments[number];
export type World = {environment:Environment;turn:number;day:number; people:Person[]; relations:Relation[]; events:string[]; actorIndex:number};
export type Move = {kind:'develop'|'reflect';actor:Id;axis:Axis}|{kind:'work'|'rest'|'seek'|'recover';actor:Id}|{kind:'introduce'|'meet'|'form'|'support'|'end'|'reopen'|'reopen-support'|'reassess'|'renew'|'discuss'|'repair'|'reopen-discussion'|'reopen-repair';actor:Id;target:Id}|{kind:'motive';actor:Id;motive:Motive;delta:1|-1}|{kind:'policy';actor:Id;policy:Policy}|{kind:'environment';environment:Environment}|{kind:'day'}|{kind:'edit';actor:Id;profile:Profile};
const vector = <K extends string>(keys:readonly K[], values:number[]) => Object.fromEntries(keys.map((k,i)=>[k,values[i]])) as Vector<K>;
const clone = <T>(v:T):T => structuredClone(v);
const cap = (x:number) => Math.min(10,Math.max(0,x));
const levels = [[6,8,5,7,5],[7,5,8,7,6],[5,9,4,6,4],[8,6,6,8,7],[6,7,7,5,8]];
const weights = [[1,2,1,3,1],[2,1,3,1,1],[1,3,1,2,0],[2,1,1,3,1],[1,1,3,2,3]];
const motivations = [[8,6,4,5,8,5,4,3],[7,9,8,8,4,4,7,5],[5,3,3,4,10,8,3,4],[9,7,6,6,6,4,5,5],[4,5,2,9,5,9,9,10]];
function record(n=0):Record<Id,number>{return Object.fromEntries(ids.map(id=>[id,n])) as Record<Id,number>}
export function createLife():World{
  const people:Person[]=ids.map((id,i)=>({id,quality:vector(axes,levels[i]),preference:vector(axes,weights[i]),motive:vector(motives,motivations[i]),values:i===2||i===4?'B':'A',sameValues:i===1,time:6,energy:6,money:8,seeking:i!==4,recovery:0,policy:'priority',spent:{time:0,energy:0,money:0},known:{}}));
  return {environment:'open',turn:0,day:1,people,relations:ids.flatMap((a,i)=>ids.slice(i+1).map(b=>({a,b,phase:'pre' as const,meetings:0,introductions:0,investment:record(),support:record(),declined:[],supportDeclined:[],discussionDeclined:[],repairDeclined:[],disagreements:0,repairs:0,directed:Object.fromEntries(ids.map(id=>[id,vector(dimensions,[0,0,0,0,0])])) as Record<Id,Directed>,lastSharedDay:0}))),events:[],actorIndex:0};
}
export function person(w:World,id:Id):Person{const p=w.people.find(x=>x.id===id);if(!p)throw Error('Unknown agent');return p}
export function relation(w:World,a:Id,b:Id):Relation{const r=w.relations.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));if(!r)throw Error('Choose a different agent');return r}
/** Public opportunity graph: a deterministic round-robin schedule, with one idle agent per day. */
export function opportunity(w:World,a:Id,b:Id):boolean{
  if(a===b)return false;
  if(w.environment==='open')return true;
  return (ids.indexOf(a)+ids.indexOf(b))%ids.length===(w.day-1)%ids.length;
}
export const active = (w:World,id:Id) => w.relations.some(r=>r.phase==='in'&&(r.a===id||r.b===id));
export function localEvaluation(p:Person,target:Id):{score:number|null;eligible:boolean}{
  const known=p.known[target];if(!known)return {score:null,eligible:false};
  const sum=axes.reduce((s,a)=>s+p.preference[a],0);
  if(!sum)return {score:null,eligible:false};
  const score=axes.reduce((s,a)=>s+p.preference[a]*known.quality[a],0)/sum;
  return {score,eligible:(!p.sameValues||p.values===known.values)&&score>=5};
}
/** Stipulated, heterogeneous encounter effect; not an empirical measure of attraction. */
export function encounterGain(actor:Id,target:Id):number{
  return 1+(ids.indexOf(actor)*2+ids.indexOf(target))%3;
}
export function relationshipDrive(p:Person):number{
  return Math.max(p.motive.affection,p.motive.family,p.motive.spirituality);
}
/** A local illustrative policy, not a predictor. Exit never requires partner permission. */
export function wantsExit(p:Person,r:Relation):boolean{
  const d=r.directed[p.id];
  return r.phase==='in'&&d.satisfaction<=2&&d.strain>=5&&d.strain+p.motive.autonomy>d.satisfaction+d.commitment;
}
function validProfile(p:Profile){
  const valid=(x:unknown)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=10;
  if(!axes.every(a=>valid(p.quality[a])&&valid(p.preference[a]))||!motives.every(m=>valid(p.motive[m]))||!['A','B'].includes(p.values)||typeof p.sameValues!=='boolean')throw Error('Profile values must be integers 0–10 and valid categories');
}
function pay(p:Person,t:number,e:number,m=0){if(p.time<t||p.energy<e||p.money<m)throw Error('Insufficient time, energy or money');p.time-=t;p.energy-=e;p.money-=m;p.spent.time+=t;p.spent.energy+=e;p.spent.money+=m}
function affordable(p:Person,t:number,e:number,m=0){return p.time>=t&&p.energy>=e&&p.money>=m}
function log(w:World,s:string){w.turn++;w.events.push(s)}
const pairName=(r:Relation)=>r.a+' / '+r.b;
export function lifeStep(previous:World,move:Move):World{
  if(previous.turn>=300)throw Error('This world is limited to 300 events; restart to explore again.');
  const w=clone(previous);
  if(move.kind==='day'){
    w.day++; for(const p of w.people){p.time=6;p.energy=cap(p.energy+3)}
    for(const r of w.relations)if(r.phase==='in'&&w.day-r.lastSharedDay>=2){
      for(const id of [r.a,r.b]){const d=r.directed[id];d.satisfaction=cap(d.satisfaction-1);d.strain=cap(d.strain+1);}
    }
    log(w,'Day '+w.day+': time replenished and energy partly recovered.');return w;
  }
  if(move.kind==='environment'){
    if(!environments.includes(move.environment))throw Error('Unknown social environment');
    w.environment=move.environment;log(w,'Researcher selects the '+move.environment+' meeting environment.');return w;
  }
  const p=person(w,move.actor);
  if(move.kind==='policy'){
    if(!policies.includes(move.policy))throw Error('Unknown decision policy');
    p.policy=move.policy;
    log(w,'Researcher changes '+p.id+'’s decision policy.');return w;
  }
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
  if(move.kind==='motive'){
    if(!motives.includes(move.motive)||![1,-1].includes(move.delta))throw Error('Invalid motive revision');
    const value=p.motive[move.motive]+move.delta;
    if(value<0||value>10)throw Error('Motive at model boundary');
    pay(p,1,1);p.motive[move.motive]=value;
    log(w,p.id+' voluntarily revises a personal goal priority.');return w;
  }
  if(move.kind==='recover'){
    if(!p.recovery)throw Error('No recovery load to address');
    pay(p,1,0);p.recovery=Math.max(0,p.recovery-1);p.energy=cap(p.energy+2);
    log(w,p.id+' takes time for recovery.');return w;
  }
  if(move.kind==='work'){pay(p,2,2);p.money+=3;log(w,p.id+' works and earns 3 resource units.');return w;}
  if(move.kind==='rest'){pay(p,1,0);p.energy=cap(p.energy+3);log(w,p.id+' rests.');return w;}
  if(move.kind==='seek'){p.seeking=!p.seeking;log(w,p.id+(p.seeking?' is open to new relationships.':' chooses not to seek new relationships.'));return w;}
  if(!('target' in move))throw Error('Unsupported move');
  const q=person(w,move.target),r=relation(w,p.id,q.id);
  if(move.kind==='end'){
    if(r.phase!=='in')throw Error('No active relationship to end');
    r.phase='post';p.recovery=cap(p.recovery+3);q.recovery=cap(q.recovery+3);log(w,p.id+' ends the relationship with '+q.id+'. The history remains.');return w;
  }
  if(r.phase==='post')throw Error('This ended relationship is closed in this model. Explore another connection.');
  if(move.kind==='reopen'){
    if(r.phase!=='pre'||!r.declined.includes(p.id))throw Error('Only the person who declined may reopen this offer');
    r.declined=r.declined.filter(id=>id!==p.id);log(w,p.id+' voluntarily reopens formation offers with '+q.id+'.');return w;
  }
  if(move.kind==='introduce'){
    if(!opportunity(w,p.id,q.id)||r.declined.length)throw Error('No open introduction opportunity');
    pay(p,1,1);
    // Ordinary contact is independent of romantic seeking. No profile or
    // interest is inferred, and either participant must have capacity.
    if(!affordable(q,1,1)){log(w,q.id+' passes on the introduction.');return w;}
    pay(q,1,1);r.introductions++;
    log(w,p.id+' and '+q.id+' exchange a brief social introduction.');return w;
  }
  if(move.kind==='meet'){
    if(!opportunity(w,p.id,q.id))throw Error('No public meeting opportunity today');
    if(r.declined.length)throw Error('This connection is closed until the declining participant reopens offers');
    if(!p.seeking&&r.phase==='pre')throw Error('The initiating agent is not seeking');
    pay(p,1,1);
    if((r.phase==='pre'&&!q.seeking)||!affordable(q,1,1)){
      log(w,q.id+' passes on the meeting; no joint interaction.');return w;
    }
    pay(q,1,1);r.meetings++;
    p.known[q.id]={quality:clone(q.quality),values:q.values};
    q.known[p.id]={quality:clone(p.quality),values:p.values};
    for(const [a,b] of [[p,q],[q,p]]){const d=r.directed[a.id];d.interest=cap(d.interest+encounterGain(a.id,b.id));d.trust=cap(d.trust+1);}
    if(r.phase==='in')r.lastSharedDay=w.day;
    log(w,p.id+' and '+q.id+' both meet and voluntarily exchange a modeled profile observation.');return w;
  }
  if(move.kind==='form'){
    if(r.phase!=='pre'||r.declined.length||active(w,p.id)||active(w,q.id)||!p.seeking)throw Error('Formation not currently available');
    if(!p.known[q.id]||!q.known[p.id])throw Error('Meet before making a formation offer');
    if(!localEvaluation(p,q.id).eligible)throw Error('Initiating agent’s declared preference rule does not accept this match');
    pay(p,1,1);
    if(!q.seeking||!localEvaluation(q,p.id).eligible||r.directed[q.id].interest<1||relationshipDrive(q)<q.motive.autonomy||!affordable(q,1,1)){
      r.declined.push(q.id);log(w,q.id+' declines the formation offer. Only '+q.id+' may reopen it.');return w;
    }
    pay(q,1,1);r.phase='in';r.lastSharedDay=w.day;
    for(const id of [p.id,q.id]){r.directed[id].satisfaction=5;r.directed[id].commitment=4;}
    log(w,'Mutual formation: '+pairName(r)+'.');return w;
  }
  if(move.kind==='reassess'||move.kind==='renew'){
    if(r.phase!=='in')throw Error('No active relationship to reconsider');
    const d=r.directed[p.id];const value=d.commitment+(move.kind==='renew'?1:-1);
    if(value<0||value>10)throw Error('Commitment at model boundary');
    pay(p,1,1);d.commitment=value;
    log(w,p.id+' voluntarily revises their own commitment.');return w;
  }
  if(move.kind==='reopen-discussion'||move.kind==='reopen-repair'){
    const key=move.kind==='reopen-discussion'?'discussionDeclined':'repairDeclined';
    if(r.phase!=='in'||!r[key].includes(p.id))throw Error('Only the declining participant may reopen this scope');
    r[key]=r[key].filter(id=>id!==p.id);
    log(w,p.id+' voluntarily reopens '+(key==='discussionDeclined'?'goal discussion':'repair')+' offers.');return w;
  }
  if(move.kind==='discuss'||move.kind==='repair'){
    if(r.phase!=='in')throw Error('An active relationship is required');
    const discussion=move.kind==='discuss',key=discussion?'discussionDeclined':'repairDeclined';
    if(r[key].length)throw Error('This scope is closed until the declining participant reopens it');
    if(!discussion&&r.directed[p.id].strain===0)throw Error('No locally experienced strain to address');
    pay(p,1,1);
    // Acceptance is a distinct current scripted choice, not derived from past commitment.
    if(!affordable(q,1,1)||q.motive.autonomy>q.motive.affection+3){
      r[key].push(q.id);log(w,q.id+' declines the '+(discussion?'goal discussion':'repair')+' offer. No joint action occurs.');return w;
    }
    pay(q,1,1);r.lastSharedDay=w.day;
    const from=r.directed[p.id],to=r.directed[q.id];
    if(discussion){
      // Only when both choose to discuss is the difference in priorities observable.
      const goal=(x:Person)=>Math.max(x.motive.security,x.motive.material)>=x.motive.growth?'security':'growth';
      if(goal(p)!==goal(q)){
        r.disagreements++;
        for(const d of [from,to]){d.strain=cap(d.strain+2);d.satisfaction=cap(d.satisfaction-1);}
        log(w,p.id+' and '+q.id+' discuss their plans and discover incompatible priorities in this model.');return w;
      }
      for(const d of [from,to])d.trust=cap(d.trust+1);
      log(w,p.id+' and '+q.id+' discuss their plans and discover a shared priority.');return w;
    }
    r.repairs++;
    for(const d of [from,to]){d.strain=cap(d.strain-2);d.satisfaction=cap(d.satisfaction+1);d.trust=cap(d.trust+1);}
    log(w,p.id+' and '+q.id+' voluntarily complete a repair activity. Their own goals remain unchanged.');return w;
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
    pay(q,1,1);r.investment[p.id]+=1;r.investment[q.id]+=1;r.support[q.id]=cap(r.support[q.id]+1);r.lastSharedDay=w.day;
    const from=r.directed[p.id],to=r.directed[q.id];
    from.satisfaction=cap(from.satisfaction+1);to.satisfaction=cap(to.satisfaction+2);
    to.trust=cap(to.trust+1);from.strain=cap(from.strain-1);to.strain=cap(to.strain-2);
    log(w,p.id+' offers support; '+q.id+' accepts. Both spend capacity.');return w;
  }
  throw Error('Unsupported move');
}
export function autonomous(w:World):World{
  if(w.turn>=300)throw Error('Event limit reached');
  const p=w.people[w.actorIndex%w.people.length];const next=clone(w);next.actorIndex=(w.actorIndex+1)%w.people.length;
  const paired=w.relations.find(r=>r.phase==='in'&&(r.a===p.id||r.b===p.id));
  const other=paired&&(paired.a===p.id?paired.b:paired.a);
  if(other&&paired&&wantsExit(p,paired))return lifeStep(next,{kind:'end',actor:p.id,target:other});
  if(p.policy==='tradeoff')return lifeStep(next,rankEffort(w,p.id)[0].move);
  if(p.time===0||p.energy===0)return lifeStep(next,{kind:'day'});
  if(p.recovery>0&&p.motive.growth>=p.motive.affection)return lifeStep(next,{kind:'recover',actor:p.id});
  if(other&&paired&&!paired.supportDeclined.length&&(p.motive.affection>=p.motive.growth||paired.directed[p.id].satisfaction<=3)&&affordable(p,1,2,1))return lifeStep(next,{kind:'support',actor:p.id,target:other});
  const candidates=w.people.filter(q=>q.id!==p.id&&!active(w,q.id)&&relation(w,p.id,q.id).phase==='pre'&&!relation(w,p.id,q.id).declined.length);
  const known=candidates.filter(q=>localEvaluation(p,q.id).eligible).sort((a,b)=>relation(w,p.id,b.id).directed[p.id].interest-relation(w,p.id,a.id).directed[p.id].interest||(localEvaluation(p,b.id).score??0)-(localEvaluation(p,a.id).score??0));
  if(p.seeking&&!active(w,p.id)&&known.length&&affordable(p,1,1)&&relationshipDrive(p)>p.motive.autonomy)return lifeStep(next,{kind:'form',actor:p.id,target:known[0].id});
  const unobserved=candidates.find(q=>!p.known[q.id]&&q.seeking&&opportunity(w,p.id,q.id));
  if(p.seeking&&!active(w,p.id)&&unobserved&&affordable(p,1,1))return lifeStep(next,{kind:'meet',actor:p.id,target:unobserved.id});
  if(Math.max(p.motive.security,p.motive.material)>=p.motive.growth&&affordable(p,2,2))return lifeStep(next,{kind:'work',actor:p.id});
  const weakest=p.motive.status>p.motive.growth&&p.quality.status<10?'status':[...axes].sort((a,b)=>p.quality[a]-p.quality[b])[0];
  if(p.quality[weakest]<10&&affordable(p,2,2,1))return lifeStep(next,{kind:'develop',actor:p.id,axis:weakest});
  return lifeStep(next,{kind:'rest',actor:p.id});
}

/** LW09: one-event local decision heuristic. Scores are integer comparison
 * units, not probabilities, welfare measures or guaranteed benefits. */
export type EffortOption = {move:Move;label:string;benefit:number;cost:number;score:number;basis:string};
export function rankEffort(w:World,id:Id):EffortOption[]{
  const p=person(w,id), result:EffortOption[]=[];
  const add=(move:Move,label:string,benefit:number,t:number,e:number,m:number,basis:string)=>{
    if(!affordable(p,t,e,m))return;
    // Scarce resources have increasing opportunity cost. Reserve money is distinct from quality.
    const cost=t*(p.time<=2?3:1)+e*(p.energy<=2?3:1)+m*(p.money<=2?4:1);
    result.push({move,label,benefit,cost,score:benefit-cost,basis});
  };
  const pair=w.relations.find(r=>r.phase==='in'&&(r.a===id||r.b===id));
  const other=pair&&(pair.a===id?pair.b:pair.a);
  if(pair&&other&&wantsExit(p,pair)){
    return [{move:{kind:'end',actor:id,target:other},label:'End relationship',benefit:0,cost:0,score:0,basis:'Local exit rule takes precedence over resource scores.'}];
  }
  if(p.time===0)return [{move:{kind:'day'},label:'Advance day',benefit:0,cost:0,score:0,basis:'No time remains.'}];
  if(p.recovery>0)add({kind:'recover',actor:id},'Recover',p.recovery+p.motive.growth+Math.min(2,10-p.energy),1,0,0,'Own recovery load and growth goal.');
  add({kind:'rest',actor:id},'Rest',Math.min(3,10-p.energy)*2,1,0,0,'Restores energy up to the cap.');
  add({kind:'work',actor:id},'Work',Math.max(p.motive.material,p.motive.security)+(p.money<=2?6:0),2,2,0,'Material/security motive and own cash reserve.');
  for(const axis of axes){
    if(p.quality[axis]>=10)continue;
    const priority=axis==='status'?Math.max(p.motive.growth,p.motive.status):p.motive.growth;
    add({kind:'develop',actor:id,axis},'Develop '+axis,priority+Math.floor((10-p.quality[axis])/2),2,2,1,'Own growth/status goal and room to improve.');
  }
  if(pair&&other){
    const d=pair.directed[id];
    if(d.strain>0&&!pair.repairDeclined.length)add({kind:'repair',actor:id,target:other},'Offer repair to '+other,p.motive.affection+d.strain+Math.floor((10-d.satisfaction)/2),1,1,0,'Own strain and desire for repair; counterpart may decline.');
    if(!pair.supportDeclined.length)add({kind:'support',actor:id,target:other},'Offer support to '+other,
      p.motive.affection+Math.floor((10-d.satisfaction)/2)+d.strain,1,2,1,'Own affection, satisfaction and strain; recipient may decline.');
  }else if(p.seeking){
    // Only public seeking/phase/refusal and own remembered observations/experience.
    // Do not query another agent's hidden profile, motive, budget or preference.
    const drive=relationshipDrive(p);
    for(const target of ids){
      if(target===id||active(w,target))continue;
      const r=relation(w,id,target);
      if(r.phase!=='pre'||r.declined.length||!person(w,target).seeking)continue;
      const local=localEvaluation(p,target);
      if(!p.known[target]){
        if(!opportunity(w,id,target))continue;
        add({kind:'meet',actor:id,target},'Meet '+target,drive+2,1,1,0,'An open public opportunity; no known profile; response uncertain.');
      }else if(local.eligible&&drive>p.motive.autonomy){
        add({kind:'form',actor:id,target},'Offer relationship to '+target,drive+r.directed[id].interest,1,1,0,'Own local eligibility and interest; acceptance not known.');
      }
    }
  }
  // An advance-day fallback is available only if no time remains; when energy is
  // depleted, a feasible rest/recovery is preferred to refreshing everyone.
  return result.sort((a,b)=>b.score-a.score);
}
