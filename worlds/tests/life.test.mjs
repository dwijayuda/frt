import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLife,lifeStep,person,relation,localEvaluation,autonomous,active,axes,wantsExit,encounterGain} from '../src/life.ts';
const move=(w,kind,actor='mira',target='sol')=>lifeStep(w,{kind,actor,target});
test('effort is costly and a real change does not update another agent’s observations',()=>{
 const w=createLife(),a=move(w,'meet'),b=lifeStep(a,{kind:'develop',actor:'mira',axis:'health'});
 assert.equal(person(b,'mira').quality.health,7);assert.equal(person(b,'mira').time,3);
 assert.equal(person(b,'sol').known.mira.quality.health,6);assert.equal(person(a,'mira').quality.health,6);
 const c=move(b,'meet');assert.equal(person(c,'sol').known.mira.quality.health,7);
 const d=lifeStep(c,{kind:'develop',actor:'mira',axis:'health'});
 assert.throws(()=>lifeStep(d,{kind:'develop',actor:'mira',axis:'health'}),/Insufficient/);
});
test('relationship transitions require reciprocal eligibility, remain monogamous, and exit keeps history',()=>{
 const w=createLife();assert.throws(()=>move(w,'form'),/Meet/);
 const a=move(w,'meet'),b=move(a,'form');assert.equal(relation(b,'mira','sol').phase,'in');assert.equal(active(b,'sol'),true);
 const c=move(b,'support');assert.equal(relation(c,'mira','sol').investment.mira,1);
 const d=move(c,'end','sol','mira');assert.equal(relation(d,'mira','sol').phase,'post');assert.equal(relation(d,'mira','sol').investment.mira,1);
 assert.throws(()=>move(d,'meet'),/closed/);assert.throws(()=>move(d,'form'),/closed/);
});
test('researcher intervention changes attributes, motives and preferences without changing the relationship or memory',()=>{
 const a=move(createLife(),'meet'),p=person(a,'sol');
 const b=lifeStep(a,{kind:'edit',actor:'sol',profile:{...p,values:'B',motive:{...p.motive,family:0}}});
 assert.equal(person(b,'sol').values,'B');assert.equal(person(b,'mira').known.sol.values,'A');
 const c=move(b,'form');assert.deepEqual(relation(c,'mira','sol').declined,['sol']);
 assert.throws(()=>move(c,'form'),/not currently/);assert.throws(()=>move(c,'meet'),/closed/);assert.throws(()=>move(c,'reopen'),/Only/);
 const d=move(c,'reopen','sol','mira');assert.deepEqual(relation(d,'mira','sol').declined,[]);
});
test('autonomous schedule is deterministic and preserves budgets and relationship constraints',()=>{
 function run(){let w=createLife();for(let i=0;i<120;i++){w=autonomous(w);for(const p of w.people){assert.ok(p.time>=0&&p.energy>=0&&p.money>=0);assert.ok(axes.every(a=>p.quality[a]>=0&&p.quality[a]<=10));assert.ok(w.relations.filter(r=>r.phase==='in'&&(r.a===p.id||r.b===p.id)).length<=1);}}return w;}
 assert.deepEqual(run(),run());
});
test('zero preference weights and unknown profiles abstain',()=>{
 const w=move(createLife(),'meet'),p=person(w,'mira');assert.equal(localEvaluation({...p,preference:{health:0,skills:0,resources:0,communication:0,status:0}},'sol').score,null);
 assert.equal(localEvaluation(p,'ren').score,null);
});

test('reflection changes only the actor preference and support refusal closes its own scope',()=>{
 const a=move(createLife(),'meet'),b=move(a,'form'),p=person(b,'sol');
 const c=lifeStep(b,{kind:'reflect',actor:'sol',axis:'health'});
 assert.equal(person(c,'sol').preference.health,p.preference.health+1);
 assert.deepEqual(person(c,'mira'),person(b,'mira'));
 const d=lifeStep(c,{kind:'edit',actor:'sol',profile:{...person(c,'sol'),motive:{...p.motive,autonomy:10,affection:0}}});
 const e=move(d,'support');assert.deepEqual(relation(e,'mira','sol').supportDeclined,['sol']);
 assert.equal(relation(e,'mira','sol').phase,'in');assert.throws(()=>move(e,'support'),/closed/);
 assert.throws(()=>move(e,'reopen-support'),/Only/);
 const f=move(e,'reopen-support','sol','mira');assert.deepEqual(relation(f,'mira','sol').supportDeclined,[]);
});

test('greater qualities cannot overcome a stipulated hard value constraint',()=>{
 const a=move(createLife(),'meet'),p=person(a,'mira');
 const b=lifeStep(a,{kind:'edit',actor:'mira',profile:{...p,values:'B',quality:{health:10,skills:10,resources:10,communication:10,status:10}}});
 const c=move(b,'meet');
 const e=localEvaluation(person(c,'sol'),'mira');
 assert.equal(e.score,10);assert.equal(e.eligible,false);
 const d=move(c,'form');
 assert.equal(relation(d,'mira','sol').phase,'pre');
 assert.deepEqual(relation(d,'mira','sol').declined,['sol']);
});

