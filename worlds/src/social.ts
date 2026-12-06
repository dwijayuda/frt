/** A small contextual opportunity model. All five fictional agents are adults.
 * Contexts are synthetic exposure rules, not empirical social network estimates. */
import {createLife,lifeStep,person,relation,ids} from './life.ts';
import type {Id,World} from './life.ts';
export const contexts=['campus','work','community','app'] as const;
export type Context=typeof contexts[number];
export const names:Record<Id,string>={mira:'Mira',sol:'Sol',ren:'Ren',ika:'Ika',jo:'Jo'};
export const setting:Record<Context,{title:string;detail:string;members:Id[];verb:string}> = {
 campus:{title:'University',detail:'Adult students in a shared study group.',members:['mira','ren','ika'],verb:'Say hello'},
 work:{title:'Workplace',detail:'Colleagues share a project. Ordinary contact is not romantic interest.',members:['mira','sol','jo'],verb:'Say hello'},
 community:{title:'Community club',detail:'A shared neighborhood activity brings all five people together.',members:[...ids],verb:'Say hello'},
 app:{title:'Online App',detail:'Only people open to dating appear in this toy online introduction space.',members:['mira','sol','ren','ika'],verb:'Request introduction'},
};
export type Social={world:World;context:Context;round:number;finished:boolean;events:string[];lastEdges:{a:Id;b:Id;accepted:boolean}[]};
export const startSocial=():Social=>({world:createLife(),context:'community',round:0,finished:false,events:[],lastEdges:[]});
export function socialContext(s:Social,context:Context):Social{
 if(!contexts.includes(context)||s.round>=3||s.finished)throw Error('Choose an available setting');
 return {...s,context,lastEdges:[]};
}
export function peers(s:Social,id:Id='mira'):Id[]{
 const members=setting[s.context].members;
 return members.includes(id)?members.filter(x=>x!==id&&(s.context!=='app'||person(s.world,x).seeking)):[]; 
}
export type SocialAction=Id|'work'|'rest'|'observe';
export function socialRound(s:Social,action:SocialAction):Social{
 if(s.finished||s.round>=3)throw Error('The three-round introduction is complete');
 let world=s.world;const lastEdges:Social['lastEdges']=[],events:string[]=[];
 function introduce(a:Id,b:Id){
   const before=relation(world,a,b).introductions;
   world=lifeStep(world,{kind:'introduce',actor:a,target:b});
   const accepted=relation(world,a,b).introductions>before;
   lastEdges.push({a,b,accepted});
   events.push(names[a]+' '+(accepted?'met '+names[b]+' for a brief introduction.':'offered an introduction; '+names[b]+' passed.'));
 }
 if(action==='work'||action==='rest'){world=lifeStep(world,{kind:action,actor:'mira'});events.push(action==='work'?'You worked instead of introducing yourself.':'You spent time resting.');}
 else if(action==='observe'){events.push('You observed the group without spending resources.');}
 else{
   if(!peers(s).includes(action))throw Error('That person is outside the current opportunity set');
   introduce('mira',action);
 }
 // Another adult makes one independent local choice, cycling the initiator.
 // Their action cannot be selected by the player and never uses hidden
 // preferences of others. Prefer new contacts, otherwise rest/work.
 const group=setting[s.context].members.filter(id=>id!=='mira');
 const actor=group[s.round%group.length],p=person(world,actor);
 const candidates=peers({...s,world},actor).filter(id=>id!=='mira')
   .sort((a,b)=>relation(world,actor,a).introductions-relation(world,actor,b).introductions);
 if(p.time>=1&&p.energy>=1&&candidates.length)introduce(actor,candidates[0]);
 else if(p.time>=1){world=lifeStep(world,{kind:'rest',actor});events.push(names[actor]+' took time to rest.');}
 else events.push(names[actor]+' had no time remaining.');
 return {...s,world,round:s.round+1,events:[...s.events,...events],lastEdges};
}
export function socialChoices(s:Social):Id[]{
 return ids.filter(id=>id!=='mira'&&person(s.world,id).seeking&&relation(s.world,'mira',id).introductions>0);
}
export function followSocial(s:Social,id:Id):World{
 if(s.round!==3||s.finished||!socialChoices(s).includes(id))throw Error('Choose an introduced person open to dating');
 // All prior contacts, spending and qualities persist; a new day provides
 // enough capacity for the existing story's first two optional meetings.
 return lifeStep(s.world,{kind:'day'});
}
export function finishSocial(s:Social):Social{
 if(s.round!==3)throw Error('Complete the three rounds first');
 return {...s,finished:true};
}
