// Reproducible synthetic comparison, not human data. Run with Node >=22.18.
import {createTown,advanceTown,EMOTIONAL_MODEL,SOCIAL_LIFE_MODEL} from '../src/town.ts';
const sum=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
const seeds=[73,74,75,76,77,78,79,80];
const horizon=180;
const scenarios=[['v4-support',EMOTIONAL_MODEL,{affectSupport:true}],['v4-no-support',EMOTIONAL_MODEL,{affectSupport:false}],
  ['v5-control',SOCIAL_LIFE_MODEL,{}],['v5-quiet-choice',SOCIAL_LIFE_MODEL,{lifeChoices:true}],['v5-no-reminder',SOCIAL_LIFE_MODEL,{lossReminders:false}]];
const results=[];
for(const seed of seeds)for(const [label,model,extra] of scenarios){
  let w=createTown({seed,population:32,policy:'mixed',access:'open',adaptation:true,...extra},model);
  for(let i=0;i<horizon;i++)w=advanceTown(w);
  const lives=w.socialLife;
  results.push({seed,label,model,config:w.config,formations:w.totals.formation??0,separations:w.totals.separation??0,renewals:w.totals.renewal??0,
    supportReceived:sum(w.affect,s=>s.supportReceived),meanSadness:sum(w.affect,s=>s.values.sadness)/w.people.length,
    gapSlots:lives?sum(lives,s=>s.gapSlots):null,chosenSolitudeSlots:lives?sum(lives,s=>s.solitudeSlots):null,
    lossMemories:lives?sum(lives,s=>s.losses.length):null,
    meanDirectedLonging:lives?sum(lives,s=>sum(s.losses,m=>m.longing))/Math.max(1,sum(lives,s=>s.losses.length)):null});
}
console.log(JSON.stringify({notice:'Synthetic, fixed parameter hypotheses; matched seeds do not establish real causal effects.',horizon,seeds,results},null,2));
