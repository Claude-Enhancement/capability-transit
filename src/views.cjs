// Each occurrence points to an element. Each drawn connection must exist in the model.
module.exports=function diagrams(data,model){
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
 const byId=new Map(model.elements.map(e=>[e.id,e]));
 const relation=(s,t)=>{const r=model.relationships.find(r=>r.source===s&&r.target===t);if(!r)throw Error('Missing relationship '+s+' '+t);return r};
 const piece=(v,id,x,y,w=320,h=102)=>{
  const e=byId.get(id);
  if(!e)throw Error('Unknown reference '+id);
  v.nodes.push({ref:id,id,x,y,w,h,concept:true})
 };
 const xy=i=>45+396*i;
 const place=(v,id,i,y)=>piece(v,id,xy(i),y);
 const connect=(v,s,t,points)=>{
  let r=relation(s,t);v.edges.push({s,t,points,kind:r.type});
 };
 const across=(v,ids,y,heading,detail)=>{
  if(heading)note(v,heading,45,y-52,1500,37,19,'section');
  if(detail)note(v,detail,45,y+109,1490,41,18);
  ids.forEach((id,i)=>{
   place(v,id,i,y);
   if(i)connect(v,ids[i-1],id,[[xy(i-1)+320,y+51],[xy(i),y+51]]);
  });
 };
 const legend=(v,caption)=>note(v,caption,45,880,1510,57,17,'key');
 let v=diagram('01','Three tests of the foundation','Trace a capability through its acceptance condition to the outcome you want. The conditions below are proposed tests.');
 v.short='Goals';
 ['Capability','Condition','Outcome','Owner goal'].forEach((name,i)=>note(v,name,xy(i),163,320,36,19,'section'));
 across(v,['M05','fresh','current','trust'],214,null,'Withdraw a source, restore an older backup and request a brief. The withdrawn decision stays out, with its history still available.');
 across(v,['D04','localstop','overnight','away'],392,null,'Give two projects the same subject. A conflict in one leaves one question for you and a checked draft for the other.');
 across(v,['D09','receipt','once','portable'],570,null,'Replace the coordinator after a worker finishes but before confirmation. Find the existing result and show that the action ran only once.');
 note(v,'Principles across all three areas',45,733,1500,35,19,'section');
 ['evolution','security','independence','modular'].forEach((id,i)=>piece(v,id,xy(i),779,320,85));
 legend(v,'Solid lines associate related concepts. A dashed line with an open triangle points from an outcome to the goal it realizes.');
 v=diagram('02','From evidence to a trusted brief','This path covers a proposal that would change an owner decision. Provisional knowledge can remain useful without promotion.');
 v.short='Trust';
 across(v,['reader','collector','collect','claim'],219,'01    Data gathering','Record what changed, where it came from and which version was observed. Keep the claim pending.');
 across(v,['owner','decider','approve','decision'],445,'02    Owner authority','Read the source record. Preserve the earlier decision when issuing a correction or withdrawal.');
 across(v,['store','keeper','assemble','brief'],671,'03    Memory','Check the effective decision on each use. Block stale or out-of-scope context.');
 for(const [p,d,y] of [['approve','claim',219],['assemble','decision',445]]){
   connect(v,p,d,[[1097,y+226],[1097,y+173],[1476,y+173],[1476,y+102]]);
   note(v,'reads',1290,y+145,90,25,16,'center');
 }
 piece(v,'context',837,841,320,86);
 connect(v,'assemble','context',[[997,773],[997,841]]);
 note(v,'Dotted arrows show data moving into a read or out of a write.',45,854,745,40,18);
 note(v,'The dashed arrow points to the service the process provides.',45,896,745,35,18);
 note(v,'The caller gets a valid brief',1233,846,320,38,18);
 note(v,'or a reason for waiting.',1233,886,320,38,18);
 v=diagram('03','Two projects overnight','Project A needs a decision. Project B already has permission to produce a draft. The last row tests what happens if a receipt goes missing.');
 v.short='Overnight';
 across(v,['dispute','pause','queue','question'],219,'A    Wait for one answer','Record which decision would unblock the work. Ask once, with the sources and the consequence of waiting.');
 across(v,['ready','route','build','verify'],445,'B    Keep independent work moving','The author and the verifier are separate. A passed check is evidence for one revision. Release still requires authority.');
 across(v,['lost','recover','ledger'],671,'B    Recover after a lost reply','Look up the original job. If the result is uncertain, hold this task. Retry only after confirming that the action never happened.');
 piece(v,'result',xy(3),671);
 connect(v,'verify','result',[[1450,547],[1450,671]]);
 legend(v,'Solid triangles show what triggers the next step. Dotted arrows show a write or a two-way read and write. The two projects share no work records.');
 v=diagram('04','Replace a coordinator without losing work','Decisions, checks and receipts stay with the owner. A replacement takes over one job at a time. A late reply cannot reopen it.');
 v.short='Modules';
 across(v,['first','coordinator','route','dispatch'],206,'01    Alternative implementations of the same role');
 piece(v,'second',xy(0),332,320,90);
 connect(v,'second','coordinator',[[365,377],[403,377],[403,281],[441,281]]);
 note(v,'Before switching, reconcile every uncertain result against the work receipts.',470,330,1050,43,19);
 note(v,'Preserve the same job key and permissions when handing control back.',470,371,1050,43,18);
 across(v,['worker','builder','build','draft'],490,'02    Software Factory','The coordinator delegates an authorized work order. The worker produces an inspectable candidate revision.');
 across(v,['checker','verifier','verify','checks'],689,'03    Independent verification','The checker binds its result to that exact revision. The author cannot sign off its own output.');
 legend(v,'Read left to right. A participant takes a role that performs a process. The dashed arrow points to the service the process realizes.');
 v=diagram('05','Capability groups','A hollow diamond connects an area to its capabilities. A repeated ID has one evidence record across all three areas.');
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
 v=diagram('09','Information flows','Read each row as a separate transfer. Source material, open questions, work briefs and test results carry different authority.');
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
 v=diagram('11','Shared resources','One pool supports the three areas. Each pairing illustrates one use. A resource can support more capabilities as the design evolves.');
 v.short='Resources';
 [['infra','M09'],['tools','D05'],['pipelines','S08'],['dashboards','S03'],['finance','D01'],['law','S01']].forEach(([s,t],i)=>{
  const x=45+792*(i%2), y=228+213*Math.floor(i/2);
  piece(v,s,x,y);piece(v,t,x+396,y);
  connect(v,s,t,[[x+320,y+51],[x+396,y+51]]);
  note(v,byId.get(s).description,x,y+107,710,50,17);
 });
 [0,2].forEach(i=>{note(v,'Resource',xy(i),169,320,38,19,'section');note(v,'Capability',xy(i+1),169,320,38,19,'section')});
 legend(v,'The solid line with a dot and an arrow shows assignment. Select a capability to see its evidence across areas.');
 v=diagram('13','Working knowledge and the canon','The assistant can learn within its limits. Only the owner promotes a checked change into the canon.');
 v.short='Learning';
 across(v,['learner','analyst','interpret','working'],219,'01    Learn from permitted evidence','Keep the original. Record the source, uncertainty and counterevidence. Repetition alone cannot make an inference more trustworthy.');
 across(v,['worker','builder','refine','methods'],445,'02    Improve a method','Check a correction on a new case. The method can change within its existing limits. Keep an earlier working method available.');
 across(v,['owner','decider','approve','protected'],671,'03    Change a protected rule','The canon contains owner-approved knowledge and protected rules. A suggestion can be useful before approval without changing either.');
 legend(v,'A worker cannot rewrite the checks that judge it. The decision path in the trusted brief view covers approval of knowledge.');
 v=diagram('14','Answer, verify and authorize','Three different questions require three different records. An answer or a successful check cannot grant permission.');
 v.short='Authority';
 across(v,['assistant','guide','recap','record'],219,'01    Where were we?','Read the current project record. Report the last confirmed result, uncertainty and next permitted step even when the coordinator is unavailable.');
 across(v,['checker','verifier','verify','basis'],445,'02    Has this revision passed?','Compare the exact result with independent criteria. Check which sources should be present. Withhold verification if coverage is unknown.');
 across(v,['owner','decider','authorize','permit'],671,'03    May this action happen?','Only the owner can widen access. Publication, payment and legal commitments need approval for each action. Delivery still needs a receipt.');
 legend(v,'Dotted arrows point from a record to its reader, or from a writer to the record it produces. No question automatically starts a job.');
 return pages
};