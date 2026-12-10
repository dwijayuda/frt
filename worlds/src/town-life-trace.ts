import { practiceResponse } from './practice-transfer.ts';
import type { LifeCourse } from './town-generations.ts';

/** CF: only a feasible, offered binary choice yields a threshold constraint. */
export function careConstraints(rows: readonly { cost: number; feasible: boolean; offered: boolean; accepted?: boolean }[]) {
  let lower = 0, upper = 4;
  for (const row of rows) {
    if (!row.feasible || !row.offered || row.accepted === undefined) continue;
    if (row.accepted) lower = Math.max(lower,row.cost);
    else upper = Math.min(upper,row.cost);
  }
  return {lower,upper,consistent:lower<=upper};
}

/** PA: preserve the stated comparisons, including cycles; there is no universal ranking. */
export function priorityCycle(edges: readonly (readonly [string,string])[]) {
  const pending = new Set(edges.flat());
  while (pending.size) {
    const unopposed = [...pending].filter(candidate => !edges.some(([a,b])=>b===candidate&&pending.has(a)));
    if (!unopposed.length) return true;
    for (const item of unopposed) pending.delete(item);
  }
  return false;
}

/** FC: both independent opportunities can exist without a jointly feasible schedule. */
export function projectProfiles(options: readonly [boolean,boolean], windows: number) {
  return ['00','10','01','11'].filter(profile => [...profile].filter(bit=>bit==='1').length<=windows &&
    [...profile].every((bit,index)=>bit==='0'||options[index]));
}

/** LT/AG/PC: distinguish the remembered proposal, present authorization, and owned capacity. */
export function courseTrace(life: LifeCourse, resident: number) {
  const career=life.careers.find(value=>value.id===resident);
  if(!career)return;
  const request={recipient:2,cue:1,request:4,credited:false};
  const remembered=practiceResponse('request',career.lessons,request,()=>true);
  const allowed=career.scope;
  const independent=career.skills.includes('editing')&&career.skills.includes('layout');
  return {
    proposed:remembered,result:allowed?remembered:null,scope:allowed,independent,
    projects:projectProfiles([remembered!==null&&allowed,independent],1),
  };
}
