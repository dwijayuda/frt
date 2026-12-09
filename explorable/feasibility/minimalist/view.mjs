// Only receives the public projection, never a world or policy.
const palette=['#496c89','#a56870','#93773a','#557d6c','#74628b','#a26c45','#4d7e85','#777d4e'];
export function face(id){
 const c=palette[id%palette.length],shape=id%4;
 const hair=['M8 18Q15 3 32 12L36 20','M7 25Q2 4 22 5Q41 5 36 25','M7 12H36M12 12L14 3H30L32 12','M8 12Q15 3 22 8Q30 2 36 12'][shape];
 return '<svg aria-hidden="true" viewBox="0 0 44 58" width="44" height="58"><path d="M15 36L11 53H19L22 45L25 53H33L29 36" fill="#fff" stroke="'+c+'" stroke-width="2"/><circle cx="22" cy="23" r="16" fill="#fff" stroke="'+c+'" stroke-width="2"/><path d="'+hair+'" stroke="'+c+'" stroke-width="4" stroke-linejoin="round" fill="none"/><circle cx="16" cy="23" r="1.6" fill="#27332f"/><circle cx="28" cy="23" r="1.6" fill="#27332f"/><path d="M18 30Q22 34 26 30" fill="none" stroke="#27332f" stroke-width="1.5"/></svg>';
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={'group-0':'Community A','group-1':'Community B',bridge:'Shared activity','personal time':'Independent projects',ready:'Ready'};
export function render(view,layout='places',selected=-1){
 const tile=a=>{const contact=view.contacts.find(pair=>pair.includes(a.id)),partner=contact&&view.agents.find(p=>p.id===contact.find(id=>id!==a.id));const place=labels[a.venue]??a.venue;return '<button class="person" data-person="'+a.id+'" aria-pressed="'+(selected===a.id)+'" aria-label="'+esc(a.name+' · '+place+(partner?' · Talking with '+partner.name:''))+'" type="button">'+face(a.id)+'<span>'+esc(a.name)+'</span>'+(partner?'<small class="cue">Talking</small>':layout==='people'?'<small>'+esc(place)+'</small>':'')+'</button>'};
 if(layout==='people')return '<section class="roster" aria-label="Residents">'+view.agents.map(tile).join('')+'</section>';
 const groups=Map.groupBy(view.agents,a=>a.venue);
 return '<section class="places" aria-label="Activity places">'+(view.model==='R0.1-feasibility'?Object.keys(labels).filter(k=>groups.has(k)||k!=='ready'&&view.slot>=0):[...groups.keys()].sort()).map(k=>'<section class="place"><h3>'+esc(labels[k]??k)+'</h3><div class="residents">'+(groups.get(k)??[]).map(tile).join('')+(!(groups.get(k)?.length)?'<span class="quiet">No residents here</span>':'')+'</div></section>').join('')+'</section>';
}
