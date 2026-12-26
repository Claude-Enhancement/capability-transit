const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const data=JSON.parse(read('src/network.json'));
const pages=require('./src/views.cjs')(data);
const json=JSON.stringify({...data,pages}).replaceAll('<','\\u003c');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',read('src/layout.html').replace('/*STYLE*/',()=>read('src/transit.css')).replace('/*DATA*/',()=>json).replace('/*RUNTIME*/',()=>read('src/transit.js')));
