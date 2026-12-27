'use strict';
// A single visual inventory. Rows are categories, never a sequence or a dependency.
const kinds=['Grouping','Principle','Resource','WorkPackage'];
const terms={Grouping:'Grouping',Principle:'Principle',Resource:'Resource',WorkPackage:'Work package',DataObject:'Data object'};
const labels=['Areas','Principles','Resources','Projects'];
const ink='#edf5ff',bg='#0b1626',muted='#a9bfd5';
const palette=['#66c5ff','#37deaf','#b29bff','#ffb54d','#ffd587'];
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const head='Memory + Software Factory';
const glyphs={
 Principle:'M2 8l10-6 10 6H2ZM5 11v7M12 11v7M19 11v7M2 21h20',
 Resource:'M2 4h20v16H2ZM5 8h14M5 12h14M5 16h14',
 WorkPackage:'M2 7h20v14H2ZM8 7V3h8v4M2 12h20M12 12v3'
};
function icon(id,x,y,size,c){
 return `<path transform="translate(${x} ${y}) scale(${size/24})" d="${glyphs[id]}" fill="none" stroke="${c}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`
}
const txt=(x,y,s,size=18,c=ink,w=550,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-weight="${w}" fill="${c}">${xml(s)}</text>`;
const lines=(s,x,y,sz,c,w=550)=>s.split('\n').map((l,i,t)=>txt(x,y+sz*(.34+1.23*(i-(t.length-1)/2)),l,sz,c,w)).join('');
function overview(model,portfolio){
 if(portfolio.projects.length!==14||portfolio.games.length!==7||portfolio.projects[5]!=='Games'||[...portfolio.projects,...portfolio.games].some(s=>!s||typeof s!=='string'||s.length>40||/[<>@:\\]/.test(s)))throw Error('Check portfolio labels');

 const by=new Map(model.elements.map(e=>[e.id,e]));
 const rows=[model.functionalMap.map(r=>r.area),['evolution','security','independence','modular'],
  ['infra','tools','dashboards','pipelines','finance','law'],portfolio.projects.map((_,i)=>'project'+i)]
  .map((members,i)=>({name:labels[i],type:kinds[i],members}));
 const selected=new Set(rows.slice(0,3).flatMap(r=>r.members));
 const groups=new Set(model.functionalMap.flatMap(g=>g.groups));
 const relationships=[];
 for(const r of model.relationships){
  if(r.type!=='Aggregation'||!(groups.has(r.source)||groups.has(r.target)))continue;
  relationships.push({type:r.type,source:r.source,target:r.target});
  selected.add(r.target);
 }
 const elements=[...selected].map(key=>{
  const {id,name,type,description,boundary}=by.get(key);
  return {id,name,type,...(groups.has(id)?{description,boundary}:{})};
 });
 for(const [i,name] of portfolio.projects.entries())elements.push({id:'project'+i,name,type:'WorkPackage'});
 for(const [i,name] of portfolio.games.entries()){
  elements.push({id:'game'+i,name,type:'WorkPackage'});
  relationships.push({type:'Aggregation',source:'project5',target:'game'+i});
 }
 const {date,states,evidence}=model.snapshot;
 const status=Object.fromEntries(evidence.map(e=>[e.capability,e.state]));
 const counts=ids=>Object.keys(states).map(state=>ids.filter(id=>status[id]===state).length);
 const measures=area=>{
  const ids=area?model.relationships.filter(r=>r.source===area&&r.type==='Aggregation'&&by.get(r.target).type==='Capability').map(r=>r.target):Object.keys(status);
  return {name:area?by.get(area).name:'All areas',counts:counts(ids),total:ids.length};
 };
 const progress={date,states,status,shared:Object.keys(status).filter(id=>model.relationships.filter(r=>r.type==='Aggregation'&&r.target===id&&by.get(r.source).line).length>1).length,
  groups:[...rows[0].members.map(measures),measures()]};
 if(new Set(elements.map(e=>e.id)).size!==elements.length)throw Error('Duplicate reference');
 return {language:model.language,version:model.version,name:head,view:'Functional overview',rows,elements,relationships,progress};
}
function index(m){
 const by=id=>m.elements.find(e=>e.id===id);
 const children=(id,type)=>m.relationships.filter(r=>r.source===id&&(!type||by(r.target).type===type)).map(r=>r.target);
 const project=n=>'project'+n;
 const bands=[...m.rows.slice(0,3).map(r=>r.members),[0,1,2,3,4,6,7].map(project),[5,8,9,10,11,12,13].map(project),children('project5')];
 return {by,children,bands};
}

// The SVG download and printed page are the complete collapsed overview.
function diagram(m){
 const {by,children,bands}=index(m);
 const textBreaks={
 dev:'Development &\nmaintenance',evolution:'Continuous\nevolution',independence:'Test and\nverification',modular:'Modularity &\ncomposability',
 project0:'Claude\nEnhancement',project3:'Panda\nAcademy',project4:'Jarvis\nAgent',project6:'Project\nLife',project8:'Client\nautomations',project9:'Publishing &\nsocial automation',project10:'MMORPG\nmarket analysis',project11:'MMORPG\nstreaming\n& guides',project12:'Comic\nWriting',project13:'Music\nproduction',
 game2:'Konik Karol /\nCharles the\nHorsey',game3:'The Jade Horse /\nThe Nameless\nLake',game6:'School memory\ngames'
 };

 const rows=[108,388,502,622,732,850],hs=[251,91,91,92,98,105];
 const parts=[`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" font-family="Segoe UI,Arial,sans-serif" role="img" aria-label="${head} · ArchiMate 4"><title>${head} · ArchiMate 4</title><rect width="1600" height="1000" fill="${bg}"/>`,
 txt(40,61,head,34,ink,680,'start'),txt(1560,58,'ArchiMate 4',19,muted,540,'end'),
 '<path d="M40 82H1560" stroke="#30455b"/>'];
 const line=(x,y,w,c)=>`<path d="M${x} ${y}h${w}" stroke="${c}" stroke-opacity=".35"/>`;
 bands.forEach((items,i)=>{
  const y=rows[i],h=hs[i],c=palette[i===5?4:Math.min(i,3)];
  if(i<4)parts.push(`<circle cx="62" cy="${y+h/2-7}" r="22" fill="${c}"/>`,
   txt(62,y+h/2-1,'0'+(i+1),17,bg,750),txt(97,y+h/2,labels[i],25,ink,650,'start'),txt(97,y+h/2+27,terms[kinds[i]],17,muted,450,'start'));
  if(i===5)parts.push(txt(223,y+h/2+6,'Game titles',19,c,600,'end'));
  const cw=1320/items.length;
  items.forEach((id,j)=>{
   const w=cw-14,x=246+cw*j,e=by(id);
   const attrs=`fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="1.6"`;
   parts.push(`<g transform="translate(${x} ${y})" data-id="${id}"><title>${xml(e.name)}</title>`);
   if(!i){
    parts.push(`<path d="M0 0H120l9 8H${w}V${h}H0ZM0 8H${w}" ${attrs}/>`,txt(18,45,e.name,22,c,650,'start'));
    children(id).forEach((key,k)=>{
     const yy=63+k*46;
     parts.push(`<g data-id="${key}">`,line(14,yy,w-28,c),txt(20,yy+29,by(key).name,19,ink,540,'start'),'</g>');
    });
   }else{
    const shape=i===1?`<path d="M9 0H${w-9}l9 9V${h-9}l-9 9H9l-9 -9V9Z" ${attrs}/>`:`<rect width="${w}" height="${h}" rx="${i===2?0:12}" ${attrs}/>`;
    parts.push(shape,icon(e.type,w-24,6,16,c),lines(textBreaks[id]||e.name,w/2,h/2+5,i===1?20:i===2?18:16.5,ink));
   }
   parts.push('</g>');
  });
 });
 return parts.join('')+'</svg>';
}

