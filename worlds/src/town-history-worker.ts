import {loadChronicle,runChronicle} from './town-chronicle.ts';
import {drainChronicle} from './town-history-transfer.ts';
import {advanceTownOwned} from './town.ts';
import {compareTownBranches} from './features/town/branches.ts';
import type {BranchComparison} from './features/town/branches.ts';
import type {Chronicle,RunTarget} from './town-chronicle.ts';
import type {Town} from './town.ts';
import {comparePublicMeetings} from './town-inquiry.ts';
import type {InquiryRequest,InquiryResult} from './town-inquiry.ts';

type Request={kind:'run';world:Town;target:RunTarget}|{kind:'load';source:string}|{kind:'compare';branches:[Town,Town]}|
  ({kind:'inquiry'}&InquiryRequest)|{kind:'ack'};
export type HistoryReply=
 |{kind:'progress';tick:number}
 |{kind:'transfer'}
 |{kind:'chunk';history:Chronicle}
 |{kind:'done';world:Town;matched:boolean}
 |{kind:'comparison';result:BranchComparison}
 |{kind:'inquiry';result:InquiryResult}
 |{kind:'error';message:string};

let pending:{world:Town;drain:ReturnType<typeof drainChronicle>;matched?:boolean}|undefined;
const send=(reply:HistoryReply)=>self.postMessage(reply);

/** At most one archive chunk is outstanding. Receiving an ACK yields to the
 * browser event loop between bounded structured clones. No partial result
 * becomes an active branch: the UI commits only after the final message. */
function sendNext(){
  if(!pending)throw Error('No pending archive');
  const {world,drain,matched}=pending;
  const history=drain.next();
  if(history){
    send({kind:'chunk',history});
  }else{
    pending=undefined;
    send({kind:'done',world,matched:matched??false});
  }
}
self.onmessage=({data}:MessageEvent<Request>)=>{
  try{
    if(data.kind==='ack'){sendNext();return;}
    if(pending)throw Error('Archive operation already pending');
    if(data.kind==='compare'){send({kind:'comparison',result:compareTownBranches(data.branches,advanceTownOwned)});return;}
    if(data.kind==='inquiry'){send({kind:'inquiry',result:comparePublicMeetings(data)});return;}
    const result=data.kind==='load'?loadChronicle(data.source):
      runChronicle(data.world,data.target,tick=>send({kind:'progress',tick}));
    pending={world:result.world,drain:drainChronicle(result.history),
      matched:'matched' in result ? result.matched as boolean : false};
    send({kind:'transfer'});
    sendNext();
  }catch(error){
    pending=undefined;
    send({kind:'error',message:error instanceof Error?error.message:'Calendar operation failed'});
  }
};
