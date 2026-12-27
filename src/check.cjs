// Check the subset used in this design, including the direction of each relationship.
module.exports=function checkModel(m,n){
 const assert=require('node:assert/strict');
 assert.equal(m.language,'ArchiMate');assert.equal(m.version,'4');
 const el=new Map(m.elements.map(e=>[e.id,e])),all=m.relationships,at=id=>el.get(id)?.type;
 const of=t=>m.elements.filter(e=>e.type===t),rels=t=>all.filter(r=>r.type===t);
 assert.equal(el.size,m.elements.length);assert.equal(new Set(all.map(r=>r.id)).size,all.length);
 require('./groups.cjs').checkGroups(m,n);
 assert.equal(of('Capability').length,26);
 assert.deepEqual(of('Grouping').filter(e=>e.line).map(e=>e.name),n.areas.map(a=>a.name));
 assert.equal(rels('Aggregation').filter(r=>el.get(r.source).line&&at(r.target)==='Capability').length,38);assert.equal(of('Resource').length,6);
 assert.equal(of('Principle').length,4);assert.equal(m.elements.length,109);
 assert.equal(m.views.length,13);
 assert.equal(new Set(m.views.map(v=>v.key)).size,m.views.length);
 const valid={
  Aggregation:['Grouping Capability','Grouping Grouping','Grouping Process','Grouping DataObject'],Flow:['Capability Capability'],
  Realization:['Process Service','Outcome Goal'],
  Assignment:['ApplicationComponent Role','BusinessActor Role','Role Process','Resource Capability'],
  Triggering:['Event Process','Process Process'],Access:['Process DataObject'],Serving:['Service Process']
 };
 const drawn=new Set(m.views.flatMap(v=>v.nodes.map(n=>n.id)));
 for(const area of m.functionalMap)for(const id of area.groups)drawn.add(id);
 assert.deepEqual(drawn,new Set(el.keys()));
 for(const r of all){
  assert(el.has(r.source)&&el.has(r.target)&&r.source!==r.target);
  if(r.type!=='Association')assert(valid[r.type]?.includes(at(r.source)+' '+at(r.target)),r.id);
  if(r.type==='Access')assert(['Read','Write','ReadWrite'].includes(r.access));
 }
 for(const v of m.views){
  const occ=new Map(v.nodes.map(x=>[x.ref,x.id]));
  for(const n of v.nodes){assert.equal(at(n.id),n.type);assert(n.x>=0&&n.x+n.w<=1600&&n.y>=0&&n.y+n.h<=960)}
  for(const e of v.edges){
   assert(all.some(r=>r.id===e.relationship&&r.source===occ.get(e.start)&&r.target===occ.get(e.end)&&e.kind===r.type));
  }
 }
 for(const c of n.capabilities){
  const uses=rels('Aggregation').filter(r=>el.get(r.source).line&&r.target===c.id);
  assert.deepEqual(Object.fromEntries(uses.map(r=>[el.get(r.source).line,r.description])),c.uses);
  const proof=m.snapshot.evidence.filter(p=>p.capability===c.id);
  assert.equal(proof.length,1);assert.equal(proof[0].state,c.state);assert.equal(proof[0].observation,c.proof);assert.equal(proof[0].acceptance,c.test);
 }
 const from=(type,id)=>rels(type).filter(r=>r.target===id).map(r=>r.source).sort();
 assert.deepEqual(from('Assignment','coordinator'),['first','second']);
 assert.deepEqual(from('Assignment','decider'),['owner']);
 assert.deepEqual(from('Assignment','approve'),['decider']);
 assert.deepEqual(from('Assignment','builder'),['worker']);assert.deepEqual(from('Assignment','verifier'),['checker']);
 assert.deepEqual(from('Assignment','verify'),['verifier']);assert.deepEqual(from('Assignment','build'),['builder']);
 assert.deepEqual(rels('Access').filter(r=>r.target==='decision'&&r.access.includes('Write')).map(r=>r.source),['approve']);
 assert.deepEqual(from('Triggering','route'),['ready']);assert.deepEqual(from('Triggering','pause'),['dispute']);
 assert.deepEqual(from('Triggering','recover'),['lost']);assert.deepEqual(from('Access','ledger'),['recover','route']);
 assert.deepEqual(from('Serving','route'),['context']);
 for(const e of of('Process'))assert.equal(from('Assignment',e.id).length,1);
 for(const e of of('Service'))assert.equal(from('Realization',e.id).length,1);
 for(const e of of('Goal'))assert.equal(from('Realization',e.id).length,1);
 const assessment=m.assessment;
 assert.equal(assessment.outcomes.length,7);
 assert.deepEqual(assessment.principles.map(p=>p.id).sort(),of('Principle').map(e=>e.id).sort());
 assert.equal(assessment.journeys.length,n.journeys.length);
 const overview=assessment.catalog.flatMap(g=>g.views.map(pair=>pair[0]));
 const areaViews=['06','07','08'];
 assert.deepEqual(overview.concat(areaViews).sort(),m.views.map(v=>v.key).sort());
 for(const e of [...assessment.outcomes,...assessment.principles,...assessment.journeys]){
  assert(overview.includes(e.view));
  assert(e.ids.length>1&&e.ids.every(id=>at(id)==='Capability'));
 }
 for(const [key,ids] of Object.entries(assessment.checks)){assert(overview.includes(key));assert(ids.every(id=>at(id)==='Capability'))}
 const writers=id=>rels('Access').filter(r=>r.target===id&&r.access.includes('Write')).map(r=>r.source);
 assert.deepEqual(writers('protected'),['approve']);assert.deepEqual(writers('permit'),['authorize']);
 assert.deepEqual(writers('working'),['interpret']);assert.deepEqual(writers('methods'),['refine']);
 assert.deepEqual(from('Assignment','authorize'),['decider']);assert.deepEqual(from('Assignment','recap'),['guide']);
 assert.deepEqual(from('Access','basis'),['verify']);assert.deepEqual(from('Serving','recap'),['context']);
 assert(!rels('Triggering').some(r=>r.source==='recap'||r.target==='authorize'));
};
