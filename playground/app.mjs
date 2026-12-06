import {latentInterval,pairedRange,pairedCells,trace,decentralized,bayesMass,formationMass,mixtureContrast,reciprocalMass,selectedMass,attributeChoice,anchoredCandidates} from "./models.mjs";
const $=id=>document.getElementById(id);
const value=id=>Number($(id).value);
const write=(id,s)=>{$(id).textContent=String(s)};
const name=b=>b?"Y":"X";
let signals=[];
function updateMechanisms(){
  const a=trace(signals,"learn"),b=trace(signals,"transform"),anchor=$("anchor").checked;
  const prediction=document.querySelector('input[name="prediction"]:checked')?.value;
  const tailA=a.at(-1),tailB=b.at(-1);
  write("learn-state",tailA?"Chosen act: "+name(tailA.choice):"No interactions yet.");
  write("transform-state",tailB?"Chosen act: "+name(tailB.choice):"No interactions yet.");
  for(const [id,row] of [["learn-anchor",tailA],["transform-anchor",tailB]]){
    $(id).hidden=!anchor;
    write(id,"Known-consequence evaluation: "+name(row?.anchor??false));
  }
  document.querySelectorAll("th.anchor-col").forEach(x=>x.hidden=!anchor);
  $("trace").replaceChildren(...signals.map((s,i)=>{
    const tr=document.createElement("tr");
    [i+1,name(s),name(a[i].choice),name(b[i].choice),name(a[i].anchor),name(b[i].anchor)].forEach((v,j)=>{
      const td=document.createElement("td");td.textContent=String(v);if(j>=4)td.hidden=!anchor;tr.append(td);
    });
    return tr;
  }));
  if(!signals.length){write("mechanism-result","Choose a task input to begin.");return}
  const equal=a.every((x,i)=>x.choice===b[i].choice);
  const distinguished=a.some((x,i)=>x.anchor!==b[i].anchor);
  write("mechanism-result",(prediction?(prediction===(equal?"same":"different")?"Your prediction matches. ":"Your prediction did not match. "):"")+
    (equal?"The selected-act histories agree. ":"The selected-act histories differ. ")+
    (anchor?(distinguished?"The additional observation distinguishes the mechanisms.":"The additional observations also agree so far."):"Enable the extra observation to inspect the rival evaluators."));
}
for(const [id,s] of [["signal0",false],["signal1",true]])$(id).addEventListener("click",()=>{signals.push(s);updateMechanisms()});
$("reset").addEventListener("click",()=>{signals=[];updateMechanisms()});
$("anchor").addEventListener("change",updateMechanisms);
document.querySelectorAll('input[name="prediction"]').forEach(x=>x.addEventListener("change",updateMechanisms));
function updateMeasurement(){
  const r=value("observed");for(const id of ["positive","errors"]){$(id).max=String(r);$(id).value=String(Math.min(r,value(id)))}
  const q=value("positive"),e=value("errors"),[lo,hi]=latentInterval(100,r,q,e);
  for(const id of ["observed","positive","errors"])write(id+"-v",value(id));
  write("bounds",lo+"% – "+hi+"%");$("range").style.left=lo+"%";$("range").style.width=(hi-lo)+"%";
  write("bound-explain",(100-r)+" missing reports; "+(hi-lo)+" percentage points of structural uncertainty.");
}
for(const id of ["observed","positive","errors"])$(id).addEventListener("input",updateMeasurement);
function updatePaired(){
  const p=value("p0"),q=value("p1"),range=pairedRange(100,p,q);
  $("overlap").min=String(range.lo);$("overlap").max=String(range.hi);
  $("overlap").value=String(Math.max(range.lo,Math.min(range.hi,value("overlap"))));
  const k=value("overlap"),c=pairedCells(100,p,q,k);
  for(const id of ["p0","p1","overlap"])write(id+"-v",value(id));
  for(const [id,when] of [["dots0",0],["dots1",1]])$(id).replaceChildren(...Array.from({length:100},(_,i)=>{
    const span=document.createElement("span");const yes=when===0?i<p:i<k||(i>=p&&i<p+c.second);
    if(yes)span.className="yes";return span;
  }));
  write("paired-result",c.changed+" of 100 individuals changed");
  write("paired-explain","Net prevalence difference: "+(q-p)+" percentage points. With these margins, possible change counts run from "+range.min+" to "+range.max+" in increments of two (subject to the overlap).");
}
for(const id of ["p0","p1","overlap"])$(id).addEventListener("input",updatePaired);
function updateCoordination(){
  const a=$("share-a").checked,b=$("share-b").checked,result=decentralized(a,b);
  write("see-a",b?"Observes both task bits.":"Observes own task bit only.");
  write("see-b",a?"Observes both task bits.":"Observes own task bit only.");
  write("coord-result",result.successful?"A local policy pair exists":"No guaranteed local policy pair");
  write("coord-explain",result.successful+" of "+result.total+" enumerated deterministic policy pairs succeed in all four worlds. This says nothing about an obligation to disclose or cooperate.");
}
for(const id of ["share-a","share-b"])$(id).addEventListener("change",updateCoordination);
updateMechanisms();updateMeasurement();updatePaired();updateCoordination();


