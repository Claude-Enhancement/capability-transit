const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const n=JSON.parse(fs.readFileSync('src/network.json','utf8')),a=n.capabilities,ids=new Set(a.map(s=>s.id));
assert.deepEqual(fs.readdirSync('dist'),['index.html']);
const body=fs.readFileSync('dist/index.html','utf8');
const design=JSON.parse(fs.readFileSync('src/architecture.json','utf8'));
const m=require('./src/model.cjs')(n,design);
require('./src/check.cjs')(m,n);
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
assert(body.includes("connect-src 'none'")&&body.includes('id="canvas"'));
const portfolio=JSON.parse(fs.readFileSync('src/portfolio.json','utf8'));
assert.deepEqual(Object.keys(portfolio),['projects','games']);
assert.equal(portfolio.projects.length,14);
assert.equal(portfolio.games.length,7);
assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(portfolio)).digest('hex'),'00a600b407d4a2b6f741ecfcc96c2ac2914af517709142b6b31e84b089f73027');
const expected=['Memory','Canon','Approved knowledge','Protected rules','Development & maintenance','Data gathering','Continuous evolution','Security','Test and verification','Modularity & composability','Infrastructure','Software tools','Dashboards','Pipelines','Finance','Law',...portfolio.projects,...portfolio.games];
const views=body.match(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" class="(?:wide|mid|phone)"[\s\S]*?<\/svg>/g);
assert.equal(views.length,3);
for(const v of views){
 const items=[...v.matchAll(/<g data-id="([\w-]+)"[^>]*><title>.+? · (.*?)<\/title>/g)];
 assert.deepEqual(items.map(i=>i[2].replaceAll('&amp;','&')).sort(),expected.slice().sort());
 assert.equal(new Set(items.map(i=>i[1])).size,37);
 assert(v.includes('<g data-id="memory"><title>Grouping · Memory</title>'));
 assert(v.includes('<g data-id="canon"><title>Grouping · Canon</title>'));
 assert.deepEqual(items.filter(i=>i[0].includes('Data object · ')).map(i=>i[1]),['decision','protected']);
 const parents=[],hierarchy=[];
 for(const tag of v.matchAll(/<g\b[^>]*>|<\/g>/g)){
  if(tag[0]==='</g>'){parents.pop();continue}
  const id=tag[0].match(/data-id="([^"]+)"/)?.[1];
  if(id&&parents.some(Boolean))hierarchy.push([parents.findLast(Boolean),id]);
  parents.push(id);
 }
 assert.deepEqual(hierarchy,[['memory','canon'],['canon','decision'],['canon','protected']]);
 assert.deepEqual([...v.matchAll(/data-row="(.*?)"/g)].map(t=>t[1]),['Areas','Principles','Resources','Projects']);
 assert.equal(items.filter(i=>/^project\d+$/.test(i[1])).length,14);
 assert.equal(items.filter(i=>/^game\d+$/.test(i[1])).length,7);
}
assert(!/undefined|\bNaN\b|<iframe|<script\s+src=/i.test(body));
const chrome=process.env.CHROME_BIN||'google-chrome';
for(const hash of ['','map','architecture/09','notation','progress']){
 const url=pathToFileURL(path.resolve('dist/index.html')).href+'#'+hash;
 const dom=execFileSync(chrome,['--headless','--disable-gpu','--disable-dev-shm-usage','--no-sandbox','--no-first-run','--disable-background-networking','--virtual-time-budget=1200','--dump-dom',url],{encoding:'utf8',timeout:30000,maxBuffer:5000000,stdio:['ignore','pipe','pipe']});
 assert(dom.includes('<main id="canvas">'));
 assert(!/<script|<nav|<button|progressPage|notationToggle|Transit map|#progress|#map|#notation/i.test(dom));
 assert.equal((dom.match(/<main\b/g)||[]).length,1);
 assert(dom.includes('download="Architecture-ArchiMate.svg"'));
 assert(dom.includes('href="data:image/svg+xml'));
 assert(dom.includes('14 projects')&&dom.includes('7 games'));
}
console.log('Single ArchiMate 4 board, approved labels, three screen layouts and old bookmarks passed.');
