import './style.css';
import {learnRoute,fresh,maximum,moment} from './learn';
import type {Session} from './learn';
import {lessons} from './lessons';
import {icon,escapeHtml} from './ui';
import {decodeReplay} from './engine/dyad';
import type {Choice} from './engine/dyad';
import {activeRules,preferredAction,sandboxDefault,sandboxReplay} from './engine/sandbox';
import type {Rule,SandboxAction,SandboxCommand,SandboxConfig} from './engine/sandbox';
import {laboratoryData,laboratoryView,sandboxView,theoryView} from './secondary';
import type {LabView,SandboxView} from './secondary';

const root = document.querySelector<HTMLDivElement>('#app')!;
const mainTabs = [['learn','Learn'],['sandbox','Sandbox'],['laboratory','Laboratory'],['theory','Theory']] as const;
type Section = typeof mainTabs[number][0];
const sessions = new Map<string,Session>();
const done = new Set<string>();
let playback: number | undefined;
let sandboxTimer: number | undefined;
let error = '';
let selectedTheory = lessons[0].id;
let theoryLens = 'intuitive';
let selfCheck: string | null = null;

const sandbox: SandboxView = {config:sandboxDefault,commands:[],index:0,selected:0,privateView:false,playing:false};
const lab: LabView = {flip:1,horizon:2,anchor:false,policy:'feedback',seed:31,samples:120,batch:false,sweep:false};
function locationState() {
  const [tab,id] = location.hash.slice(1).split('/');
  const section = (mainTabs.some(([k])=>k===tab) ? tab : 'learn') as Section;
  const lesson = lessons.find(l=>l.id===id) ?? lessons[0];
  if (!sessions.has(lesson.id)) sessions.set(lesson.id,fresh());
  return {section,lesson,session:sessions.get(lesson.id)!};
}

function header(section: Section) {
  return `<header class="app-header">
    <a class="brand" href="#learn">
      <span class="brand-symbol">${icon('mark',25)}</span><span><strong>FRT Playground</strong><small>An atlas of interpersonal knowledge</small></span></a>
    <nav class="top-nav" aria-label="Main navigation">${mainTabs.map(([key,label])=>
      `<a href="#${key}" ${section===key?'aria-current="page"':''}>${icon(key,17)}${label}</a>`).join('')}</nav>
    <a class="header-note" href="#theory">${icon('help',17)} Method &amp; limits</a>
  </header>`;
}

function render(restore?: HTMLElement) {
  const {section,lesson,session} = locationState();
  const view = section === 'learn' ? learnRoute(lesson,session,done,playback !== undefined)
    : section === 'sandbox' ? sandboxView(sandbox)
    : section === 'laboratory' ? laboratoryView(lab) : theoryView(selectedTheory,theoryLens,selfCheck);
  const open = restore ? [...root.querySelectorAll('details[open] summary')].map(s=>s.textContent) : [];
  const drafts = restore ? [...root.querySelectorAll<HTMLTextAreaElement>('textarea[id]')].map(x=>[x.id,x.value] as const) : [];
  root.innerHTML = header(section) + (error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : '') + view;
  root.querySelectorAll('details').forEach(details=>{
    if(open.includes(details.querySelector('summary')?.textContent ?? ''))details.open=true;
  });
  for(const [id,draft] of drafts){
    const textarea=document.getElementById(id);
    if(textarea instanceof HTMLTextAreaElement)textarea.value=draft;
  }
  if (restore) {
    const d = restore.dataset;
    const selector = d.action ? `[data-action="${CSS.escape(d.action)}"]`
      : d.field ? `[data-field="${CSS.escape(d.field)}"][data-value="${CSS.escape(d.value??'')}"]`
      : d.input ? `[data-input="${CSS.escape(d.input)}"]${restore instanceof HTMLInputElement && restore.type==='radio' ? `[value="${CSS.escape(restore.value)}"]` : ''}` : null;
    const replacement = selector ? root.querySelector<HTMLElement>(selector) : null;
    if (replacement && !replacement.hasAttribute('disabled')) replacement.focus({preventScroll:true});
  }
}

function stopLesson() {
  if (playback!==undefined) clearInterval(playback);
  playback=undefined;
}

function stopNetwork() {
  if(sandboxTimer!==undefined)clearInterval(sandboxTimer);
  sandboxTimer=undefined;
  sandbox.playing=false;
}

function addWorld(s: Session, patch: Partial<ReturnType<typeof moment>>) {
  s.worlds = [...s.worlds.slice(0,s.cursor+1),{...moment(s),...patch}];
  s.cursor=s.worlds.length-1;
}

function addDyad(s: Session,value: Choice) {
  s.choices=[...s.choices.slice(0,s.cursor),value];
  s.cursor=s.choices.length;
}