const percent=x=>(100*x).toFixed(2)+"%";
const fraction=w=>w[0]/(w[0]+w[1]);
function updateOrder(){
  const c=value("order-rate"),r=10-c,k=value("order-lag");
  const suffix=Array.from({length:k},(_,i)=>i%2===0);
  const seqs=[[true,false,...suffix],[false,true,...suffix]];
  for(let i=0;i<2;i++){
    const b=fraction(bayesMass(seqs[i])),e=fraction(formationMass(seqs[i],c,r));
    write("order-seq-"+i,seqs[i].map(v=>v?"+":"−").join(" "));
    write("order-belief-"+i,percent(b));write("order-eval-"+i,percent(e));
  }
  write("order-rate-v",percent(c/10));write("order-lag-v",k);
  write("order-result",(100*.8*(c/10)**2*(r/10)**k).toFixed(3)+" percentage points of report contrast");
  const first=.8*(c/10)**2,next=first*r/10;
  write("order-ratio",first>0?"With stationary gain, the two-lag ratio recovers "+percent(1-next/first)+".":"The zero initial contrast makes the ratio undefined.");
}
for(const id of ["order-rate","order-lag"])$(id).addEventListener("input",updateOrder);
function updateMixture(){
  const p=value("mix-a")/10,q=value("mix-b")/10,s=value("mix-share")/10;
  for(const [id,v] of [["mix-a",p],["mix-b",q],["mix-share",s]])write(id+"-v",percent(v));
  const ds=Array.from({length:6},(_,k)=>mixtureContrast(p,q,s,.8,k));
  const inferred=ds[0]>0?1-ds[1]/ds[0]:null;
  const rows=ds.map((d,k)=>{
    const tr=document.createElement("tr");
    [k,percent(d),inferred===null?"—":percent(ds[0]*(1-inferred)**k)].forEach(v=>{
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    });return tr;
  });
  $("mix-table").replaceChildren(...rows);
  write("mix-result","Population mean "+percent(s*p+(1-s)*q)+"; single-rate estimate "+(inferred===null?"undefined":percent(inferred))+".");
  write("mix-gap","Three-lag determinant: "+(ds[0]*ds[2]-ds[1]**2).toFixed(7)+".");
}
for(const id of ["mix-a","mix-b","mix-share"])$(id).addEventListener("input",updateMixture);
let joint=[0,1,0,0],rounds=0,acceptedRounds=0;
function updateJoint(){
  const total=joint.reduce((a,b)=>a+b,0);
  write("joint-rounds",rounds+" offers; "+acceptedRounds+" jointly accepted.");
  for(let i=0;i<4;i++){
    write("joint-v-"+i,percent(joint[i]/total));
    $("joint-bar-"+i).style.width=100*joint[i]/total+"%";
  }
  write("joint-result",percent((joint[0]+joint[3])/total)+" modeled agreement");
  write("joint-a-v",percent(value("joint-a")/10));write("joint-b-v",percent(value("joint-b")/10));
  $("joint-step").disabled=rounds>=6;
}
$("joint-step").addEventListener("click",()=>{
  if(rounds>=6)return;
  const a=value("joint-a"),c=value("joint-b"),accept=[$("joint-accept-a").checked,$("joint-accept-b").checked];
  joint=reciprocalMass(joint,a,10-a,c,10-c,accept);
  rounds++;if(accept.every(Boolean))acceptedRounds++;updateJoint();
});
$("joint-reset").addEventListener("click",()=>{joint=[0,1,0,0];rounds=0;acceptedRounds=0;updateJoint()});
for(const id of ["joint-a","joint-b"])$(id).addEventListener("input",updateJoint);
function updateSelection(){
  const w=[0,0,1,1],a=$("selection-offer-a").checked,b=$("selection-offer-b").checked;
  const chosen=selectedMass(w,[a,b],x=>x,x=>x),n=chosen.reduce((x,y)=>x+y,0);
  write("selection-result",n?"Agreement among selected dyads: "+percent((chosen[0]+chosen[3])/n):"No participating dyads; conditional proportion is undefined.");
}
for(const id of ["selection-offer-a","selection-offer-b"])$(id).addEventListener("change",updateSelection);
updateOrder();updateMixture();updateJoint();updateSelection();

function updateAttributes() {
  const changed = $("attributes-step").getAttribute("aria-pressed") === "true";
  const guaranteed = $("attributes-anchor").checked;
  const factor = changed ? 2 : 1;
  const weightChoice = attributeChoice([factor, 1], [1, 1]);
  const gainChoice = attributeChoice([1, 1], [guaranteed ? 1 : factor, 1]);
  write("attributes-choice-a", weightChoice);
  write("attributes-choice-b", gainChoice);
  write("attributes-result", weightChoice === gainChoice ?
    "Both worlds choose " + weightChoice + "." : "Guaranteed delivery separates the two worlds.");
  const comparisons = [[1, 1, true], [1, 2, false]];
  const extra = $("attributes-extra").value;
  if (extra !== "none") comparisons.push([1, extra === "point" ? 2 : 3, true]);
  const fits = anchoredCandidates(12, comparisons);
  write("attributes-weights", fits.length ?
    "Possible weights for the first outcome: " + fits.join(", ") + " out of 12." :
    "No weight on this grid fits all three choices.");
}
$("attributes-step").addEventListener("click", event => {
  const button = event.currentTarget;
  button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") === "false"));
  updateAttributes();
});
$("attributes-anchor").addEventListener("change", updateAttributes);
$("attributes-extra").addEventListener("change", updateAttributes);
updateAttributes();
