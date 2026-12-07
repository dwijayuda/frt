/** Synthetic, directed memories and contact preferences. Neither grants permission. */
export type LossMemory={other:number;episode:number;closedAt:number;longing:number;relief:number;lastEncounter?:number;renewedAt?:number};
export type SocialLife={losses:LossMemory[];desiredContact:boolean;contacts:number;chosenSolitude:boolean;contactGap:number;gapSlots:number;solitudeSlots:number};
const clamp=(n:number)=>Math.max(0,Math.min(10,n));
export function createSocialLife():SocialLife{
  return {losses:[],desiredContact:false,contacts:0,chosenSolitude:false,contactGap:0,gapSlots:0,solitudeSlots:0};
}
export function beginSocialSlot(s:SocialLife,social:number,draw:number,retention:number){
  s.desiredContact=draw<.15+.7*social;
  s.contacts=0;s.chosenSolitude=false;
  for(const m of s.losses){m.longing*=retention;m.relief*=retention;}
}
export function rememberLoss(s:SocialLife,other:number,episode:number,tick:number,commitment:number,satisfaction:number,exited:boolean,reactivity:number){
  s.losses.push({other,episode,closedAt:tick,longing:clamp((1+.8*commitment+.3*satisfaction)*reactivity),
    relief:clamp(((exited?2:0)+.4*(10-satisfaction))*reactivity)});
}
export function encounterSocial(s:SocialLife,other:number,tick:number,reactivity:number,reminders:boolean){
  s.contacts++;
  const memory=[...s.losses].reverse().find(m=>m.other===other&&m.renewedAt===undefined);
  if(memory){
    memory.lastEncounter=tick;
    if(reminders)memory.longing=clamp(memory.longing+.5*reactivity);
  }
}
export function markRenewal(s:SocialLife,other:number,tick:number){
  for(const m of s.losses)if(m.other===other&&m.renewedAt===undefined)m.renewedAt=tick;
}
export function finishSocialSlot(s:SocialLife){
  // A narrow proxy for unmet desired modeled contact, NOT a loneliness diagnosis.
  const gap=s.desiredContact&&s.contacts===0;
  s.contactGap=clamp(.85*s.contactGap+(gap?1:0));
  if(gap)s.gapSlots++;
  if(s.chosenSolitude)s.solitudeSlots++;
}
export function chooseSolitude(s:SocialLife,autonomy:number,draw:number){
  return !s.desiredContact&&draw<.15+.5*autonomy;
}
