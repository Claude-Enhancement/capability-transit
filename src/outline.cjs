'use strict';
// A single visual inventory. Rows are categories, never a sequence or a dependency.
const kinds=['Grouping','Principle','Resource','WorkPackage'];
const terms=['Grouping','Principle','Resource','Work package'];
const labels=['Areas','Principles','Resources','Projects'];
const inks=['#172f46','#08794e','#b43c34','#aa5007'];
const strokes=['#233f56','#18905f','#c95149','#df7b16'];
const paper=['#f5f8fc','#effaf3','#fff6f4','#fff7e9'];
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const head='Memory + Software Factory';
const glyphs={
 memory:'M3 5a9 3.2 0 1 0 18 0 9 3.2 0 1 0-18 0M3 5v14a9 3.2 0 0 0 18 0V5M3 12a9 3.2 0 0 0 18 0',
 dev:'M6 6 1 12l5 6M18 6l5 6-5 6M14 3l-4 18',
 gather:'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm6 14 6 6M6 11l3-3 3 2 2-2',
 infra:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.2M6 17.5h.2M14 6.5h4M14 17.5h4',
 tools:'M3 8h18v13H3zM8 8V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M3 13h18M8 12v3M16 12v3',
 dashboards:'M2 3h20v15H2zM9 22h6M12 18v4M7 14v-3M12 14V7M17 14V9',
 pipelines:'M2 3h6v6H2zM16 15h6v6h-6zM8 6h7q4 0 4 4v5M5 9v5q0 4 4 4h3',
 finance:'M2 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M2 6v10c0 3 4 4 9 4M2 11c0 2 4 3 8 3M20 6v3M12 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
 law:'M12 2v19M7 21h10M3 6l9-2 9 2M5 6l-4 9h8L5 6M1 15q4 5 8 0M19 6l-4 9h8l-4-9M15 15q4 5 8 0',
 Principle:'M2 8l10-6 10 6H2ZM5 11v7M12 11v7M19 11v7M2 21h20',
 Resource:'M2 4h20v16H2ZM5 8h14M5 12h14M5 16h14',
 WorkPackage:'M2 7h20v14H2ZM8 7V3h8v4M2 12h20M12 12v3'
};
function icon(id,x,y,size,c){
 return `<path transform="translate(${x} ${y}) scale(${size/24})" d="${glyphs[id]}" fill="none" stroke="${c}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`
}
const txt=(x,y,s,size=18,c=inks[0],w=550,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-weight="${w}" fill="${c}">${xml(s)}</text>`;
const lines=(s,x,y,sz,c,w=550)=>s.split('\n').map((l,i,t)=>txt(x,y+sz*(.34+1.23*(i-(t.length-1)/2)),l,sz,c,w)).join('');
function overview(net,design,projects){
 const from=id=>{let e=design.elements.find(e=>e.id===id);if(!e)throw Error(id);return e};
 const groups=['M','D','G'].map(id=>net.areas.find(a=>a.id===id));
 const items=[
  groups.map(a=>[a.ref,a.name]),
  ['evolution','security','independence','modular'].map((id,i)=>[id,net.principles[i][0]]),
  ['infra','tools','dashboards','pipelines','finance','law'].map(id=>[id,from(id).name]),
  projects
 ];
 const rows=items.map((list,i)=>({name:labels[i],type:kinds[i],members:list.map(e=>e[0])}));
 const elements=items.flatMap((list,i)=>list.map(([id,name])=>({id,name,type:kinds[i]})));
 const measures=group=>{const set=net.capabilities.filter(c=>!group||Object.hasOwn(c.uses,group.id));return {name:group?group.name:'All areas',counts:['r','g','p','l'].map(k=>set.filter(c=>c.state===k).length),total:set.length}};
 const progress={date:net.snapshot,shared:net.capabilities.filter(c=>Object.keys(c.uses).length>1).length,groups:[...groups.map(measures),measures()]};
 if(new Set(elements.map(e=>e.id)).size!==19||progress.groups.some(g=>g.counts.reduce((a,b)=>a+b)!==g.total))throw Error('Check outline');
 return {language:'ArchiMate',version:'4',name:head,view:'Inventory',rows,elements,progress}
}
function diagram(m,mode,layout='wide',exporting=false){
 const formal=mode==='notation',phone=layout==='phone',mid=layout==='mid';
 const W=phone?360:mid?910:1320,L=phone?0:mid?158:212,R=phone?0:mid?0:4;
 const heights=phone?[222,255,194,258]:mid?[157,180,158,148]:[174,192,161,161];
 const H=heights.reduce((s,n)=>s+n),y0=exporting?86:0;
 const name=formal?'ArchiMate 4':'Architecture';
 let body='';
 let top=y0;
 m.rows.forEach((r,i)=>{
  const c=inks[i],stroke=strokes[i],fill=paper[i],h=heights[i],cy=top+h/2;
  const cols=phone?[1,2,3,2][i]:r.members.length;
  const cw=(W-L-R)/cols;
  const railY=phone?top+24:cy-(formal?10:0);
  body+=`<g data-row="${r.name}">`;
  if(i)body+=`<path stroke="#d7dfe3" stroke-width="1" d="M0 ${top}H${W}"/>`;
  body+=`<path stroke="${stroke}" stroke-linecap="round" stroke-width="4" d="M3 ${railY}H${phone?15:mid?19:26}"/><circle cx="${phone?21:mid?24:32}" cy="${railY}" r="6.5" stroke="${stroke}" stroke-width="3.5" fill="#fff"/>`;
  body+=txt(phone?38:mid?41:53,railY+(phone?6:mid?7:8),r.name,phone?18:mid?21:25,inks[0],660,'start');
  if(formal)body+=txt(phone?W-6:mid?41:53,railY+(phone?5:34),terms[i],phone?13:mid?14:16,'#516579',480,phone?'end':'start');
  r.members.forEach((id,j)=>{
   const e=m.elements.find(q=>q.id===id),s=e.name;
   const x=L+(j%cols+.5)*cw;
   const rowH=(h-47)/Math.ceil(r.members.length/cols);
   const y=phone?top+40+rowH*(Math.floor(j/cols)+.5):cy;
   let t=s;
   if(id==='dev'&&!phone)t='Development &\nmaintenance';
   if(id==='evolution')t='Continuous\nevolution';
   if(id==='independence')t='Test and\nverification';
   if(id==='modular')t='Modularity &\ncomposability';
   if(phone&&id==='tools'&&formal)t='Software\ntools';
   if(i===3&&((mid&&s.length>12)||s.length>15))t=s.replace(' ','\n');
   body+=`<g data-id="${id}" transform="translate(${x} ${y})"><title>${terms[i]} · ${xml(s)}</title>`;
   if(formal){
    const w=cw-(phone?12:mid?13:20),h=phone?[49,80,59,61][i]:mid?88:98;
    const a=w/2,b=h/2,k=10;
    const d=[
    `M-${a} -${b}h${.35*w}l8 9H${a}V${b}H-${a}ZM-${a} ${9-b}H${a}`,
    `M${k-a} -${b}H${a-k}l${k} ${k}V${b-k}l-${k} ${k}H${k-a}l-${k} -${k}V${k-b}Z`,
    `M-${a} -${b}H${a}V${b}H-${a}Z`
    ][i];
    const attr=`fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"`;
    body+=d?`<path d="${d}" ${attr}/>`:`<rect x="-${a}" y="-${b}" width="${w}" height="${h}" rx="14" ${attr}/>`;
    if(i>0)body+=icon(e.type,a-(phone?21:mid?25:30),-b+(phone?5:8),phone?14:mid?17:20,c);
    body+=lines(t,0,i===0?5:phone?6:5,phone?[15,14,12.5,13.2][i]:mid?[18,16,13,14][i]:[21,18,16,17][i],c);
   }else if(i===0){
    const w=cw-(phone?16:mid?18:32),h=phone?48:mid?92:100;
    body+=`<rect x="-${w/2}" y="-${h/2}" width="${w}" height="${h}" rx="${phone?12:19}" stroke="${stroke}" fill="${fill}" stroke-width="2"/>`;
    const size=phone?24:mid?30:37;
    body+=icon(id,-w/2+(phone?16:mid?17:25),-size/2,size,c);
    body+=lines(t,phone?15:mid?20:27,0,phone?16:mid?18.5:22.5,c,600);
   }else if(i===1){
    const w=cw-(phone?9:mid?9:14),h=phone?96:mid?127:144,a=w/2,b=h/2;
    body+=`<path d="M-${a-7} -5L-9 ${4-b}Q0 -${b+4} 9 ${4-b}L${a-7} -5Q${a+3} 0 ${a-7} 5L9 ${b-4}Q0 ${b+4} -9 ${b-4}L-${a-7} 5Q-${a+3} 0 -${a-7} -5Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    body+=lines(t,0,0,phone?13.5:mid?15.6:19.2,c,570);
   }else if(i===2){
    let size=phone?24:mid?30:36;
    body+=icon(id,-size/2,phone?-25:mid?-32:-37,size,c)+lines(t,0,phone?15:mid?21:27,phone?13:mid?14.5:18,c,570)
   }else{
    const w=cw-(phone?12:mid?11:16),h=phone?55:mid?78:94;
    body+=`<ellipse rx="${w/2}" ry="${h/2}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    
    body+=lines(t,0,0,phone?14:mid?15:18,c,570)
   }
   body+='</g>'
  });
  body+='</g>';top+=h;
 });
 const margin=exporting?38:0;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${layout}" viewBox="${-margin} 0 ${W+2*margin} ${H+y0+margin}" role="img" aria-label="${name} of ${head}. ${m.rows.map(r=>r.name+' — '+r.members.map(id=>xml(m.elements.find(e=>e.id===id).name)).join(', ')).join('. ')}" font-family="Segoe UI, Arial, sans-serif">
 <title>${head} · ${name}</title>${exporting?`<rect x="-${margin}" width="100%" height="100%" fill="white"/>${txt(0,55,head,31,inks[0],660,'start')}${txt(W,55,name,19,'#516579',520,'end')}<path stroke="#d7dfe3" d="M0 86H${W}"/>`:''}${body}</svg>`;
}


function progress(p){
 const states=['Rehearsed','Known gaps','Proposed','Live'],names=['r','g','p','l'];
 const total=p.groups.at(-1),summary=`<div class="summary">${states.map((n,i)=>`<div><i class="${names[i]}"></i> <b>${total.counts[i]}</b> ${n}</div>`).join('')}</div>`;
 return `<section class="progress" hidden id="progressPage"><div class="lead"><h2>Capability progress</h2><p>${total.total} distinct capabilities across three areas. ${p.shared} are shared.</p></div>${summary}
 <div class="tracks">${p.groups.slice(0,3).map(g=>`<div class="area"><h3>${xml(g.name)}</h3><div class="stats"><div class="track" aria-hidden="true">${g.counts.map((n,i)=>`<i class="${names[i]}"></i>`.repeat(n)).join('')}</div><div class="numbers">${g.counts.map((n,i)=>n?`<span>${n} ${states[i].toLowerCase()}</span>`:'').join('')}</div></div></div>`).join('')}</div>
 <p class="note">Each area includes the capabilities it shares. Rehearsals use fictional data.</p></section>`
}
const css=`
*{box-sizing:border-box}
:root{color:#172f46;font:16px/1.45 'Segoe UI',Arial,sans-serif;background:#fff;--line:#d5dfe5}
body{margin:0}
[hidden]{display:none!important}
a,button{color:inherit;text-decoration:none;font:inherit;cursor:pointer}
a:focus-visible,button:focus-visible{outline:3px solid #2976be;outline-offset:3px}
#page{width:min(92%,1450px);min-height:100svh;margin:auto;display:flex;flex-direction:column}
header,footer,.title,nav a,button,#save{display:flex;align-items:center}
header,footer{justify-content:space-between;gap:12px}
header{border-bottom:1px solid var(--line);min-height:clamp(78px,11vh,112px)}
h1,h2,h3,p{margin:0}h1{font-size:clamp(22px,2.1vw,34px);letter-spacing:-.043em;font-weight:650;line-height:1.15}
.title{gap:15px}.title svg{width:41px;height:40px}
nav{display:flex;gap:2px;background:#eff3f6;border-radius:11px;padding:4px}nav a{font-size:15px;font-weight:600;justify-content:center;min-height:36px;padding:6px 21px;color:#516477;border-radius:8px}nav a[aria-current]{background:white;color:#142f48;box-shadow:0 1px 5px #0e273624}
nav a:hover,#save:hover,button:hover{color:#005d72;background-color:#f9fbfc}
main{flex:1;display:grid;align-items:center}
#canvas{background-image:radial-gradient(circle,#d9e3ea99 .78px,transparent .92px);background-size:21px 21px;background-position:11px 15px}
#canvas svg{width:100%;height:auto;max-height:calc(100svh - clamp(78px,11vh,112px) - 74px);min-height:460px;display:block}
#canvas .phone,#canvas .mid{display:none}
footer{border-top:1px solid var(--line);min-height:72px;color:#566b7a;font-size:14px}
button,#save{gap:10px;font-size:14px;font-weight:560;border-radius:6px;border:0;background:transparent;padding:9px 0}
#save{margin-left:auto}button span{width:35px;height:20px;display:flex;align-items:center;border:1px solid #9aabba;background:#f3f6f7;border-radius:16px;padding:3px}button span:before{content:'';width:12px;height:12px;background:#647889;border-radius:50%}button[aria-checked=true] span{justify-content:flex-end;background:#146950;border-color:#146950}button[aria-checked=true] span:before{background:white}
#legend{margin-left:auto;font-size:13px;color:#596e7c}
.progress{padding:42px 2%;margin:0 auto;width:100%;max-width:1160px}
h2{font-size:clamp(27px,3vw,42px);letter-spacing:-.04em;font-weight:640}
.progress p{font-size:17px;color:#546678;margin-top:8px}
.summary{display:flex;justify-content:space-between;gap:23px;margin:34px 0;padding-right:2%;font-weight:550}
.summary div{display:flex;align-items:center;gap:10px}i{display:inline-block;width:19px;height:19px;flex-shrink:0;border-radius:50%;background:white}
.r{border:3px solid #197468;background:#197468;box-shadow:inset 0 0 0 2px #fff}.g{border:3px solid #c05036;background:#fff3ea}.p{border:2px dashed #7b8b99}.l{background:#263c52}
.summary b{font-size:30px;font-weight:620}.area{display:grid;align-items:center;grid-template-columns:31% 1fr;gap:18px;border-top:1px solid var(--line);padding:26px 0}
.area h3{font-size:clamp(17px,1.55vw,21px);line-height:1.25;font-weight:600}
.track{display:flex;align-items:center;justify-content:space-between;position:relative;max-width:660px}
.track:before{content:'';position:absolute;left:8px;right:8px;height:3px;background:#dee7eb;z-index:-1}
.numbers{margin-top:11px;display:flex;flex-wrap:wrap;gap:4px 18px;color:#415a6b;font-size:15px}
.progress .note{font-size:15px;margin-top:14px}
@media(min-width:1051px) and (max-height:680px){header{min-height:66px}footer{min-height:52px}#canvas svg{max-height:calc(100svh - 120px);min-height:455px}}
@media(max-width:1050px){
 #canvas .wide{display:none}#canvas .mid{display:block;min-height:0;max-height:calc(100svh - 136px)}
 #page{width:94%}header{min-height:74px}footer{min-height:60px}.title{gap:9px}
 .title svg{width:34px}nav a{font-size:14px;padding:6px 15px}
 .progress{padding:26px 0}.summary{gap:10px}.summary div{gap:6px;font-size:15px}
}
@media(max-width:740px){
 header{padding:19px 0 14px;flex-direction:column;justify-content:center;gap:14px}
 h1{font-size:clamp(18px,5.5vw,25px)}.title svg{width:29px;height:29px}
 nav{width:100%;max-width:430px}nav a{width:50%;min-height:32px}
 #page{width:min(93%,490px)}#canvas .mid{display:none}#canvas .phone{display:block;max-height:none;min-height:0}
 .progress{padding:17px 6px}.progress p{font-size:15px}.area{display:block;padding:18px 0}
 .summary{display:grid;grid-template-columns:1fr 1fr;row-gap:6px;margin:18px 0}.summary b{font-size:22px}
 .track{margin-top:17px}.track i{width:15px;height:15px}.numbers{font-size:13px;gap:12px}
 .progress .note{font-size:13px}.area h3{font-size:17px}
 footer{flex-wrap:wrap;gap:4px 10px;padding:6px 0 12px}button,#save{font-size:13px;gap:7px}#legend{order:3;flex:0 0 100%;text-align:center;font-size:12px}
}
@page{size:A4 landscape;margin:10mm}
@media print{
 #page{width:100%;min-height:0}nav,button,#save,footer{display:none}
 header{min-height:55px;padding-bottom:8px}#canvas{background:none}#canvas .mid,#canvas .phone{display:none}
 #canvas .wide{display:block;max-height:none;min-height:0}.progress{padding:12px}.area{padding:16px 0}
}
`;
const runtime=`
const el=id=>document.getElementById(id);
function update(){
 const evidence=location.hash==='#progress';
 const formal=location.hash==='#notation';
 if(!evidence)document.querySelector('nav a').href=formal?'#notation':'#map';
 el('canvas').hidden=evidence;
 el('progressPage').hidden=!evidence;
 el('notationToggle').hidden=evidence;
 el('notationToggle').setAttribute('aria-checked',String(formal));
 el('diagram').hidden=formal;el('formal').hidden=!formal;
 el('save').hidden=evidence;el('legend').hidden=evidence;
 el('date').hidden=!evidence;
 for(const link of document.querySelectorAll('nav a')){
  if((link.hash==='#progress')===evidence)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 if(!evidence){
  const svg=el(formal?'formal':'diagram').querySelector('.wide').cloneNode(true);
  svg.setAttribute('viewBox','-35 -86 1390 808');
  const label=document.createElementNS(svg.namespaceURI,'text');
  label.setAttribute('x','0');label.setAttribute('y','-30');label.setAttribute('font-size','30');label.setAttribute('font-weight','600');label.setAttribute('fill','#172f46');
  label.textContent=document.querySelector('h1').textContent+(formal?' · ArchiMate 4':'');
  const bg=document.createElementNS(svg.namespaceURI,'rect');
  Object.entries({x:-35,y:-86,width:1390,height:808,fill:'#fff'}).forEach(([k,v])=>bg.setAttribute(k,v));
  svg.prepend(bg,label);el('save').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
  el('save').download=formal?'ArchiMate-4.svg':'Architecture.svg'
 }
 window.scrollTo(0,0);
}
el('notationToggle').onclick=()=>{location.hash=location.hash==='#notation'?'map':'notation'};
window.addEventListener('hashchange',update);update();
`;
function render(m,exampleLabel){
 const versions=k=>['wide','mid','phone'].map(v=>diagram(m,k,v)).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'"><title>${head} · Architecture</title><style>${css}</style></head>
 <body><div id="page"><header><div class="title"><svg viewBox="0 0 42 39" aria-hidden="true" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#17334c" d="M3 9h12l6-6"/><path stroke="#14845b" d="M3 18h16L32 5"/><path stroke="#bf493d" d="M3 27h19l16-16"/><path stroke="#df7b16" d="M3 36h23l12-12"/><circle cx="11" cy="18" r="3" stroke="#14845b" fill="white" stroke-width="2.7"/></svg><h1>${head}</h1></div>
 <nav aria-label="View"><a href="#map" aria-current="page">Architecture</a><a href="#progress">Progress</a></nav></header>
 <main><div id="canvas"><div id="diagram">${versions('map')}</div><div id="formal" hidden>${versions('notation')}</div></div>${progress(m.progress)}</main>
 <footer><button id="notationToggle" role="switch" aria-checked="false"><span></span>ArchiMate 4 notation</button><span id="legend">${exampleLabel}</span><a id="save" download="Architecture.svg"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M2 12v5h16v-5"/></svg>Save SVG</a><span id="date" hidden>Snapshot · ${m.progress.date}</span></footer>
 </div><script>${runtime}</script></body></html>`
}
module.exports={overview,diagram,render};
