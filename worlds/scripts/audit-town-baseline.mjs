// Diagnostic of the legacy synthetic town; no changes to simulation.
import {createTown, advanceTown, defaults, MODEL, SOCIAL_LIFE_MODEL, venues} from '../src/town.ts';
import {portraitKey, artMaps} from '../src/town-presentation.ts';
const cast={rina:'rina',nadia:'nadia',kaito:'kai',lian:'lian',tessa:'tessa',damar:'damar',vera:'jun',gio:'sora'};
const initial=createTown(defaults);
const residents=initial.people.map(p=>({id:p.id,name:p.name,age:p.age,routine:venues[p.routine],appearance:cast[portraitKey(p.id)]}));
const runs=[];
for(const model of [MODEL,SOCIAL_LIFE_MODEL])for(const seed of [73,74,75,76]){
 let world=createTown({...defaults,seed},model);
 let newMaintenanceRounds=0,crossVenueMaintenance=0,peakTies=0;
 for(let i=0;i<180;i++){
   const next=advanceTown(world);
   for(const [id,e] of Object.entries(next.ties)){
     const prior=world.ties[id];
     // Only continuing active episodes, not renewed episodes or first formation.
     if(prior?.phase==='together'&&e.phase==='together'&&e.rounds>prior.rounds){
       newMaintenanceRounds++;
       if(next.people[e.a].venue!==next.people[e.b].venue)crossVenueMaintenance++;
     }
   }
   peakTies=Math.max(peakTies,Object.keys(next.ties).length);
   world=next;
 }
 runs.push({seed,model,ticks:world.tick,newMaintenanceRounds,crossVenueMaintenance,peakTies,retainedEvents:world.events.length,ageUnchanged:world.people.every(p=>p.age===createTown({...defaults,seed},model).people[p.id].age),totals:world.totals});
}
console.log(JSON.stringify({notice:'Synthetic diagnostic, not observed human data. Cross-venue maintenance is a count of unmodeled interaction channel, not proof of physical impossibility if a remote interaction had been intended.',defaultSeed:defaults.seed,residents,studyAge30Plus:residents.filter(p=>p.routine==='University'&&p.age>=30).length,artworkCount:new Set(residents.map(p=>p.appearance)).size,mapPresets:Object.keys(artMaps),runs},null,2));