const css=`
:root{color-scheme:dark;--navy:#0b1626;--ink:#edf5ff;--muted:#a9bfd5;--line:#283d55;--gap:clamp(10px,1vw,17px);--rail:clamp(153px,14vw,218px);--pad:clamp(10px,1.3vw,20px)}
*{box-sizing:border-box}
body,h1,h2,h3,h4,p,ul{margin:0}
body{color:var(--ink);background:var(--navy);font:16px/1.35 "Segoe UI",Arial,sans-serif}
#page{width:min(94%,1540px);min-height:100svh;margin:auto;display:flex;flex-direction:column}
header,footer,h1,a,h2,summary,.stamp,li,.area h3,.tokens{display:flex;align-items:center}
header,footer{justify-content:space-between;color:var(--muted);gap:10px}
header{height:clamp(60px,8.6svh,90px);border-bottom:1px solid var(--line);font-size:15px;letter-spacing:.04em}
h1{font-size:clamp(23px,2.1vw,34px);letter-spacing:-.043em;font-weight:650;line-height:1.15;gap:14px;color:var(--ink)}
.brand{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;width:1em;aspect-ratio:1;flex-shrink:0}
.brand i{border-radius:3px}
main{flex:1;display:grid;align-content:center;gap:clamp(13px,2svh,24px);padding:clamp(11px,1.9svh,24px) 0;background:radial-gradient(circle,#25415a88 .8px,transparent 1px) center/24px 24px}
.band{display:grid;grid-template-columns:var(--rail) minmax(0,1fr);align-items:center}
h2{gap:.6em;font-size:clamp(17px,1.58vw,24px);font-weight:640;letter-spacing:-.025em}
.num{display:grid;place-items:center;background:var(--c);color:var(--navy);border-radius:50%;font-size:.76em;width:2.45em;height:2.45em;font-weight:750}
h2 small{display:block;color:var(--muted);font-size:clamp(12px,1vw,15px);font-weight:460;letter-spacing:0;margin-top:3px}
.row0 h2{align-self:start;margin-top:clamp(56px,8.9svh,98px)}
.areas,.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gap);align-items:start}
.area{min-width:0;padding-top:7px;position:relative}
.area h3{font-size:clamp(16px,1.32vw,21px);line-height:1.15;letter-spacing:-.018em;font-weight:650;gap:.55em;height:clamp(40px,5.7svh,58px);padding:0 var(--pad);color:#eaf7ff;background:#15334c;position:relative;border:1px solid #599ccd}
.area h3::before{content:"";position:absolute;left:-1px;top:-8px;width:34%;height:7px;background:var(--c);clip-path:polygon(0 0,calc(100% - 8px) 0,100% 100%,0 100%)}
.area svg{width:1.12em;height:1.12em;color:var(--c);flex-shrink:0}
summary{height:clamp(34px,4.55svh,47px);font-size:clamp(14px,1.12vw,17px);font-weight:520;cursor:pointer;list-style:none;padding:0 var(--pad);background:#0e2136;border:solid #487899;border-width:0 1px 1px;border-bottom-color:#264763;justify-content:space-between;gap:6px;line-height:1.15}
summary::-webkit-details-marker,details:not([open]) .panel{display:none}
summary svg{width:17px}
details:last-child summary{border-bottom-color:#487899}
summary:hover{background:#1b3d59}
details[open] summary{color:#e8f7ff;background:#215479;box-shadow:inset 4px 0 var(--c)}
details[open] summary svg{transform:rotate(180deg);color:white}
summary:focus-visible,a:focus-visible{outline:2px solid #fdcd6d;outline-offset:-3px}
.panel{display:grid;gap:18px;background:#10273d;border:1px solid #5188b2;border-top:3px solid var(--c);padding:var(--pad);font-size:clamp(14px,1.02vw,16px);line-height:1.42;min-width:0}
.panel h4{font-size:1.24em;color:#9cd8ff;margin-bottom:4px}
.limit{margin:8px 0;color:#cbdaeb}
.limit strong{color:#f5faff;margin-right:5px}
.tokens{gap:5px 12px;flex-wrap:wrap;font-size:.95em;margin-top:8px}
.tag,.stamp span,.evidence small{font-size:13px;color:#b8cce1}
.tag{min-width:82px}
.tokens span:not(.tag){display:inline-flex;align-items:center;gap:6px;color:#e3f2ff}
.tokens span:not(.tag)::before{content:"";width:13px;height:10px;border:1px solid #7acaff;flex:none}
.tokens .DataObject::before{background:linear-gradient(to bottom,transparent 2px,#7acaff 2px 3px,transparent 3px)}
.tokens .Process::before{border-radius:5px}
.stamp,li{justify-content:space-between;gap:10px}
.stamp{margin:1px 0 7px;flex-wrap:wrap;gap:2px 10px}
.stamp strong{font-size:1.08em}
ul{list-style:none;padding:0}
li{padding:5px 0;border-top:1px solid #2a4763}
.state{font-weight:600;white-space:nowrap;font-size:.94em;color:#c5d6ef}
.state.r{color:#87d4ff}.state.g{color:#ffcb83}.state.l{color:#78f3cf}
.evidence small{display:block;margin-top:6px}
@supports selector(details::details-content){
 @media(min-width:901px){
  .area{display:flex;flex-direction:column}
  details,details::details-content{display:contents}
  .panel{order:1;grid-template-columns:1.12fr 1fr;width:calc(300% + 2 * var(--gap));margin-top:10px;gap:2.2vw}
  .area:nth-child(2) .panel{margin-left:calc(-100% - var(--gap))}
  .area:nth-child(3) .panel{margin-left:calc(-200% - 2 * var(--gap))}
  .evidence{border-left:1px solid #31516c;padding-left:2vw}
 }
}

.tiles{grid-column:2;align-items:stretch}
.tile{display:grid;place-items:center;position:relative;text-align:center;padding:11px 8px 8px;font-size:clamp(13px,1.08vw,17px);font-weight:550;line-height:1.22;text-wrap:balance;min-height:clamp(58px,8.35svh,85px);border:1.4px solid var(--c);background:#191f36}
.tile svg{position:absolute;width:14px;height:14px;right:6px;top:5px;color:var(--c)}
.principles{grid-template-columns:repeat(4,minmax(0,1fr))}
.principles .tile{font-size:clamp(14px,1.22vw,19px);padding-inline:19px;border:0;background:var(--c);clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)}
.principles .tile::before{content:"";position:absolute;inset:1.5px;background:#0d2b32;clip-path:inherit}
.principles svg{right:9px}
.tile span{position:relative}
.resources{grid-template-columns:repeat(6,minmax(0,1fr))}
.row3{row-gap:clamp(9px,1.4svh,17px);position:relative}
.row3::before{content:"";position:absolute;left:0;right:0;top:clamp(-12px,-1svh,-6px);height:1px;background:var(--line)}
.projects,.games{grid-template-columns:repeat(7,minmax(0,1fr))}
.row3 .tile{border-radius:11px;background:#1e242e;min-height:clamp(69px,9.55svh,104px);font-size:clamp(12.5px,1.04vw,16px);padding:16px 6px 6px}
.games-label{color:#ffd587;font-size:clamp(14px,1.12vw,18px);font-weight:600;justify-self:end;padding-right:24px}
.games{--c:#ffd587}
footer{height:clamp(42px,5.6svh,60px);border-top:1px solid var(--line);font-size:14px;color:#b8cce1}
footer b{padding:0 6px;color:#7e92ab}
a{gap:8px;min-height:40px;font-weight:560;text-decoration:none;color:inherit}
a svg{width:17px}
a:hover{color:#8cf1df}
.print{display:none}
@media(min-width:901px) and (max-width:1180px){
 #page{width:96%}
 :root{--rail:143px;--pad:10px;--gap:8px}
 .tile svg{width:12px;height:12px;right:4px;top:3px}
 .row3 .tile{padding-inline:3px;font-size:12px}
 .area h3{font-size:15px}
 summary{font-size:13.5px}
 .panel{padding:14px;grid-template-columns:1fr 1fr}
}
@media(max-width:900px){
 #page{width:min(94%,760px)}.band{display:block}
 main{gap:20px;padding:15px 0}
 h2,.row0 h2{margin:0 0 11px;font-size:19px}
 h2 span+span{display:flex;align-items:center;justify-content:space-between;flex:1}
 h2 small{font-size:14px;margin:0}
 .num{width:2.1em;height:2.1em}
 .areas{grid-template-columns:1fr;gap:14px}
 .area h3{height:44px;font-size:18px}
 summary{height:44px;font-size:16px}
 .panel{padding:17px;gap:16px}
 .tile{min-height:72px}
 .resources{grid-template-columns:repeat(3,minmax(0,1fr))}
 .projects,.games{grid-template-columns:repeat(4,minmax(0,1fr))}
 .row3 .tile{min-height:78px;font-size:14px}
 .row3 .projects{display:contents}
 .row3{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--gap);align-items:stretch}
 .row3 h2,.games-label,.games{grid-column:1/-1}
 .row3 h2{margin:0}
 .games-label{justify-self:start;margin:5px 0 0;font-size:16px}
 .row3::before{top:-10px}
}
@media(max-width:620px){
 #page{width:94%}header{height:auto;flex-wrap:wrap;gap:4px;padding:17px 3px 12px}
 h1{font-size:clamp(17px,5.5vw,25px);gap:10px}
 header>span{font-size:12px;padding-left:calc(1.7em + 10px);width:100%}
 .principles,.resources,.row3,.games{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tile,.row3 .tile{font-size:14px}
 .panel{padding:13px;font-size:14px}
 .tag{min-width:0;width:100%}
 .stamp span,.evidence small{font-size:12px}
 footer{height:auto;min-height:52px;font-size:12px;flex-wrap:wrap;gap:0 6px}
 footer b{padding:0 2px}
}
@page{size:A4 landscape;margin:8mm}
@media print{
 body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
 #page{display:none}.print,.print svg{display:block;width:100%;height:auto}
}
`;

