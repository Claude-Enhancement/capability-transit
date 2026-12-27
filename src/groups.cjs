'use strict';
// A single set of functional groupings for both the local and the public model.
// Membership records scope. It never gives a group or process new permissions.
const groups=require('./groups.json');
const assert=require('node:assert/strict');
function addGroups(add,relate){
 const areas=new Map();
 for(const {area,id,name,description,boundary,capabilities,objects,processes} of groups){
  if(!areas.has(area))areas.set(area,[]);
  areas.get(area).push(id);
  add({id,type:'Grouping',name,description,boundary});
  relate({source:area,type:'Aggregation',target:id});
  for(const target of [...capabilities,...objects,...processes])relate({source:id,type:'Aggregation',target});
 }
 return [...areas].map(([area,groups])=>({area,groups}));
}
function checkGroups(model,n){
 const el=new Map(model.elements.map(e=>[e.id,e]));
 const ids=type=>model.elements.filter(e=>e.type===type).map(e=>e.id);
 const children=id=>model.relationships.filter(r=>r.type==='Aggregation'&&r.source===id).map(r=>r.target);
 const map=model.functionalMap;
 assert.deepEqual(map.map(x=>x.area),['memory','dev','gather']);
 const all=map.flatMap(x=>x.groups);
 assert.equal(all.length,12);
 assert.deepEqual(ids('Grouping'),[...n.areas.map(a=>a.ref),...all]);
 const grouped=[];
 for(const {area,groups} of map){
  const areaCaps=n.areas.find(a=>a.ref===area).order;
  assert.equal(groups.length,4);
  assert.deepEqual(children(area),[...areaCaps,...groups]);
  const covered=new Set();
  for(const id of groups){
   const g=el.get(id);
   assert(g.description.trim()&&g.boundary.trim()&&g.boundary!==g.description,id);
   const members=children(id);
   const caps=members.filter(key=>el.get(key).type==='Capability');
   assert(caps.length&&caps.every(key=>areaCaps.includes(key)),id);
   for(const cap of caps)covered.add(cap);
   grouped.push(...members.filter(key=>!caps.includes(key)));
  }
  assert.deepEqual(covered,new Set(areaCaps));
 }
 assert.deepEqual(grouped.sort(),[...ids('Process'),...ids('DataObject')].sort());
 assert.deepEqual(children('canon').filter(id=>el.get(id).type==='DataObject'),['decision','protected']);
 for(const [member,group] of [['approve','canon'],['working','learning'],['record','projectMemory'],['brief','recall'],['build','construction'],['verify','verification'],['route','coordination'],['authorize','maintenance'],['collect','collection'],['claim','extraction']])assert(children(group).includes(member),member);
}
module.exports={addGroups,checkGroups};
