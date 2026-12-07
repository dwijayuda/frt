/** Experimental synthetic affect layer. It has no authority over actions or consent. */
export const affectDimensions=['sadness','longing','relief','anger','uncertainty','calm','joy'] as const;
export type AffectDimension=typeof affectDimensions[number];
export type AffectVector=Record<AffectDimension,number>;
export type AffectState={values:AffectVector;retention:number;reactivity:number;supportReceived:number;supportGiven:number;lastSupport?:{tick:number;other:number;role:'given'|'received'}};
const bounded=(n:number)=>Math.max(0,Math.min(10,n));
const baseline:AffectVector={sadness:0,longing:0,relief:0,anger:0,uncertainty:0,calm:5,joy:0};
export function createAffect(retentionDraw:number,reactivityDraw:number):AffectState{
  return {values:{...baseline},retention:.86+.125*retentionDraw,reactivity:reactivityDraw,supportReceived:0,supportGiven:0};
}
export function decayAffect(state:AffectState){
  for(const key of affectDimensions)state.values[key]=bounded(baseline[key]+(state.values[key]-baseline[key])*state.retention);
}
function shift(state:AffectState,changes:Partial<AffectVector>){
  for(const key of affectDimensions)state.values[key]=bounded(state.values[key]+(changes[key]??0)*state.reactivity);
}
/** The participant's own satisfaction, commitment and exit choice, never the partner's hidden appraisal. */
export function separationAffect(state:AffectState,satisfaction:number,commitment:number,exited:boolean){
  shift(state,{sadness:2+.4*satisfaction+.7*commitment,longing:1+.5*commitment,
    relief:(exited?2:0)+.4*(10-satisfaction),anger:exited?.5:1.5,uncertainty:exited?1:3,calm:-2,joy:-2});
}
export function eventAffect(states:AffectState[],kind:string,people:readonly number[]){
  const first=states[people[0]],second=states[people[1]];
  if(!first)return;
  if(kind==='refusal'){
    shift(first,{sadness:2,longing:1,uncertainty:1,calm:-1});
    if(second)shift(second,{relief:1,uncertainty:.5});
    return;
  }
  const changes:Partial<AffectVector>|undefined=kind==='formation'?{joy:4,calm:1,uncertainty:-1}:
    kind==='friendship'?{joy:2,calm:1}:kind==='conflict'?{anger:2,sadness:1,uncertainty:2,calm:-2}:
    kind==='repair'?{relief:2,joy:1,anger:-1,uncertainty:-1,calm:1}:
    kind==='growth'?{joy:1,calm:.5}:undefined;
  if(changes){shift(first,changes);if(second)shift(second,changes);}
}
/** A request comes from one's own state. The provider reacts to the request, not latent distress. */
export function requestsSupport(state:AffectState,draw:number){
  return Math.max(state.values.sadness,state.values.uncertainty,state.values.anger)>=2&&draw<.35;
}
export function acceptsSupport(social:number,energy:number,draw:number){
  return energy>=1&&draw<.2+.5*social;
}
export function deliverSupport(receiver:AffectState,provider:AffectState,tick:number,receiverId:number,providerId:number){
  // Fixed synthetic effect; no interest, debt, commitment, access or consent is awarded.
  shift(receiver,{sadness:-1,anger:-.5,uncertainty:-.6,calm:1});
  receiver.supportReceived++;provider.supportGiven++;
  receiver.lastSupport={tick,other:providerId,role:'received'};
  provider.lastSupport={tick,other:receiverId,role:'given'};
}
