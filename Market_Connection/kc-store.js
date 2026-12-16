/* Kaset Connect v0.10.1 — Shared Demo State (หน่วยความจำเท่านั้น · ข้อมูลสมมติ)
   ไม่มี network / storage / backend · การแยกมุมมองเป็นการจำลอง ไม่ใช่ระบบสิทธิ์จริง
   เปิดผ่าน index.html: Shell ถือ state กลาง · เปิดไฟล์แอปเดี่ยว: ใช้ state ของหน้านั้นเอง */
(function(w){
'use strict';
var STEPS=['รับคำขอ','ตรวจสอบคำขอ','เปิดรับความสนใจ','มีผู้สนใจ รอตรวจสอบ','ประสานพัฒนาความพร้อม','รายงานความคืบหน้า'];
var LEVEL={gap:'มี GAP แต่ต้องตรวจความพร้อมส่งมอบ',prep:'กำลังเตรียม GAP',assess:'ต้องประเมินศักยภาพเพิ่ม'};
/* ข้อมูลเครือข่ายเป็นสรุประดับกลุ่มเท่านั้น ไม่มีข้อมูลรายฟาร์ม · qty = กก./เดือน (ศักยภาพเบื้องต้น) */
var CATALOG=[
 {id:'lime',name:'ใบมะกรูดสด',cat:'สมุนไพร',region:'ภาคกลาง',keys:'มะกรูด kaffir lime',img:'lime.jpg',groups:[{k:'A',level:'gap',qty:3000},{k:'B',level:'prep',qty:2000},{k:'C',level:'assess',qty:1500}]},
 {id:'lemongrass',name:'ตะไคร้สด',cat:'สมุนไพร',region:'ภาคกลาง',keys:'ตะไคร้ lemongrass',img:'visual_new.jpg',groups:[{k:'D',level:'gap',qty:800},{k:'E',level:'prep',qty:1200},{k:'F',level:'assess',qty:600}]},
 {id:'chili',name:'พริกสด',cat:'ผักและเครื่องเทศ',region:'ภาคตะวันออกเฉียงเหนือ',keys:'พริก chili',img:'chili.jpg',groups:[{k:'G',level:'prep',qty:1500},{k:'H',level:'assess',qty:1000}]},
 {id:'coffee',name:'กาแฟ Robusta',cat:'พืชเครื่องดื่ม',region:'ภาคใต้',keys:'กาแฟ coffee robusta',img:'coffee.jpg',groups:[{k:'J',level:'assess',qty:0}]}
];
var GAPCOND={required:'ต้องมีใบรับรอง GAP ตอนส่งมอบ',preparing_ok:'ตอนส่งมอบรับผู้ผลิตที่กำลังเตรียม GAP ได้',undecided:'ยังไม่กำหนดเงื่อนไข GAP'};
var RESULT={develop:'ตรวจเบื้องต้นแล้ว · แนะนำพัฒนาความพร้อมของฟาร์มก่อน',moreinfo:'ขอข้อมูลเพิ่มเติม',notnow:'ยังไม่เหมาะกับรอบนี้'};
var FARMTASKS={'DT-001':'บันทึกข้อมูลแปลงของคุณ','DT-010':'ดูแลพื้นที่เก็บสารเคมี','DT-024':'จดการใช้สารเคมีเกษตร','DT-027':'จดการเก็บเกี่ยว'};
var MTASKS=[['ยืนยันเงื่อนไขกับผู้ซื้อ','ปริมาณ คุณภาพ รอบส่งมอบ','ผู้ซื้อ'],['ประเมินความพร้อมผู้ผลิต','ตรวจหลักฐานและข้อจำกัดของแต่ละกลุ่ม','ทีมภาคสนาม'],['ประสาน Project Coordinator เรื่องการพัฒนาความพร้อม','ส่งเฉพาะสรุประดับความพร้อม','Project Coordinator'],['ขยายเครือข่ายผู้ผลิตใหม่','ค้นหาเกษตรกรและพันธมิตรเพิ่มเติม','ทีมพัฒนาเครือข่าย']];
var DEFAULTQ='ในช่วงพัฒนาแหล่งผลิต รับให้ผู้ผลิตที่กำลังเตรียม GAP เข้าแผนพัฒนาได้หรือไม่';
var QOPTS=['ได้ ถ้ามีแผนพัฒนาชัดเจน','ต้องหารือก่อน','ไม่ได้'];
function clone(o){return JSON.parse(JSON.stringify(o))}
function cat(id){return CATALOG.filter(function(c){return c.id===id})[0]||null}
function matchProduct(name){var n=String(name||'').trim().toLowerCase();if(!n)return null;var r=CATALOG.filter(function(c){return c.name.toLowerCase()===n||c.keys.split(' ').some(function(k){return n.indexOf(k)>=0})})[0];return r?r.id:null}
function newCase(pid){var g={};((cat(pid)||{}).groups||[]).forEach(function(x){g[x.k]=true});return {groups:g,tasks:[false,false,false,false],pc:'none'}}
function oppFromDemand(d,id,status){
 var c=cat(d.productId);
 return {id:id,demandId:d.id,status:status,productId:d.productId,product:d.product,img:c?c.img:'visual_hero.jpg',buyer:'โรงงานแปรรูปสมุนไพรไทย (สมมติ)',
  qty:d.qty,freq:d.freq,gapCond:d.gapCond,quality:d.quality.slice(),area:d.area,when:d.start,codev:d.codev,
  need:'ผู้ซื้อต้องการ'+d.product+' สำหรับแปรรูป'};
}
function seed(){
 var d={id:'DEM-001',productId:'lime',product:'ใบมะกรูดสด',qty:10000,freq:'รายเดือน',gapCond:'required',quality:['คัดแยกขนาดตามข้อกำหนดของผู้ซื้อ'],start:'1–3 เดือน',area:'ภาคกลาง',codev:'ยินดีร่วมพัฒนา',note:'',seed:true,reviewed:true,oppId:'OPP-001',
  questions:[{id:'Q1',q:DEFAULTQ,answer:null}],updates:[]};
 Object.assign(d,newCase('lime'));
 return {v:'0.10.1',rev:0,demands:[d],opps:[oppFromDemand(d,'OPP-001','published')],interests:[],inboxAnswered:false};
}
function demand(s,id){return s.demands.filter(function(x){return x.id===id})[0]||null}
function opp(s,id){return s.opps.filter(function(x){return x.id===id})[0]||null}
function interest(s,id){return s.interests.filter(function(x){return x.id===id})[0]||null}
function interestsFor(s,demandId){return s.interests.filter(function(i){var o=opp(s,i.oppId);return o&&o.demandId===demandId})}
function pad(p,n){return p+'-'+String(n).padStart(3,'0')}
/* ปริมาณต่อเดือน (ประมาณ) · ตามฤดูกาล/ครั้งเดียว คำนวณช่องว่างรายเดือนไม่ได้ */
function monthly(d){return d.freq==='รายเดือน'?d.qty:d.freq==='รายสัปดาห์'?d.qty*4:null}
function supply(d){
 var c=cat(d.productId),groups=c?c.groups:[],p=groups.reduce(function(a,g){return a+(d.groups[g.k]?g.qty:0)},0),m=monthly(d);
 return {groups:groups,potential:p,monthly:m,gap:m==null?null:Math.max(m-p,0),confirmed:0};
}
function stats(s,demandId){
 var L=interestsFor(s,demandId);
 return {total:L.length,pending:L.filter(function(i){return i.status!=='feedback'}).length,
  develop:L.filter(function(i){return i.result==='develop'}).length,
  working:L.filter(function(i){return i.farmerDev==='started'||i.farmerDev==='reported'}).length};
}
function stage(s,d){
 if(d.updates.length)return 5;
 if(interestsFor(s,d.id).some(function(i){return i.status==='feedback'}))return 4;
 if(interestsFor(s,d.id).length)return 3;
 var o=d.oppId&&opp(s,d.oppId);
 if(o&&o.status==='published')return 2;
 return d.reviewed?1:0;
}
/* ภาพรวมเครือข่าย (v0.10.1): รวมเฉพาะคำขอสินค้าเดียวกันที่เทียบต่อเดือนได้ · นับกลุ่มผู้ผลิตครั้งเดียว · ไม่จัดสรร Supply ให้คำขอใด */
function overview(s){
 var map={},list=[];
 s.demands.forEach(function(d){
  var c=cat(d.productId),name=String(d.product).trim(),exact=!!c&&c.name===name,key=exact?'id:'+c.id:'name:'+name.toLowerCase();
  var g=map[key];if(!g){g=map[key]={key:key,name:name,cat:exact?c:null,near:!exact&&c?c.name:null,demands:[],excluded:[]};list.push(g)}
  (monthly(d)==null?g.excluded:g.demands).push(d);
 });
 list.forEach(function(g){
  g.total=g.demands.reduce(function(a,d){return a+monthly(d)},0);
  g.groups=((g.cat||{}).groups||[]).map(function(x){return {k:x.k,qty:x.qty,level:x.level,used:g.demands.filter(function(d){return d.groups[x.k]}).length}});
  g.potential=g.groups.reduce(function(a,x){return a+(x.used?x.qty:0)},0);
  g.known=!!g.cat&&g.groups.some(function(x){return x.qty>0});
  g.gap=g.known?Math.max(g.total-g.potential,0):null;
 });
 return list;
}
/* reducer: คืน true เมื่อรับการเปลี่ยนแปลง · ไม่มี action ใดตั้ง Confirmed Supply หรือสมาชิกโครงการ */
var A={
 addDemand:function(s,a){var f=a.data;if(!(f.qty>0)||!f.product)return false;
  var d={id:pad('DEM',s.demands.length+1),productId:matchProduct(f.product),product:f.product,qty:f.qty,freq:f.freq,gapCond:f.gapCond,quality:(f.quality||[]).slice(),start:f.start,area:f.area,codev:f.codev,note:f.note||'',seed:false,reviewed:false,oppId:null,questions:[],updates:[]};
  Object.assign(d,newCase(d.productId));s.demands.push(d);return true},
 reviewDemand:function(s,a){var d=demand(s,a.id);if(!d||d.reviewed)return false;d.reviewed=true;return true},
 toggleGroup:function(s,a){var d=demand(s,a.id);if(!d)return false;d.groups[a.k]=!!a.on;return true},
 toggleTask:function(s,a){var d=demand(s,a.id);if(!d)return false;d.tasks[a.i]=!!a.on;return true},
 askBuyer:function(s,a){var d=demand(s,a.id);if(!d||d.questions.length)return false;d.questions.push({id:'Q1',q:DEFAULTQ,answer:null});return true},
 buyerAnswer:function(s,a){var d=demand(s,a.id);if(!d||!d.questions[0]||QOPTS.indexOf(a.answer)<0)return false;d.questions[0].answer=a.answer;return true},
 createOpp:function(s,a){var d=demand(s,a.id);if(!d||!d.reviewed||d.oppId)return false;var id=pad('OPP',s.opps.length+1);s.opps.push(oppFromDemand(d,id,'draft'));d.oppId=id;return true},
 publishOpp:function(s,a){var o=opp(s,a.id);if(!o||o.status!=='draft')return false;o.status='published';return true},
 addInterest:function(s,a){var o=opp(s,a.oppId),f=a.data;if(!o||o.status!=='published'||!f.grow||!f.area||!f.gap)return false;
  if(s.interests.some(function(i){return i.oppId===a.oppId}))return false;
  s.interests.push({id:pad('INT',s.interests.length+1),oppId:a.oppId,grow:f.grow,area:f.area,gap:f.gap,note:f.note||'',status:'pending',result:null,message:'',task:null,farmerDev:null});return true},
 startReview:function(s,a){var i=interest(s,a.id);if(!i||i.status!=='pending')return false;i.status='reviewing';return true},
 sendFeedback:function(s,a){var i=interest(s,a.id);if(!i||i.status==='pending'||!RESULT[a.result])return false;
  i.status='feedback';i.result=a.result;i.message=String(a.message||'').slice(0,300);i.task=a.result==='notnow'?null:(FARMTASKS[a.task]?a.task:null);return true},
 farmerDev:function(s,a){var i=interest(s,a.id);if(!i||i.status!=='feedback'||!i.task||['started','reported'].indexOf(a.value)<0)return false;i.farmerDev=a.value;return true},
 pcSend:function(s,a){var d=demand(s,a.id);if(!d||d.pc!=='none')return false;d.pc='sent';return true},
 pcReply:function(s,a){var d=demand(s,a.id);if(!d||d.pc!=='sent')return false;d.pc='ack';return true},
 answerInbox:function(s){if(s.inboxAnswered)return false;s.inboxAnswered=true;return true},
 sendBuyerUpdate:function(s,a){var d=demand(s,a.id);if(!d||!d.reviewed)return false;var x=stats(s,d.id),sp=supply(d);
  d.updates.push({n:d.updates.length+1,total:x.total,pending:x.pending,develop:x.develop,working:x.working,potential:sp.potential,gap:sp.gap,published:!!(d.oppId&&opp(s,d.oppId).status==='published')});return true},
 farmerReset:function(s){if(!s.interests.length)return false;s.interests=[];return true}
};
function reduce(s,a){var f=A[a&&a.type];if(!f)return false;var ok=f(s,a);if(ok)s.rev++;return ok}

/* ---------- ฝั่งแอป ---------- */
var inShell=false;try{inShell=w.parent!==w&&/[?&]kc=1/.test(w.location.search)}catch(e){}
var state=seed(),subs=[];
function notify(){subs.forEach(function(f){f(state)})}
if(inShell){
 w.addEventListener('message',function(e){
  if(e.source!==w.parent||!e.data||e.data.kc!=='state')return;
  state=e.data.state;notify();
 });
}
w.KC={
 STEPS:STEPS,LEVEL:LEVEL,CATALOG:CATALOG,GAPCOND:GAPCOND,RESULT:RESULT,FARMTASKS:FARMTASKS,MTASKS:MTASKS,QOPTS:QOPTS,
 seed:seed,overview:overview,reduce:reduce,clone:clone,cat:cat,matchProduct:matchProduct,demand:demand,opp:opp,interest:interest,interestsFor:interestsFor,monthly:monthly,supply:supply,stats:stats,stage:stage,
 inShell:inShell,
 get state(){return state},
 dispatch:function(a){var ok=reduce(state,a);if(ok&&inShell)w.parent.postMessage({kc:'action',action:a},'*');return ok},
 subscribe:function(f){subs.push(f);if(inShell)w.parent.postMessage({kc:'hello'},'*')}
};
})(window);
