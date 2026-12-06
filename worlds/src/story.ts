import {createLife,lifeStep,person,relation,localEvaluation} from './life.ts';
import type {World,Axis,Move,Id} from './life.ts';
import {start,step,current} from './runtime.ts';
import type {Session} from './runtime.ts';
import {defaultConfig} from './domain.ts';

export const chapters = [
 {title:'A Saturday in the neighborhood',short:'Meet',question:'How will you spend your morning?',intro:'You are Mira. Sol is another person at the neighborhood workshop. You have your own goals, a limited day, and no knowledge of Sol’s private preferences.',principle:'Opportunity has a cost',ref:'LW01'},
 {title:'Becoming someone different',short:'Grow',question:'What would you like to develop?',intro:'You have met Sol. Now you can spend some of your remaining resources on yourself. Choose a quality to develop, then see what changes.',principle:'Actual change is not perceived change',ref:'LW02'},
 {title:'What does Sol actually know?',short:'Understand',question:'Will you share an updated observation?',intro:'Sol remembers the profile from your first meeting. Your actual qualities have changed since then. A new conversation may update that memory, but it also costs both people time.',principle:'Knowledge depends on observations',ref:'LW02'},
 {title:'One choice, two explanations',short:'Question',question:'Why did Sol change their choice?',intro:'At the workshop, Sol changes from choosing more free time to choosing more workspace. Imagine two alternative explanations. This separate controlled experiment isolates the ambiguity; it does not change your story’s relationship.',principle:'Behavior does not uniquely identify its cause',ref:'MA01–MA04'},
 {title:'Choosing each other',short:'Choose',question:'Would you like to offer a relationship?',intro:'It is a new day. You may ask Sol about forming a relationship, or decide to remain independent. Sol has a separate choice and may decline. No outcome is required for completing the story.',principle:'Formation requires reciprocal choice',ref:'LW03 / CI06'},
 {title:'Living with different priorities',short:'Care',question:'Where will you put your effort today?',intro:'Relationships and individual lives both require resources. Your earlier choice remains part of your world.',principle:'Effort, goals and relationship states are distinct',ref:'LW05–LW10'},
 {title:'The next chapter of life',short:'Continue',question:'Which path would you choose now?',intro:'A relationship is not a final victory state. You can continue, change direction, or remain independent. Your past actions and experiences do not disappear.',principle:'Autonomy and history persist',ref:'LW03 / LW07'},
] as const;
export type Choice={id:string;label:string;detail:string};
export type Outcome={choice:string;headline:string;detail:string;lesson:string;before:World;interlude?:Session};
export type Story={chapter:number;world:World;target:Id;results:Outcome[];axis:Axis;finished:boolean};
const mira='mira',sol='sol';
const move=(w:World,kind:'meet'|'form'|'support'|'discuss'|'repair'|'end'|'renew',target:Id=sol)=>lifeStep(w,{kind,actor:mira,target});
const own=(w:World,kind:'work'|'rest'|'seek'|'recover')=>lifeStep(w,{kind,actor:mira});
const pair=(w:World,target:Id=sol)=>relation(w,mira,target);
export const startStory=(world=createLife(),target:Id=sol):Story=>({chapter:0,world,target,results:[],axis:'health',finished:false});
export const outcome=(s:Story)=>s.results[s.chapter];
export function storyChoices(s:Story):Choice[]{
 if(s.finished||outcome(s))return [];
 const together=pair(s.world,s.target).phase==='in',p=person(s.world,mira);
 switch(s.chapter){
 case 0:return [{id:'meet',label:'Meet Sol now',detail:'Spend 1 time and 1 energy.'},...(p.time>=5&&p.energy>=5?[{id:'work-meet',label:'Work first, then meet Sol',detail:'Earn 3 money; spend 3 time and 3 energy in total.'}]:[])];
 case 1:return [{id:'health',label:'Develop my health',detail:'Spend 2 time, 2 energy and 1 money.'},{id:'communication',label:'Practice communication',detail:'Same cost, a different quality.'}];
 case 2:return [...(p.time>=1&&p.energy>=1?[{id:'refresh',label:'Meet again and exchange profiles',detail:'Both spend 1 time and 1 energy.'}]:[]),{id:'wait',label:'Leave the last observation unchanged',detail:'Save your resources. No new evidence is exchanged.'}];
 case 3:return [{id:'values',label:'Sol must value workspace more now',detail:'A change in preference.'},{id:'expectations',label:'Sol must expect more workspace now',detail:'A change in perceived consequences.'},{id:'either',label:'Either explanation could fit',detail:'The choice alone may not settle it.'}];
 case 4:return [{id:'offer',label:'Offer a relationship',detail:'Sol decides independently; each pays if accepted.'},{id:'single',label:'Stay independent for now',detail:'Choose not to seek a relationship.'}];
 case 5:return together?[{id:'discuss',label:'Discuss our life priorities',detail:'A voluntary conversation, 1 time and 1 energy each.'},{id:'support',label:'Offer a shared activity',detail:'Offer support; Sol may decline.'}]:[{id:'work',label:'Work toward financial stability',detail:'Earn 3 money; spend 2 time and 2 energy.'},{id:'rest',label:'Take time to rest',detail:'Spend 1 time; regain energy up to the cap.'}];
 case 6:return together?[{id:'continue',label:'Continue the relationship',detail:pair(s.world,s.target).directed.mira.strain>0?'Offer a repair activity; Sol may decline.':'Renew your own commitment.'},{id:'leave',label:'End the relationship',detail:'You may leave; your past experiences remain.'}]:[{id:'grow',label:'Keep developing myself',detail:'Spend resources developing skills.'},{id:'rest',label:'Make space for myself',detail:'Rest and retain the choice to seek later.'}];
 default:return [];
 }
}
/** Pure story adapter. All life consequences are produced by the existing guarded engine. */
export function chooseStory(s:Story,id:string):Story{
 if(!storyChoices(s).some(c=>c.id===id))throw Error('Choose an available story action');
 const before=s.world;let w=before,axis=s.axis,headline='',detail='',lesson='',interlude:Session|undefined;
 switch(s.chapter){
 case 0:
   if(id==='work-meet')w=own(w,'work');
   w=move(w,'meet',s.target);
   headline='You met, and both chose to exchange information.';
   detail='Mira now has an observed profile of Sol, and Sol has one of Mira. '+(id==='work-meet'?'Working added money but left less time and energy.':'Meeting first preserved more time and energy, but added no income.');
   lesson='An opportunity to meet is not the same as a guaranteed relationship. Effort consumes resources that could have been used elsewhere.';break;
 case 1:
   axis=id==='health'?'health':'communication';
   w=lifeStep(w,{kind:'develop',actor:mira,axis});
   headline='You changed. Sol’s last observation did not.';
   detail='Your actual '+axis+' rose from '+person(before,mira).quality[axis]+' to '+person(w,mira).quality[axis]+'. Sol still remembers '+person(w,s.target).known.mira!.quality[axis]+'.';
   lesson='Actual quality and perceived quality are separate. An evaluator using unchanged observations cannot detect a hidden improvement.';break;
 case 2:
   if(id==='refresh')w=move(w,'meet',s.target);
   headline=id==='refresh'?'The new observation changes what Sol knows.':'Your improvement remains unobserved.';
   detail='Your actual '+axis+' is '+person(w,mira).quality[axis]+'. Sol remembers '+person(w,s.target).known.mira!.quality[axis]+'. Sol’s model evaluation '+(id==='refresh'?'now uses the updated profile.':'still uses the old profile.');
   lesson='Knowledge changes through evidence, not automatically when the world changes. This toy meeting reveals a profile perfectly by stipulation; real communication is not a calibrated sensor.';break;
 case 3:{
   const initial=start({...defaultConfig,scene:'priorities'});
   const shifted=step(initial,'shift');
   interlude=step(shifted,'guarantee');
   headline=id==='either'?'Exactly: the ordinary choice fits both worlds.':'That explanation is possible, but not uniquely established.';
   detail='In both rival models, the participant selects workspace after the change. When the delivered amount is guaranteed, only the preference-change model still selects workspace.';
   lesson='The same observed choice can arise from different underlying mechanisms. An extra experiment can distinguish these two specified models, under their stated assumptions.';break;
 }
 case 4:
   w=id==='offer'?move(w,'form',s.target):own(w,'seek');
   headline=pair(w,s.target).phase==='in'?'You both chose to form a relationship.':id==='single'?'You chose to remain independent.':'Sol did not accept the offer.';
   detail=pair(w,s.target).phase==='in'?'The model checked both local preference rules, current willingness and resources. An offer was not enough on its own.':id==='single'?'You retain your qualities, observations, resources and goals. There is no failure state.':'The formation offer is closed unless Sol independently reopens it.';
   lesson='Compatibility, interest, willingness and authorization are distinct. Joint formation requires both parties in this model.';break;
 case 5:
   if(pair(before,s.target).phase==='in'){
     w=move(w,id==='discuss'?'discuss':'support',s.target);
     const beforePair=pair(before,s.target),afterPair=pair(w,s.target);
     const disagreed=afterPair.disagreements>beforePair.disagreements;
     const accepted=id==='discuss'?!afterPair.discussionDeclined.length:!afterPair.supportDeclined.length;
     headline=!accepted?'The offer was declined.':id==='discuss'?(disagreed?'Different priorities become visible.':'A shared priority becomes visible.'):'Both invest in a shared activity.';
     detail=!accepted?'The initiating offer spent resources, but no shared activity occurred.':id==='discuss'?(disagreed?'The completed discussion records a disagreement between the two local goal choices.':'The completed discussion found a shared priority in this teaching model.'):'The accepted support action consumes both agents’ resources and updates their directed experiences differently.';
     lesson='Shared interest does not imply identical goals. The conflict and support transition magnitudes here are invented teaching rules, not psychological findings.';
   }else{
     w=own(w,id==='work'?'work':'rest');
     headline='Your life continues independently.';
     detail=id==='work'?'Your financial resources increase, with time and energy costs.':'You regain energy while spending time.';
     lesson='Independent life remains a legitimate objective. A relationship count is not a welfare score.';
   }break;
 case 6:
   if(pair(before,s.target).phase==='in'){
     w=move(w,id==='leave'?'end':pair(before,s.target).directed.mira.strain>0?'repair':'renew',s.target);
     headline=id==='leave'?'The relationship ends, but the story does not.':'You chose to continue for now.';
     detail=id==='leave'?'Both agents retain their prior observations and investments. The toy model adds a recovery load; either person can continue their own life.':'The action changes your current experience or commitment, not permanent permission or guaranteed stability.';
     lesson='A relationship has a history. Investment and commitment do not remove the right to leave. Ending is not a reset of the individuals.';
   }else{
     w=id==='grow'?lifeStep(w,{kind:'develop',actor:mira,axis:'skills'}):own(w,'rest');
     headline='You are still developing your own life.';
     detail='Your previous choices and knowledge remain. You may choose different opportunities in a future world.';
     lesson='FRT includes remaining single, continuing, and leaving as possible outcomes, not a ranking of people.';
   }break;
 }
 return {...s,world:w,axis,results:[...s.results,{choice:id,headline,detail,lesson,before,interlude}]};
}
export function nextStory(s:Story):Story{
 if(!outcome(s)||s.finished)throw Error('Complete the current choice first');
 if(s.chapter===chapters.length-1)return {...s,finished:true};
 // A clearly declared new day before formation and before maintenance.
 const next=s.chapter+1;
 const world=next===4||next===5?lifeStep(s.world,{kind:'day'}):s.world;
 return {...s,chapter:next,world};
}
export function retryStory(s:Story):Story{
 const r=outcome(s);if(!r||s.finished)throw Error('No choice to retry');
 return {...s,world:r.before,results:s.results.slice(0,s.chapter)};
}
export function storyEvidence(s:Story){
 const a=person(s.world,mira),b=person(s.world,s.target),r=pair(s.world,s.target);
 return {actual:a.quality[s.axis],remembered:b.known.mira?.quality[s.axis]??null,
 evaluation:localEvaluation(b,mira).score,phase:r.phase,meetings:r.meetings,resources:{time:a.time,energy:a.energy,money:a.money},strain:r.directed.mira.strain,satisfaction:r.directed.mira.satisfaction,
 commitment:r.directed.mira.commitment,invested:r.investment.mira,recovery:a.recovery};
}
export function choiceExperiment(s:Story){
 const result=outcome(s)?.interlude;if(!result)return null;
 const shifted=current({...result,cursor:1}),anchored=current(result);
 return {ordinary:shifted.events.map(e=>e.at(-1)!.text),anchored:anchored.events.map(e=>e.at(-1)!.text)};
}

