'use strict';
// A single visual inventory. Rows are categories, never a sequence or a dependency.
const kinds=['Grouping','Principle','Resource','WorkPackage'];
const terms=['Grouping','Principle','Resource','Work package'];
const labels=['Areas','Principles','Resources','Projects'];
const ink='#edf5ff',bg='#0b1626',muted='#a9bfd5';
const palette=['#66c5ff','#37deaf','#b29bff','#ffb54d','#ffd587'];
const inks=[ink,ink,ink,ink];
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
 const relationships=games.map(g=>({type:'Aggregation',source:'project5',target:g.id}));
 const measures=group=>{const set=net.capabilities.filter(c=>!group||Object.hasOwn(c.uses,group.id));return {name:group?group.name:'All areas',counts:['r','g','p','l'].map(k=>set.filter(c=>c.state===k).length),total:set.length}};
 const progress={date:net.snapshot,shared:net.capabilities.filter(c=>Object.keys(c.uses).length>1).length,groups:[...groups.map(measures),measures()]};
 if(new Set(elements.map(e=>e.id)).size!==34||progress.groups.some(g=>g.counts.reduce((a,b)=>a+b)!==g.total))throw Error('Check outline');
 return {language:'ArchiMate',version:'4',name:head,view:'Inventory',rows,elements,relationships,progress}
}

