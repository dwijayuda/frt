// Disposable E1R-M prototype. Not the production E2 kernel.
// SPDX-License-Identifier: Apache-2.0
export const names=Object.freeze(['Alex','Mira','Ren','Nara','Kai','Lina','Ari','Uma']);
export const baseline=Object.freeze({bridge:false,align:false,decline:false});
export function start(config=baseline){
  if(Object.keys(config).sort().join(',')!=='align,bridge,decline'||Object.values(config).some(x=>typeof x!=='boolean'))throw Error('Invalid configuration');
  return {model:'R0.1-feasibility',config:{...config},slot:-1,ledger:[]};
}
export function step(previous){
  if(previous.slot>=1)return previous;
  const {bridge,align,decline}=previous.config,slot=previous.slot+1;
  const venues=names.map((_,i)=>slot!==(align&&i===4?1:i%2)?'project-'+i:bridge&&(i===3||i===4)?'bridge':'group-'+Math.floor(i/4));
  const pairs=names.flatMap((_,i)=>names.slice(i+1).map((_,j)=>[i,i+j+1])).filter(([a,b])=>venues[a]===venues[b]);
  const proposals=names.map((_,i)=>names.findIndex((_,j)=>i!==j&&venues[i]===venues[j]&&!(decline&&i===4&&j===3)));
  const contacts=pairs.filter(([a,b])=>proposals[a]===b&&proposals[b]===a);
  return {...previous,slot,ledger:[...previous.ledger,{slot,venues,pairs,proposals,contacts}]};
}
export function projection(state){
  const last=state.ledger.at(-1);
  return {model:state.model,slot:state.slot,agents:names.map((name,id)=>({id,name,venue:last?.venues[id]?.startsWith('project-')?'personal time':last?.venues[id]??'ready'})),contacts:structuredClone(last?.contacts??[]),metrics:{eligible:12+Number(state.config.bridge),presence:state.ledger.reduce((n,e)=>n+e.pairs.length,0),conversations:state.ledger.reduce((n,e)=>n+e.contacts.length,0)},events:state.ledger.flatMap(e=>e.contacts.map(([a,b])=>({slot:e.slot,text:names[a]+' and '+names[b]+' talked.'})))};
}
export function replay(config){return step(step(start(config)))}
export function signature(state){return JSON.stringify(state)}