/** A second controlled experiment: same Mira, same offer, changed recipient's
 * own hard value category. This is never applied to the player's history. */
export function formationAlternative(s:Story){
 if(s.chapter!==4||!outcome(s))throw Error('Complete the formation chapter first');
 const initial=outcome(s)!.before, recipient=person(initial,s.target);
 const original=move(initial,'form',s.target);
 const edited=lifeStep(initial,{kind:'edit',actor:s.target,profile:{
   quality:{...recipient.quality},preference:{...recipient.preference},motive:{...recipient.motive},
   values:person(initial,mira).values==='A'?'B':'A',sameValues:true
 }});
 const alternate=move(edited,'form',s.target);
 return {original:pair(original,s.target).phase,alternate:pair(alternate,s.target).phase,
   originalEvaluation:localEvaluation(person(initial,s.target),mira),
   alternateEvaluation:localEvaluation(person(edited,s.target),mira)};
}
export const reflections=[
 {question:'You improve a quality, but no one has observed the change. What follows?',options:['Everyone’s evaluation must rise.','Other people may still evaluate the old information.'],correct:1,explanation:'Actual qualities and remembered observations are different states.'},
 {question:'Two explanations produce exactly the same observed choices. Which is established?',options:['Neither is uniquely identified by those choices alone.','The explanation that feels more plausible must be true.'],correct:0,explanation:'The same observation can fit multiple models. Additional evidence or justified assumptions are needed.'},
 {question:'Both people meet each other’s stated preferences. Is a relationship guaranteed?',options:['Yes, matching is sufficient.','No, each person still has an independent choice.'],correct:1,explanation:'Eligibility, attraction, willingness and a joint decision are separate.'}
] as const;