function addOrder(s: Session,value: 'toggle'|'set') {
  s.order=[...s.order.slice(0,s.cursor),value];
  s.cursor=s.order.length;
}

function addNetwork(cmd: SandboxCommand) {
  if (sandbox.index>=200) {stopNetwork(); error='The 200-step limit has been reached. Export or reset the network.';return;}
  sandbox.commands=[...sandbox.commands.slice(0,sandbox.index),cmd];
  sandbox.index=sandbox.commands.length;
}

function autoRound() {
  const network=sandboxReplay(sandbox.config,sandbox.commands.slice(0,sandbox.index));
  if (sandbox.index+network.actors.length>200) {stopNetwork();error='The history is full. Export it or reset the network.';return;}
  const active=network.actors.filter(a=>a.active);
  if(!active.length){stopNetwork();error='No active agents remain.';return;}
  active.forEach(a=>addNetwork({kind:'turn',id:a.id,action:preferredAction(a.rule)}));
}

function file(name: string,data: unknown) {
  const resource=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=resource; link.download=name; document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(resource),5000);
}

const sandboxActions = ['share','reflect','wait','refuse','exit'] as const;
function parseNetwork(text: string): {config:SandboxConfig; commands:SandboxCommand[]} {
  const data = JSON.parse(text) as {config?:SandboxConfig;commands?:SandboxCommand[]} | null;
  if (!data?.config || !Array.isArray(data.commands)) throw new Error('Expected a versioned network configuration and recorded commands.');
  for(const command of data.commands){
    if(!command || !(command.kind==='resize'
      ? command.change===1||command.change===-1
      : Number.isInteger(command.id)&&command.id>=0&&command.id<6&&
        (command.kind==='rule' ? activeRules.includes(command.rule) :
          command.kind==='turn'&&sandboxActions.includes(command.action)))) throw new Error('Network replay contains an unrecognized command.');
  }
  sandboxReplay(data.config,data.commands);
  return {config:data.config,commands:data.commands};
}

function action(button: HTMLElement) {
  const {lesson,session:s}=locationState();
  const {action:key,field,value=''}=button.dataset;
  if(field==='viewer') s.viewer = value==='0' ? 0 : 1;
  if(field==='lens') s.lens=value;
  if(field==='world') {stopLesson(); addWorld(s,{world:Number(value)}); s.observeTruth=true;}
  if(field==='evidence') {
    stopLesson();
    if(value==='private'||value==='disclosed'||value==='forgotten')addWorld(s,{evidence:value});
  }
  if(field==='comparison')s.comparison=value;
  if(field==='mode')s.mode=value;
  if(field==='dyad'){stopLesson();addDyad(s,value==='policy'?'policy':value==='true');}
  if(field==='order'){stopLesson();addOrder(s,value==='set'?'set':'toggle');}
  if(field==='theory-node')selectedTheory=value;
  if(field==='theory-lens')theoryLens=value;
  if(field==='self-check')selfCheck=value;
  if(field==='agent')sandbox.selected=Number(value);
  if(field==='resize'){stopNetwork(); addNetwork({kind:'resize',change:value==='1'?1:-1});}
  if(field==='sandbox-action'){stopNetwork();addNetwork({kind:'turn',id:sandbox.selected,action:value as SandboxAction});}
  switch(key){
    case 'predict':
    case 'skip':
      s.revealed=true;done.add(lesson.id);
      if(lesson.id==='mechanisms'&&!s.choices.length&&key==='predict')addDyad(s,true);
      break;
    case 'redo': s.revealed=false;s.prediction=null;done.delete(lesson.id);break;
    case 'back': stopLesson(); s.cursor=Math.max(0,s.cursor-1);break;
    case 'next': stopLesson(); s.cursor=Math.min(maximum(lesson.id,s),s.cursor+1);break;
    case 'reset': stopLesson(); sessions.set(lesson.id,fresh()); done.delete(lesson.id); break;
    case 'reverse': {
      stopLesson();
      const used=s.order.slice(0,s.cursor);
      s.order=used.length>1?used.reverse():['toggle','set'];
      s.cursor=s.order.length;break;
    }
    case 'play':
      if(playback!==undefined){stopLesson();break;}
      s.cursor=0;
      playback=window.setInterval(()=>{
        s.cursor++;
        if(s.cursor>=maximum(lesson.id,s))stopLesson();
        render();
      },s.speed);break;
    case 'export-dyad': file('frt-mechanism-replay.json',{config:s.config,choices:s.choices.slice(0,s.cursor)});break;
    case 'import-dyad': {
      const value=root.querySelector<HTMLTextAreaElement>('#dyad-import')?.value??'';
      const incoming=decodeReplay(JSON.parse(value));
      stopLesson();s.config=incoming.config;s.choices=incoming.choices;s.cursor=s.choices.length;break;
    }
    case 'sandbox-round': stopNetwork();autoRound();break;
    case 'sandbox-back': stopNetwork();sandbox.index=Math.max(0,sandbox.index-1);break;
    case 'sandbox-next': stopNetwork();sandbox.index=Math.min(sandbox.commands.length,sandbox.index+1);break;
    case 'sandbox-reset': stopNetwork();sandbox.commands=[];sandbox.index=0;sandbox.selected=0;break;
    case 'sandbox-play':
      if(sandbox.playing){stopNetwork();break;}
      sandbox.playing=true;
      sandboxTimer=window.setInterval(()=>{autoRound();render();},750);
      break;
    case 'export-sandbox':file('frt-network-replay.json',{config:sandbox.config,commands:sandbox.commands.slice(0,sandbox.index)});break;
    case 'import-sandbox': {
      const incoming=parseNetwork(root.querySelector<HTMLTextAreaElement>('#screen-import')?.value??'');
      stopNetwork();sandbox.config=incoming.config;sandbox.commands=incoming.commands;sandbox.index=sandbox.commands.length;sandbox.selected=0;break;
    }
    case 'lab-batch':lab.batch=true;break;
    case 'lab-sweep':lab.sweep=!lab.sweep;break;
    case 'export-lab':{
      const {laws,sampled,sweep}=laboratoryData(lab);
      file('frt-experiment.json',{version:1,configuration:lab, laws:laws.map(l=>({total:l.total.toString(),
        weights:Object.fromEntries([...l.masses].map(([key,n])=>[key,n.toString()]))})),
        seededPositiveCounts:sampled,sweep});break;
    }
  }
  if(field==='resize'||key==='sandbox-back'||key==='sandbox-next')sandbox.selected=Math.min(sandbox.selected,sandboxReplay(sandbox.config,sandbox.commands.slice(0,sandbox.index)).actors.length-1);
}

