const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const n=JSON.parse(fs.readFileSync('src/network.json','utf8')),a=n.capabilities,ids=new Set(a.map(s=>s.id));
assert.deepEqual(fs.readdirSync('dist'),['index.html']);
const body=fs.readFileSync('dist/index.html','utf8');
const data=JSON.parse(body.split('<script>const net=')[1].split(';\n')[0]);
const m=data.model;
require('./src/check.cjs')(m,n);
assert.deepEqual(m,require('./src/model.cjs')(n,JSON.parse(fs.readFileSync('src/architecture.json','utf8'))));
assert(!body.includes('Capability-Map.xml')&&!body.includes('ARCHIMATE 3.2'));
assert(!/"project\d+"|[A-Za-z]:\\\\|[^\s]+@[\w-]+\.\w+/.test(JSON.stringify(m)));
assert.equal(n.publicView,true);assert.equal(ids.size,26);assert.equal(a.length,26);
assert.deepEqual(n.areas.map(x=>x.id),['G','M','D']);
assert.equal(n.links.length,4);assert.equal(n.journeys.length,4);
assert.deepEqual(n.areas.map(x=>x.order.length),[13,11,14]);
assert.equal(a.filter(s=>Object.keys(s.uses).length>1).length,8);
assert.equal(a.filter(s=>Object.keys(s.uses).length===3).length,4);
for(const line of n.areas)assert.deepEqual(line.order.slice().sort(),a.filter(c=>c.uses[line.id]).map(c=>c.id).sort());
for(const [old,id] of Object.entries(n.aliases))assert(ids.has(id)&&!ids.has(old));
for(const s of a){assert(n.states[s.state]&&n.refs[s.ref]);for (const k of ['label','title','test','proof','outcome'])assert(s[k].trim().length>0)}
for(const [a,b] of n.links)assert(ids.has(a)&&ids.has(b)&&a!==b);
for(const j of n.journeys)for(const [id] of j[3])assert(ids.has(id));
assert.equal(n.board.focus.length+n.revisions.length,0);
assert(!JSON.stringify(n).match(/https?:|@|[<>]|file:|[a-z]:[\\/]|[0-9a-f]{32,}/i),'Unexpected URL, markup or identifier in public data');
assert(!body.match(/trello\.com|notion\.com|github\.com\/.+?\/platform|C:[/\\]|\.codex|\.local\/|[a-f0-9]{40}|private key|gh[pousr]_|github_pat_|javascript:|<form|fetch\(|localStorage|sessionStorage/i),'Unexpected private reference or active integration');
assert(body.includes("connect-src 'none'")&&body.includes('id="stage"'));
const chrome=process.env.CHROME_BIN||'google-chrome';
for(const [hash,pattern] of [['',/class="atlas"/],['overview~rule1',/id="stationTitle">Test and verification/],['network',/class="mapview"/],['work',/class="now"/],['map~work1',/id="stationTitle">Memory isolation/],['map',/class="mapview"/],['catalogue/shared',/class="matrix panel"/],['map~M06',/id="stationTitle">Trace sources and revisions/],['map~M09',/id="stationTitle">Recover portable memory/],['line/D',/class="stationGrid/],['journeys/1',/class="fork"/],['architecture/13',/data-element="working"/],['architecture/14',/data-element="permit"/],['progress',/class="goalsTable"/],['progress/g',/id="ev-g"/],['architecture',/aria-label="ArchiMate view 05"/],['architecture/01',/Three tests of the foundation/],['architecture/02',/data-element="decider"/],['architecture/03',/data-element="recover"/],['architecture/04~coordinator',/id="stationTitle">Work coordinator/],['architecture/11',/data-element="infra"/],['architecture/09',/class="drawing"/],['architecture/10',/aria-label="ArchiMate view 10"/]]){
 const url=pathToFileURL(path.resolve('dist/index.html')).href+'#'+hash;
 const dom=execFileSync(chrome,['--headless','--disable-gpu','--disable-dev-shm-usage','--no-sandbox','--no-first-run','--disable-background-networking','--virtual-time-budget=1200','--dump-dom',url],{encoding:'utf8',timeout:30000,maxBuffer:5000000,stdio:['ignore','pipe','pipe']});
 const content=dom.split('<script>')[0];assert(pattern.test(content),'View failed: '+hash);
 if(hash==='catalogue/shared')assert.equal((content.match(/data-station="S/g)||[]).length,8);
 const active=content.split('<main')[1].split('</main>')[0];
 if(hash==='map'||hash==='network'||hash==='architecture'){
  assert.equal((active.match(/class="areaSummary"/g)||[]).length,hash==='architecture'?0:3);
  assert.deepEqual([...active.matchAll(/data-count="(\d+)"/g)].map(x=>Number(x[1])),[13,5,8,0]);
  if(hash==='architecture')assert.equal((active.match(/class="diagramRail"/g)||[]).length,1);
  assert(!active.includes('class="railRow"'));
 }
 if(hash==='work')assert.equal((active.match(/class="railRow"/g)||[]).length,3);
 if(hash==='architecture')assert.equal((active.match(/class="proofDot"/g)||[]).length,38);
 if(hash==='network')assert.equal((content.match(/class="sname"/g)||[]).length,26);
 if(hash==='architecture/09')assert.equal((content.match(/class="blueprint"/g)||[]).length,m.views.length+1);
}
console.log('Public model, architecture links, routes and thirteen diagrams passed.');