test('directional interest is distinct from attribute matching',()=>{
 const a=move(createLife(),'meet'),r=relation(a,'mira','sol');
 assert.equal(r.directed.mira.interest,encounterGain('mira','sol'));
 assert.equal(r.directed.sol.interest,encounterGain('sol','mira'));
 assert.notEqual(r.directed.mira.interest,r.directed.sol.interest);
 const p=person(a,'mira');
 const b=lifeStep(a,{kind:'edit',actor:'mira',profile:{...p,quality:{health:10,skills:10,resources:10,communication:10,status:10}}});
 assert.deepEqual(relation(b,'mira','sol').directed,r.directed);
});
test('maintenance updates directed states; commitment and debt cannot prevent exit',()=>{
 const a=move(move(createLife(),'meet'),'form'),b=move(a,'support');
 assert.equal(relation(b,'mira','sol').directed.sol.satisfaction,7);
 assert.equal(relation(b,'mira','sol').directed.mira.satisfaction,6);
 const c=move(b,'renew');assert.equal(relation(c,'mira','sol').directed.mira.commitment,5);
 assert.equal(relation(c,'mira','sol').directed.sol.commitment,4);
 const d=move(c,'end');assert.equal(relation(d,'mira','sol').phase,'post');
 assert.equal(relation(d,'mira','sol').investment.mira,1);
 assert.equal(person(d,'mira').recovery,3);
 const e=lifeStep(lifeStep(d,{kind:'day'}),{kind:'recover',actor:'mira'});
 assert.equal(person(e,'mira').recovery,2);
 assert.equal(relation(e,'mira','sol').phase,'post');
});
test('neglect produces synthetic strain and autonomous unilateral dissolution',()=>{
 let w=move(move(createLife(),'meet'),'form');
 for(let i=0;i<7;i++)w=lifeStep(w,{kind:'day'});
 assert.equal(wantsExit(person(w,'mira'),relation(w,'mira','sol')),true);
 w=autonomous(w);
 assert.equal(relation(w,'mira','sol').phase,'post');
 assert.throws(()=>move(w,'support'),/closed/);
});
test('personal goal revision costs resources and never alters another agent or relationship',()=>{
 const a=createLife(),b=lifeStep(a,{kind:'motive',actor:'mira',motive:'family',delta:1});
 assert.equal(person(b,'mira').motive.family,7);
 assert.equal(person(b,'mira').time,5);
 assert.deepEqual(person(b,'sol'),person(a,'sol'));
 assert.deepEqual(b.relations,a.relations);
 assert.throws(()=>lifeStep(b,{kind:'motive',actor:'mira',motive:'family',delta:2}),/Invalid/);
});

test('tradeoff policy ranks feasible local actions and does not read hidden counterpart data',async()=>{
 const {rankEffort}=await import('../src/life.ts');
 const a=createLife(),before=rankEffort(a,'mira');
 const other=person(a,'sol'),b=lifeStep(a,{kind:'edit',actor:'sol',profile:{...other,quality:{...other.quality,health:0},motive:{...other.motive,autonomy:10}}});
 assert.deepEqual(rankEffort(b,'mira'),before);
 assert.ok(before.length>1);assert.ok(before.every((c,i)=>i===0||before[i-1].score>=c.score));
 for(const c of before)assert.doesNotThrow(()=>lifeStep(a,c.move));
});
test('policy intervention is explicit and autonomous execution uses the top feasible attempt',async()=>{
 const {rankEffort}=await import('../src/life.ts');
 const a=lifeStep(createLife(),{kind:'policy',actor:'mira',policy:'tradeoff'});
 assert.equal(person(a,'sol').policy,'priority');
 const chosen=rankEffort(a,'mira')[0].move,b=autonomous(a);
 const expected=lifeStep({...a,actorIndex:1},chosen);
 assert.deepEqual(b,expected);
 let w=a;
 for(let i=0;i<150;i++){w=autonomous(w);for(const p of w.people)assert.ok(p.time>=0&&p.energy>=0&&p.money>=0);}
 assert.throws(()=>lifeStep(a,{kind:'policy',actor:'mira',policy:'invalid'}),/Unknown/);
});

test('voluntary goal discussion can reveal conflict; repair need not change individual priorities',()=>{
 const a=move(move(createLife(),'meet'),'form');
 const b=move(a,'discuss');
 assert.equal(relation(b,'mira','sol').disagreements,1);
 assert.equal(relation(b,'mira','sol').directed.mira.strain,2);
 assert.equal(relation(b,'mira','sol').directed.sol.satisfaction,4);
 const c=move(b,'repair');
 assert.equal(relation(c,'mira','sol').repairs,1);
 assert.equal(relation(c,'mira','sol').directed.mira.strain,0);
 assert.equal(relation(c,'mira','sol').directed.sol.satisfaction,5);
 assert.deepEqual(person(c,'mira').motive,person(a,'mira').motive);
 assert.deepEqual(person(c,'sol').motive,person(a,'sol').motive);
});
test('declining repair closes only that scope without punishing the recipient',()=>{
 let w=move(move(move(createLife(),'meet'),'form'),'discuss');
 w=lifeStep(w,{kind:'day'});
 const q=person(w,'sol');
 w=lifeStep(w,{kind:'edit',actor:'sol',profile:{...q,motive:{...q.motive,affection:0,autonomy:10}}});
 const old=relation(w,'mira','sol');
 const b=move(w,'repair');
 assert.deepEqual(relation(b,'mira','sol').repairDeclined,['sol']);
 assert.deepEqual(relation(b,'mira','sol').directed,old.directed);
 assert.deepEqual(person(b,'sol'),person(w,'sol'));
 assert.deepEqual(relation(b,'mira','sol').supportDeclined,[]);
 assert.throws(()=>move(b,'repair'),/closed/);
 assert.throws(()=>move(b,'reopen-repair'),/Only/);
 const c=move(b,'reopen-repair','sol','mira');
 assert.deepEqual(relation(c,'mira','sol').repairDeclined,[]);
 const d=move(c,'end');assert.throws(()=>move(d,'repair'),/closed/);
});
