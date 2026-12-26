
// The owner view, the interchanges and the diagrams are different projections of one model.
const review=net.model.assessment;
function chips(ids){
 return `<div class="proofLinks">${[...new Set(ids)].map(id=>`<a href="${target(id)}" data-station="${id}">${mark(get(id).state)} ${get(id).label}<small>${states[get(id).state][0]}</small></a>`).join('')}</div>`
}
const compactLink=(url,name)=>`<a class="quietLink" href="${url}">${name} ${ic('next',14)}</a>`;
function barLinks(pairs,active,label){
 return `<div class="modes" role="navigation" aria-label="${label}">${pairs.map(([url,name])=>`<a href="#${url}"${selected(url===active)}>${name}</a>`).join('')}</div>`
}
function regionMap(){
 const track=(d,c,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${dash?4:6}" stroke-dasharray="${dash||'none'}"/>`;
 const stop=(id,x,y,title,c,below=false,owner=false)=>`<a href="${target(id)}" aria-label="${title}" class="bigStop" transform="translate(${x} ${y})">
  <title>${concepts.get(id).description.replaceAll('&','&amp;')}</title>
  <rect x="-78" y="${below?-19:-56}" width="156" height="75" fill="transparent"/>
  <circle r="20" fill="#0c1929" stroke="#0c1929" stroke-width="2"/>
  ${owner?`<path d="M0 -16L16 0 0 16 -16 0Z" fill="#12253b" stroke="#f4f8ff" stroke-width="3"/><circle r="4" fill="white"/>`:`<circle r="13" fill="#0c1929" stroke="${c}" stroke-width="4"/><circle r="4.3" fill="${c}"/>`}
  ${textAt(0,below?45:-30,title,18,'#f5f8ff',630)}</a>`;
 const arr=(x,y,c,reverse=false)=>`<path d="M-5 -7L2 0 -5 7" transform="translate(${x} ${y}) rotate(${reverse?180:0})" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
 const g=areas[0].color,m=areas[1].color,d=areas[2].color;
 return `<svg class="routePlan" viewBox="0 0 1440 339" role="group" aria-label="Permitted material can inform provisional knowledge. Only the owner approves canon. A scoped brief guides a draft. Independent evidence returns to the project.">
  <path d="M426 14V307 M933 14V234" stroke="#34485f" stroke-dasharray="3 7"/>
  ${track('M72 130H382',g)}
  ${track('M382 130H407Q423 130 436 117L470 83Q482 71 498 71H762Q778 71 791 84L825 118Q837 130 855 130H891',m,'8 10')}
  ${track('M382 130H407Q423 130 436 143L470 177Q482 189 498 189H762Q778 189 791 176L825 142Q837 130 855 130H891',m)}
  ${track('M891 130H1350',d)}
  ${track('M1350 130V209Q1350 222 1340 232L1313 259Q1301 271 1280 271H891','#89a3bf','4 9')}
  ${arr(174,130,'#ffdea4')}${arr(367,130,'#ffdea4')}${arr(724,71,m)}${arr(642,189,'#9bffe9')}${arr(989,130,'#e2dbff')}${arr(1225,130,'#e2dbff')}${arr(1125,271,'#c9dded',true)}
  ${stop('claim',72,130,'Original',g)}${stop('G04',270,130,'Claim',g)}
  ${stop('working',628,71,'Working knowledge',m)}
  ${textAt(628,112,'Informs the brief · No authority',15,'#afc4db',500)}
  ${stop('approve',519,189,'You approve',m,true,true)}
  ${stop('decision',728,189,'Canon',m,true)}
  ${stop('brief',891,130,'Authorized brief',m)}
  ${stop('build',1085,130,'Draft',d)}${stop('verify',1350,130,'Independent check',d)}
  ${stop('record',891,271,'Project record','#b8cce1',true)}
  ${textAt(1160,251,'Result and exact revision',16,'#c6daec',540)}
  ${textAt(177,181,'Permitted sources only',16,'#c2d4e6',500)}
  ${textAt(640,271,'Approved knowledge and rules set the limits',15,'#adbed3',450)}
 </svg>`;
}
function overview(){
 const summary=['Preserve the source. Check the claim.','Use suggestions within approved limits.','Turn an approved brief into a checked draft.'];
 const phone=[[['claim','Original'],['G04','Claim']],[['working','AI knowledge informs'],['decision','Your canon sets limits'],['brief','Authorized brief']],[['build','Draft'],['verify','Independent check'],['record','Project record']]];
 return `<div class="leadHead"><div><h1>Memory + Software Factory</h1><p>Keep decisions you trust. Resume work without retelling the project.</p></div>${compactLink('#architecture/14','Who can do what?')}</div>
 <section class="atlas" aria-label="Proposed architecture">
 <div class="overviewAreas">${areas.map((a,i)=>`<section class="overviewArea" style="--route:var(--${a.id})">
  <a class="areaName" data-area="${a.id}" href="#line/${a.id}">${badge(a.id)} <strong>${a.name}</strong> ${ic('next',16)}</a><p>${summary[i]}</p>
  <div class="routePhone">${phone[i].map(([id,t])=>`<a href="${target(id)}">${t}</a>`).join('')}</div>
 </section>`).join('')}</div>
 ${regionMap()}
 <div class="controlStrip">${ic('lock',17)}<span><b>Only you</b> can change the canon, widen access or approve release.</span>${compactLink('#architecture/13','How learning works')}</div></section>
 <div class="proofStrip homeProof"><div><b>${stations.length} capabilities</b><span>${shared.length} shared, counted once</span></div><div class="totals">${tally(stations,true)}</div>${compactLink('#network','See the network')}</div>
 <section class="checksBlock"><div class="sectionLine"><h2>Principles under test</h2>${compactLink('#journeys/1','Two projects overnight')}</div>
 <div class="principleRow">${review.principles.map((p,i)=>`<a href="${target('rule'+i)}"><b>${p.name} ${ic('next',14)}</b><span>${p.question}</span></a>`).join('')}</div></section>
 <div class="footnote"><span>Proposed architecture · Snapshot · ${date}</span>${compactLink('#progress','All seven outcomes')}</div>`;
}
function ruleDetail(i){
 const p=review.principles[i];
 return `<p class="entityTag">Architecture review</p><h2 id="stationTitle">${p.name}</h2><p class="lead">${p.rule}</p>
 <h3>${p.question}</h3><p>${p.case}</p><div class="callout"><b>What we know</b><p>${p.finding}</p></div>
 <h3>What would demonstrate it</h3><p>${p.check}</p>${chips(p.ids)}
 <div class="subnav">${compactLink('#architecture/'+p.view,pages.find(v=>v.key===p.view).name)}</div>`
}
function capabilityTabs(mode){
 return barLinks([['network','Map'],['catalogue/all','List'],['architecture/10','Matrix']],mode,'Capability display')
}
function network(){
 return `<div class="leadHead"><div><h1>Capabilities</h1><p>${stations.length} abilities across three areas · ${sharedLink()}</p></div>${capabilityTabs('network')}</div>
 <div class="network dashboardMap"><div class="areaStats">${areas.map(areaSummary).join('')}</div>
 <div class="overviewKey"><div class="totals">${tally(stations)}</div><span>Fictional rehearsals · ${date}</span><a class="key" href="${target('guide')}">${ic('guide',16)} Map guide</a></div>
 ${graphic()}${mobile()}</div>
 <div class="footnote">${compactLink('#architecture/05','ArchiMate area groups')}${compactLink('#architecture/09','What moves between areas')}</div>`
}

function journey(i){
 const [title,prompt,outcome,steps]=journeys[i],caseInfo=review.journeys[i],overnight=i===1,question=overnight?'Can the other project reach a checked draft overnight?':prompt;
 return `<div class="leadHead"><div><h1>Journeys</h1><p>Proposed behavior. These scenarios still need an end-to-end demonstration.</p></div></div>
 <div class="journeyList">${journeys.map((j,n)=>`<a href="#journeys/${n}"${selected(i===n)}>${j[0]}</a>`).join('')}</div>
 <section class="story panel"><h2>${question}</h2>
 <div class="fork">
 <div><span class="branch holdBranch">${overnight?'Project A':'Hold'}</span><div><h3>${caseInfo.before}</h3><p>${caseInfo.block}</p></div></div>
 <div><span class="branch goBranch">${overnight?'Project B':'Continue'}</span><div><h3>${caseInfo.after}</h3><p>${caseInfo.continue}</p></div></div>
 </div>
 <div class="ownerLine">${ic('eye',18)}<div><b>What needs you</b><p>${caseInfo.owner}</p></div></div></section>
 <div class="lowerStory"><section><div class="sectionLine"><h2>${overnight?'One question on return':'Expected result'}</h2></div><p>${overnight?'“The venue now lists 28 places. Should the plan still use your approved limit of 24?”':outcome}</p>${compactLink('#architecture/'+caseInfo.view,'Open the ArchiMate view')}</section>
 <section><h2>Checks still needed</h2>${chips(caseInfo.ids.filter(id=>get(id).state!=='l'))}</section></div>
 <details class="walk"><summary>Follow the ${steps.length} steps</summary><ol class="steps">${steps.map(([id,text],n)=>`<li><a href="${target(id)}" style="--route:var(--${id[0]});--next:var(--${(steps[n+1]?.[0]||id)[0]})"><span class="stepDot">${mark(get(id).state)}</span><div><div class="inline desc">${tag(id)} <strong>${get(id).title}</strong> ${status(get(id).state)}</div><p>${text}</p></div>${ic('next',17)}</a></li>`).join('')}</ol></details>`;
}
function progress(k){
 const byState=allKeys.includes(k)||k==='stations';
 const rows=review.outcomes;
 return `<div class="leadHead"><div><h1>Progress</h1><p>Evidence snapshot · ${date} · Rehearsals use fictional data.</p></div>
 ${barLinks([['progress','Owner outcomes'],['progress/stations','Capabilities']],byState?'progress/stations':'progress','Evidence level')}</div>
 <section class="proofStrip"><div><b>${stations.length} distinct capabilities</b><span>Area totals overlap</span></div><div class="totals">${tally(stations)}</div>${compactLink('#work','M0 · '+board.reason)}</section>
 ${byState?`<div id="byState">${['g','p','r','l'].map(state=>`<details class="evidenceList panel" id="ev-${state}" ${state===(k==='stations'?'g':k)?'open':''}><summary><div>${status(state)}<p class="caption">${states[state][1]}</p></div><span class="inline">${count(state)} ${ic('next',17)}</span></summary>${stations.filter(s=>s.state===state).map(s=>`<a class="station" href="${target(s.id)}"><div>${tag(s.id)} <b>${s.title}</b><p>${s.proof}</p></div>${ic('next',17)}</a>`).join('')||'<p class="padded">No live acceptance has been recorded.</p>'}</details>`).join('')}</div>`:
 `<div class="measure"><h2>Seven outcomes</h2><p>No outcome has live acceptance yet. The aim is useful work with less explaining and correcting. There is no measured baseline yet.</p></div>
 <div class="goalsTable"><div class="goalColumns tableHead"><span>Outcome</span><span>Limited evidence</span><span>Still unproven</span></div>
 ${rows.map((r,i)=>`<details class="objective"><summary class="goalColumns"><b>${r.title}</b><span>${r.seen}</span><span>${r.missing}</span>${ic('next',16)}</summary>
 <div class="goalBody"><p>${r.aim}</p><h3>Proposed test</h3><p>${r.test}</p>${chips(r.ids)}${compactLink('#architecture/'+r.view,'Related diagram')}</div></details>`).join('')}</div>`}`
}
const areaCodes=['05','06','07','08'];

// Small screens read each group vertically using the elements and notes of the same view.
function readDiagram(v){
 const row=(n,subtitle='')=>{
  const s=linkedStation(n.id);
  return `<a href="${target(n.id)}" data-read="${n.id}">${s?mark(s.state):'<i></i>'}<div><small>${get(n.id)?n.id:kindName(n.type)}</small> ${n.name}${subtitle?`<span>${subtitle}</span>`:''}</div></a>`
 };
 const group=(title,nodes,note='')=>`<section>${title?`<h3>${title}</h3>`:''}${nodes.map(n=>row(n)).join('')}${note?`<p>${note}</p>`:''}</section>`;
 const {key,nodes,edges,notes}=v;
 const labels=notes.filter(n=>n.kind==='text');
 if(key==='09'||key==='11')return edges.map((e,i)=>group(key==='09'?notes[2*i].text:'',[nodes.find(n=>n.ref===e.start),nodes.find(n=>n.ref===e.end)],labels[i].text)).join('');
 if(key==='05')return nodes.filter(n=>n.top).map(a=>group('',[a,...nodes.filter(n=>n.ref.startsWith(a.line+'-'))])).join('');
 if(areaCodes.includes(key))return '<section>'+nodes.map(n=>row(n,n.top?'':labels.find(t=>t.y===n.y)?.text)).join('')+'</section>';
 if(key==='10')return '<section>'+nodes.map(n=>row(n,areas.filter(a=>pages.find(p=>p.key==='05').nodes.some(m=>m.ref===a.id+'-'+n.id)).map(a=>a.name).join(' · '))).join('')+'</section>';
 if(key==='01')return [...new Set(nodes.map(n=>n.y))].map((y,i)=>group(i===3?'Principles across all three areas':'',nodes.filter(n=>n.y===y),labels[i]?.text)).join('');
 const titles=notes.filter(n=>n.kind==='section');
 if(titles.length===3)return titles.map((t,i)=>{
  const within=n=>n.y>t.y&&n.y<(titles[i+1]?.y||840);
  return group(t.text,nodes.filter(within),labels.filter(within).map(n=>n.text).join(' '))
 }).join('')+(nodes.some(n=>n.y>=840)?group('',nodes.filter(n=>n.y>=840),labels.filter(n=>n.y>=840&&n.x>800).map(n=>n.text).join(' ')):'');
 return group('',nodes.filter(n=>n.y<titles[0].y))+group(titles[0].text,nodes.filter(n=>n.y>titles[0].y))
}
function phonePicker(v,k){
 return `<div class="phonePicker"><label>ArchiMate 4<select id="diagramChoice" aria-label="Architecture diagram">${review.catalog.map(g=>`<optgroup label="${g.title}">${g.views.map(([id,label])=>`<option value="${id}" ${id===k?'selected':''}>${label}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <button id="switchView" aria-pressed="false">Diagram</button></div>`
}

function arch(v){
 const list=coverage(v),grouped=areaCodes.includes(v.key),checks=review.checks[v.key]||[],railKey=grouped?'05':v.key;
 const related=['02','03','04','13','14'].includes(v.key);
 const evidence=list.length?`<div class="scopeProof"><b>${list.length} ${related?'linked ':''}capabilities in view</b><div class="totals">${tally(list)}</div></div>`:'';
 const holes=checks.filter(id=>['g','p'].includes(get(id).state));
 return `<div class="blueLayout">
 <aside class="diagramRail" aria-label="ArchiMate 4 diagrams"><h2>ArchiMate 4</h2>
 ${review.catalog.map(g=>`<section><h3>${g.title}</h3>${g.views.map(([id,label])=>`<a href="#architecture/${id}"${selected(id===railKey)}>${label}</a>`).join('')}</section>`).join('')}
 <div class="modelExport"><a href="${modelURL}" download="ArchiMate-4.json">${ic('download',15)} Model JSON</a><button id="printbutton">${ic('download',15)} Print all views</button></div></aside>
 <article class="viewFrame">${phonePicker(v,railKey)}
 <div class="vHeader"><h1>${v.name}</h1>${grouped?barLinks(areaCodes.map((k,i)=>['architecture/'+k,['All','Data gathering','Memory','Development'][i]]),'architecture/'+v.key,'Area scope'):v.key==='10'?capabilityTabs('architecture/10'):''}</div>
 <p class="viewQuestion">${v.desc}</p>
 <div class="sheet">${evidence}<div class="verticalView ${v.key==='09'?'flowRows':''}">${readDiagram(v)}</div><div class="drawing" tabindex="0" aria-label="Scrollable diagram">${printPage(v,true)}</div></div>
 ${holes.length?`<div class="missingCase"><b>Dependencies to verify</b>${holes.map(id=>`<a href="${target(id)}">${mark(get(id).state)} ${get(id).label}</a>`).join('')}<span>${related?'The end-to-end result is unproven.':'These checks also affect the handoff.'}</span></div>`:''}
 ${related?`<div class="footnote"><span>Marks refer to linked capabilities. These fictional rehearsals do not establish end-to-end acceptance.</span></div>${chips(list.map(s=>s.id))}`:''}
 <div class="footnote"><span>Proposed architecture · ${date}</span>${compactLink('#overview','Return to the overview')}</div>
 </article></div>`
}

function render(){
 let [path,id]=location.hash.slice(1).split('~'),[tab,part]=path.split('/');
 if(tab==='map')tab=/^work[0-2]$/.test(id)?'work':'network';
 if(!['overview','network','catalogue','line','journeys','progress','architecture','work'].includes(tab)||tab==='line'&&!areas.some(a=>a.id===part))tab='overview';
 if(['overview','network','work'].includes(tab))path=tab;
 else if(tab==='catalogue')path='catalogue/'+(['all','shared','all-three','specific'].includes(part)?part:'all');
 else if(tab==='line')path='line/'+part;
 else if(tab==='architecture')path=tab+'/'+(pages.some(p=>p.key===part)?part:'05');
 else if(tab==='journeys')path=tab+'/'+(/^[0-3]$/.test(part)?part:1);
 else path='progress'+(allKeys.includes(part)||part==='stations'?'/'+part:'');
 if(modal.open&&(!id||view!==path))modal.close();
 if(path!==view){view=path;
  const tabs={overview:'Overview',network:'Capabilities',journeys:'Journeys',progress:'Progress',architecture:'Architecture'};
  const key=['line','catalogue'].includes(tab)?'network':tab;
  document.body.classList.toggle('onMap',tab==='work');
  document.body.dataset.place=tab;
  $('nav').innerHTML=Object.entries(tabs).map(([k,name])=>`<a href="#${k}"${selected(key===k)}>${name}</a>`).join('');
  $('milestoneLink').innerHTML=`${ic('lock',15)} ${board.phase} <span>·</span> Private use on hold ${ic('next',13)}`;
  $('milestoneLink').toggleAttribute('data-selected',tab==='work');
  stage.innerHTML=tab==='overview'?overview():tab==='work'?currentWork():tab==='network'?network():tab==='catalogue'?catalogue(path.split('/')[1]):tab==='line'?line(area(part)):tab==='journeys'?journey(+path.slice(-1)):tab==='progress'?progress(part):arch(pages.find(v=>v.key===path.slice(-2)));
  if(tab==='architecture'){
   $('diagramChoice').onchange=e=>{location.hash='architecture/'+e.target.value};
   $('switchView').onclick=({currentTarget:t})=>{
    const diagram=stage.classList.toggle('showFull');
    t.setAttribute('aria-pressed',String(diagram));
    t.textContent=diagram?'Read rows':'Diagram';
   };
   stage.classList.remove('showFull')
  }
  if($('printbutton'))$('printbutton').onclick=()=>window.print();
  document.title=(tabs[key]||'Current milestone')+' · Capability Transit';window.scrollTo(0,0);
  if(tab==='progress'&&allKeys.includes(part))$('ev-'+part).scrollIntoView({block:'start'});
 }
 if(id)inspect(Object.hasOwn(net.aliases,id)?net.aliases[id]:id);
}
view='architecture/01';$('print').innerHTML=pages.map(v=>printPage(v)).join('');view='';
window.addEventListener('hashchange',render);render();
