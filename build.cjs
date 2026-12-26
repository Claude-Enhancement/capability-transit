const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const data=JSON.parse(read('src/network.json'));
const {areas,links}=data;
const all=areas.flatMap(a=>a.stations), find=id=>all.find(s=>s.id===id);
const pages=[];
const diagram=(key,name,desc)=>{let v={key,name,desc,nodes:[],notes:[],edges:[]};pages.push(v);return v};
const box=(v,id,line,name,x,y,w,h,top=false)=>v.nodes.push({id,line,name,x,y,w,h,top});
const note=(v,text,x,y,w,h,size=18)=>v.notes.push({text,x,y,w,h,size});
const edge=(v,s,t,points,kind='Composition')=>v.edges.push({s,t,points,kind});
let v=diagram('05','Capability map','Three areas and their component capabilities. Each diamond marks the whole. The order of stations does not prescribe a workflow.');
for(let [i,a] of areas.entries()){
 const x=44+i*511;
 box(v,a.ref,a.id,a.name,x,158,488,70,true);
 for(const [j,s] of a.stations.entries()){
  const y=264+74*j;
  box(v,s.id,a.id,s.title,x+45,y,443,58);
  edge(v,a.ref,s.id,[[x+19,228],[x+19,y+29],[x+45,y+29]])
 }
}
for(let [i,a] of areas.entries()){
 v=diagram('0'+(6+i),a.name,a.goal);
 box(v,a.ref,a.id,a.name,45,158,460,68,true);
 note(v,'Target behavior',560,172,920,43,20);
 for(const [j,s] of a.stations.entries()){
  const y=263+74*j;
  box(v,s.id,a.id,s.title,90,y,415,60);
  note(v,s.outcome,560,y,980,60,18);
  edge(v,a.ref,s.id,[[64,226],[64,y+30],[90,y+30]])
 }
}
v=diagram('09','Transfers between areas','The dashed arrows carry information between capabilities. These four handoffs are proposed interfaces.');
for(let [i,[s,t,label,desc]] of links.entries()){
 let y=182+187*i;
 box(v,s,s[0],find(s).title,58,y,498,85);
 box(v,t,t[0],find(t).title,1040,y,500,85);
 edge(v,s,t,[[556,y+42],[1040,y+42]],'Flow');
 note(v,label,600,y-7,400,39,19);
 note(v,desc,58,y+93,1450,55,19);
}
const json=JSON.stringify({...data,pages}).replaceAll('<','\\u003c');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',read('src/layout.html').replace('/*STYLE*/',()=>read('src/transit.css')).replace('/*DATA*/',()=>json).replace('/*RUNTIME*/',()=>read('src/transit.js')));
