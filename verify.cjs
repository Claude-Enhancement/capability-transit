const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const n=JSON.parse(fs.readFileSync('src/network.json','utf8')),a=n.areas.flatMap(x=>x.stations),ids=new Set(a.map(s=>s.id));
assert.deepEqual(fs.readdirSync('dist'),['index.html']);
const body=fs.readFileSync('dist/index.html','utf8');
assert.equal(n.publicView,true);assert.equal(ids.size,27);assert.equal(a.length,27);
assert.deepEqual(n.areas.map(x=>x.id),['G','M','D']);
assert.equal(n.links.length,4);assert.equal(n.journeys.length,4);
for(const line of n.areas)assert.equal(line.stations.length,9);
for(const s of a){assert(n.states[s.state]&&n.refs[s.ref]);for (const k of ['label','title','test','proof','outcome'])assert(s[k].trim().length>0)}
for(const [a,b] of n.links)assert(ids.has(a)&&ids.has(b)&&a[0]!==b[0]);
for(const j of n.journeys)for(const [id] of j[3])assert(ids.has(id));
assert.equal(n.board.focus.length+n.revisions.length,0);
assert(!JSON.stringify(n).match(/https?:|@|[<>]|file:|[a-z]:[\\/]|[0-9a-f]{32,}/i),'Unexpected URL, markup or identifier in public data');
assert(!body.match(/trello\.com|notion\.com|github\.com\/.+?\/platform|C:[/\\]|\.codex|\.local\/|[a-f0-9]{40}|private key|gh[pousr]_|github_pat_|javascript:|<form|fetch\(|localStorage|sessionStorage/i),'Unexpected private reference or active integration');
assert(body.includes("connect-src 'none'")&&body.includes('id="stage"'));
const chrome=process.env.CHROME_BIN||'google-chrome';
for(const [hash,pattern] of [['map',/class="mapview"/],['map~M09',/id="stationTitle">Recover portable memory/],['line/D',/class="stationGrid/],['journeys/1',/class="steps"/],['progress',/class="progressGrid"/],['architecture/09',/class="drawing"/]]){
 const url=pathToFileURL(path.resolve('dist/index.html')).href+'#'+hash;
 const dom=execFileSync(chrome,['--headless','--disable-gpu','--disable-dev-shm-usage','--no-sandbox','--no-first-run','--disable-background-networking','--virtual-time-budget=1200','--dump-dom',url],{encoding:'utf8',timeout:30000,maxBuffer:5000000,stdio:['ignore','pipe','pipe']});
 const content=dom.split('<script>')[0];assert(pattern.test(content),'View failed: '+hash);
 if(hash==='map')assert.equal((content.match(/class="sname"/g)||[]).length,27);
 if(hash==='architecture/09')assert.equal((content.match(/class="blueprint"/g)||[]).length,6);
}
console.log('Public data, routes, station dialog and five architecture diagrams passed.');
