import {latentInterval,pairedRange,pairedCells,trace,decentralized} from "./models.mjs";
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
