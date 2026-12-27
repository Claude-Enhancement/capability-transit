'use strict';
// A single identity per element. The snapshot adds evidence, never authority.
module.exports=function model(data,design) {
 const {areas,capabilities,links,principles}=data;
 const elements=[],relationships=[],byId=new Map(),edges=new Map();
 const domains={
  Motivation:'Goal Outcome Principle Requirement',Strategy:'Capability Resource',
  Business:'BusinessActor',Application:'ApplicationComponent DataObject',
  Common:'Process Event Role Service'
 };
 const add=e=>{
  if(!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(e.id)||byId.has(e.id)||!e.name||!e.description)throw Error('Invalid element '+e.id);
  const domain=Object.keys(domains).find(k=>domains[k].split(' ').includes(e.type));
  if(!domain&&e.type!=='Grouping')throw Error('Unknown concept '+e.type);
  const element={...e,...(domain?{domain}:{})};elements.push(element);byId.set(e.id,element)
 };
 const relate=r=>{
  const id=[r.source,r.type,r.target].join('-');
  if(edges.has(id)||!byId.has(r.source)||!byId.has(r.target)||r.source===r.target)throw Error('Invalid relationship '+id);
  relationships.push({id,...r});edges.set(id,r);
 };
 areas.forEach(a=>add({id:a.ref,type:'Grouping',name:a.name,description:a.detail,line:a.id}));
 capabilities.forEach(c=>add({id:c.id,type:'Capability',name:c.title,description:c.outcome}));
 const pp=['evolution','security','independence','modular'];
 principles.forEach(([name,description],i)=>add({id:pp[i],type:'Principle',name,description}));
 design.elements.forEach(add);
 for(const a of areas)for(const id of a.order){
  const use=capabilities.find(c=>c.id===id)?.uses[a.id];
  if(!use)throw Error('Missing use '+a.id+id);
  relate({source:a.ref,type:'Aggregation',target:id,description:use});
 }
 for(const [source,target,name,description] of links)relate({source,type:'Flow',target,name,description});
 design.relationships.forEach(relate);
 const functionalMap=require('./groups.cjs').addGroups(add,relate);
 const evidence=capabilities.map(c=>({capability:c.id,state:c.state,observation:c.proof,acceptance:c.test,source:data.refs[c.ref][0]}));
 const scope='Public design';
 const result={format:'Capability Transit project JSON',language:'ArchiMate',version:'4',specification:'The Open Group C260',scope,
  status:'Proposed target architecture',elements,relationships,functionalMap,assessment:require('./assessment.json'),
  snapshot:{date:data.snapshot,states:data.states,evidence}};
 result.views=require('./views.cjs')(data,result);
 for(const v of result.views){
  const refs=new Map();
  for(const n of v.nodes){
   const el=byId.get(n.id);
   if(!el||refs.has(n.ref))throw Error('Invalid occurrence '+v.key+' '+n.ref);
   n.name=el.name;n.type=el.type;refs.set(n.ref,n.id)
  }
  for(const e of v.edges){
   e.start??=e.s;e.end??=e.t;e.relationship=[e.s,e.kind,e.t].join('-');
   if(!edges.has(e.relationship)||refs.get(e.start)!==e.s||refs.get(e.end)!==e.t)throw Error('Bad view link '+v.key+' '+e.relationship);
  }
  if(v.key==='10')v.memberships=relationships.filter(r=>r.type==='Aggregation'&&byId.get(r.source).line&&byId.get(r.target).type==='Capability').map(r=>r.id);
 }
 return result;
};
