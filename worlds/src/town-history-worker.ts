import {loadChronicle,runChronicle} from './town-chronicle.ts';
import {advanceTownOwned,townLimit} from './town.ts';
import type {Chronicle,RunTarget} from './town-chronicle.ts';
import type {Town} from './town.ts';

type Request={kind:'run';world:Town;target:RunTarget}|{kind:'load';source:string}|{kind:'compare';branches:[Town,Town]}|{kind:'ack'};
export type HistoryReply=
 |{kind:'progress';tick:number}
 |{kind:'transfer'}
 |{kind:'chunk';history:Chronicle}
 |{kind:'done';world:Town;matched:boolean}
 |{kind:'comparison';summary:string}
 |{kind:'error';message:string};

let pending:{world:Town;history:Chronicle;matched?:boolean}|undefined;
let eventOffset=0,checkpointOffset=0;
const CHUNK_EVENTS=4096;
const send=(reply:HistoryReply)=>self.postMessage(reply);

function compareBranches(branches:[Town,Town]):string {
  const baseline=Math.max(...branches.map(world=>world.tick));
  const until=Math.min(baseline+24,...branches.map(world=>townLimit(world.model)));
  if(until<=baseline)return 'The branches have reached the end of the playable calendar.';
  const comparisons=branches.map(world=>{
    while(world.tick<baseline)advanceTownOwned(world);
    const kinds=['formation','separation','growth'];
    const before=kinds.map(kind=>world.totals[kind]??0);
    while(world.tick<until)advanceTownOwned(world);
    return kinds.map((kind,i)=>(world.totals[kind]??0)-before[i]);
  });
  const [a,b]=comparisons;
  return `Slots ${baseline+1}–${until} · active / alternate · ${a[0]} / ${b[0]} formations, ${a[1]} / ${b[1]} separations, ${a[2]} / ${b[2]} development gains.`;
}
/** At most one archive chunk is outstanding. Receiving an ACK yields to the
 * browser event loop between bounded structured clones. No partial result
 * becomes an active branch: the UI commits only after the final message. */
function sendNext(){
  if(!pending)throw Error('No pending archive');
  const {world,history,matched}=pending;
  if(eventOffset<history.events.length||checkpointOffset<history.checkpoints.length){
    const events=history.events.slice(eventOffset,eventOffset+CHUNK_EVENTS);
    const checkpoints=history.checkpoints.slice(checkpointOffset,checkpointOffset+1);
    eventOffset+=events.length;checkpointOffset+=checkpoints.length;
    send({kind:'chunk',history:{events,checkpoints}});
  }else{
    pending=undefined;
    send({kind:'done',world,matched:matched??false});
  }
}
self.onmessage=({data}:MessageEvent<Request>)=>{
  try{
    if(data.kind==='ack'){sendNext();return;}
    if(pending)throw Error('Archive operation already pending');
    if(data.kind==='compare'){send({kind:'comparison',summary:compareBranches(data.branches)});return;}
    eventOffset=checkpointOffset=0;
    pending=data.kind==='load'?loadChronicle(data.source):
      runChronicle(data.world,data.target,tick=>send({kind:'progress',tick}));
    send({kind:'transfer'});
    sendNext();
  }catch(error){
    pending=undefined;
    send({kind:'error',message:error instanceof Error?error.message:'Calendar operation failed'});
  }
};
