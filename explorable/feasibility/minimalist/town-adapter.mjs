// Experimental public-only Town adapter; no change to existing Town model.
// SPDX-License-Identifier: Apache-2.0
import {townFeed,venues} from '../../../worlds/src/town.ts';
import {publicLocation} from '../../../worlds/src/town-geography.ts';
export function townProjection(world){
 return {model:world.model,slot:world.tick,agents:world.people.map(p=>({id:p.id,name:p.name,venue:world.geography?(world.geography.positions[p.id]?.trip?'Travelling':publicLocation(world.geography,p.id,false)):(p.venue===6?'Private time':venues[p.venue])})),events:townFeed(world,'observer').map(e=>({slot:e.tick,text:e.text})),contacts:[],metrics:null};
}
// contacts and metrics are deliberately unsupported, not inferred from private ties/totals.
