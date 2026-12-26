// Shared by the local exchange model and the browser build.
module.exports=function diagrams(data){
 const {areas,capabilities:all,links}=data;
 const lookup=new Map(all.map(c=>[c.id,c]));
 const find=id=>{if(!lookup.has(id))throw Error('Missing capability '+id);return lookup.get(id)};
 if(lookup.size!==all.length)throw Error('Duplicate capability');
 for(const a of areas){
   const members=all.filter(s=>s.uses[a.id]);
   if(new Set(a.order).size!==a.order.length||a.order.length!==members.length||!a.order.every(id=>find(id).uses[a.id]))throw Error('Membership mismatch '+a.name)
 }
 for(const s of all)if(!Object.keys(s.uses).length||!Object.keys(s.uses).every(id=>areas.some(a=>a.id===id)))throw Error('Invalid area '+s.id);
 const shared=all.filter(s=>Object.keys(s.uses).length>1);
 const pages=[];
 const diagram=(key,name,desc)=>{let v={key,name,desc,nodes:[],notes:[],edges:[]};pages.push(v);return v};
 const box=(v,id,line,name,x,y,w,h,top=false,ref=id)=>v.nodes.push({id,line,name,x,y,w,h,top,ref});
 const note=(v,text,x,y,w,h,size=18,kind='text',line='')=>v.notes.push({text,x,y,w,h,size,kind,line});
 const edge=(v,s,t,points,kind='Aggregation',end=t)=>v.edges.push({s,t,points,kind,end});
 let v=diagram('05','Capability groups','Each dashed box is an area. Hollow diamonds show membership. Matching IDs refer to one capability, even when it appears in several areas.');
 for(const [i,a] of areas.entries()){
   const x=41+i*514;
   box(v,a.ref,a.id,a.name,x,158,488,61,true);
   const ids=[...a.order].sort((a,b)=>a.startsWith('S')!==b.startsWith('S')?(a.startsWith('S')?-1:1):a.localeCompare(b));
   for(const [j,id] of ids.entries()){
    const s=find(id),y=242+50*j,ref=a.id+'-'+id;
    box(v,id,id[0],s.title,x+39,y,449,42,false,ref);
    edge(v,a.ref,id,[[x+17,219],[x+17,y+21],[x+39,y+21]],'Aggregation',ref);
   }
 }
 for(const [i,a] of areas.entries()){
   v=diagram('0'+(6+i),a.name,a.goal);
   box(v,a.ref,a.id,a.name,45,158,464,61,true);
   note(v,'How this area uses the capability',548,165,980,42,21);
   for(const [j,id] of a.order.entries()){
    const s=find(id),y=242+50*j;
    box(v,id,id[0],s.title,88,y,421,42);
    note(v,s.uses[a.id],548,y,1000,42,17);
    edge(v,a.ref,id,[[62,219],[62,y+21],[88,y+21]])
   }
 }
 v=diagram('09','Information flows','These proposed flows describe what moves between capabilities. A shared capability can participate on either side of a handoff.');
 for(let [i,[s,t,label,desc]] of links.entries()){
  let y=182+187*i;
  box(v,s,s[0],find(s).title,58,y,498,85,false,'from-'+i);
  box(v,t,t[0],find(t).title,1040,y,500,85,false,'to-'+i);
  const e={s,t,points:[[556,y+42],[1040,y+42]],kind:'Flow',start:'from-'+i,end:'to-'+i}; v.edges.push(e);
  note(v,label,600,y-7,400,39,19,'center');
  note(v,desc,58,y+93,1450,55,19);
 }
 v=diagram('10','Area membership',all.length+' distinct capabilities, '+shared.length+' shared. G = Data gathering, M = Memory, D = Development & maintenance. Read each row across.');
 const rows=Math.ceil(all.length/2);
 for(let i=0;i<2;i++){
  const x=45+i*775;
  note(v,'Capability',x,153,460,43,20);
  areas.forEach((a,j)=>note(v,a.id,x+485+82*j,153,72,43,19,'head',a.id));
  all.slice(i*rows,i*rows+rows).forEach((s,j)=>{
   const y=204+j*56;
   box(v,s.id,s.id[0],s.title,x,y,460,46);
   areas.forEach((a,k)=>note(v,s.uses[a.id]?a.id:'–',x+485+k*82,y,72,46,16,'cell',s.uses[a.id]?a.id:''));
  });
 }
 return pages
};