import {chapters,startStory,storyChoices,chooseStory,nextStory,retryStory,outcome,storyEvidence,choiceExperiment,formationAlternative,reflections} from './story.ts';
import {person,ids} from './life.ts';
import type {Id,World} from './life.ts';
import {names} from './social.ts';
import {socialArt} from './story-art.ts';
import {escape,icon} from './shared/markup.ts';
let story=startStory(),initialStory=story,showAlternative=false;
let reflectionAnswers:Record<number,number>={};
const e=(s:string)=>escape(s.replaceAll('Sol',names[story.target]));
export function beginSocialStory(world:World,target:Id){story=startStory(world,target);initialStory=story;showAlternative=false;reflectionAnswers={};}
const button=(id:string,label:string,detail='',primary=false)=>'<button type="button" class="story-choice '+(primary?'story-primary':'')+'" data-story="'+id+'" data-focus="story-'+id+'"><strong>'+e(label)+'</strong>'+(detail?'<span>'+e(detail)+'</span>':'')+icon('arrow',18)+'</button>';
export function storyCommand(cmd:string){
 if(cmd==='restart'){story=initialStory;showAlternative=false;reflectionAnswers={};return;}
 if(cmd==='next'){story=nextStory(story);showAlternative=false;return;}
 if(cmd==='retry'){story=retryStory(story);showAlternative=false;return;}
 if(cmd==='compare-formation'){formationAlternative(story);showAlternative=true;return;}
 if(cmd.startsWith('reflect:')&&story.finished){const [,i,a]=cmd.split(':');if(reflections[Number(i)]&&[0,1].includes(Number(a)))reflectionAnswers={...reflectionAnswers,[Number(i)]:Number(a)};return;}
 story=chooseStory(story,cmd);
}
function scene(){
 const d=storyEvidence(story),connected=d.meetings>0,phase=d.phase;
 const status=phase==='in'?'In a relationship':phase==='post'?'Relationship ended':connected?'Acquainted':'Getting to know each other';
 return '<div class="story-stage paper-stage"><div class="story-stage-top"><span>YOUR SOCIAL WORLD</span><span>Day '+story.world.day+'</span></div>'+socialArt(story.world,ids,[],story.target)+'<div class="story-stage-bottom"><span>'+e(status)+'</span><span>'+d.meetings+' completed meeting'+(d.meetings===1?'':'s')+'</span></div></div>';
}
function resources(){
 const d=storyEvidence(story);
 return '<div class="story-resources" aria-label="Your resources">'+[['Time',d.resources.time],['Energy',d.resources.energy],['Money',d.resources.money]].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>';
}
function comparison(){
 const d=storyEvidence(story),r=outcome(story);
 if(story.chapter===1||story.chapter===2){
   if(story.chapter===1&&!r)return '';
   return '<div class="story-evidence"><p class="story-kicker">Researcher’s peek · '+e(story.axis)+'</p><div class="story-two"><div><span>Your actual quality</span><strong>'+d.actual+'/10</strong></div><div><span>'+e('Sol’s last observation')+'</span><strong>'+(d.remembered===null?'Unknown':d.remembered+'/10')+'</strong></div></div><p>These are model units, not a human worth or attraction score.</p></div>';
 }
 if(story.chapter===3){
   const x=choiceExperiment(story);
   if(!x)return '<div class="story-evidence"><p class="story-kicker">The observed choice</p><p>Earlier: a fictional participant chose more free time. Now: they choose more workspace.</p><p>Both a change in values and a change in expected delivery could produce that choice. Which can you establish from the observation alone?</p></div>';
   const label=(s:string)=>s.includes('bundle A')?'Workspace':'Free time';
   return '<div class="story-evidence"><p class="story-kicker">Controlled comparison · actual research model</p><table><thead><tr><th scope="col">Hidden mechanism</th><th scope="col">Ordinary choice</th><th scope="col">Guaranteed delivery</th></tr></thead><tbody><tr><th scope="row">Values change</th><td>'+label(x.ordinary[0])+'</td><td>'+label(x.anchored[0])+'</td></tr><tr><th scope="row">Expected delivery changes</th><td>'+label(x.ordinary[1])+'</td><td>'+label(x.anchored[1])+'</td></tr></tbody></table><p>Workspace offers two units; free time offers three. One world doubles the workspace weight, the other doubles expected delivery. Guaranteeing delivery removes only the latter gain.</p></div>';
 }
 if(story.chapter===4&&r){
   if(!showAlternative)return '<div class="story-evidence"><p>Would the same offer succeed with a different requirement?</p>'+button('compare-formation','Try an alternative world','Keep Mira and the offer unchanged; change Sol’s required value category.')+'</div>';
   const x=formationAlternative(story),label=(phase:string)=>phase==='in'?'Accepted':'Declined';
   return '<div class="story-evidence" role="status"><p class="story-kicker">Same offer, different counterpart requirement</p><div class="story-two"><div><span>Original values</span><strong>'+label(x.original)+'</strong></div><div><span>Alternative values</span><strong>'+label(x.alternate)+'</strong></div></div><p>The counterpart’s numerical profile evaluation is unchanged ('+x.originalEvaluation.score!.toFixed(2)+'/10). The alternative introduces a mandatory mismatching value condition. Your actual story remains untouched.</p></div>';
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
 return '<main class="workspace story-workspace" id="workspace" tabindex="-1"><div class="story-ending"><p class="story-kicker">YOUR FIELD NOTES · 7 DISCOVERIES</p><h1 tabindex="-1">Every relationship is a history.</h1><p>You '+(d.phase==='in'?'are continuing a relationship.':d.phase==='post'?'have ended a relationship.':'are living independently.')+' No outcome is a win or loss. What matters is what you understood.</p>'+resources()+'<div class="story-notes">'+chapters.map((c,i)=>'<article><span>'+String(i+1).padStart(2,'0')+'</span><div><h2>'+e(c.principle)+'</h2><p>'+e(story.results[i].lesson)+'</p></div></article>').join('')+'</div>'+reflectionPanel()+'<div class="story-end-links"><a class="story-choice" href="#social" data-route><strong>Return to the social world</strong><span>Restart the social opening or explore another introduced person.</span>'+icon('arrow')+'</a>'+button('restart','Play a different life','Retry this story from its starting world.',true)+'<a class="story-choice" href="#living" data-route><strong>Explore the Living World</strong><span>Five agents, independent decisions and alternative histories.</span>'+icon('arrow')+'</a><a class="story-choice" href="#journey/signal" data-route><strong>Explore the mathematical experiments</strong><span>Investigate the exact models and their assumptions.</span>'+icon('arrow')+'</a></div></div></main>';
}
export function storyPage(){
 if(story.finished)return finish();
 const c=chapters[story.chapter],r=outcome(story),d=storyEvidence(story);
 const lead=story.chapter===5?(d.phase==='in'?'You and Sol have formed a relationship. You each retain your own goals.':'You chose an independent path. Your personal goals still matter.'):story.chapter===6?(d.phase==='in'?'You can continue together, or choose to leave.':'There is no active relationship. Your next choice belongs to you.'):'';
 return '<main id="workspace" class="workspace story-workspace" tabindex="-1"><div class="story-top"><div><p class="story-kicker">A PLAYABLE STORY · FORMAL RELATIONSHIP THEORY</p><div class="story-progress" aria-label="Chapter '+(story.chapter+1)+' of 7">'+chapters.map((x,i)=>'<span class="'+(i<story.chapter?'done':i===story.chapter?'now':'')+'" title="'+e(x.short)+'"></span>').join('')+'</div><p class="story-chapter">Chapter '+(story.chapter+1)+' of 7 · '+e(c.short)+'</p></div><button class="story-reset" type="button" data-story="restart" data-focus="story-restart">Restart story</button></div><h1 tabindex="-1">'+e(c.title)+'</h1><p class="story-intro">'+e(c.intro)+' '+e(lead)+'</p><div class="story-grid"><div class="story-world">'+scene()+resources()+'<p class="story-small">Fictional world · one choice at a time · no relationship success score.</p></div><section class="story-panel" aria-label="Story choices">'+
 (r?'<div class="story-result" role="status" tabindex="-1" data-story-focus><p class="story-kicker">WHAT HAPPENED</p><h2>'+e(r.headline)+'</h2><p>'+e(r.detail)+'</p></div>'+comparison()+'<div class="story-lesson"><p class="story-kicker">WHAT YOU DISCOVERED</p><h3>'+e(c.principle)+'</h3><p>'+e(r.lesson)+'</p><details><summary>Research basis and limits</summary><p>Model reference: '+e(c.ref)+'. '+(story.chapter===3?'The table is computed by the existing two-attribute choice engine.':'This chapter uses the actual Living World transition functions. Numeric weights and behavioral rules are synthetic.')+' <a href="'+(story.chapter===3?'#theory/MA01':'https://github.com/dwijayuda/frt/blob/design/frt-worlds/research/LIVING-WORLD.md')+'" '+(story.chapter===3?'data-route':'')+'>Inspect research</a>.</p></details></div>'+button('next',story.chapter===6?'Finish my story':'Continue the story','',true)+'<button type="button" class="story-retry" data-story="retry" data-focus="story-retry">Try another choice from this chapter</button>':
 '<h2>'+e(c.question)+'</h2>'+comparison()+storyChoices(story).map(x=>button(x.id,x.label,x.detail)).join('')+'<p class="story-small">Your choices affect this fictional history. '+e('Sol is not controlled by you.')+'</p>')+
 '</section></div><p class="story-footer">The game illustrates conditional mathematical principles. It does not diagnose real people or predict romantic outcomes. <a href="#journey/signal" data-route>Open the original experiments</a>.</p></main>';
}
