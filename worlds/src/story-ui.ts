import {chapters,startStory,storyChoices,chooseStory,nextStory,retryStory,outcome,storyEvidence,choiceExperiment,formationAlternative,reflections} from './story.ts';
import {person} from './life.ts';
import {escape,icon} from './view.ts';
let story=startStory(),showAlternative=false;
let reflectionAnswers:Record<number,number>={};
const e=escape;
const button=(id:string,label:string,detail='',primary=false)=>'<button type="button" class="story-choice '+(primary?'story-primary':'')+'" data-story="'+id+'" data-focus="story-'+id+'"><strong>'+e(label)+'</strong>'+(detail?'<span>'+e(detail)+'</span>':'')+icon('arrow',18)+'</button>';
export function storyCommand(cmd:string){
 if(cmd==='restart'){story=startStory();showAlternative=false;reflectionAnswers={};return;}
 if(cmd==='next'){story=nextStory(story);showAlternative=false;return;}
 if(cmd==='retry'){story=retryStory(story);showAlternative=false;return;}
 if(cmd==='compare-formation'){formationAlternative(story);showAlternative=true;return;}
 if(cmd.startsWith('reflect:')&&story.finished){const [,i,a]=cmd.split(':');if(reflections[Number(i)]&&[0,1].includes(Number(a)))reflectionAnswers={...reflectionAnswers,[Number(i)]:Number(a)};return;}
 story=chooseStory(story,cmd);
}
function scene(){
 const d=storyEvidence(story),connected=d.meetings>0,phase=d.phase;
 const status=phase==='in'?'In a relationship':phase==='post'?'Relationship ended':connected?'Acquainted':'Not yet acquainted';
 return '<div class="story-stage"><div class="story-stage-top"><span>NEIGHBORHOOD WORKSHOP</span><span>Day '+story.world.day+'</span></div><svg viewBox="0 0 600 290" aria-hidden="true" focusable="false"><defs><pattern id="story-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#426352" stroke-width=".55"/></pattern></defs><rect width="600" height="290" fill="url(#story-grid)"/><path d="M0 217Q100 197 170 229T380 218T600 231V290H0Z" fill="#254a3c"/><rect x="211" y="25" width="178" height="82" rx="12" fill="#355d48" stroke="#6f8c73"/><path d="M225 46H375M225 65H375M225 84H375" stroke="#74937b" opacity=".35"/><path d="M300 108V225" stroke="#d3c3a2" stroke-width="2" stroke-dasharray="5 8" opacity=".3"/><g transform="translate(43 29)" fill="#74937b"><circle cx="0" cy="0" r="16"/><circle cx="19" cy="11" r="12"/><circle cx="2" cy="23" r="11"/></g><g transform="translate(552 32)" fill="#74937b"><circle cx="0" cy="0" r="17"/><circle cx="-20" cy="13" r="13"/></g>'+
 (connected?'<path d="M192 158 Q300 116 408 158" fill="none" stroke="'+(phase==='in'?'#b9decb':'#e5bd83')+'" stroke-width="'+(phase==='in'?4:2.4)+'" stroke-dasharray="'+(phase==='in'?'none':phase==='post'?'5 10':'3 7')+'"/>':'')+
 '<g transform="translate(160 160)"><circle cy="9" r="37" fill="#0b2119" opacity=".4"/><circle r="35" fill="#b9decb" stroke="#e9f2df" stroke-width="2"/><circle cy="-8" r="10" fill="#214b37"/><path d="M-18 19Q-18 4 0 4T18 19Z" fill="#214b37"/></g><g transform="translate(440 160)"><circle cy="9" r="37" fill="#0b2119" opacity=".4"/><circle r="35" fill="#f7c27d" stroke="#ffe2b1" stroke-width="2"/><circle cy="-8" r="10" fill="#654322"/><path d="M-18 19Q-18 4 0 4T18 19Z" fill="#654322"/></g><text x="160" y="216" text-anchor="middle" fill="#f7f2e6" font-size="18" font-weight="600">Mira · you</text><text x="440" y="216" text-anchor="middle" fill="#f7f2e6" font-size="18" font-weight="600">Sol</text></svg><div class="story-stage-bottom"><span>'+e(status)+'</span><span>'+d.meetings+' completed meeting'+(d.meetings===1?'':'s')+'</span></div></div>';
}
function resources(){
 const d=storyEvidence(story);
 return '<div class="story-resources" aria-label="Your resources">'+[['Time',d.resources.time],['Energy',d.resources.energy],['Money',d.resources.money]].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>';
}
function comparison(){
 const d=storyEvidence(story),r=outcome(story);
 if(story.chapter===1||story.chapter===2){
   if(story.chapter===1&&!r)return '';
   return '<div class="story-evidence"><p class="story-kicker">Researcher’s peek · '+e(story.axis)+'</p><div class="story-two"><div><span>Your actual quality</span><strong>'+d.actual+'/10</strong></div><div><span>Sol’s last observation</span><strong>'+(d.remembered===null?'Unknown':d.remembered+'/10')+'</strong></div></div><p>These are model units, not a human worth or attraction score.</p></div>';
 }
 if(story.chapter===3){
   const x=choiceExperiment(story);
   if(!x)return '<div class="story-evidence"><p class="story-kicker">The observed choice</p><p>Earlier: Sol chose more free time. Now: Sol chooses more workspace.</p><p>Both a change in values and a change in expected delivery could produce that choice. Which can you establish from the observation alone?</p></div>';
   const label=(s:string)=>s.includes('bundle A')?'Workspace':'Free time';
   return '<div class="story-evidence"><p class="story-kicker">Controlled comparison · actual research model</p><table><thead><tr><th scope="col">Hidden mechanism</th><th scope="col">Ordinary choice</th><th scope="col">Guaranteed delivery</th></tr></thead><tbody><tr><th scope="row">Values change</th><td>'+label(x.ordinary[0])+'</td><td>'+label(x.anchored[0])+'</td></tr><tr><th scope="row">Expected delivery changes</th><td>'+label(x.ordinary[1])+'</td><td>'+label(x.anchored[1])+'</td></tr></tbody></table><p>Workspace offers two units; free time offers three. One world doubles the workspace weight, the other doubles expected delivery. Guaranteeing delivery removes only the latter gain.</p></div>';
 }
 if(story.chapter===4&&r){
   if(!showAlternative)return '<div class="story-evidence"><p>Would the same offer succeed with a different requirement?</p>'+button('compare-formation','Try an alternative world','Keep Mira and the offer unchanged; change Sol’s required value category.')+'</div>';
   const x=formationAlternative(story),label=(phase:string)=>phase==='in'?'Accepted':'Declined';
   return '<div class="story-evidence" role="status"><p class="story-kicker">Same offer, different counterpart requirement</p><div class="story-two"><div><span>Original values</span><strong>'+label(x.original)+'</strong></div><div><span>Alternative values</span><strong>'+label(x.alternate)+'</strong></div></div><p>Sol’s numerical profile evaluation is unchanged ('+x.originalEvaluation.score!.toFixed(2)+'/10). Only the required value match changes. Your actual story remains untouched.</p></div>';
 }
 if(story.chapter>=5&&r&&d.phase!=='pre')return '<div class="story-evidence"><p class="story-kicker">Researcher’s peek · Mira’s experience</p><div class="story-three"><div><span>Satisfaction</span><strong>'+d.satisfaction+'</strong></div><div><span>Strain</span><strong>'+d.strain+'</strong></div><div><span>Commitment</span><strong>'+d.commitment+'</strong></div></div><p>Past investment: '+d.invested+' · Recovery load: '+d.recovery+'. These are stipulated toy states, not validated measures.</p></div>';
 return '';
}
function reflectionPanel(){
 return '<section class="story-reflection"><p class="story-kicker">OPTIONAL · CHECK YOUR UNDERSTANDING</p><h2>Could you explain what happened?</h2>'+reflections.map((q,i)=>{
   const a=reflectionAnswers[i];
   return '<div class="story-question"><h3>'+e(q.question)+'</h3>'+q.options.map((o,j)=>'<button type="button" class="story-choice" data-story="reflect:'+i+':'+j+'" data-focus="story-reflect-'+i+'-'+j+'" aria-pressed="'+(a===j)+'"><strong>'+e(o)+'</strong></button>').join('')+(a===undefined?'':'<p role="status"><strong>'+(a===q.correct?'Yes.':'Not necessarily.')+'</strong> '+e(q.explanation)+'</p>')+'</div>';
 }).join('')+'</section>';
}
function finish(){
 const d=storyEvidence(story);
 return '<main class="workspace story-workspace" id="workspace" tabindex="-1"><div class="story-ending"><p class="story-kicker">YOUR FIELD NOTES · 7 DISCOVERIES</p><h1 tabindex="-1">Every relationship is a history.</h1><p>You '+(d.phase==='in'?'are continuing a relationship.':d.phase==='post'?'have ended a relationship.':'are living independently.')+' No outcome is a win or loss. What matters is what you understood.</p>'+resources()+'<div class="story-notes">'+chapters.map((c,i)=>'<article><span>'+String(i+1).padStart(2,'0')+'</span><div><h2>'+e(c.principle)+'</h2><p>'+e(story.results[i].lesson)+'</p></div></article>').join('')+'</div>'+reflectionPanel()+'<div class="story-end-links">'+button('restart','Play a different life','Try a different choice from the beginning.',true)+'<a class="story-choice" href="#living" data-route><strong>Explore the Living World</strong><span>Five agents, independent decisions and alternative histories.</span>'+icon('arrow')+'</a><a class="story-choice" href="#journey/signal" data-route><strong>Explore the mathematical experiments</strong><span>Investigate the exact models and their assumptions.</span>'+icon('arrow')+'</a></div></div></main>';
}
export function storyPage(){
 if(story.finished)return finish();
 const c=chapters[story.chapter],r=outcome(story),d=storyEvidence(story);
 const lead=story.chapter===5?(d.phase==='in'?'You and Sol have formed a relationship. Mira values growth; Sol values security.':'You chose an independent path. Your personal goals still matter.'):story.chapter===6?(d.phase==='in'?'You can continue together, or choose to leave.':'There is no active relationship. Your next choice belongs to you.'):'';
 return '<main id="workspace" class="workspace story-workspace" tabindex="-1"><div class="story-top"><div><p class="story-kicker">A PLAYABLE STORY · FORMAL RELATIONSHIP THEORY</p><div class="story-progress" aria-label="Chapter '+(story.chapter+1)+' of 7">'+chapters.map((x,i)=>'<span class="'+(i<story.chapter?'done':i===story.chapter?'now':'')+'" title="'+e(x.short)+'"></span>').join('')+'</div><p class="story-chapter">Chapter '+(story.chapter+1)+' of 7 · '+e(c.short)+'</p></div><button class="story-reset" type="button" data-story="restart" data-focus="story-restart">Restart story</button></div><h1 tabindex="-1">'+e(c.title)+'</h1><p class="story-intro">'+e(c.intro)+' '+e(lead)+'</p><div class="story-grid"><div class="story-world">'+scene()+resources()+'<p class="story-small">Fictional world · one choice at a time · no relationship success score.</p></div><section class="story-panel" aria-label="Story choices">'+
 (r?'<div class="story-result" role="status" tabindex="-1" data-story-focus><p class="story-kicker">WHAT HAPPENED</p><h2>'+e(r.headline)+'</h2><p>'+e(r.detail)+'</p></div>'+comparison()+'<div class="story-lesson"><p class="story-kicker">WHAT YOU DISCOVERED</p><h3>'+e(c.principle)+'</h3><p>'+e(r.lesson)+'</p><details><summary>Research basis and limits</summary><p>Model reference: '+e(c.ref)+'. '+(story.chapter===3?'The table is computed by the existing two-attribute choice engine.':'This chapter uses the actual Living World transition functions. Numeric weights and behavioral rules are synthetic.')+' <a href="'+(story.chapter===3?'#theory/MA01':'https://github.com/dwijayuda/frt/blob/design/frt-worlds/research/LIVING-WORLD.md')+'" '+(story.chapter===3?'data-route':'')+'>Inspect research</a>.</p></details></div>'+button('next',story.chapter===6?'Finish my story':'Continue the story','',true)+'<button type="button" class="story-retry" data-story="retry" data-focus="story-retry">Try another choice from this chapter</button>':
 '<h2>'+e(c.question)+'</h2>'+comparison()+storyChoices(story).map(x=>button(x.id,x.label,x.detail)).join('')+'<p class="story-small">Your choices affect this fictional history. Sol is not controlled by you.</p>')+
 '</section></div><p class="story-footer">The game illustrates conditional mathematical principles. It does not diagnose real people or predict romantic outcomes. <a href="#journey/signal" data-route>Open the original experiments</a>.</p></main>';
}
