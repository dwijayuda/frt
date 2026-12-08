/** C01-E01: restricted finite T03 example, not a psychological model. */
export type World = 0 | 1 | 2;
export type Agent = 'Alex' | 'Mira';
export type Bits = Readonly<Record<Agent, boolean>>;
export type Model = readonly Bits[];
export const agents = ['Alex', 'Mira'] as const;
export const worlds = [0, 1, 2] as const;
// Independent translation of the finite valuation, never imported from the oracle.
export const model: Model = Object.freeze([
  Object.freeze({Alex:true,Mira:true}),
  Object.freeze({Alex:true,Mira:false}),
  Object.freeze({Alex:false,Mira:true})
]);
export function validate(m: Model): void {
  if(m.length!==3 || m.some(w=>!w||agents.some(a=>typeof w[a]!=='boolean'))) throw new Error('Invalid three-world valuation');
}
export function mutual(bits: Bits): boolean { return bits.Alex && bits.Mira; }
export type Possibility = Readonly<{id: World; bits: Bits}>;
export type Perspective = Readonly<{agent:Agent;own:boolean;possible:readonly Possibility[];knowsMutual:boolean;knowsNotMutual:boolean}>;
/** Only the observed bit is supplied to the learner-facing projection. No actual-world ID. */
export function project(agent:Agent, own:boolean, m:Model=model): Perspective {
  validate(m);
  if(!agents.includes(agent)||typeof own!=='boolean') throw new Error('Invalid observation');
  const possible=worlds.filter(h=>m[h][agent]===own).map(id=>({id,bits:{...m[id]}}));
  if(!possible.length) throw new Error('Contradictory observation');
  return {agent,own,possible,knowsMutual:possible.every(w=>mutual(w.bits)),knowsNotMutual:possible.every(w=>!mutual(w.bits))};
}
/** Analyst/test only. F01 evaluates knowledge over admissible observation cells. */
export function observe(agent:Agent,h:World,m:Model=model): boolean {
  validate(m);
  if(!agents.includes(agent)||!worlds.includes(h)) throw new Error('Invalid agent/world');
  return m[h][agent];
}
export function rows(m:Model=model) {
  return agents.flatMap(agent=>worlds.map(h=>{
    const view=project(agent,observe(agent,h,m),m);
    return {agent,h,own:view.own,cell:view.possible.map(w=>w.id),mutual:mutual(m[h]),knowsMutual:view.knowsMutual,knowsNotMutual:view.knowsNotMutual};
  }));
}
export function analyst(h:World) {
  if(!worlds.includes(h)) throw new Error('Invalid analyst world');
  return {h,bits:model[h],mutual:mutual(model[h]),views:agents.map(a=>project(a,observe(a,h)))};
}
