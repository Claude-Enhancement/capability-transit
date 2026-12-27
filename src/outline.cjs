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
function overview(net,design,portfolio){
 if(portfolio.projects.length!==14||portfolio.games.length!==7||portfolio.projects[5]!=='Games'||[...portfolio.projects,...portfolio.games].some(s=>!s||typeof s!=='string'||s.length>40||/[<>@:\\]/.test(s)))throw Error('Check portfolio labels');
 const projects=portfolio.projects.map((name,i)=>['project'+i,name]);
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
 const games=portfolio.games.map((name,i)=>({id:'game'+i,name,type:'WorkPackage'}));
 elements.push(...games);
 const canon={id:'canon',type:'Grouping',name:'Canon',detailIds:['decision','protected']};
 if(!canon.detailIds.every(id=>from(id).type==='DataObject'))throw Error('Check the approved knowledge and protected rules in the source model');
 elements.push(canon,...canon.detailIds.map(id=>{
  const {name,type}=from(id);
  return {id,name,type}
 }));
 const relationships=games.map(g=>({type:'Aggregation',source:'project5',target:g.id}));
 relationships.push({type:'Aggregation',source:'memory',target:canon.id});
 for(const target of canon.detailIds)relationships.push({type:'Aggregation',source:canon.id,target});
 const measures=group=>{const set=net.capabilities.filter(c=>!group||Object.hasOwn(c.uses,group.id));return {name:group?group.name:'All areas',counts:['r','g','p','l'].map(k=>set.filter(c=>c.state===k).length),total:set.length}};
 const progress={date:net.snapshot,shared:net.capabilities.filter(c=>Object.keys(c.uses).length>1).length,groups:[...groups.map(measures),measures()]};
 if(new Set(elements.map(e=>e.id)).size!==37||progress.groups.some(g=>g.counts.reduce((a,b)=>a+b)!==g.total))throw Error('Check outline');
 return {language:'ArchiMate',version:'4',name:head,view:'Inventory',rows,elements,relationships,progress}
}

