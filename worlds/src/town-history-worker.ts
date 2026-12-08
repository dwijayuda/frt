import {loadChronicle,runChronicle} from './town-chronicle.ts';
import type {Chronicle,RunTarget} from './town-chronicle.ts';
import type {Town} from './town.ts';

type Request={kind:'run';world:Town;target:RunTarget}|{kind:'load';source:string}|{kind:'ack'};
export type HistoryReply=
 |{kind:'progress';tick:number}
 |{kind:'chunk';history:Chronicle}
 |{kind:'done';world:Town;matched:boolean}
 |{kind:'error';message:string};

let pending:{world:Town;history:Chronicle;matched?:boolean}|undefined;
let eventOffset=0,checkpointOffset=0;
const CHUNK_EVENTS=4096;
const send=(reply:HistoryReply)=>self.postMessage(reply);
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
    eventOffset=checkpointOffset=0;
    pending=data.kind==='load'?loadChronicle(data.source):
      runChronicle(data.world,data.target,tick=>send({kind:'progress',tick}));
    sendNext();
  }catch(error){
    pending=undefined;
    send({kind:'error',message:error instanceof Error?error.message:'Calendar operation failed'});
  }
};