function diagram(m,mode,layout='wide',exporting=false){
 const formal=mode==='notation',phone=layout==='phone',mid=layout==='mid';
 const W=phone?380:mid?960:1360,H=phone?(formal?1740:1725):mid?850:720;
 const label=formal?'ArchiMate 4':'Transit map',key=mode+layout;
 const by=id=>m.elements.find(e=>e.id===id);
 const project=n=>'project'+n;
 // Games is the single interchange to the seven titles from the sketch.
 const tracks=[...m.rows.slice(0,3).map(r=>r.members),[0,1,2,3,4,6,7].map(project),[5,8,9,10,11,12,13].map(project),m.relationships.map(r=>r.target)];
 const textBreaks={
 dev:'Development &\nmaintenance',evolution:'Continuous\nevolution',independence:'Test and\nverification',modular:'Modularity &\ncomposability',
 project0:'Claude\nEnhancement',project3:'Panda\nAcademy',project4:'Jarvis\nAgent',project6:'Project\nLife',project8:'Client\nautomations',project9:'Publishing &\nsocial automation',project10:'MMORPG\nmarket analysis',project11:'MMORPG\nstreaming\n& guides',project12:'Comic\nWriting',project13:'Music\nproduction',
 game2:'Konik Karol /\nCharles the\nHorsey',game3:'The Jade Horse /\nThe Nameless\nLake',game6:'School memory\ngames'
 };
 const wrap=(id,narrow=false)=>{
  const s=by(id).name;
  if(!narrow&&s.length<=16)return s;
  if(!narrow&&id==='game2')return 'Konik Karol /\nCharles the Horsey';
  if(!narrow&&id==='game3')return 'The Jade Horse /\nThe Nameless Lake';
  if(!narrow&&id==='project11')return 'MMORPG\nstreaming & guides';
  if(narrow&&id==='project9')return 'Publishing &\nsocial\nautomation';
  if(narrow&&id==='game3')return 'The Jade Horse /\nThe Nameless\nLake';
  if(narrow&&id==='game6')return 'School\nmemory games';
  return textBreaks[id]||s
 };
 const names=['Areas','Principles','Resources','Projects'];
 const open=id=>`<g data-id="${id}"><title>${terms[kinds.indexOf(by(id).type)]} · ${xml(by(id).name)}</title>`;
 const rail=(d,c,w=7)=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".105" stroke-width="${w+9}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const circle=(x,y,r,fill,stroke=fill,sw=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const terminal=(x,y,c)=>`<path d="M${x} ${y-10}v20" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
 const title=(i,y)=>{
  const c=palette[i],x=phone?22:mid?23:33,r=phone?15:mid?16:21;
  return `<g data-row="${names[i]}">${circle(x,y,r,c)}${txt(x,y+(mid||phone?4.6:5.5),'0'+(i+1),mid||phone?13:16,bg,750)}${txt(x+r+(phone?10:mid?9:13),y+(mid||phone?6:8),names[i],phone?19:mid?17:23,ink,660,'start')}${formal?txt(phone?362:x+r+(mid?9:13),phone?y+5:y+(mid?25:32),terms[i],mid||phone?13:15,muted,470,phone?'end':'start'):''}</g>`
 };
 const stop=(id,x,y,c)=>{
  const size=phone?7:mid?9:11;
  if(id==='project5')return circle(x,y,size+6,bg,ink,3.8)+circle(x,y,size-1,c)+circle(x,y,3,bg);
  if(['dev','gather','memory'].includes(id)&&!phone){
   const r=mid?19:24;
   return circle(x,y,r,bg,c,4)+icon(id,x-r*.54,y-r*.54,r*1.08,c)
  }
  return circle(x,y,size+2,bg,bg,3)+circle(x,y,size,bg,c,mid||phone?3.5:4.2)+circle(x,y,mid||phone?2.8:3.6,ink)
 };
 const box=(id,x,y,w,h,sz,t,c)=>{
  const a=w/2,b=h/2,k=8,type=by(id).type;
  const d={
   Grouping:`M-${a} -${b}h${.35*w}l8 7H${a}V${b}H-${a}ZM-${a} ${7-b}H${a}`,
   Principle:`M${k-a} -${b}H${a-k}l${k} ${k}V${b-k}l-${k} ${k}H${k-a}l-${k} -${k}V${k-b}Z`,
   Resource:`M-${a} -${b}H${a}V${b}H-${a}Z`
  }[type];
  const attr=`stroke="${c}" stroke-width="1.6" stroke-linejoin="round" fill="${c}" fill-opacity=".08"`;
  return open(id)+`<g transform="translate(${x} ${y})">${d?`<path d="${d}" ${attr}/>`:`<rect x="-${a}" y="-${b}" width="${w}" height="${h}" rx="12" ${attr}/>`}${type==='Grouping'?'':icon(type,a-22,-b+5,15,c)}${lines(t,0,type==='Grouping'?4:6,sz,ink,540)}</g></g>`
 };
 const parts=[];
 const add=s=>parts.push(s);
 const divider=y=>add(`<path d="M8 ${y}H${W-8}" stroke="#2b4056" stroke-width="1"/>`);
 const stops=[palette[0],palette[1],palette[2],palette[3],palette[3],palette[4]];
 if(!phone&&!formal){
  const first=mid?154:209,last=W-(mid?19:27),px=mid?217:293,dx=mid?111:157;
  const level=mid?[64,199,333,474,617,751]:[59,175,286,404,518,635];
  const xlists=mid?[[270,547,816],[230,440,650,855],[211,345,479,613,747,881]]:[[348,774,1196],[307,610,916,1223],[290,480,673,867,1057,1246]];
  // A short diagonal with rounded shoulders keeps each line distinct.
  const jog=(x,n)=>`H${x}q10 0 17 ${7*n}l${10} ${10*n}q7 ${7*n} 17 ${7*n}`;
  const offset=[[0,-24,0],[0,0,24,24],[0,0,-24,-24,0,0]];
  level.slice(0,3).forEach((y,i)=>{
   const c=stops[i],xs=xlists[i],t=tracks[i];
   add(title(i,y));
   const ramp=(j,n)=>jog((xs[j]+xs[j+1])/2-22,n);
   add(rail(`M${first} ${y}`+(i===0?ramp(0,-1)+ramp(1,1):i===1?ramp(1,1):ramp(1,-1)+ramp(3,1))+`H${last}`,c,mid?5.5:7));
   add(terminal(last,y+offset[i].at(-1),c));
   xs.forEach((x,j)=>{
    const sy=y+offset[i][j],id=t[j],s=mid&&i!==2?wrap(id,true):by(id).name;
    const ty=sy+(i===0?(mid?43:48):i===1?(mid?-37:-32):mid?33:37);
    add(open(id)+stop(id,x,sy,c)+lines(s,x,ty,mid?(i===2?15:16):(i===0?21:18.5),ink,i===0?640:560)+'</g>')
   });
  });
  const a=level[3],b=level[4],z=level[5],r=mid?25:32,u=mid?169:222;
  divider(mid?408:349);
  add(title(3,a));
  add(rail(`M${first} ${a}H${last-r}Q${last} ${a} ${last} ${a+r}V${b-r}Q${last} ${b} ${last-r} ${b}H${px}`,stops[3],mid?5.5:7));
  add(rail(`M${px} ${b}H${u+r}Q${u} ${b} ${u} ${b+r}V${z-r}Q${u} ${z} ${u+r} ${z}H${last}`,stops[5],mid?5:6));
  add(terminal(last,z,stops[5]));
  for(let i=3;i<6;i++)tracks[i].forEach((id,j)=>{
   const x=px+dx*j,y=level[i],s=wrap(id,mid);
   const size=mid?(i===5?13.1:13.9):i===5?15.7:16.5;
   let t=s;
   if(!mid&&['project0','project13','project8'].includes(id))t=wrap(id,true);
   const ty=y+(mid?31:34)+(t.split('\n').length-1)*size*.62;
   add(open(id)+stop(id,x,y,stops[i])+lines(t,x,ty,size,id==='project5'?palette[4]:ink,id==='project5'?720:560)+'</g>')
  });
 }else if(!phone){
  const L=mid?148:200,w=W-L-10,ys=mid?[65,202,339,479,617,759]:[60,174,288,406,522,641];
  const hs=mid?[85,92,92,100,108,115]:[84,87,86,92,96,98];
  divider(mid?408:348);
  tracks.forEach((set,i)=>{
   const y=ys[i],cw=w/set.length;
   if(i<4)add(title(i,y-9));
   if(i===5)add(txt(L-14,y+5,'Games',mid?15:17,stops[i],620,'end'));
   set.forEach((id,j)=>{
    const x=L+(j+.5)*cw;
    let t=i===2?by(id).name:wrap(id,mid||i>=3);
    const sz=mid?[17,15,13,13.3,12.9,12.2][i]:[21,18,16,16,15.7,15.5][i];
    add(box(id,x,y,cw-(mid?9:14),hs[i],sz,t,stops[i]))
   });
   if(i===4){
    const x=L+cw/2,y0=y+hs[i]/2;
    add(`<path d="M${x} ${y0}l5 8-5 8-5-8Z" fill="none" stroke="${stops[5]}" stroke-width="1.5"/>`)
   }
  });
 }else{
  let top=6;
  const lists=[...tracks.slice(0,3),[...tracks[3],...tracks[4].slice(1),'project5'],tracks[5]];
  lists.forEach((list,i)=>{
   const c=palette[i];
   if(i&&i<4)divider(top-4);
   if(i<4){add(title(i,top+24));top+=53}
   if(formal){
    if(i===4){add(txt(14,top+18,'Games',16,c,650,'start'));top+=32}
    const cols=i===0?1:2,cell=(W-12)/cols,h=[57,82,70,89,91][i];
    list.forEach((id,j)=>{
     let s=i===0||i===2?by(id).name:wrap(id,true);
     add(box(id,6+cell*(j%cols+.5),top+h*(Math.floor(j/cols)+.5),cell-10,h-9,i===0?16:14,s,c))
    });
    top+=h*Math.ceil(list.length/cols)+12;
   }else{
    const x=i===4?55:23;
    const step=[42,42,41,43,43][i],start=top+13,end=start+(list.length-1)*step;
    if(i===4)add(rail(`M23 ${start-59}v8q0 7 6 13l20 20q6 6 6 13V${end}`,c,5));
    else add(rail(`M${x} ${start}V${end}`,c,5));
    list.forEach((id,j)=>{
     const y=start+j*step;
     add(open(id)+stop(id,x,y,c)+txt(x+24,y+5.5,by(id).name,i===4?14.9:16.5,id==='project5'?palette[4]:ink,550,'start')+'</g>');
    });
    top=end+(i===3?46:32)
   }
  });
 }
 const accessible=m.rows.map(r=>r.name+' — '+r.members.map(id=>xml(by(id).name)).join(', ')).join('. ')+'. Games — '+tracks[5].map(id=>xml(by(id).name)).join(', ');
 const margin=exporting?30:0;
 const actualH=phone?(formal?1898:1740):H;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${layout}" viewBox="${-margin} ${-margin*3} ${W+2*margin} ${actualH+margin*4}" role="img" aria-label="${label}. ${accessible}" font-family="Segoe UI, Arial, sans-serif"><title>${head} · ${label}</title>
 <defs><pattern id="grid${key}" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1" fill="#4a6984" opacity=".29"/></pattern></defs>
 <rect x="${-margin}" y="${-margin*3}" width="100%" height="100%" fill="${bg}"/><rect width="${W}" height="${actualH}" fill="url(#grid${key})"/>
 ${exporting?txt(0,-29,head+' · '+label,30,ink,650,'start'):''}${parts.join('')}</svg>`;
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
:root{color:#edf5ff;font:16px/1.45 'Segoe UI',Arial,sans-serif;background:#0b1626;--line:#293d53}
body{margin:0}
[hidden]{display:none!important}
a,button{color:inherit;text-decoration:none;font:inherit;cursor:pointer}
a:focus-visible,button:focus-visible{outline:3px solid #2976be;outline-offset:3px}
#page{width:min(94%,1540px);min-height:100svh;margin:auto;display:flex;flex-direction:column}
header,footer,.title,nav a,button,#save{display:flex;align-items:center}
header,footer{justify-content:space-between;gap:12px}
header{border-bottom:1px solid var(--line);min-height:clamp(70px,10vh,96px)}
h1,h2,h3,p{margin:0}h1{font-size:clamp(22px,2.1vw,34px);letter-spacing:-.043em;font-weight:650;line-height:1.15}
.title{gap:15px}.title svg{width:41px;height:40px}
nav{display:flex;gap:2px;background:#13253a;border-radius:11px;padding:4px}nav a{font-size:15px;font-weight:600;justify-content:center;min-height:36px;padding:6px 18px;color:#b7c8dc;border-radius:8px}nav a[aria-current]{background:#213d53;color:#81f8dc;box-shadow:inset 0 -2px #37deaf}
nav a:hover,#save:hover,button:hover{color:#92ffe4;background-color:#1b3348}
main{flex:1;display:grid;align-items:center}
#canvas{background:#0b1626}
#canvas svg{width:100%;height:auto;max-height:calc(100svh - clamp(70px,10vh,96px) - 58px);min-height:460px;display:block}
#canvas .phone,#canvas .mid{display:none}
footer{border-top:1px solid var(--line);min-height:56px;color:#b6cadd;font-size:14px}
#save{gap:9px;font-size:14px;font-weight:560;border-radius:6px;border:0;background:transparent;padding:9px 0}
#save{margin-left:auto}button span{width:35px;height:20px;display:flex;align-items:center;border:1px solid #9aabba;background:#f3f6f7;border-radius:16px;padding:3px}button span:before{content:'';width:12px;height:12px;background:#647889;border-radius:50%}button[aria-checked=true] span{justify-content:flex-end;background:#146950;border-color:#146950}button[aria-checked=true] span:before{background:white}
#legend{color:#c3d4e5}#legend b{padding:0 8px;color:#7992ac}
.progress{padding:42px 2%;margin:0 auto;width:100%;max-width:1160px}
h2{font-size:clamp(27px,3vw,42px);letter-spacing:-.04em;font-weight:640}
.progress p{font-size:17px;color:#b9ccdf;margin-top:8px}
.summary{display:flex;justify-content:space-between;gap:23px;margin:34px 0;padding-right:2%;font-weight:550}
.summary div{display:flex;align-items:center;gap:10px}i{display:inline-block;width:19px;height:19px;flex-shrink:0;border-radius:50%;background:white}
.r{border:3px solid #37deaf;background:#37deaf;box-shadow:inset 0 0 0 2px #0b1626}.g{border:3px solid #ff927d;background:#0b1626}.p{border:2px dashed #a5b8d2;background:#0b1626}.l{background:#a9ceec}
.summary b{font-size:30px;font-weight:620}.area{display:grid;align-items:center;grid-template-columns:31% 1fr;gap:18px;border-top:1px solid var(--line);padding:26px 0}
.area h3{font-size:clamp(17px,1.55vw,21px);line-height:1.25;font-weight:600}
.track{display:flex;align-items:center;justify-content:space-between;position:relative;max-width:660px}
.track:before{content:'';position:absolute;left:8px;right:8px;height:3px;background:#314962;z-index:-1}
.numbers{margin-top:11px;display:flex;flex-wrap:wrap;gap:4px 18px;color:#b9ccdf;font-size:15px}
.progress .note{font-size:15px;margin-top:14px}
@media(min-width:1051px) and (max-height:680px){header{min-height:66px}footer{min-height:52px}#canvas svg{max-height:calc(100svh - 120px);min-height:455px}}
@media(max-width:1000px){
 #canvas .wide{display:none}#canvas .mid{display:block;min-height:0;max-height:calc(100svh - 138px)}
 #page{width:94%}header{min-height:74px}footer{min-height:60px}.title{gap:9px}
 .title svg{width:34px}nav a{font-size:14px;padding:6px 15px}
 .progress{padding:26px 0}.summary{gap:10px}.summary div{gap:6px;font-size:15px}
}
@media(max-width:740px){
 header{padding:19px 0 14px;flex-direction:column;justify-content:center;gap:14px}
 h1{font-size:clamp(18px,5.5vw,25px)}.title svg{width:29px;height:29px}
 nav{width:100%;max-width:430px}nav a{white-space:nowrap;flex:1;min-height:32px;padding:4px 5px;font-size:clamp(12px,3.8vw,15px)}
 #page{width:min(93%,490px)}#canvas .mid{display:none}#canvas .phone{display:block;max-height:none;min-height:0}
 .progress{padding:17px 6px}.progress p{font-size:15px}.area{display:block;padding:18px 0}
 .summary{display:grid;grid-template-columns:1fr 1fr;row-gap:6px;margin:18px 0}.summary b{font-size:22px}
 .track{margin-top:17px}.track i{width:15px;height:15px}.numbers{font-size:13px;gap:12px}
 .progress .note{font-size:13px}.area h3{font-size:17px}
 footer{flex-wrap:wrap;gap:4px 10px;padding:6px 0 12px}button,#save{font-size:13px;gap:7px}#legend{font-size:13px}
}
@page{size:A4 landscape;margin:10mm}
@media print{
 #page{width:100%;min-height:0}nav,button,#save,footer{display:none}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
 header{min-height:55px;padding-bottom:8px}#canvas{background:none}#canvas .mid,#canvas .phone{display:none}
 #canvas .wide{display:block;max-height:166mm;min-height:0}.progress{padding:12px}.area{padding:16px 0}
}
`;
const runtime=`
const el=id=>document.getElementById(id);
function update(){
 const evidence=location.hash==='#progress';
 const formal=location.hash==='#notation';
 el('canvas').hidden=evidence;
 el('progressPage').hidden=!evidence;
 el('diagram').hidden=formal;el('formal').hidden=!formal;
 el('save').hidden=evidence;el('legend').hidden=evidence;
 el('date').hidden=!evidence;
 for(const link of document.querySelectorAll('nav a')){
  if(link.hash===(evidence?'#progress':formal?'#notation':'#map'))link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 if(!evidence){
  const svg=el(formal?'formal':'diagram').querySelector('.wide').cloneNode(true);
  svg.setAttribute('viewBox','-30 -90 1420 840');
  const label=document.createElementNS(svg.namespaceURI,'text');
  label.setAttribute('x','0');label.setAttribute('y','-30');label.setAttribute('font-size','30');label.setAttribute('font-weight','600');label.setAttribute('fill','#edf5ff');
  label.textContent=document.querySelector('h1').textContent+(formal?' · ArchiMate 4':' · Transit map');
  const bg=document.createElementNS(svg.namespaceURI,'rect');
  Object.entries({x:-30,y:-90,width:1420,height:840,fill:'#0b1626'}).forEach(([k,v])=>bg.setAttribute(k,v));
  svg.prepend(bg,label);el('save').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
  el('save').download=formal?'ArchiMate-4.svg':'Architecture.svg'
 }
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',update);update();
`;
function render(m){
 const versions=k=>['wide','mid','phone'].map(v=>diagram(m,k,v)).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'"><title>${head} · Architecture</title><style>${css}</style></head>
 <body><div id="page"><header><div class="title"><svg viewBox="0 0 42 39" aria-hidden="true" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#66c5ff" d="M3 9h12l6-6"/><path stroke="#37deaf" d="M3 18h16L32 5"/><path stroke="#b29bff" d="M3 27h19l16-16"/><path stroke="#ffb54d" d="M3 36h23l12-12"/><circle cx="11" cy="18" r="3" stroke="#37deaf" fill="white" stroke-width="2.7"/></svg><h1>${head}</h1></div>
 <nav aria-label="View"><a href="#map" aria-current="page">Transit map</a><a href="#notation">ArchiMate 4</a><a href="#progress">Progress</a></nav></header>
 <main><div id="canvas"><div id="diagram">${versions('map')}</div><div id="formal" hidden>${versions('notation')}</div></div>${progress(m.progress)}</main>
 <footer><span id="legend">14 projects <b>·</b> 7 games</span><a id="save" download="Architecture.svg"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M2 12v5h16v-5"/></svg>Save SVG</a><span id="date" hidden>Snapshot · ${m.progress.date}</span></footer>
 </div><script>${runtime}</script></body></html>`
}
module.exports={overview,diagram,render};
