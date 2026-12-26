
'use strict';
const $=id=>document.getElementById(id),{states,areas,links,journeys,board,pages}=net,stations=areas.flatMap(a=>a.stations),area=id=>areas.find(a=>a.id===id[0]),get=id=>stations.find(s=>s.id===id);
const date=new Date(net.snapshot+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const paths={map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',journeys:'M4 5h12a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h12M6 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 14a2 2 0 1 1-4 0 2 2 0 1 1 4 0',progress:'M4 20V10m8 10V4m8 16v-7',architecture:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',close:'M5 5l14 14M19 5L5 19',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',out:'M11 5H4v15h15v-7M10 14L21 3m-8 0h8v8',swap:'M3 8h17l-4-4M21 16H4l4 4',guide:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18M12 11v5m0-9v.5',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'};
const ic=(k,n=18)=>`<svg class="ico" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const tag=id=>`<span class="codetag" style="--route:var(--${id[0]})">${id}</span>`,badge=id=>`<span class="badge" style="--route:var(--${id[0]})">${id[0]}</span>`;
const allKeys=Object.keys(states),count=(k,list=stations)=>list.filter(s=>s.state===k).length,mark=k=>`<i aria-hidden="true" class="symbol ${k}" style="--st:var(--${k});font-style:normal">${k==='g'?'!':k==='l'?'✓':''}</i>`,status=k=>`<span class="state" style="--st:var(--${k})">${mark(k)}${states[k][0]}</span>`;
const selected=ok=>ok?' aria-current="page"':'',aext=(url,name)=>url?`<a href="${url}" class="source" rel="noopener noreferrer" target="_blank">${name} ${ic('out',14)}</a>`:`<small>${name}</small>`;
const heading=(title,desc,more='')=>`<div class="head"><div><h1>${title}</h1><p>${desc}</p></div>${more}</div>`;
const routes=(current='')=>`<div class="routes">${areas.map(a=>`<a href="#line/${a.id}" style="--route:var(--${a.id})"${selected(a.id===current)}>${badge(a.id)}${a.name}${ic('next',14)}</a>`).join('')}</div>`;
const stage=$('stage'),modal=$('detail');let view='',lastFocus;
const target=id=>'#'+view+'~'+id;
const ref=id=>`<a class="mini" href="${target(id)}">${tag(id)}${get(id).label}${ic('next',14)}</a>`;
const textAt=(x,y,s,size=15,fill='#ecf4ff',weight=600,anchor='middle',c='')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}" class="${c}">${s.replaceAll('&','&amp;')}</text>`;
const drawTrack=(d,stroke,w)=>`<path d="${d}" class="track" stroke="${stroke}" stroke-width="${w}"/>`;
function graphic(){
 const ypos=[[102,102,65,65,65,102,102,102,65],[227,227,227,194,194,194,227,227,227],[335,335,372,372,372,335,335,335,372]];
 const X=i=>142+136*i, routes=[],points=[],transfers=[],xy={};
 const tagY=[102,227,335];
 let streets='';
 for(let i=0;i<34;i++){const x=i*56-220;streets+=`M${x} -20v500 M-10 ${i*46-100}h1900 `}
 areas.forEach((a,i)=>{
  const col=a.color,ys=ypos[i];
  let d='M65 '+ys[0]+'H'+X(0);
  ys.forEach((y,j)=>{
   const x=X(j),s=a.stations[j],g=s.state==='g',r=s.state==='r',p=s.state==='p';
   xy[s.id]=[x,y];
   if(j){let prev=ys[j-1];const dy=y-prev;d+=dy?`H${x-98}q12 0 21 ${Math.sign(dy)*9}l${Math.abs(dy)-18} ${dy-18*Math.sign(dy)}q9 ${Math.sign(dy)*9} 21 ${Math.sign(dy)*9}H${x}`:`H${x}`}
   let top=i===0||i===1&&(j===1||j===5||j===4||j===8);
   let pos=top?-32:43;
   points.push(`<a class="stop" style="--route:${col}" href="${target(s.id)}" aria-label="${s.id} ${s.title}, ${states[s.state][0]}" transform="translate(${x} ${y})"><rect x="-66" y="${top?-57:-24}" width="132" height="81" fill="transparent"/><circle class="halo" r="25" fill="${col}" fill-opacity=".26"/><circle r="17" fill="#0f1b2c"/><circle r="13.5" stroke="${g?'#ff8f7e':col}" stroke-width="3.3" fill="${g?'#422933':'#111f31'}" ${p?'stroke-dasharray="4.7 3"':''}/>${r?`<circle r="6.8" fill="${col}"/>`:g?textAt(0,6,'!',18,'#ffb3a5',800):p?'':textAt(0,6,'✓',17,'#62e8ab')}${textAt(0,pos,s.label,15,'#f4f8ff',600,'middle','sname')}</a>`);
  });
  d+='H1291';
  routes.push(`<g opacity=".11">${drawTrack(d,col,15)}</g>${drawTrack(d,col,5.7)}<path d="M1291 ${ys[8]-8}v16" stroke="${col}" stroke-width="5" stroke-linecap="round"/><a class="stop" href="#line/${a.id}" aria-label="${a.name} line" transform="translate(53 ${tagY[i]})"><circle class="halo" r="29" fill="${col}" fill-opacity=".19"/><circle r="21" fill="${col}"/>${textAt(0,7,a.id,21,'#09131f',800)}</a>`)
 });
 links.forEach(([s,t,label],i)=>{
  let [x,y]=xy[s],[,z]=xy[t],mid=(y+z)/2,dir=z>y?1:-1;
  transfers.push(`<a class="connect" href="${target('T'+i)}" aria-label="Transfer · ${label}" transform="translate(${x} ${mid})"><path d="M0 ${y-mid}V${z-mid}" stroke="#96aec8" stroke-width="3" stroke-dasharray="4 4"/><rect class="halo" x="-54" y="-19" width="108" height="38" rx="19" fill="#87bfea" fill-opacity=".28"/><rect x="-49" y="-14" width="98" height="28" rx="14" fill="#1e3249" stroke="#607c99"/>${textAt(7,4.7,label,13,'#ecf1ff',600)}<path transform="translate(-33 0) scale(1 ${dir})" d="M0 -5V5m-4-4 4 4 4-4" stroke="#cbdef2" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></a>`)
 });
 return `<svg class="mapview" viewBox="0 0 1330 450" aria-label="Three lines, 27 capabilities and four information transfers">
 <defs><pattern id="grid" width="23" height="23" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#6d8aac" opacity=".17"/></pattern><linearGradient id="wash" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#132236"/><stop offset="1" stop-color="#0e1a2a"/></linearGradient></defs>
 <rect width="1330" height="450" fill="url(#wash)"/><rect width="1330" height="450" fill="url(#grid)"/><g stroke="#8098b2" fill="none" opacity=".07"><path d="${streets}" transform="rotate(-24 645 215)"/><path stroke-width="8" d="M115 -16 L365 240H510L753 476M1040 -60L760 230H635L450 480M1090 475L855 224l280-273"/></g>
 ${transfers.join('')}${routes.join('')}${points.join('')}</svg>`;
}
function mobile(){
 return `<div class="compactList">${areas.map((a,i)=>`<details class="mobileLine" style="--route:${a.color}" open><summary>${badge(a.id)} ${a.name} <small>9 stations</small>${ic('next',16)}</summary>${a.stations.map(s=>{
 const t=links.findIndex(l=>l.slice(0,2).includes(s.id));return `<a class="mobileStation" href="${target(s.id)}"><span class="stepDot">${mark(s.state)}</span><div><b>${s.label}</b>${t<0?'':`<small>${links[t][2]} · ${links[t][0]===s.id?'to '+links[t][1]:'from '+links[t][0]}</small>`}</div>${status(s.state)}${ic('next',16)}</a>`}).join('')}<a class="mini" href="#line/${a.id}">View line ${ic('next',15)}</a></details>`).join('')}</div>`
}
const counts=a=>allKeys.map(k=>`${count(k,a.stations)} ${k==='g'?(count(k,a.stations)===1?'gap':'gaps'):states[k][0].toLowerCase()}`).join(' · ');
function network(){
 return heading('Capability map','3 lines &nbsp; / &nbsp; 27 capabilities &nbsp; / &nbsp; 4 transfers',routes())+`<div class="network">${graphic()}${mobile()}
 <div class="legend">${allKeys.map(k=>`<a href="#progress/${k}">${mark(k)}<span><strong>${count(k)}</strong> ${k==='g'?'Known gaps':states[k][0]}</span></a>`).join('')}<span class="hint">Select a station to see its evidence</span><a class="key" href="${target('guide')}">${ic('guide',17)} Map guide</a></div></div>
 <div class="summary panel">
 <a class="metric" href="#progress"><span class="big">${board.phase}</span><div><div class="tag dot">Current milestone</div><b>${board.reason}</b><small>Private use on hold</small></div>${ic('next',16)}</a>
 <a class="metric" href="#progress"><div class="dots">${stations.map(s=>`<span style="background:${s.state==='p'?'#415977':'var(--'+s.state+')'}"></span>`).join('')}</div><div><div class="tag">Evidence</div><b>${count('r')} of ${stations.length} rehearsed</b><small>Fictional data · ${count('l')} live</small></div>${ic('next',16)}</a>
 <a class="metric" href="#journeys/1"><div class="spot">${ic('journeys',26)}</div><div><div class="tag">Featured journey</div><b>Two projects overnight</b><small>Follow a proposed use case</small></div>${ic('next',16)}</a></div>`;
}
function line(a){
 return `<div class="crumb"><a class="back" href="#map">${ic('back',15)} Network</a> / Line ${a.id}</div>`+heading(`<span class="lineTop">${badge(a.id)} ${a.name}</span>`,a.goal,routes(a.id))+`<div class="network"><div class="transitStrip" style="--route:${a.color}">${a.stations.map(s=>`<a href="${target(s.id)}"><span class="mark">${mark(s.state)}</span>${s.label}</a>`).join('')}</div><div class="lineDesc"><div><b>${counts(a)}</b><p>${a.detail}</p></div><a class="mini" href="#architecture/0${6+areas.indexOf(a)}">ArchiMate view ${ic('next',14)}</a></div></div><div class="stationGrid group">${a.stations.map(s=>`<a href="${target(s.id)}"><div class="pair">${tag(s.id)}${status(s.state)}</div><h3>${s.title}</h3><p>${s.outcome}</p></a>`).join('')}</div>`;
}

function trips(i){
 const [title,question,outcome,steps]=journeys[i];
 return heading('Journeys','Follow a proposed use case across the three lines. The steps show intended behavior.')+`<div class="two"><div class="journeyNav panel">${journeys.map((j,n)=>`<a href="#journeys/${n}"${selected(n===i)}><span class="idx">0${n+1}</span>${j[0]}${ic('next',16)}</a>`).join('')}</div>
 <div class="journey padded panel"><div class="tag">Proposed scenario &nbsp; / &nbsp; 0${i+1}</div><h2>${title}</h2><p class="lead">${question}</p><ol class="steps">${steps.map(([id,text],n)=>`<li><a href="${target(id)}" style="--route:var(--${id[0]});--next:var(--${(steps[n+1]?.[0]||id)[0]})"><span class="stepDot">${mark(get(id).state)}</span><div><div class="inline desc">${tag(id)} <strong>${get(id).title}</strong> ${status(get(id).state)}</div><p>${text}</p></div>${ic('next',17)}</a></li>`).join('')}</ol><div class="callout"><div class="tag">Expected result</div><p>${outcome}</p></div></div></div>`
}
function progress(k){
 const boardDetail=board.focus?.length?`<div class="work">${board.focus.map(c=>`<a target="_blank" rel="noopener noreferrer" href="${c.url}"><span>#${c.id} &nbsp; ${c.name}</span><small>${c.state} ↗</small></a>`).join('')}</div><p class="workNote">${board.mailbox.join(' of ')} mailbox checks are recorded. The recovery issue is parked.</p>`:'';
 return heading('Progress','Evidence as of '+date+'. A rehearsal covers a limited example. Only acceptance in the intended environment counts as live.')+`<div class="progressGrid">
 <div class="panel padded"><h2>Capability evidence</h2><p>Each segment represents one capability. Open a line for its target behavior.</p>
 ${areas.map(a=>`<a class="progressLine" href="#line/${a.id}"><div class="pair"><div class="inline">${badge(a.id)}<b>${a.name}</b></div>${ic('next')}</div><div class="bar">${allKeys.flatMap(k=>a.stations.filter(s=>s.state===k).map(s=>`<i class="${k}" style="--st:var(--${k})"></i>`)).join('')}</div><div class="lineCount">${counts(a)}</div></a>`).join('')}</div>
 <div class="panel padded"><div class="inline"><div class="tag dot">${board.phase} &nbsp; / &nbsp; Current milestone</div></div><h2 style="margin-top:9px">${board.reason}</h2><p>Private use is on hold. Access boundaries and protected recovery still need verification.</p>
 <div class="callout"><b>Work board</b><div class="bar">${Object.values(board.counts).map((n,i)=>n?`<i style="flex:${n};--st:${['#42dabc','#b09aff','#ffc269','#ff8f7e','#53677f'][i]}"></i>`:'').join('')}</div><p class="lineCount">${Object.entries(board.counts).map(([name,n])=>n+' '+name.toLowerCase()).join(' · ')}</p><small>Card counts describe work on the board. They do not measure capability acceptance.</small></div>
 ${boardDetail||'<div class="workNote"><b>Current focus</b><p>Verify access boundaries before private use. The full recovery and coordinator replacement trials are still open.</p></div>'}
 </div></div>
 <div id="byState"><div class="head"><div><h2>Evidence by status</h2><p>Open any station for its acceptance example and the limits of the current evidence.</p></div></div>
 ${allKeys.map(state=>`<details class="evidenceList panel" id="ev-${state}" ${state===k?'open':''}><summary><div>${status(state)}<p class="caption">${states[state][1]}</p></div><span class="inline">${count(state)} ${ic('next',17)}</span></summary>${stations.filter(s=>s.state===state).map(s=>`<a class="station" href="${target(s.id)}">${tag(s.id)}<div><b>${s.title}</b><p>${s.proof}</p></div>${ic('next',17)}</a>`).join('')||'<p class="padded">No capabilities have live acceptance in this snapshot.</p>'}</details>`).join('')}</div>
 <div class="panel padded group"><h3>How to read this snapshot</h3><p class="caption">A known gap takes precedence over a successful example. Proposed means no suitable demonstration was identified. The proposed journeys have no end-to-end acceptance yet. The page reads a fixed snapshot and never starts work.</p>${net.revisions.length?`<div class="linkrow">${net.revisions.map(([n,h,u,d])=>aext(u,n+' · '+d+' · '+h.slice(0,7))).join('')}</div>`:''}</div>`
}
function printPage(v){
 const txt=(x,y,s,size=18,c='#192f45',w=500,anchor='start')=>textAt(x,y,s,size,c,w,anchor);
 const nodes=v.nodes.map(n=>{
  const [ink,fill]=({G:['#8c4a00','#fff1d8'],M:['#006856','#ddf9f1'],D:['#5640a6','#eee9ff']})[n.line];
  const y=n.y+n.h/2+6;
  return `<a href="${n.top?'#line/'+n.line:target(n.id)}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" stroke="${ink}" stroke-width="1.7" fill="${fill}"/>${n.top?'':txt(n.x+17,y,n.id,16,ink,700)}${txt(n.x+(n.top?22:69),y,n.name,n.top?23:18,'#112944',650)}
  <path d="M2 14h6V8h6V2h6v18H2zM8 14v6m6-12v12M8 14h12M14 8h6" transform="translate(${n.x+n.w-36} ${n.y+n.h/2-11})" stroke="${ink}" stroke-width="1.7" fill="none"/></a>`
 }).join('');
 const edge=v.edges.map(e=>{let [x,y]=e.points[0],[u,z]=e.points.at(-1),flow=e.kind==='Flow';
 return `<polyline points="${e.points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#30495d" stroke-width="2.3" stroke-dasharray="${flow?'9 5':'none'}"/>${flow?`<path d="M${u} ${z}l-16 -7v14z" fill="#30495d"/>`:`<path d="M${x} ${y}l7 12-7 12-7-12z" fill="#30495d"/>`}`}).join('');
 return `<svg class="blueprint" viewBox="0 0 1600 1000" role="group" aria-label="ArchiMate view ${v.key}"><rect width="1600" height="1000" fill="#fcfdff"/>
 ${txt(45,40,'ARCHIMATE 3.2     /     PROPOSED ARCHITECTURE',16,'#3f5b75',700)}${txt(1550,40,'VIEW   '+v.key,17,'#3f5b75',700,'end')}
 ${txt(44,91,v.name,41,'#152c44',700)}${txt(45,130,v.desc,20,'#344e67',450)}
 ${edge}${nodes}${v.notes.map(n=>txt(n.x+(n.w===400?n.w/2:0),n.y+n.h/2+6,n.text,n.size,'#324d63',n.size>18?600:450,n.w===400?'middle':'start')).join('')}
 ${txt(46,976,'Personal AI platform   /   Capability Transit',16,'#4c637b')}${txt(1550,976,'Target architecture',16,'#4c637b',500,'end')}</svg>`;
}
function arch(v){
 return heading('ArchiMate views','The same station IDs connect the target architecture to its progress evidence.',`<div class="inline">${net.publicView?'':`<a class="footLink" href="Capability-Map.xml" download>${ic('download',16)} Exchange model</a>`}<button class="footLink" id="printbutton">${ic('download',16)} Print all views</button></div>`)+`<div class="archNav panel">${pages.map(p=>`<a href="#architecture/${p.key}"${selected(v===p)}><span class="idx">${p.key}</span>${p.key==='09'?'Transfers':p.name}</a>`).join('')}</div><div class="drawing">${printPage(v)}</div><p class="caption">${v.key==='09'?'Select either end of a transfer to inspect the capability.':'The diamond identifies the parent capability. Select a child capability to read its evidence.'} On small screens, scroll the diagram sideways.</p><div class="panel padded group"><h2>Principles across all three areas</h2><div class="principles">${net.principles.map(([t,d])=>`<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div>`
}
function inspect(id){
 let s=get(id),a=s&&area(id),t=links.find((_,i)=>id==='T'+i),body='';
 if(s){
  const [name,url]=net.refs[s.ref],other=links.filter(l=>l.slice(0,2).includes(id)).map(l=>l[l[0]===id?1:0]);
  const uses=journeys.map((j,i)=>j[3].some(z=>z[0]===id)?`<a class="mini" href="#journeys/${i}">${j[0]}${ic('next',14)}</a>`:'').join('');
  const n=a.stations.indexOf(s),prev=a.stations[n-1],next=a.stations[n+1];
  body=`<h2 id="stationTitle">${s.title}</h2><p class="lead">${s.outcome}</p><div class="callout">${status(s.state)}<p>${s.proof}</p>${aext(url,name)}</div>
  <h3>What would prove it</h3><p>${s.test}</p>${other.length?`<h3>Transfer</h3><div class="linkrow">${other.map(ref).join('')}</div>`:''}
  ${uses?`<h3>Related journeys</h3><div class="linkrow">${uses}</div>`:''}
  <div class="subnav">${prev?`<a href="${target(prev.id)}">${ic('back',15)} ${prev.id}</a>`:'<span></span>'}<a href="#line/${a.id}">View line ${a.id}</a>${next?`<a href="${target(next.id)}">${next.id} ${ic('next',15)}</a>`:'<span></span>'}</div>`
 }else if(t){
 body=`<h2 id="stationTitle">${t[2]}</h2><p>${t[3]}</p><h3>From</h3>${ref(t[0])}<h3>To</h3>${ref(t[1])}<div class="subnav"><a href="#architecture/09">See all four transfers ${ic('next')}</a></div>`
 }else if(id==='guide'){
 body=`<h2 id="stationTitle">Reading the network</h2><p>Each line groups related capabilities. The station order is for navigation. Follow a journey to see an example sequence.</p>${areas.map(a=>`<h3 class="inline">${badge(a.id)} ${a.name}</h3><p>${a.goal}</p>`).join('')}<h3>Transfers</h3><p>Arrows show what one area gives another. Select a transfer for its source and destination.</p>${allKeys.map(k=>`<h3>${status(k)}</h3><p>${states[k][1]}</p>`).join('')}<div class="subnav"><a href="#progress">See the evidence snapshot ${ic('next')}</a></div>`
 }else return;
 if(!modal.open)lastFocus=document.activeElement;
 $('inside').style.setProperty('--route',a?.color||'var(--M)');
 $('inside').innerHTML=`<div class="pair"><div class="inline">${s?tag(id)+' <b>'+a.name+'</b>':'<b>Capability Transit</b>'}</div><button id="close" class="close" aria-label="Close">${ic('close',20)}</button></div>${body}`;
 $('close').onclick=closeDetail; if(!modal.open)modal.showModal();$('close').focus();modal.scrollTop=0;
}
function closeDetail(){history.replaceState(null,'','#'+view);modal.close();lastFocus?.focus?.({preventScroll:true})}
modal.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDetail()}};
function render(){
 let [path,id]=location.hash.slice(1).split('~'),[tab,part]=path.split('/');
 if(!['map','line','journeys','progress','architecture'].includes(tab)||tab==='line'&&!areas.some(a=>a.id===part))tab='map';
 if(tab==='map')path='map';else if(tab==='line')path='line/'+part;else if(tab==='architecture')path=tab+'/'+(pages.some(p=>p.key===part)?part:'05');else if(tab==='journeys')path=tab+'/'+(/^[0-3]$/.test(part)?part:0);else path='progress'+(allKeys.includes(part)?'/'+part:'');
 if(modal.open&&(!id||view!==path))modal.close();
 if(path!==view){view=path;
  const tabs={map:'Network',journeys:'Journeys',progress:'Progress',architecture:'ArchiMate'};
  const key=tab==='line'?'map':tab;
  $('nav').innerHTML=Object.entries(tabs).map(([k,name])=>`<a href="#${k}"${selected(k===key)}>${ic(k)}${name}</a>`).join('');
  stage.innerHTML=tab==='map'?network():tab==='line'?line(area(part)):tab==='journeys'?trips(+path.slice(-1)):tab==='progress'?progress(part):arch(pages.find(v=>v.key===path.slice(-2)));
  if($('printbutton'))$('printbutton').onclick=()=>window.print();
  document.title=tabs[key]+' · Capability Transit';window.scrollTo(0,0);
  if(tab==='progress'&&allKeys.includes(part))$('ev-'+part).scrollIntoView({block:'start'});
 }
 if(id)inspect(id);
}
$('eye').innerHTML=ic('eye',19);$('date').textContent=date;document.querySelector('.date').textContent=date;
view='architecture/05';$('print').innerHTML=pages.map(printPage).join('');view='';
window.addEventListener('hashchange',render);render();
