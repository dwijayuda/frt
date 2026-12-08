import {loadChronicle,runChronicle} from './town-chronicle.ts';
import type {RunTarget} from './town-chronicle.ts';
import type {Town} from './town.ts';

type Request={kind:'run';world:Town;target:RunTarget}|{kind:'load';source:string};
self.onmessage=({data}:MessageEvent<Request>)=>{
  try{
    const result=data.kind==='load'?loadChronicle(data.source):
      runChronicle(data.world,data.target,tick=>self.postMessage({kind:'progress',tick}));
    self.postMessage({kind:'done',...result});
  }catch(error){
    self.postMessage({kind:'error',message:error instanceof Error?error.message:'Calendar operation failed'});
  }
};
