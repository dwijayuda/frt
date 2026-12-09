import {project,analyst,mutual} from './model.ts';
import type {Perspective,Possibility} from './model.ts';

const art={
 meeting:new URL('../art/scenes/first-meeting.svg',import.meta.url).href,
 alex:new URL('../art/characters/alex-neutral.svg',import.meta.url).href,
 mira:new URL('../art/characters/mira-neutral.svg',import.meta.url).href,
 ren:new URL('../art/characters/ren-curious.svg',import.meta.url).href,
 nara:new URL('../art/characters/nara-neutral.svg',import.meta.url).href
};
const sceneIds=['cover','encounter','predict','alex','mira','analyst','transfer','context','recap'] as const;
type Scene=typeof sceneIds[number];
type Choice='yes'|'no'|'unsure';
type Question='prediction'|'transfer'|'context';
const main=document.querySelector<HTMLElement>('#main')!;
const footer=document.querySelector<HTMLElement>('#navigation')!;
const labels:Record<Scene,string>={cover:'Opening',encounter:'A conversation',predict:'Make a prediction',alex:'Alex’s perspective',mira:'Mira’s perspective',analyst:'Analyst reveal',transfer:'Try another case',context:'A third person',recap:'What we learned'};
const choices:Partial<Record<Question,Choice>>={};
const selections:Partial<Record<'Alex'|'Mira',number>>={};
const storageKey='frt-explorable-c01-v1';
function restore(){
 try{
  const raw=JSON.parse(sessionStorage.getItem(storageKey)||'{}');
  for(const q of ['prediction','transfer','context'] as const) if(['yes','no','unsure'].includes(raw[q])) choices[q]=raw[q];
 }catch{ /* no storage required */ }
}
function persist(){try{sessionStorage.setItem(storageKey,JSON.stringify(choices))}catch{/* storage may be disabled */}}
restore();
function route():Scene{
 const path=location.hash.slice(1);
 if(path==='main')return current;
 const scene=path.replace(/^c01\//,'') as Scene;
 return sceneIds.includes(scene)?scene:'cover';
}
let current:Scene='cover';
function path(scene:Scene){return '#c01/'+scene}
function go(scene:Scene){if(location.hash===path(scene)){render(true);return}location.hash=path(scene)}
function normalize(){if(location.hash!==path(current))history.replaceState(null,'',path(current))}
function stage(scene:Scene,body:string){return '<section class="stage '+(scene==='cover'?'cover':'')+'" aria-labelledby="scene-title" data-scene="'+scene+'">'+body+'</section>'}
function eyebrow(text:string){return '<p class="eyebrow">'+text+'</p>'}
function heading(text:string){return '<h1 id="scene-title" tabindex="-1">'+text+'</h1>'}
function hero(src:string,alt:string){return '<img class="hero" src="'+src+'" alt="'+alt+'">'}
function button(label:string,action:string,primary=false){return '<button type="button" '+(primary?'class="primary" ':'')+'data-action="'+action+'">'+label+'</button>'}
function answers(q:Question,yes:string,no:string){return '<div class="choices" role="group" aria-label="Your answer">'+(['yes','no','unsure'] as const).map(c=>'<button type="button" data-question="'+q+'" data-choice="'+c+'" aria-pressed="'+(choices[q]===c)+'">'+(c==='yes'?yes:c==='no'?no:"I’m unsure")+'</button>').join('')+'</div>'}
function feedback(q:Question){
 const c=choices[q]; if(!c)return '';
 if(q==='prediction')return 'Keep that prediction in mind. Now look at what each person can actually observe in this model.';
 if(q==='transfer')return c==='no'?'Exactly. Knowing your own interest leaves the other person’s interest open.': 'Not necessarily. Both mutual interest and one-sided interest are compatible with that observation.';
 return c==='no'?'Exactly. A friend’s report may be useful, but its truth, source and delivery matter. This model does not represent those mechanisms.':'Not necessarily. A report is not the same thing as the other person’s interest. We would need assumptions about its truth, source and delivery.';
}
function question(q:Question,yes:string,no:string){return answers(q,yes,no)+'<p class="feedback" role="status" id="feedback">'+feedback(q)+'</p>'}
function pair(w:Possibility){
 const a=w.bits.Alex,b=w.bits.Mira;
 return '<div class="pair"><figure><img src="'+art.alex+'" alt=""><figcaption>Alex</figcaption></figure><div class="arrows" aria-hidden="true">'+(a?'→':'⇥')+'<br>'+(b?'←':'⇤')+'</div><figure><img src="'+art.mira+'" alt=""><figcaption>Mira</figcaption></figure></div><p>Alex likes Mira: <strong>'+(a?'yes':'no')+'</strong><br>Mira likes Alex: <strong>'+(b?'yes':'no')+'</strong></p>';
}
function worldCard(w:Possibility,view:Perspective){
 const selected=selections[view.agent]===w.id;
 return '<article class="world-card" '+(selected?'aria-current="true"':'')+'><h2>Possibility '+(view.possible.indexOf(w)+1)+'</h2>'+pair(w)+'<button type="button" data-world="'+w.id+'" aria-pressed="'+selected+'">Explore possibility '+(view.possible.indexOf(w)+1)+'</button></article>';
}
/** Receives projected records only, not the actual hypothetical world. */
function perspective(view:Perspective){
 const other=view.agent==='Alex'?'Mira':'Alex';
 const selected=view.possible.find(w=>w.id===selections[view.agent]);
 return eyebrow('Chapter 1 · '+view.agent+'’s perspective')+heading('What could '+view.agent+' know?')+
 '<p class="story">'+view.agent+' knows they like '+other+'. '+other+'’s interest is not directly observed in this toy model.</p>'+
 '<p class="quiet">Both possibilities fit the observation. We are not assigning probabilities.</p><div class="cards">'+view.possible.map(w=>worldCard(w,view)).join('')+'</div>'+
 '<p class="result" role="status" id="possibility-feedback">'+(selected?'In this possibility, '+(mutual(selected.bits)?'both like each other.':'only one likes the other.')+' '+view.agent+' observes the same own interest in both possibilities.':'Explore either possibility. Both fit '+view.agent+'’s observation.')+'</p>';
}
function sources(){return '<details class="source"><summary>What assumptions? · Sources</summary><p><strong>Formally backed model:</strong> T03, T02 and F01. Each person observes only their own attraction bit. Exactly three worlds are admissible; the world where neither likes the other is excluded by stipulation. No probabilities, message reliability, consent or human prediction follow.</p><p><a href="https://github.com/dwijayuda/frt/blob/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92/FRT/Examples/Epistemic.lean">Lean source — mutual_attraction_without_knowledge</a> · <a href="https://github.com/dwijayuda/frt/blob/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92/docs/THEOREMS.md">Theorem registry</a></p><p>The characters and conversation are authored illustrations. This lesson is not a test of real people or a claim of empirical validation.</p></details>'}
function sceneContent(scene:Scene):string{
 switch(scene){
  case 'cover':return '<div class="cover-content">'+eyebrow('An interactive journey through FRT')+heading('The Science of<br>Relationships')+'<p class="story">Why do we meet, grow together, drift apart, and choose to stay or leave?</p>'+button('Begin →','next',true)+'</div>';
  case 'encounter':return eyebrow('Chapter 1 · The mystery')+heading('A good conversation')+hero(art.meeting,'Alex and Mira smile beside a speech bubble.')+'<p class="story">Alex and Mira meet and enjoy talking. Do their smiles tell us whether they like each other romantically?</p><p>Not by themselves. Let’s imagine a much simpler world.</p><p class="quiet">Fictional illustration — not evidence of attraction.</p>';
  case 'predict':return eyebrow('Chapter 1 · Prediction')+heading('Suppose both like each other.')+hero(art.meeting,'Alex and Mira talking in the fictional opening scene.')+'<p class="story">Must each person know the other likes them?</p><p class="quiet">You are given a hypothetical premise. The characters do not see that premise.</p>'+question('prediction','Yes','Not necessarily');
  case 'alex':return perspective(project('Alex',true));
  case 'mira':return perspective(project('Mira',true));
  case 'analyst':{const a=analyst(0);return eyebrow('Chapter 1 · Analyst view')+heading('Both like each other.')+'<p class="story">Reveal the hypothetical actual world. Their interest is mutual, but each still has an alternative that fits their own observation.</p><div class="world-card"><h2>Hypothetical actual world</h2>'+pair({id:a.h,bits:a.bits})+'</div><div class="verdicts">'+a.views.map(v=>'<p>Does '+v.agent+' know both like each other? <strong>'+(v.knowsMutual?'Yes':'No')+'</strong></p>').join('')+'</div><p class="result">Mutual attraction can exist without either person knowing it. Not knowing is not the same as knowing the opposite.</p>'+(choices.prediction?'<p class="quiet">'+(choices.prediction==='no'?'Your prediction was right: mutual interest does not ensure knowledge.':choices.prediction==='yes'?'Your prediction met a counterexample: both like each other, yet neither knows.':'You were right to leave room for doubt. Both can like each other without knowing it.')+'</p>':'')+sources()}
  case 'transfer':return eyebrow('Chapter 1 · Try it yourself')+heading('A new situation')+'<div class="pair transfer-pair"><figure><img src="'+art.ren+'" alt=""><figcaption>Ren</figcaption></figure><div class="arrows" aria-hidden="true">→<br>?</div><figure><img src="'+art.nara+'" alt=""><figcaption>Nara</figcaption></figure></div>'+'<p class="story">Ren knows they like Nara. Nara might like Ren, or might not. Does Ren’s own interest settle whether attraction is mutual?</p>'+question('transfer','Yes','No');
  case 'context':return eyebrow('Chapter 1 · Beyond the model')+heading('What if a friend tells you?')+'<div class="pair"><figure><img src="'+art.alex+'" alt=""><figcaption>Alex</figcaption></figure><figure><img src="'+art.ren+'" alt=""><figcaption>Ren, a friend</figcaption></figure><figure><img src="'+art.mira+'" alt=""><figcaption>Mira</figcaption></figure></div><p class="story">Ren says, “Mira likes Alex.” Does the report alone guarantee that Alex knows Mira’s interest?</p><p class="quiet">A conceptual extension, not part of the three-world experiment.</p>'+question('context','Yes','Not necessarily');
  case 'recap':return eyebrow('Chapter 1 · Recap')+heading('Three different things.')+'<ul class="recap-list"><li>What someone feels.</li><li>What someone knows.</li><li>What someone freely chooses.</li></ul><p class="story">They need not coincide. Two people can like each other without either knowing the interest goes both ways. This does not establish permission or predict a relationship.</p><p>Friends and circumstances can change what people encounter or learn. That needs a different model.</p>'+button('Play again','reset',true)+sources()+'<p class="later">Chapter 2 is not available yet.</p><p><a href="https://dwijayuda.github.io/frt/worlds/play/">Explore the existing Living Town (advanced)</a></p>';
 }
}
function eligible(s:Scene){return s==='predict'?!!choices.prediction:s==='transfer'?!!choices.transfer:s==='context'?!!choices.context:true}
function render(focus=false){
 main.innerHTML=stage(current,sceneContent(current));
 const index=sceneIds.indexOf(current);
 document.title=labels[current]+' — The Science of Relationships';
 footer.className='footer';
 footer.innerHTML='<nav class="footer-inner" aria-label="Chapter 1 navigation"><button type="button" class="back" data-action="back" '+(index===0?'disabled':'')+'>← Back</button><div class="chapter"><span>Chapter 1 · '+(index+1)+' / '+sceneIds.length+'</span><span class="dots" aria-hidden="true">'+sceneIds.map(s=>'<span class="dot '+(s===current?'current':'')+'"></span>').join('')+'</span><span class="note" style="color:#ddd">'+labels[current]+'</span></div><button type="button" class="next" data-action="next" '+(index===0?'hidden disabled':index===sceneIds.length-1||!eligible(current)?'disabled':'')+'>Next →</button></nav><div class="footer-actions"><button type="button" data-action="reset">Restart chapter</button></div>';
 if(focus){main.querySelector<HTMLElement>('#scene-title')?.focus({preventScroll:true});window.scrollTo(0,0)}
}
function reset(){for(const q of ['prediction','transfer','context'] as const)delete choices[q];delete selections.Alex;delete selections.Mira;persist();go('cover')}
function action(name:string){const idx=sceneIds.indexOf(current);if(name==='reset'){reset();return}if(name==='back'&&idx>0)go(sceneIds[idx-1]);if(name==='next'&&eligible(current)&&idx<sceneIds.length-1)go(sceneIds[idx+1])}
document.addEventListener('click',e=>{
 const target=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button'):null;
 if(!target||target.disabled)return;
 if(target.dataset.action){action(target.dataset.action);return}
 const q=target.dataset.question as Question|undefined;const c=target.dataset.choice as Choice|undefined;
 if(q&&c&&['prediction','transfer','context'].includes(q)&&['yes','no','unsure'].includes(c)){
  choices[q]=c;persist();main.querySelectorAll<HTMLButtonElement>('[data-question]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===c)));
  main.querySelector('#feedback')!.textContent=feedback(q);footer.querySelector<HTMLButtonElement>('[data-action=next]')!.disabled=false;return;
 }
 if(target.dataset.world!==undefined&&(current==='alex'||current==='mira')){
  const a=current==='alex'?'Alex':'Mira';const view=project(a,true);const w=view.possible.find(x=>String(x.id)===target.dataset.world);
  if(!w)return;selections[a]=w.id;
  main.querySelectorAll<HTMLButtonElement>('[data-world]').forEach(b=>{const selected=b.dataset.world===String(w.id);b.setAttribute('aria-pressed',String(selected));if(selected)b.closest('article')?.setAttribute('aria-current','true');else b.closest('article')?.removeAttribute('aria-current')});
  main.querySelector('#possibility-feedback')!.textContent='In this possibility, '+(mutual(w.bits)?'both like each other.':'only one likes the other.')+' '+a+' observes the same own interest in both possibilities.';
 }
});
document.querySelector('.skip')?.addEventListener('click',event=>{event.preventDefault();main.focus()});
window.addEventListener('hashchange',()=>{current=route();normalize();render(true)});
current=route();normalize();render();
