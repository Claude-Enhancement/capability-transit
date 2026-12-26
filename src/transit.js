
'use strict';
const $=id=>document.getElementById(id),{states,areas,links,journeys,board}=net,stations=net.capabilities,area=id=>areas.find(a=>a.id===id[0]),get=id=>stations.find(s=>s.id===id);
for(const a of areas)a.stations=a.order.map(get);
const date=new Date(net.snapshot+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const paths={catalogue:'M3 4h18v16H3zM3 9h18M3 14h18M9 4v16',map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',journeys:'M4 5h12a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h12M6 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 14a2 2 0 1 1-4 0 2 2 0 1 1 4 0',progress:'M4 20V10m8 10V4m8 16v-7',architecture:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',close:'M5 5l14 14M19 5L5 19',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',out:'M11 5H4v15h15v-7M10 14L21 3m-8 0h8v8',swap:'M3 8h17l-4-4M21 16H4l4 4',guide:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18M12 11v5m0-9v.5',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'};
const ic=(k,n=18)=>`<svg class="ico" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const tag=id=>`<span class="codetag" style="--route:var(--${id[0]})">${id}</span>`,badge=id=>`<span class="badge" style="--route:var(--${id[0]})">${id[0]}</span>`;
const allKeys=Object.keys(states),count=(k,list=stations)=>list.filter(s=>s.state===k).length,mark=k=>`<i aria-hidden="true" class="symbol ${k}" style="--st:var(--${k});font-style:normal">${k==='g'?'!':k==='l'?'✓':''}</i>`,status=k=>`<span class="state" style="--st:var(--${k})">${mark(k)}${states[k][0]}</span>`;
const selected=ok=>ok?' aria-current="page"':'';
const heading=(title,desc,more='')=>`<div class="head"><div><h1>${title}</h1><p>${desc}</p></div>${more}</div>`;
const routes=(current='')=>`<div class="routes">${areas.map(a=>`<a href="#line/${a.id}" style="--route:var(--${a.id})"${selected(a.id===current)}>${badge(a.id)}${a.name}${ic('next',14)}</a>`).join('')}</div>`;
const stage=$('stage'),modal=$('detail');let view='',lastFocus;
const target=id=>'#'+view+'~'+id;
const ref=id=>`<a class="mini" href="${target(id)}">${tag(id)}${get(id).label}${ic('next',14)}</a>`;
const textAt=(x,y,s,size=15,fill='#ecf4ff',weight=600,anchor='middle',c='')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}" class="${c}">${s.replaceAll('&','&amp;')}</text>`;
const drawTrack=(d,stroke,w)=>`<path d="${d}" class="track" stroke="${stroke}" stroke-width="${w}"/>`;

const used=s=>areas.filter(a=>Object.hasOwn(s.uses,a.id)),multi=s=>used(s).length>1,shared=stations.filter(multi);
function memberships(s){
 return `<span class="members" aria-label="${used(s).map(a=>a.name).join(', ')}">${used(s).map(a=>badge(a.id)).join('')}</span>`
}
const sharedLink=()=>`<a class="capsLink" href="#catalogue/shared">${shared.length} shared ${ic('next',14)}</a>`;
function graphic(){
 const paths={
 G:'M49 78H340 Q356 78 367 89 L416 138 Q427 149 443 149 H532 Q548 149 559 160 L613 214 Q624 225 640 225 H996 Q1012 225 1023 214 L1148 89 Q1159 78 1175 78 H1524',
 M:'M49 245H324 Q340 245 351 234 L405 180 Q416 169 432 169 H523 Q539 169 550 180 L604 234 Q615 245 631 245 H1003 Q1019 245 1030 256 L1083 309 Q1094 320 1110 320 H1207 Q1223 320 1234 309 L1287 256 Q1298 245 1314 245 H1524',
 D:'M49 414H520 Q536 414 546 399 L622 280 Q632 265 648 265 H994 Q1010 265 1021 276 L1074 329 Q1085 340 1101 340 H1202 Q1218 340 1229 351 L1281 403 Q1292 414 1308 414 H1524'
 };
 const layout={
 G01:[137,78,-1],G03:[236,78,-1],G04:[338,78,-1],G05:[1175,78,-1],G06:[1283,78,-1],G07:[1396,78,-1],G09:[1501,78,-1],
 M05:[208,245,1],M08:[1343,245,-1],M09:[1467,245,-1],
 D01:[131,414,1],D02:[232,414,1],D03:[334,414,1],D04:[433,414,1],D05:[529,414,1],D07:[1307,414,1],D08:[1404,414,1],D09:[1500,414,1],
 S05:[443,159,-1],S06:[523,159,1],S01:[660,245,1],S02:[767,245,1],S03:[878,245,1],S04:[986,245,1],S07:[1102,330,-1],S08:[1200,330,1]
 };
 const tracks=areas.map((a,i)=>{
 const y=[78,245,414][i],color=a.color;
 return `<g opacity=".11">${drawTrack(paths[a.id],color,15)}</g>${drawTrack(paths[a.id],color,5.6)}
 <path stroke="${color}" d="M1525 ${y-8}v16" stroke-width="5" stroke-linecap="round"/>
 <a class="lineStart" href="#line/${a.id}" aria-label="${a.name} line" transform="translate(49 ${y})"><circle r="23" fill="${color}"/>${textAt(0,7,a.id,22,'#071522',800)}</a>`}).join('');
 const stops=stations.map(s=>{
 const [x,y,side]=layout[s.id],lines=used(s),h=(lines.length-1)*10,gap=s.state==='g',color=gap?'#ff9383':multi(s)?'#e5f1ff':lines[0].color;
 const ytext=side*(h+37)+6,sz=multi(s)?16:14.5;
 const ports=lines.map((l,i)=>`<path d="M-21 ${20*i-h}h42" stroke="${l.color}" stroke-width="5.6"/>`).join('');
 const marks=h?`<rect x="-18" y="${-18-h}" width="36" height="${36+h*2}" rx="18" stroke="#0a1120" stroke-width="5" fill="#152235"/>
 <rect x="-17" y="${-17-h}" width="34" height="${34+h*2}" rx="17" stroke="${color}" stroke-width="3" fill="${gap?'#39252d':'#142438'}" ${s.state==='p'?'stroke-dasharray="6 4"':''}/>
 ${lines.map((l,i)=>`<circle cy="${20*i-h}" r="5.5" fill="${l.color}"/>`).join('')}
 ${gap?`<circle cx="16" cy="${-h-10}" r="11.5" stroke="#101c2a" stroke-width="2.4" fill="#ff9383"/>${textAt(16,-h-4,'!',16,'#241218',850)}`:''}`:
 `<circle r="18" fill="#0c1625"/><circle r="${sz}" fill="${gap?'#3e252a':'#0f1b2c'}" stroke-width="3.3" stroke="${color}" ${s.state==='p'?'stroke-dasharray="5 3"':''}/>
 ${gap?textAt(0,6,'!',18,'#ffb3a5',800):s.state==='r'?`<circle r="6.4" fill="${color}"/>`:''}`;
 const title=`${s.id} · ${s.title} · ${lines.map(l=>l.name).join(' + ')} · ${states[s.state][0]}`;
 return `<a class="stop" data-id="${s.id}" style="--route:${color}" href="${target(s.id)}" aria-label="${title}" transform="translate(${x} ${y})"><title>${title}</title>
 <rect x="-42" y="${-h-(side<0?54:24)}" width="84" height="${78+2*h}" fill="transparent"/>
 <rect class="halo" x="-26" y="${-26-h}" width="52" height="${52+2*h}" rx="26" fill="${color}" fill-opacity=".26"/>
 ${h?ports:''}${marks}${s.state==='l'?textAt(0,6,'✓',17,'#62e8ab'):''}${textAt(0,ytext,s.label,16,'#f4f8ff',630,'middle','sname')}</a>`
 }).join('');
 let streets='';
 for(let i=0;i<36;i++){const x=i*58-180;streets+=`M${x} -20v590 M-10 ${i*44-130}h2000 `}
 return `<svg class="mapview" viewBox="0 0 1560 490" aria-label="Three functional areas use one capability catalogue. Stations with multiple dots are shared.">
 <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#7fa7c9" opacity=".17"/></pattern><linearGradient id="wash" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#132236"/><stop offset="1" stop-color="#0e1a2a"/></linearGradient></defs>
 <rect width="1560" height="490" fill="url(#wash)"/><rect width="1560" height="490" fill="url(#grid)"/><g stroke="#8098b2" fill="none" opacity=".07"><path d="${streets}" transform="rotate(-24 710 215)"/><path stroke-width="8" d="M115 -16 L365 240H510L753 506M1040 -60L760 230H635L450 520M1090 515L855 224l280-273"/></g>
 <rect x="603" y="161" width="435" height="179" fill="#b9d1ff" opacity=".042" rx="29"/>
 <a class="allShared" href="#catalogue/all-three"><path d="M648 184v-11h75m194 0h75v11" fill="none" stroke="#597390" stroke-width="1.6"/>
 ${textAt(821,178,'ALL THREE AREAS',14,'#c4d6eb',700,'middle','mapcap')}</a>
 ${tracks}${stops}</svg>`;
}
function mobile(){
 return `<div class="compactList"><div class="mobShared"><div class="pair"><b>Shared stations</b>${sharedLink()}</div>
 ${shared.map(s=>`<a class="mobileStation" href="${target(s.id)}" style="--route:var(--S)"><span class="stepDot">${mark(s.state)}</span><b>${s.label}</b>${memberships(s)}${ic('next',15)}</a>`).join('')}</div>
 ${areas.map(a=>`<details class="mobileLine" style="--route:${a.color}" open><summary>${badge(a.id)} ${a.name} ${ic('next',16)}</summary><small>Specific to this area</small>${a.stations.filter(s=>!multi(s)).map(s=>`<a class="mobileStation" href="${target(s.id)}"><span class="stepDot">${mark(s.state)}</span><b>${s.label}</b>${status(s.state)}${ic('next',16)}</a>`).join('')}<a class="mini" href="#line/${a.id}">All ${a.stations.length} on this line ${ic('next',15)}</a></details>`).join('')}</div>`
}
function catalogue(filter){
 const sets={all:stations,shared, 'all-three':shared.filter(s=>used(s).length===3),specific:stations.filter(s=>!multi(s))};
 const names={all:'All capabilities',shared:'Shared','all-three':'All three areas',specific:'One area'};
 return heading('Capability catalogue','Read across a row to see which areas use the same capability. Select it to compare their uses and evidence.',`<a class="mini" href="#architecture/10">${ic('architecture')} ArchiMate matrix</a>`)+
 `<div class="tabs catTabs">${Object.keys(sets).map(k=>`<a href="#catalogue/${k}"${selected(k===filter)}>${names[k]} · ${sets[k].length}</a>`).join('')}</div>
 <div class="matrix panel"><div class="matrow mathead"><b>Capability</b>${areas.map(a=>`<a href="#line/${a.id}" aria-label="${a.name}">${badge(a.id)} <span>${a.name}</span></a>`).join('')}<span>Evidence</span></div>
 ${sets[filter].map(s=>`<a class="matrow" href="${target(s.id)}" data-station="${s.id}"><div>${tag(s.id)}<b>${s.title}</b></div>${areas.map(a=>`<span class="matrixpoint" style="--route:${a.color}" aria-label="${s.uses[a.id]?a.name:'Outside '+a.name}">${s.uses[a.id]?badge(a.id):'–'}</span>`).join('')}${status(s.state)}</a>`).join('')}</div>
 <p class="caption">One record per capability. A rehearsal in one area does not establish that the others can use it successfully.</p>`;
}
const counts=a=>allKeys.map(k=>`${count(k,a.stations)} ${k==='g'?(count(k,a.stations)===1?'gap':'gaps'):states[k][0].toLowerCase()}`).join(' · ');
function network(){
 return heading('Capability map','3 areas &nbsp; / &nbsp; '+stations.length+' distinct capabilities &nbsp; / &nbsp; '+sharedLink(),routes())+`<div class="network">${graphic()}${mobile()}
 <div class="legend">${allKeys.map(k=>`<a href="#progress/${k}">${mark(k)}<span><strong>${count(k)}</strong> ${k==='g'?'Known gaps':states[k][0]}</span></a>`).join('')}<span class="hint">Multi-dot stations serve several areas</span><a class="key" href="${target('guide')}">${ic('guide',17)} Map guide</a></div></div>
 <div class="summary panel">
 <a class="metric" href="#progress"><span class="big">${board.phase}</span><div><div class="tag dot">Current milestone</div><b>${board.reason}</b><small>Private use on hold</small></div>${ic('next',16)}</a>
 <a class="metric" href="#progress"><div class="dots">${stations.map(s=>`<span style="background:${s.state==='p'?'#415977':'var(--'+s.state+')'}"></span>`).join('')}</div><div><div class="tag">Distinct capabilities</div><b>${count('r')} of ${stations.length} rehearsed</b><small>Fictional data · ${count('l')} live</small></div>${ic('next',16)}</a>
 <a class="metric" href="#architecture/01"><div class="spot">${ic('architecture',26)}</div><div><div class="tag">ArchiMate 4</div><b>What success looks like</b><small>Trace the goals to their evidence</small></div>${ic('next',16)}</a></div>`;
}
function line(a){
 return `<div class="crumb"><a class="back" href="#map">${ic('back',15)} Network</a> / Line ${a.id}</div>`+heading(`<span class="lineTop">${badge(a.id)} ${a.name}</span>`,a.goal,routes(a.id))+`<div class="network"><div class="transitStrip" style="--route:${a.color}">${a.stations.map(s=>`<a href="${target(s.id)}"><span class="mark">${mark(s.state)}</span>${s.label}</a>`).join('')}</div><div class="lineDesc"><div><b>${a.stations.length} capabilities &nbsp; · &nbsp; ${a.stations.filter(multi).length} shared</b><p>${a.detail}</p></div><a class="mini" href="#architecture/0${6+areas.indexOf(a)}">ArchiMate view ${ic('next',14)}</a></div></div><div class="stationGrid group">${a.stations.map(s=>`<a href="${target(s.id)}"><div class="pair">${tag(s.id)}${status(s.state)}</div><h3>${s.title}</h3><p>${s.uses[a.id]}</p>${multi(s)?'<div class="inline also">'+memberships(s)+' Shared capability</div>':''}</a>`).join('')}</div>`;
}


function trips(i){
 const [title,question,outcome,steps]=journeys[i];
 return heading('Journeys','Follow a proposed use case across the three lines. The steps show intended behavior.')+`<div class="two"><div class="journeyNav panel">${journeys.map((j,n)=>`<a href="#journeys/${n}"${selected(n===i)}><span class="idx">0${n+1}</span>${j[0]}${ic('next',16)}</a>`).join('')}</div>
 <div class="journey padded panel"><div class="tag">Proposed scenario &nbsp; / &nbsp; 0${i+1}</div><h2>${title}</h2><p class="lead">${question}</p><ol class="steps">${steps.map(([id,text],n)=>`<li><a href="${target(id)}" style="--route:var(--${id[0]});--next:var(--${(steps[n+1]?.[0]||id)[0]})"><span class="stepDot">${mark(get(id).state)}</span><div><div class="inline desc">${tag(id)} <strong>${get(id).title}</strong> ${status(get(id).state)}</div><p>${text}</p></div>${ic('next',17)}</a></li>`).join('')}</ol><div class="callout"><div class="tag">Expected result</div><p>${outcome}</p></div></div></div>`
}
function progress(k){
 return heading('Progress','Evidence as of '+date+'. A rehearsal covers a limited example. Only acceptance in the intended environment counts as live.')+`<div class="progressGrid">
 <div class="panel padded"><h2>Evidence across ${stations.length} capabilities</h2><p>Across all areas, each capability counts once. The line breakdowns overlap and use the same evidence for shared capabilities.</p>
 <div class="uniqueCounts">${allKeys.map(k=>`<a href="#progress/${k}"><b>${count(k)}</b>${status(k)}</a>`).join('')}</div>
 ${areas.map(a=>`<a class="progressLine" href="#line/${a.id}"><div class="pair"><div class="inline">${badge(a.id)}<b>${a.name}</b><small>${a.stations.length} uses · ${a.stations.filter(multi).length} shared</small></div>${ic('next')}</div><div class="bar">${allKeys.flatMap(k=>a.stations.filter(s=>s.state===k).map(s=>`<i class="${k}" style="--st:var(--${k})"></i>`)).join('')}</div><div class="lineCount">${counts(a)}</div></a>`).join('')}</div>
 <div class="panel padded"><div class="inline"><div class="tag dot">${board.phase} &nbsp; / &nbsp; Current milestone</div></div><h2 style="margin-top:9px">${board.reason}</h2><p>Private use is on hold. Access boundaries and protected recovery still need verification.</p>
 <div class="callout"><b>Work board</b><div class="bar">${Object.values(board.counts).map((n,i)=>n?`<i style="flex:${n};--st:${['#42dabc','#b09aff','#ffc269','#ff8f7e','#53677f'][i]}"></i>`:'').join('')}</div><p class="lineCount">${Object.entries(board.counts).map(([name,n])=>n+' '+name.toLowerCase()).join(' · ')}</p><small>Card counts describe work on the board. They do not measure capability acceptance.</small></div>
 <div class="workNote"><b>Current focus</b><p>Verify access boundaries before private use. The full recovery and coordinator replacement trials are still open.</p></div>
 </div></div>
 <div id="byState"><div class="head"><div><h2>Evidence by status</h2><p>Open any station for its acceptance example and the limits of the current evidence.</p></div></div>
 ${allKeys.map(state=>`<details class="evidenceList panel" id="ev-${state}" ${state===k?'open':''}><summary><div>${status(state)}<p class="caption">${states[state][1]}</p></div><span class="inline">${count(state)} ${ic('next',17)}</span></summary>${stations.filter(s=>s.state===state).map(s=>`<a class="station" href="${target(s.id)}">${tag(s.id)}<div><b>${s.title}</b> ${memberships(s)}<p>${s.proof}</p></div>${ic('next',17)}</a>`).join('')||'<p class="padded">No capabilities have live acceptance in this snapshot.</p>'}</details>`).join('')}</div>
 <div class="panel padded group"><h3>How to read this snapshot</h3><p class="caption">A known gap takes precedence over a successful example. Proposed means no suitable demonstration was identified. The proposed journeys have no end-to-end acceptance yet. The page reads a fixed snapshot and never starts work.</p></div>`
}

const pages=net.model.views,concepts=new Map(net.model.elements.map(e=>[e.id,e])),relations=new Map(net.model.relationships.map(r=>[r.id,r]));
const kindName=t=>t.replace(/([a-z])([A-Z])/g,'$1 $2');
const shortName=v=>v.short||({'05':'Areas','06':'Gathering','07':'Memory area','08':'Development','09':'Flows','10':'Matrix'})[v.key];
const modelURL=URL.createObjectURL(new Blob([JSON.stringify(net.model,null,2)+'\n'],{type:'application/json'}));
function drawConcept(n){
 const {x,y,w,h,type,id}=n,e=concepts.get(id),b=x+w,z=y+h;
 const [ink,fill]=({Motivation:['#694fac','#f1ebff'],Strategy:['#82531d','#fff3d8'],Business:['#7a4e09','#fff3cd'],Common:['#036953','#e2f8f2'],Application:['#225888','#e6f3ff']})[e.domain];
 const goal=e.domain==='Motivation',rounded=['Capability','Process','Event','Service'].includes(type),r=type==='Service'?h/2:rounded?16:2;
 const shape=goal?`<path d="M${x+12} ${y}H${b-12}l12 12V${z-12}l-12 12H${x+12}l-12 -12V${y+12}z"/>`:type==='Event'?`<path d="M${x} ${y}H${b-27}q54 ${h/2} 0 ${h}H${x}q36 -${h/2} 0 -${h}Z"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
 const inset=type==='Service'?37:type==='Event'?33:19;
 const head=type==='Capability'?id+'   /   CAPABILITY':kindName(type).toUpperCase();
 const art={Process:'M1 7h12V2l9 9-9 9v-5H1Z',ApplicationComponent:'M5 6V1h16v20H5v-5M5 10v2M1 6h9v4H1zM1 13h9v4H1z',Capability:'M1 15h7V8h7V2h6v19H1zM8 15v6m7-13v13M8 15h7',Goal:'M12 2a10 10 0 1 1-1 0ZM12 7a5 5 0 1 1-1 0ZM12 12l10-10',DataObject:'M2 3h19v17H2zM2 8h19',BusinessActor:'M11 1a4 4 0 1 1-.2 0M11 9v6l-7 7M11 15l7 7M3 11h16',Role:'M6 4h11a5 8 0 0 1 0 16H6a5 8 0 0 1 0-16a5 8 0 0 1 0 16',Service:'M9 5h6a7 7 0 0 1 0 14H9a7 7 0 0 1 0-14Z',Principle:'M2 7h18L11 1Z M5 10v8M11 10v8M17 10v8M2 21h18',Requirement:'M1 5h20v13H1Z',Outcome:'M4 22V2h16l-4 5 4 5H4',Resource:'M2 4h19v16H2ZM5 8h13M5 12h13M5 16h13',Event:'M1 5h15a6 7 0 0 1 0 14H1Q8 12 1 5Z'};
 const lines=[''];for(let word of e.name.split(' ')){const last=lines.length-1,val=(lines[last]+' '+word).trim();if(val.length>Math.floor((w-2*inset)/11.5)&&lines[last])lines.push(word);else lines[last]=val}
 const titleY=y+(lines.length===1?h/2+21:h/2+8);
 return `<a class="entity" href="${target(id)}" aria-label="${kindName(type)} · ${e.name}" data-element="${id}"><title>${e.description.replaceAll('&','&amp;')}</title><g class="shape" stroke="${ink}" stroke-width="1.85" fill="${fill}">${shape}</g>
  ${textAt(x+inset,y+26,head,14,ink,740,'start','typeLabel')}
  <path d="${art[type]}" transform="translate(${b-24-inset} ${y+11}) scale(.87)" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round"/>
  ${lines.map((l,i)=>textAt(x+inset,titleY+i*24,l,21,'#122c43',650,'start','entityName')).join('')}</a>`;
}
function drawLink(e){
 let {points:p,kind:k}=e,rel=relations.get(e.relationship);
 const marker=(at,from,shape)=>`<g transform="translate(${at[0]} ${at[1]}) rotate(${Math.atan2(at[1]-from[1],at[0]-from[0])*180/Math.PI})">${shape}</g>`;
 const head=shape=>marker(p.at(-1),p.at(-2),shape),tail=shape=>marker(p[0],p[1],shape);
 const triangle='<path d="M0 0l-15 -7v14z"/>',open='<path d="M-13 -6L0 0l-13 6" fill="none"/>',read=rel.access?.includes('Read'),write=rel.access?.includes('Write');
 const end=k==='Realization'?head('<path d="M0 0l-17 -8v16z" fill="#fcfdff"/>'):k==='Triggering'?head(triangle):k==='Assignment'||write?head(open):'';
 const start=k==='Assignment'?tail('<circle cx="-4.5" cy="0" r="4.5"/>'):read?tail(open):'';
 const dash=k==='Access'?'2 6':k==='Realization'?'9 5':'none';
 return `<g stroke="#38536a" fill="#38536a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><title>${rel.type} ${rel.access||''}</title><polyline points="${p.map(pt=>pt.join(',')).join(' ')}" fill="none" stroke-dasharray="${dash}"/>${start}${end}</g>`
}

function printPage(v){
 const txt=(x,y,s,size=18,c='#192f45',w=500,anchor='start')=>textAt(x,y,s,size,c,w,anchor);
 const palette={G:['#8c4a00','#fff1d8'],M:['#006856','#ddf9f1'],D:['#5640a6','#eee9ff'],S:['#425d7e','#e8eff8']};
 const nodes=v.nodes.map(n=>{
  if(n.concept)return drawConcept(n);
  const [ink,fill]=palette[n.line],y=n.y+n.h/2+6;
  return `<a href="${n.top?'#line/'+n.line:target(n.id)}" aria-label="${n.name}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${n.top?0:9}" stroke="${ink}" stroke-width="1.8" fill="${fill}" ${n.top?'stroke-dasharray="9 5"':''}/>
   ${n.top?'':txt(n.x+14,y,n.id,16,ink,700)}${txt(n.x+(n.top?20:61),y,n.name,n.top?22:17.5,'#112944',650)}
   ${n.top?`<rect x="${n.x+n.w-39}" y="${n.y+n.h/2-9}" width="23" height="18" stroke="${ink}" stroke-width="2" fill="none" stroke-dasharray="4 2"/>`:`<path d="M2 14h6V8h6V2h6v18H2zM8 14v6m6-12v12M8 14h12M14 8h6" transform="translate(${n.x+n.w-33} ${n.y+n.h/2-11})" stroke="${ink}" stroke-width="1.7" fill="none"/>`}</a>`
 }).join('');
 const diamonds=new Set(),edge=v.edges.map(e=>{if(!["Aggregation","Flow"].includes(e.kind))return drawLink(e);let [x,y]=e.points[0],[u,z]=e.points.at(-1),flow=e.kind==='Flow',seen=diamonds.has(e.s);diamonds.add(e.s);
 const line=flow?e.points:[[x,y+20],...e.points.slice(1)];
 return `<polyline points="${line.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#30495d" stroke-width="2" stroke-dasharray="${flow?'9 5':'none'}"/>${flow?`<path d="M${u} ${z}l-16 -7v14z" fill="#30495d"/>`:seen?'':`<path d="M${x} ${y}l6.5 10-6.5 10-6.5-10z" stroke="#30495d" stroke-width="2" fill="#fcfdff"/>`}`}).join('');
 function annotate(n){
   const mx=n.x+n.w/2,my=n.y+n.h/2;
   if(n.kind==='key')return `<rect x="45" y="880" width="1510" height="57" rx="8" fill="#ecf1f8"/>${txt(64,915,n.text,17,'#354f68',550)}`;
   if(n.kind==='section')return txt(n.x,my+6,n.text,n.size,'#3a5972',700);
   if(n.kind==='cell'&&n.line)return `<circle cx="${mx}" cy="${my}" r="16" stroke="${palette[n.line][0]}" stroke-width="1.6" fill="${palette[n.line][1]}"/>${txt(mx,my+5.5,n.text,16,palette[n.line][0],700,'middle')}`;
   return txt(n.kind==='text'?n.x:mx,my+6,n.text,n.size,'#324d63',n.size>18?650:450,n.kind==='text'?'start':'middle');
 }
 return `<svg class="blueprint" viewBox="0 0 1600 1000" role="group" aria-label="ArchiMate view ${v.key}"><rect width="1600" height="1000" fill="#fcfdff"/>
 ${txt(45,40,'ARCHIMATE 4     /     PROPOSED ARCHITECTURE',16,'#3f5b75',700)}${txt(1550,40,'VIEW   '+v.key,17,'#3f5b75',700,'end')}
 ${txt(44,91,v.name,41,'#152c44',700)}${txt(45,130,v.desc,20,'#344e67',450)}
 ${edge}${nodes}${v.notes.map(annotate).join('')}
 ${txt(46,976,'Personal AI platform   /   Capability Transit',16,'#4c637b')}${txt(1550,976,'Target architecture',16,'#4c637b',500,'end')}</svg>`;
}
function arch(v){
 const extra={'02':[0,'A change in the source'],'03':[1,'Two projects overnight'],'04':[2,'A coordinator swap']}[v.key];
 return heading('ArchiMate 4','Explore the proposed design. Select an element to see its connections or a capability to see its evidence.',`<div class="inline export"><a class="footLink" href="${modelURL}" download="ArchiMate-4.json" title="Capability Transit project JSON">${ic('download',16)} Model JSON</a><button class="footLink" id="printbutton">${ic('download',16)} Print all views</button></div>`)+`<div class="archNav panel" aria-label="Architecture views">${pages.map(p=>`<a href="#architecture/${p.key}"${selected(v===p)}><span class="idx">${p.key}</span>${shortName(p)}</a>`).join('')}</div>
 <div class="drawing" tabindex="0" aria-label="Scrollable diagram">${printPage(v)}</div>
 <div class="caption belowDiagram">${extra?`<a class="mini" href="#journeys/${extra[0]}">${ic('journeys')} Follow the journey · ${extra[1]} ${ic('next',14)}</a>`:`<a class="mini" href="#map">${ic('map')} Return to the network</a>`}
 <span>View ${v.key} of ${pages.length} &nbsp; · &nbsp; Scroll sideways on smaller screens</span></div>
 <div class="panel padded group"><h2>Principles across all three areas</h2><div class="principles">${net.model.elements.filter(e=>e.type==='Principle').map(e=>`<a href="${target(e.id)}"><h3>${e.name} ↗</h3><p>${e.description}</p></a>`).join('')}</div></div>`;
}
function connected(id){
 const list=net.model.relationships.filter(r=>r.type!=='Aggregation'&&r.type!=='Flow'&&(r.source===id||r.target===id));
 const views=pages.filter(v=>v.nodes.some(n=>n.id===id)&&(!get(id)||nFocus(v,id)));
 function nFocus(v,id){return v.nodes.some(n=>n.id===id&&n.concept)}
 return (views.length?`<h3>In the architecture</h3><div class="linkrow">${views.map(v=>`<a class="mini" href="#architecture/${v.key}"><span class="idx">${v.key}</span>${v.name}${ic('next',14)}</a>`).join('')}</div>`:'')+
 (list.length?`<h3>Model connections</h3><div class="modelRelations">${list.map(r=>{
  const out=r.source===id,peer=concepts.get(out?r.target:r.source);
  const title=r.type==='Association'?'Associated with':r.type==='Access'?(out?'Access to':'Access by')+' · '+kindName(r.access).toLowerCase():({Assignment:['Assigned to','Assigned from'],Realization:['Realizes','Realized by'],Triggering:['Triggers','Triggered by'],Serving:['Serves','Served by']})[r.type][out?0:1];
  return `<a class="role" href="${target(peer.id)}"><div><small>${title} &nbsp; · &nbsp; ${kindName(peer.type)}</small><b>${get(peer.id)?peer.id+' · ':''}${peer.name}</b></div>${ic('next',16)}</a>`
 }).join('')}</div>`:'');
}

function inspect(id){
 let s=get(id),a=s&&!multi(s)?used(s)[0]:null,t=links.find((_,i)=>id==='T'+i),body='';
 if(s){
  const [name]=net.refs[s.ref];
  const uses=journeys.map((j,i)=>j[3].some(z=>z[0]===id)?`<a class="mini" href="#journeys/${i}">${j[0]}${ic('next',14)}</a>`:'').join('');
  const line=view.startsWith('line/')?area(view.split('/')[1]):null;
  const list=line?.stations.includes(s)?line.stations:view==='catalogue/shared'?shared:view==='catalogue/all-three'?shared.filter(c=>used(c).length===3):view==='catalogue/specific'?stations.filter(c=>!multi(c)):stations;
  const n=list.indexOf(s),prev=list[n-1],next=list[n+1];
  const flows=links.flatMap(([b,c,label])=>b===s.id||c===s.id?[`<a class="mini" href="${target(b===s.id?c:b)}">${label} ${b===s.id?'to':'from'} ${tag(b===s.id?c:b)}${ic('next',13)}</a>`]:[]).join('');
  body=`<h2 id="stationTitle">${s.title}</h2><p class="lead">${s.outcome}</p>
   ${multi(s)?`<h3>How each area uses it</h3><div class="roleList">${used(s).map(l=>`<a href="#line/${l.id}" class="role">${badge(l.id)}<div><b>${l.name}</b><p>${s.uses[l.id]}</p></div>${ic('next',15)}</a>`).join('')}</div>`:''}
   <div class="callout">${status(s.state)}<p>${s.proof}</p><small>${name}</small></div>
   <h3>What would prove it</h3><p>${s.test}</p>${flows?`<h3>Information flows</h3><div class="linkrow">${flows}</div>`:''}
   ${uses?`<h3>Related journeys</h3><div class="linkrow">${uses}</div>`:''}
   ${connected(id)}
   <div class="subnav">${prev?`<a href="${target(prev.id)}">${ic('back',15)} ${prev.id}</a>`:'<span></span>'}
   ${a?`<a href="#line/${a.id}">View line ${a.id}</a>`:'<a href="#catalogue/shared">Shared catalogue</a>'}
   ${next?`<a href="${target(next.id)}">${next.id} ${ic('next',15)}</a>`:'<span></span>'}</div>`
 }else if(concepts.has(id)){
  const e=concepts.get(id);
  body=`<p class="entityTag">${e.domain?e.domain+' · ':''}${kindName(e.type)}</p><h2 id="stationTitle">${e.name}</h2><p class="lead">${e.description}</p>${connected(e.id)}`;
 }else if(t){
 body=`<h2 id="stationTitle">${t[2]}</h2><p>${t[3]}</p><h3>From</h3>${ref(t[0])}<h3>To</h3>${ref(t[1])}<div class="subnav"><a href="#architecture/09">See all four flows ${ic('next')}</a></div>`
 }else if(id==='guide'){
 body=`<h2 id="stationTitle">Reading the network</h2><p>Each line is a functional area. Stations are abilities. An interchange has one dot for each area that uses the same capability. Each capability counts once, even when it appears on several lines.</p>
 <h3>Shared stations</h3><p>For example, traceability links a source to a decision and a tested revision. The coloured dots identify participating areas. The evidence describes exactly what has been demonstrated.</p><div class="linkrow">${ref('S03')}${sharedLink()}</div>
 ${areas.map(a=>`<h3 class="inline">${badge(a.id)} ${a.name}</h3><p>${a.goal}</p>`).join('')}
 <h3>Information flows</h3><p>Stations are arranged for readability. Journeys show the steps in a use case. Arrows in view 09 show what moves between capabilities.</p>
 ${allKeys.map(k=>`<h3>${status(k)}</h3><p>${states[k][1]}</p>`).join('')}<div class="subnav"><a href="#progress">See the evidence snapshot ${ic('next')}</a></div>`
 }else return;
if(!modal.open)lastFocus=document.activeElement;
 $('inside').style.setProperty('--route',a?.color||'var(--S)');
 $('inside').innerHTML=`<div class="pair"><div class="inline">${s?tag(id)+' <b>'+(a?a.name:'Shared by '+used(s).length+' areas')+'</b>':'<b>Capability Transit</b>'}</div><button id="close" class="close" aria-label="Close">${ic('close',20)}</button></div>${body}`;
 $('close').onclick=closeDetail; if(!modal.open)modal.showModal();$('close').focus();modal.scrollTop=0;
}
function closeDetail(){history.replaceState(null,'','#'+view);modal.close();lastFocus?.focus?.({preventScroll:true})}
modal.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDetail()}};
function render(){
 let [path,id]=location.hash.slice(1).split('~'),[tab,part]=path.split('/');
 if(!['map','catalogue','line','journeys','progress','architecture'].includes(tab)||tab==='line'&&!areas.some(a=>a.id===part))tab='map';
 if(tab==='map')path='map';else if(tab==='catalogue')path='catalogue/'+(['all','shared','all-three','specific'].includes(part)?part:'all');else if(tab==='line')path='line/'+part;else if(tab==='architecture')path=tab+'/'+(pages.some(p=>p.key===part)?part:'01');else if(tab==='journeys')path=tab+'/'+(/^[0-3]$/.test(part)?part:0);else path='progress'+(allKeys.includes(part)?'/'+part:'');
 if(modal.open&&(!id||view!==path))modal.close();
 if(path!==view){view=path;
  const tabs={map:'Network',catalogue:'Catalogue',journeys:'Journeys',progress:'Progress',architecture:'ArchiMate 4'};
  const key=tab==='line'?'map':tab;
  $('nav').innerHTML=Object.entries(tabs).map(([k,name])=>`<a href="#${k}"${selected(k===key)}>${ic(k)}${name}</a>`).join('');
  stage.innerHTML=tab==='map'?network():tab==='catalogue'?catalogue(path.split('/')[1]):tab==='line'?line(area(part)):tab==='journeys'?trips(+path.slice(-1)):tab==='progress'?progress(part):arch(pages.find(v=>v.key===path.slice(-2)));
  if($('printbutton'))$('printbutton').onclick=()=>window.print();
  document.title=tabs[key]+' · Capability Transit';window.scrollTo(0,0);
  if(tab==='progress'&&allKeys.includes(part))$('ev-'+part).scrollIntoView({block:'start'});
 }
 if(id)inspect(Object.hasOwn(net.aliases,id)?net.aliases[id]:id);
}
$('eye').innerHTML=ic('eye',19);$('date').textContent=date;document.querySelector('.date').textContent=date;
view='architecture/01';$('print').innerHTML=pages.map(printPage).join('');view='';
window.addEventListener('hashchange',render);render();
