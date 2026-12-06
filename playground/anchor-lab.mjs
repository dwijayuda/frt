import {anchorResult,ratio,fraction} from "./anchor-model.mjs";
const $=id=>document.getElementById(id);
const pct=v=>(100*ratio(v)).toFixed(2).replace(/\.?0+$/,"")+"%";
const fmt=v=>ratio(v).toFixed(3).replace(/\.?0+$/,"");
function update(){
  const q=Number($("anchor-accuracy").value),h=Number($("anchor-horizon").value),enabled=$("anchor-enabled").checked;
  const {error,tv}=anchorResult(q,h,enabled);
  $("anchor-accuracy-value").textContent=q+"%";
  $("anchor-horizon-value").textContent=h+" rounds";
  $("anchor-error").textContent=pct(error);
  $("anchor-fraction").textContent="Exact: "+fraction(error);
  $("anchor-tv").textContent=fmt(tv);
  $("anchor-explanation").textContent=!enabled||q===50?"Ordinary observations cannot distinguish these rivals. The minimum error stays at chance.":h<2?"One round is not enough: the hidden state must first have an opportunity to change.":"The anchor distinguishes these specified mechanisms statistically. More reliable independent evidence can lower error; it does not establish what real people feel.";
  $("anchor-chart").replaceChildren(...Array.from({length:9},(_,i)=>{
    const r=anchorResult(q,i,enabled),row=document.createElement("div"),label=document.createElement("span"),track=document.createElement("span"),fill=document.createElement("i"),value=document.createElement("span");
    row.className="anchor-chart-row"+(i===h?" selected":"");label.textContent="H"+i;track.className="anchor-track";fill.style.width=100*ratio(r.tv)+"%";track.append(fill);value.textContent=fmt(r.tv);row.append(label,track,value);return row;
  }));
  $("anchor-table").replaceChildren(...Array.from({length:9},(_,i)=>{
    const r=anchorResult(q,i,enabled),row=document.createElement("tr");
    for(const v of [i,fraction(r.tv),fraction(r.error)]){const cell=document.createElement("td");cell.textContent=String(v);row.append(cell);}return row;
  }));
}
for(const id of ["anchor-accuracy","anchor-horizon","anchor-enabled"])$(id).addEventListener("input",update);
$("anchor-reset").addEventListener("click",()=>{$("anchor-accuracy").value=75;$("anchor-horizon").value=4;$("anchor-enabled").checked=true;update();});
update();