function integer(input: HTMLInputElement | HTMLSelectElement,min:number,max:number) {
  const n=Number(input.value);
  if(input.value===''||!Number.isInteger(n)||n<min||n>max)throw new Error(`Enter a whole number from ${min.toLocaleString()} to ${max.toLocaleString()}.`);
  return n;
}

root.addEventListener('click',event=>{
  const clicked=(event.target as Element).closest<HTMLElement>('[data-field],[data-action]');
  if(!clicked)return;
  error='';
  try{action(clicked);}catch(err){error=err instanceof Error?err.message:'This action could not be completed.';}
  render(clicked);
});

root.addEventListener('change',event=>{
  const input=event.target as HTMLInputElement|HTMLSelectElement;
  if(!input.dataset.input)return;
  const {session:s}=locationState();
  const checked=input instanceof HTMLInputElement&&input.checked;
  error='';
  try{
    switch(input.dataset.input){
      case 'observeTruth':s.observeTruth=checked;break;
      case 'prediction':s.prediction=Number(input.value);break;
      case 'seed':s.config={...s.config,seed:integer(input,0,0xffffffff)};break;
      case 'flip':s.config={...s.config,flip:integer(input,0,10)};break;
      case 'anchor':s.config={...s.config,anchor:checked};break;
      case 'policy':s.config={...s.config,policy:input.value==='feedback'?'feedback':'positive'};break;
      case 'q':s.q=integer(input,0,11);break;
      case 'budget':s.budget=integer(input,0,10);break;
      case 'mode':s.mode=input.value;break;
      case 'speed':s.speed=Number(input.value);stopLesson();break;
      case 'privateView':sandbox.privateView=checked;break;
      case 'sandbox-seed':sandbox.config={...sandbox.config,seed:integer(input,0,0xffffffff)};break;
      case 'sandbox-reliability':sandbox.config={...sandbox.config,reliability:integer(input,0,10)};break;
      case 'sandbox-rule':addNetwork({kind:'rule',id:sandbox.selected,rule:input.value as Rule});break;
      case 'lab-seed':lab.seed=integer(input,0,0xffffffff);lab.batch=false;break;
      case 'lab-horizon':lab.horizon=integer(input,1,4);lab.batch=false;break;
      case 'lab-flip':lab.flip=integer(input,0,10);lab.batch=false;break;
      case 'lab-samples':lab.samples=integer(input,1,500);lab.batch=false;break;
      case 'lab-anchor':lab.anchor=checked;lab.batch=false;break;
      case 'lab-policy':lab.policy=input.value==='feedback'?'feedback':'positive';lab.batch=false;break;
    }
  } catch(err){error=err instanceof Error?err.message:'Invalid value.';}
  render(input);
});

window.addEventListener('hashchange',()=>{
  if(location.hash==='#main-content')return;
  stopLesson();stopNetwork();error='';render();
  root.querySelector<HTMLElement>('main')?.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
});
render();