function render(m){
 const {by,bands,children}=index(m);
 const {states,status,date}=m.progress;
 const svg=diagram(m),file=encodeURIComponent(svg);
 const heading=i=>`<h2 id="row${i}"><span class="num">0${i+1}</span><span>${labels[i]}<small>${terms[kinds[i]]}</small></span></h2>`;
 const mark=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
 const areaIcon={
  memory:'M3 5a9 3.2 0 1 0 18 0a9 3.2 0 1 0 -18 0M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',
  dev:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  gather:'M17 10a7 7 0 1 0 -14 0a7 7 0 0 0 14 0M15 15l6 6M7 9h6M7 12h3'
 };
 const item=(id,i)=>`<div class="tile" data-id="${id}">${mark(glyphs[by(id).type])}<span>${xml(by(id).name)}</span></div>`;
 const band=(i,name)=>`<div class="tiles ${name}">${bands[i].map(id=>item(id,i)).join('')}</div>`;
 const tokens=(id,type,caption)=>{
  const members=children(id,type);
  return members.length?`<div class="tokens"><span class="tag">${caption}</span>${members.map(child=>`<span class="${type}" data-ref="${child}">${xml(by(child).name)}</span>`).join('')}</div>`:'';
 };
 const detail=id=>{
  const g=by(id),caps=children(id,'Capability');
  return `<details name="group" data-id="${id}">
   <summary>${xml(g.name)}${mark('M5 9l7 7 7-7')}</summary>
   <div class="panel">
    <div class="scope">
     <h4>${xml(g.name)}</h4><p>${xml(g.description)}</p>
     <p class="limit"><strong>Boundary</strong> ${xml(g.boundary)}</p>
     ${tokens(id,'DataObject',children(id,'DataObject').length===1?'Data object':'Data objects')}
     ${tokens(id,'Process',children(id,'Process').length===1?'Process':'Processes')}
    </div>
    <div class="evidence">
     <div class="stamp"><strong>Capabilities</strong><span>Evidence · ${xml(date)}</span></div>
     <ul>${caps.map(key=>`<li data-ref="${key}"><span>${xml(by(key).name)}</span><span class="state ${status[key]}" title="${xml(states[status[key]][1])}">${xml(states[status[key]][0])}</span></li>`).join('')}</ul>
     ${caps.some(key=>status[key]==='r')?'<small>Rehearsed means tested with fictional data.</small>':''}
    </div>
   </div>
  </details>`;
 };
 const area=id=>`<article class="area" data-id="${id}"><h3>${mark(areaIcon[id])}${xml(by(id).name)}</h3>${children(id,'Grouping').map(detail).join('')}</article>`;
 const row=(i,body)=>`<section class="band row${i}" aria-labelledby="row${i}" style="--c:${palette[i]}">${heading(i)}${body}</section>`;
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${head} · ArchiMate 4</title><style>${css}</style></head>
<body><div id="page">
<header><h1><span class="brand" aria-hidden="true">${palette.slice(0,4).map(c=>`<i style="background:${c}"></i>`).join('')}</span>${head}</h1><span>ArchiMate 4</span></header>
<main id="canvas">
${row(0,`<div class="areas">${bands[0].map(area).join('')}</div>`)}
${row(1,band(1,'principles'))}
${row(2,band(2,'resources'))}
${row(3,band(3,'projects')+band(4,'projects')+'<h3 class="games-label">Game titles</h3>'+band(5,'games'))}
</main>
<footer><span>12 groupings <b>·</b> 14 projects <b>·</b> 7 games</span><a id="save" download="Architecture-ArchiMate.svg" href="data:image/svg+xml;charset=utf-8,${file}">${mark('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')}Save SVG</a></footer>
</div><div class="print">${svg}</div></body></html>`;
}
module.exports={overview,diagram,render};
