'use strict';
const fs=require('node:fs'),path=require('node:path');
const src=path.join(__dirname,'src'),root=path.join(__dirname,'dist');
const read=file=>fs.readFileSync(path.join(src,file),'utf8');
const data=JSON.parse(read('network.json'));
if(data.publicView!==true)throw Error('Public snapshot expected');
const design=JSON.parse(read('architecture.json'));
// This target accepts the approved public concept set and no board links or project extensions.
const allowed=["trust","away","portable","current","overnight","once","fresh","localstop","receipt","owner","reader","store","first","second","worker","checker","collector","decider","keeper","coordinator","builder","verifier","collect","approve","assemble","pause","queue","route","build","verify","recover","dispute","ready","lost","claim","decision","brief","question","result","ledger","context","dispatch","draft","checks","infra","tools","pipelines","dashboards","finance","law"];
if(data.board.focus.length||data.revisions.length||Object.values(data.refs).some(r=>r[1]))throw Error('Use the public snapshot only');
if(JSON.stringify(design.elements.map(e=>e.id))!==JSON.stringify(allowed))throw Error('Review any new public concept before publishing');
if(/https?:|@|[<>]|file:|[a-z]:[\\/]|[0-9a-f]{32,}/i.test(JSON.stringify([data,design])))throw Error('Unexpected non-public data');
const model=require('./src/model.cjs')(data,design);
require('./src/check.cjs')(model,data);
const json=JSON.stringify({...data,model}).replaceAll('<','\\u003c');
const html=read('layout.html').replace('/*STYLE*/',()=>read('transit.css')).replace('/*DATA*/',()=>json).replace('/*RUNTIME*/',()=>read('transit.js'));
fs.mkdirSync(root,{recursive:true});
fs.writeFileSync(path.join(root,'index.html'),html);
console.log(model.elements.length+' elements, '+model.relationships.length+' relationships, '+model.views.length+' views');
