import {contexts,setting,names,startSocial,socialContext,socialRound,peers,socialChoices,followSocial,finishSocial} from './social.ts';
import type {Context,SocialAction} from './social.ts';
import {person,relation,ids} from './life.ts';
import type {Id} from './life.ts';
import {socialArt,positions} from './story-art.ts';
import {beginSocialStory} from './story-ui.ts';
import {escape,icon} from './shared/markup.ts';
let s=startSocial();
const e=escape;
const button=(cmd:string,label:string,detail:string,disabled=false)=>'<button class="story-choice" type="button" data-social="'+cmd+'" data-focus="social-'+cmd+'"'+(disabled?' disabled':'')+'><strong>'+e(label)+'</strong><span>'+e(detail)+'</span>'+icon('arrow')+'</button>';
export function socialCommand(cmd:string):boolean{
 if(cmd==='restart'){s=startSocial();return false;}
 if(cmd==='finish'){s=finishSocial(s);return false;}
 if(cmd.startsWith('context:')){s=socialContext(s,cmd.slice(8) as Context);return false;}
 if(cmd.startsWith('follow:')){const id=cmd.slice(7) as Id;beginSocialStory(followSocial(s,id),id);return true;}
 s=socialRound(s,cmd as SocialAction);return false;
}
function boardTargets(op:Id[],enabled:boolean){
 return enabled?op.map(id=>{
   const [x,y]=positions[id];
   return '<button class="social-piece-action" style="--px:'+(100*x/600)+'%;--py:'+(100*y/370)+'%" type="button" data-social="'+id+'" data-focus="board-'+id+'" aria-label="Introduce yourself to '+names[id]+' on the board"><span>+</span></button>';
 }).join(''):'';
}
export function socialPage(){
 const p=person(s.world,'mira'),op=peers(s),eligible=socialChoices(s),done=s.round>=3;
 const content=s.finished?'<h2>A life of your own.</h2><p>You had '+ids.filter(id=>id!=='mira'&&relation(s.world,'mira',id).introductions>0).length+' social acquaintances in this session. You chose not to pursue a relationship. Social life is valuable without romance.</p>'+button('restart','Try a different social world','Explore another set of opportunities.'):done?
 '<h2>Who would you like to know better?</h2><p>You can choose someone you introduced yourself to who is publicly open to dating. This is an invitation to explore, not a promise of acceptance.</p>'+eligible.map(id=>button('follow:'+id,'Get to know '+names[id],'Carry this world, resources and contacts into the relationship story.')).join('')+(!eligible.length?'<p>No dating opportunity is established from your introductions. You can restart or finish independently.</p>':'')+button('finish','Continue my own life','A relationship is not required.'):
 '<h2>Where will you spend this turn?</h2><div class="social-contexts" role="group" aria-label="Social setting">'+contexts.map(c=>'<button type="button" data-social="context:'+c+'" data-focus="social-context-'+c+'" aria-pressed="'+(s.context===c)+'">'+setting[c].title+'</button>').join('')+'</div><p>'+e(setting[s.context].detail)+'</p><p class="social-opportunities">'+op.length+' people in reach. '+e(op.map(id=>names[id]).join(', '))+'.</p><h3>What will you do?</h3>'+op.map(id=>button(id,setting[s.context].verb+' to '+names[id],'Costs 1 time and 1 energy.',p.time<1||p.energy<1)).join('')+button('work','Work on my own goals','Gain 3 money; spend 2 time and 2 energy.',p.time<2||p.energy<2)+button('rest','Rest','Spend 1 time; recover energy.',p.time<1)+button('observe','Watch the group','Other people still interact independently.');
 const latest=s.events.slice(-2);
 return '<main id="workspace" tabindex="-1" class="workspace story-workspace social-workspace"><div class="story-top"><div><p class="story-kicker">BEFORE THE RELATIONSHIP · THE SOCIAL WORLD</p><p class="story-chapter">Round '+Math.min(s.round+1,3)+' of 3</p></div><button class="story-reset" type="button" data-social="restart" data-focus="social-restart">Restart</button></div><h1 tabindex="-1">Nobody starts with a partner.</h1><p class="story-intro">You are Mira. Four other adults have lives and choices of their own. Where you spend time changes who you can meet. Let’s see how your social world develops.</p><div class="story-grid"><div class="story-world"><div class="story-stage paper-stage"><div class="story-stage-top"><span>'+e(setting[s.context].title.toUpperCase())+'</span><span>Round '+s.round+' / 3</span></div><div class="social-board">'+socialArt(s.world,setting[s.context].members,s.lastEdges)+boardTargets(op,!done&&!s.finished&&p.time>=1&&p.energy>=1)+'</div><div class="story-stage-bottom"><span>Lines: completed introductions or meetings</span><span>Faded: outside this setting</span></div></div><div class="story-resources" aria-label="Your resources">'+[['Time',p.time],['Energy',p.energy],['Money',p.money]].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div><div class="social-events" role="status" aria-label="Latest events">'+(latest.length?latest.map(x=>'<p>'+e(x)+'</p>').join(''):'<p>Choose a setting, then click a character or choose an action.</p>')+'</div><p class="story-small">An introduction is not attraction, consent to dating, or a relationship. Other agents make one separate choice each round.</p></div><section class="story-panel" aria-label="Social choices">'+content+'</section></div><section class="story-lesson social-discovery"><p class="story-kicker">WHAT THIS WORLD SHOWS</p><h2>Opportunity comes before choice.</h2><p>Same people, different settings, different opportunities. Your social graph depends on where you go and what others choose, not just on preferences. The three-round schedule and contact rules are synthetic.</p><details><summary>Research foundations</summary><p>Feld’s focus theory (1981), relationship initiation research, and Couple Simulation (2021) motivate a contextual multi-agent model. <a href="https://github.com/dwijayuda/frt/blob/design/frt-worlds/docs/FRT-WORLDS-SOCIAL.md">Read assumptions and sources</a>.</p></details></section><p class="story-footer"><a href="#story" data-route>Open the two-person tutorial directly</a> · <a href="#journey/signal" data-route>Explore mathematical models</a></p></main>';
}