function diagram(m,layout='wide',exporting=false){
 const phone=layout==='phone',mid=layout==='mid';
 const W=phone?380:mid?960:1360,H=phone?1950:mid?850:720;
 const label='ArchiMate 4',key='model'+layout;
 const by=id=>m.elements.find(e=>e.id===id);
 const project=n=>'project'+n;
 // Each project is listed once. Game titles are the children of Games.
 const bands=[...m.rows.slice(0,3).map(r=>r.members),[0,1,2,3,4,6,7].map(project),[5,8,9,10,11,12,13].map(project),m.relationships.filter(r=>r.source==='project5').map(r=>r.target)];
 const textBreaks={
 dev:'Development &\nmaintenance',evolution:'Continuous\nevolution',independence:'Test and\nverification',modular:'Modularity &\ncomposability',
 project0:'Claude\nEnhancement',project3:'Panda\nAcademy',project4:'Jarvis\nAgent',project6:'Project\nLife',project8:'Client\nautomations',project9:'Publishing &\nsocial automation',project10:'MMORPG\nmarket analysis',project11:'MMORPG\nstreaming\n& guides',project12:'Comic\nWriting',project13:'Music\nproduction',
 game2:'Konik Karol /\nCharles the\nHorsey',game3:'The Jade Horse /\nThe Nameless\nLake',game6:'School memory\ngames'
 };
 const wrap=(id,narrow=false)=>{
  const s=by(id).name;
  if(!narrow&&s.length<=16)return s;
  if(narrow&&id==='project9')return 'Publishing &\nsocial\nautomation';
  if(narrow&&id==='game6')return 'School\nmemory games';
  return textBreaks[id]||s
 };
 const names=labels;
 const open=id=>`<g data-id="${id}"><title>${terms[by(id).type]} · ${xml(by(id).name)}</title>`;
 const circle=(x,y,r,fill,stroke=fill,sw=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const title=(i,y)=>{
  const c=palette[i],x=phone?22:mid?23:33,r=phone?15:mid?16:21;
  return `<g data-row="${names[i]}">${circle(x,y,r,c)}${txt(x,y+(mid||phone?4.6:5.5),'0'+(i+1),mid||phone?13:16,bg,750)}${txt(x+r+(phone?10:mid?9:13),y+(mid||phone?6:8),names[i],phone?19:mid?17:23,ink,660,'start')}${txt(phone?362:x+r+(mid?9:13),phone?y+5:y+(mid?25:32),terms[kinds[i]],mid||phone?13:15,muted,470,phone?'end':'start')}</g>`
 };
 const children=id=>m.relationships.filter(r=>r.source===id&&r.type==='Aggregation').map(r=>r.target);
 const contents=children('canon');
 const box=(id,x,y,w,h,sz,t,c)=>{
  const a=w/2,b=h/2,k=8,type=by(id).type;
  const d={
   Grouping:`M-${a} -${b}h${.35*w}l8 7H${a}V${b}H-${a}ZM-${a} ${7-b}H${a}`,
   Principle:`M${k-a} -${b}H${a-k}l${k} ${k}V${b-k}l-${k} ${k}H${k-a}l-${k} -${k}V${k-b}Z`,
   Resource:`M-${a} -${b}H${a}V${b}H-${a}Z`,
   DataObject:`M-${a} -${b}H${a}V${b}H-${a}ZM-${a} ${8-b}H${a}`
  }[type];
  const attr=`stroke="${c}" stroke-width="${id==='canon'||type==='DataObject'?1.25:1.6}" stroke-linejoin="round" fill="${c}" fill-opacity="${type==='DataObject' ? .12 : .08}"`;
  let content;
  if(id==='memory'){
   const [child]=children(id);
   content=lines(t,0,23-b,sz,ink,600)
    +box(child,0,14,w-22,h-48,phone||mid?16:18,by(child).name,c);
  }else if(id==='canon'){
   const edge=10,gap=10,cell=(w-2*edge-gap)/2;
   content=txt(edge-a,27-b,t,sz,'#a4dfff',650,'start')
    +`<g aria-hidden="true">${txt(a-edge,27-b,'Data objects',mid||phone?13:14,muted,500,'end')}</g>`
    +contents.map((child,j)=>box(child,(j-.5)*(cell+gap),14,cell,h-48,mid||phone?14:16,by(child).name,c)).join('');
  }else{
   content=lines(t,0,type==='Grouping'||type==='DataObject'?4:6,sz,ink,540);
  }
  return open(id)+`<g transform="translate(${x} ${y})">${d?`<path d="${d}" ${attr}/>`:`<rect x="-${a}" y="-${b}" width="${w}" height="${h}" rx="12" ${attr}/>`}${glyphs[type]?icon(type,a-22,-b+5,15,c):''}${content}</g></g>`
 };
 const parts=[];
 const add=s=>parts.push(s);
 const divider=y=>add(`<path d="M8 ${y}H${W-8}" stroke="#2b4056" stroke-width="1"/>`);
 const colors=[palette[0],palette[1],palette[2],palette[3],palette[3],palette[4]];
 if(!phone){
  const L=mid?148:200,w=W-L-10,ys=mid?[86,225,352,490,628,762]:[84,214,313,418,526,640];
  const hs=mid?[146,92,92,100,108,115]:[144,80,82,88,92,98];
  const memoryWidth=mid?368:474;
  divider(mid?419:364);
  bands.forEach((set,i)=>{
   const y=ys[i];
   let left=L;
   if(i<4)add(title(i,y-9));
   if(i===5)add(txt(L-14,y+5,'Game titles',mid?15:17,colors[i],620,'end'));
   set.forEach((id,j)=>{
    const cw=i===0?(j===0?memoryWidth:(w-memoryWidth)/2):w/set.length;
    const x=left+cw/2;
    left+=cw;
    const t=i===2?by(id).name:wrap(id,mid||i>=3);
    const sz=mid?[17,15,13,13.3,12.9,12.2][i]:[21,18,16,16,15.7,15.5][i];
    add(box(id,x,y,cw-(mid?9:14),hs[i],sz,t,colors[i]))
   });
  });
 }else{
  let top=6;
  const lists=[...bands.slice(0,3),[...bands[3],...bands[4]],bands[5]];
  lists.forEach((list,i)=>{
   const c=palette[i];
   if(i&&i<4)divider(top-4);
   if(i<4){add(title(i,top+24));top+=53}
   if(i===4){add(txt(14,top+18,'Game titles',16,c,650,'start'));top+=32}
   const cols=i===0?1:2,cell=(W-12)/cols,h=[57,82,70,89,91][i];
   list.forEach((id,j)=>{
    const s=i===0||i===2?by(id).name:wrap(id,true);
    const extra=id==='memory'?96:0;
     add(box(id,6+cell*(j%cols+.5),top+h*(Math.floor(j/cols)+.5)+extra/2,cell-10,h-9+extra,i===0?16:14,s,c));
     top+=extra;
   });
   top+=h*Math.ceil(list.length/cols)+12;
  });
 }
 const accessible=m.rows.map(r=>r.name+' — '+r.members.map(id=>xml(by(id).name)+(id==='memory'?' (Canon, data objects: '+contents.map(child=>xml(by(child).name)).join(' and ')+')':'')).join(', ')).join('. ')+'. Games — '+bands[5].map(id=>xml(by(id).name)).join(', ');
 const margin=exporting?30:0;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${layout}" viewBox="${-margin} ${-margin*3} ${W+2*margin} ${H+margin*4}" role="img" aria-label="${label}. ${accessible}" font-family="Segoe UI, Arial, sans-serif"><title>${head} · ${label}</title>
 <defs><pattern id="grid${key}" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1" fill="#4a6984" opacity=".29"/></pattern></defs>
 <rect x="${-margin}" y="${-margin*3}" width="100%" height="100%" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#grid${key})"/>
 ${exporting?txt(0,-29,head+' · '+label,30,ink,650,'start'):''}${parts.join('')}</svg>`;
}

const css=`
:root{color-scheme:dark;--line:#283c51}
*{box-sizing:border-box}
body{margin:0;color:#edf5ff;background:#0b1626;font:16px/1.4 "Segoe UI",Arial,sans-serif}
#page{width:min(94%,1540px);min-height:100svh;margin:auto;display:flex;flex-direction:column}
header,footer,.title,a{display:flex;align-items:center}
header,footer{justify-content:space-between;gap:12px}
header{height:clamp(66px,10svh,96px);border-bottom:1px solid var(--line)}
.title{gap:14px}
h1{font-size:clamp(22px,2.1vw,34px);letter-spacing:-.043em;font-weight:650;line-height:1.15;margin:0}
.brand{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;width:32px;aspect-ratio:1;flex-shrink:0}
.brand i{border-radius:3px;background:var(--tone)}
.version{font-size:15px;letter-spacing:.045em;font-weight:550;color:#a9bfd5;white-space:nowrap}
main{flex:1;display:grid;align-items:center}
main svg{width:100%;height:auto;max-height:calc(100svh - clamp(66px,10svh,96px) - 56px);min-height:454px;display:block}
main .mid,main .phone{display:none}
footer{height:54px;border-top:1px solid var(--line);font-size:14px;color:#b8cce1}
footer b{padding:0 6px;color:#7e92ab}
a{gap:8px;min-height:42px;font-weight:560;text-decoration:none;color:inherit}
a:hover{color:#8cf1df}a:focus-visible{outline:2px solid #66c5ff;outline-offset:3px}
@media(max-width:1000px){
 main .wide{display:none}main .mid{display:block;min-height:620px}
 .title{gap:10px}.brand{width:26px}
}
@media(max-width:740px){
 #page{width:min(95%,550px)}
 header{height:auto;flex-wrap:wrap;gap:4px;padding:17px 7px 12px}
 h1{font-size:clamp(17px,5.5vw,25px)}.brand{width:22px;gap:3px}
 .version{font-size:12px;padding-left:32px;width:100%}
 main .mid{display:none}main .phone{display:block;max-height:none;min-height:0}
 footer{font-size:13px;padding:0 7px}
}
@page{size:A4 landscape;margin:9mm}
@media print{
 body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
 #page{width:100%;max-width:none;min-height:0}
 header{height:16mm}footer{display:none}
 main .mid,main .phone{display:none}main .wide{display:block;min-height:0;max-height:170mm}
}
`;
function render(m){
 const file=encodeURIComponent(diagram(m,'wide',true));
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${head} · ArchiMate 4</title><style>${css}</style></head>
<body><div id="page">
<header><div class="title"><span class="brand" aria-hidden="true">${palette.slice(0,4).map(c=>`<i style="--tone:${c}"></i>`).join('')}</span><h1>${head}</h1></div><span class="version">ArchiMate 4</span></header>
<main id="canvas">${['wide','mid','phone'].map(size=>diagram(m,size)).join('')}</main>
<footer><span>${m.rows[3].members.length} projects <b>·</b> ${m.relationships.filter(r=>r.source==='project5').length} games</span>
<a id="save" download="Architecture-ArchiMate.svg" href="data:image/svg+xml;charset=utf-8,${file}"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M2 12v5h16v-5"/></svg>Save SVG</a></footer>
</div></body></html>`
}
module.exports={overview,diagram,render};
