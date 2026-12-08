import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {
 SVG_UNITS_PER_CM,
 dist,
 pointSegmentDistance,
 easeInOutCubic,
 easeOutQuad,
 segmentEndpoint,
 rulerMarkPoint,
 verifySegmentLength
} from '../src/core/geometry.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {demos} from '../src/data/demos.js';
import {createH610SegmentLesson} from '../src/data/grade6/H6-10.js';
import {
 renderGuidedScene,
 validateDemo,
 activeStrokeEndpoint,
 activeRulerState
} from '../src/guide/engine.js';

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`Expected ${a} ~= ${b} (diff=${Math.abs(a-b)})`);
const samePoint=(p,q,eps=1e-6)=>{close(p[0],q[0],eps);close(p[1],q[1],eps);};

test('H6-10: Cấu trúc đủ 13 bước đơn thao tác, đúng nguồn SGK và không dùng compa',()=>{
 const lesson=demos['H6-10'];
 assert.ok(validateDemo(lesson));
 assert.equal(lesson.id,'H6-10');
 assert.equal(lesson.grade,6);
 assert.equal(lesson.template,'v4');
 assert.equal(lesson.steps.length,13);
 assert.match(lesson.source,/Toán 6.*Bài 34.*Đoạn thẳng\. Độ dài đoạn thẳng/);
 assert.equal(lesson.problem,'Vẽ đoạn thẳng AB dài 6 cm.');
 assert.deepEqual(lesson.tools,['Thước thẳng','Bút chì']);

 const expectedTitles=[
  'Chấm điểm A',
  'Đưa thước vào bảng vẽ',
  'Đặt vạch 0 tại A',
  'Căn chỉnh thước',
  'Xác định vạch 6 cm',
  'Đánh dấu B',
  'Nhấc thước',
  'Đặt lại thước qua A và B',
  'Kẻ đoạn AB',
  'Nhấc bút chì',
  'Cất thước',
  'Kiểm tra độ dài',
  'Hoàn thành'
 ];
 assert.deepEqual(lesson.steps.map(s=>s.title),expectedTitles);
 assert.ok(lesson.steps.every(s=>s.instrument!=='compass'),'H6-10 không được sử dụng compa');
 assert.equal(lesson.steps[12].action.type,'finishSummary');
});

test('H6-10: Công thức B = A + kL(cosθ, sinθ), AB = 6 cm = 300 đơn vị SVG và cấu hình độ dài khác',()=>{
 const lesson=createH610SegmentLesson();
 const {A,B,lengthCm,angleRad,unitsPerCm}=lesson.geometry;
 close(unitsPerCm,SVG_UNITS_PER_CM);
 close(lengthCm,6);
 close(angleRad,0);
 samePoint(B,segmentEndpoint(A,6,0,50));
 close(dist(A,B),300);
 close(lesson.measure.AB,6);
 assert.equal(lesson.proof.verified,true);

 // Khả năng cấu hình độ dài & góc khác
 const custom=createH610SegmentLesson({lengthCm:4.5,angleDeg:-30,origin:[220,420]});
 const expectedB=segmentEndpoint([220,420],4.5,-Math.PI/6,50);
 samePoint(custom.geometry.B,expectedB);
 close(dist(custom.geometry.A,custom.geometry.B),225);
 close(custom.measure.AB,4.5);
 assert.equal(custom.proof.verified,true);
 assert.equal(custom.problem,'Vẽ đoạn thẳng AB dài 4,5 cm.');
});

test('H6-10: Vạch 0 của thước đặt đúng tại A, vạch 6 cm trùng B và mép thước đi qua A, B',()=>{
 const lesson=demos['H6-10'];
 const {A,B}=lesson.geometry;

 // Bước 03: kết thúc bước, vạch 0 của thước trùng A
 const s3=lesson.steps[2];
 const rs3=activeRulerState(s3.action,1,1);
 samePoint(rs3.zeroMark,A);

 // Bước 04: xoay quanh A về nằm ngang -> vạch 0 vẫn tại A, vạch 6 cm trùng B
 const s4=lesson.steps[3];
 for(const p of [0,.35,.7,1]){
  const rs=activeRulerState(s4.action,p,easeInOutCubic(p));
  samePoint(rs.zeroMark,A);
 }
 const rs4End=activeRulerState(s4.action,1,1);
 samePoint(rs4End.markAtCm(6),B);

 // Bước 05 & Bước 08 & Bước 09 & Bước 12: vạch 0 tại A, vạch 6 cm trùng B, mép thước qua A và B
 for(const idx of [4,7,8,11]){
  const rs=activeRulerState(lesson.steps[idx].action,1,1);
  samePoint(rs.zeroMark,A);
  samePoint(rs.markAtCm(6),B);
  samePoint(rulerMarkPoint(rs.origin,rs.angle,0),A);
  samePoint(rulerMarkPoint(rs.origin,rs.angle,6),B);
  close(pointSegmentDistance(A,rs.origin,rs.end),0);
  close(pointSegmentDistance(B,rs.origin,rs.end),0);
 }
});

test('H6-10: Đầu bút chì trùng điểm cuối nét kẻ ở Bước 09, Bước 10 nhấc bút không tạo nét mới',()=>{
 const lesson=demos['H6-10'];
 const drawStep=lesson.steps[8]; // Bước 09: Kẻ đoạn AB
 assert.equal(drawStep.title,'Kẻ đoạn AB');

 for(const raw of [0,.12,.38,.64,.89,1]){
  const u=easeOutQuad(raw),m=easeInOutCubic(raw);
  const tip=activeStrokeEndpoint(drawStep.action,u);
  const svg=renderGuidedScene(lesson,{cursor:8,busy:true,progress:raw,movementProgress:m,strokeProgress:u},{showTools:true});
  const expected=`translate(${Number(tip[0].toFixed(3))},${Number(tip[1].toFixed(3))})`;
  assert.ok(svg.includes(expected),`raw=${raw}: đầu bút phải trùng điểm cuối nét ${expected}`);
 }

 // Bước 10: nhấc bút chì không thêm nét vẽ vào hình đã dựng
 const afterStep9=renderGuidedScene(lesson,{cursor:9,busy:false,progress:0},{showTools:false});
 const afterStep10=renderGuidedScene(lesson,{cursor:10,busy:false,progress:0},{showTools:false});
 assert.equal(afterStep10,afterStep9,'Bước 10 nhấc bút chì không được tạo thêm nét ngoài ý muốn');
});

test('H6-10: Mọi khung hình không có NaN/Infinity/undefined và không vẽ compa; hoàn thành hiển thị AB = 6 cm',()=>{
 const lesson=demos['H6-10'];
 for(let i=0;i<lesson.steps.length;i++){
  for(const raw of [0,.2,.45,.7,.95,1]){
   for(const showTools of [true,false]){
    const svg=renderGuidedScene(lesson,{
     cursor:i,
     busy:true,
     progress:raw,
     movementProgress:easeInOutCubic(raw),
     strokeProgress:easeOutQuad(raw)
    },{grid:'notebook',showAux:false,showTools});
    assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`Bước ${i+1} raw=${raw}`);
    assert.doesNotMatch(svg,/data-tool="compass"/,`Bước ${i+1} không được có compa`);
   }
  }
  const idleSvg=renderGuidedScene(lesson,{cursor:i+1,busy:false,progress:0},{grid:'notebook',showTools:true});
  assert.doesNotMatch(idleSvg,/\b(?:NaN|undefined|Infinity)\b/,`Idle sau bước ${i+1}`);
 }

 const finalSvg=renderGuidedScene(lesson,{cursor:13,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 assert.match(finalSvg,/AB = 6 cm/);
 assert.match(finalSvg,/Đã hoàn thành bài dựng/);
});

test('H6-10: Tua bước, xem lại bước, tốc độ (0.5 / 1 / 1.8) và tạm dừng/tiếp tục không tạo nét trùng',()=>{
 const lesson=demos['H6-10'];
 let frames=new Map(),timers=new Map(),seq=0,now=0;
 const player=new ConstructionPlayer({
  requestFrame:cb=>{const id=++seq;frames.set(id,cb);return id;},
  cancelFrame:id=>frames.delete(id),
  delay:cb=>{const id=++seq;timers.set(id,cb);return id;},
  cancelDelay:id=>timers.delete(id)
 });
 const tick=(dt=50)=>{now+=dt;const fns=[...frames.values()];frames.clear();fns.forEach(fn=>fn(now));};
 const finishStep=()=>{let guard=0;while(player.busy&&!player.paused){tick(50);assert.ok(guard++<120);}};

 // Kiểm tra thay đổi tốc độ 0.5, 1, 1.8 làm tiến độ thay đổi đúng tỉ lệ
 player.load(lesson.steps);
 player.speed=0.5;
 player.next();
 tick(30);tick(30);
 const progSlow=player.state.progress;

 player.reset();
 player.speed=1.8;
 player.next();
 tick(30);tick(30);
 const progFast=player.state.progress;
 close(progFast/progSlow,1.8/0.5,1e-9);

 // Chạy hết Bước 09 (Kẻ đoạn AB), lưu SVG chuẩn, rồi thử tạm dừng, xem lại và đối chiếu
 player.reset();
 player.speed=1;
 for(let i=0;i<9;i++){player.next();finishStep();}
 assert.equal(player.state.cursor,9);
 const svgAfterStep9=renderGuidedScene(lesson,player.state,{showTools:true});

 // Bắt đầu Bước 10 rồi tạm dừng giữa bước và tiếp tục -> không nhảy trạng thái
 player.next();
 tick(40);tick(40);
 const pMid=player.state.progress;
 player.togglePlay();
 assert.equal(player.state.paused,true);
 for(let i=0;i<5;i++)tick(40);
 assert.equal(player.state.progress,pMid,'Tạm dừng phải giữ nguyên tiến độ');
 player.togglePlay();
 finishStep();
 assert.equal(player.state.cursor,10);

 // Xem lại Bước 09 (index 8): không nhân đôi nét AB
 player.seek(8);
 player.next();
 finishStep();
 assert.equal(player.state.cursor,9);
 assert.equal(renderGuidedScene(lesson,player.state,{showTools:true}),svgAfterStep9,'Xem lại bước kẻ nét không được tạo nét trùng');
});

test('H6-10 UI: Chọn Lớp 6 -> H6-10, chạy 01/13..13/13, kiểm tra nút điều khiển và bảo toàn 4 bài V3 cũ',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0,clock=1;

 class MockElement{
  constructor(tag='DIV'){
   this.tagName=tag.toUpperCase();
   this.dataset={};
   this.attrs={};
   this.handlers={};
   this.children=[];
   this.parentElement=null;
   this.hidden=false;
   this.disabled=false;
   this.checked=true;
   this.open=false;
   this.value='1';
   this.textContent='';
   this._html='';
   this.className='';
   this.style={};
   const classes=new Set();
   this.classList={
    add:(...xs)=>xs.forEach(x=>classes.add(x)),
    remove:(...xs)=>xs.forEach(x=>classes.delete(x)),
    toggle:(x,force)=>{const on=force===undefined?!classes.has(x):Boolean(force);on?classes.add(x):classes.delete(x);return on;},
    contains:x=>classes.has(x)
   };
  }
  set innerHTML(v){this._html=String(v);}
  get innerHTML(){return this._html;}
  append(...nodes){for(const n of nodes)if(n&&typeof n==='object'){n.parentElement=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
  closest(sel){
   if(sel==='[data-grade]'){
    let cur=this;
    while(cur){if('grade' in cur.dataset)return cur;cur=cur.parentElement;}
   }
   return null;
  }
  click(){
   if(this.disabled)return;
   const ev={target:this,preventDefault(){}};
   this.onclick?.(ev);
   (this.handlers.click||[]).forEach(fn=>fn(ev));
   let p=this.parentElement;
   while(p){(p.handlers.click||[]).forEach(fn=>fn(ev));p=p.parentElement;}
  }
  change(){
   const ev={target:this,preventDefault(){}};
   this.onchange?.(ev);
   (this.handlers.change||[]).forEach(fn=>fn(ev));
  }
 }

 const parseAttrs=(raw,el)=>{
  for(const m of raw.matchAll(/([\w-]+)(?:="([^"]*)")?/g)){
   const [,k,v='']=m;
   if(k.startsWith('data-'))el.dataset[k.slice(5)]=v;
   else if(k==='hidden')el.hidden=true;
   else if(k==='disabled')el.disabled=true;
   else if(k==='checked')el.checked=true;
   else if(k==='value')el.value=v;
  }
  if(!raw.includes('checked')&&raw.includes('type="checkbox"'))el.checked=false;
 };

 const ids=new Map();
 for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const el=new MockElement(m[1]);
  parseAttrs(m[2],el);
  ids.set(m[3],el);
 }
 const gradeButtons=[...html.matchAll(/<button\b([^>]*data-grade="[^"]+"[^>]*)>/g)].map(m=>{
  const b=new MockElement('BUTTON');
  parseAttrs(m[1],b);
  ids.get('gradeTabs').append(b);
  return b;
 });

 const prevDoc=globalThis.document,prevWin=globalThis.window,prevHist=globalThis.history;
 const prevRaf=globalThis.requestAnimationFrame,prevCaf=globalThis.cancelAnimationFrame;
 const prevSet=globalThis.setTimeout,prevClear=globalThis.clearTimeout;

 globalThis.document={
  hidden:false,
  getElementById:id=>ids.get(id)||null,
  querySelectorAll:sel=>sel==='[data-grade]'?gradeButtons:[],
  createElement:tag=>new MockElement(tag),
  addEventListener(){}
 };
 globalThis.window={matchMedia:()=>({matches:false}),location:{hash:'#H6-10'}};
 globalThis.history={replaceState(){}};
 globalThis.requestAnimationFrame=fn=>{const id=++seq;raf.set(id,fn);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=fn=>{const id=++seq;timers.set(id,fn);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);

 const runStepToEnd=()=>{
  let guard=0;
  while(raf.size&&guard++<120){
   clock+=60;
   const batch=[...raf.values()];
   raf.clear();
   batch.forEach(fn=>fn(clock));
  }
 };

 try{
  await import(`../src/guide/app.js?h610=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H6-10');
  assert.equal(ids.get('app').dataset.template,'v4');
  assert.equal(ids.get('stepCounter').textContent,'01/13');
  assert.equal(ids.get('problemBanner').hidden,false);
  assert.equal(ids.get('problemText').textContent,'Vẽ đoạn thẳng AB dài 6 cm.');
  assert.equal(ids.get('stepJump').children.length,13);

  for(let stepNo=1;stepNo<=13;stepNo++){
   ids.get('next').click();
   const expected=`${String(stepNo).padStart(2,'0')}/13`;
   assert.equal(ids.get('stepCounter').textContent,expected);
   runStepToEnd();
   assert.equal(ids.get('stepCounter').textContent,expected);
  }
  assert.equal(ids.get('finishCard').hidden,false);
  assert.equal(ids.get('checkList').children.length,3);
  assert.match(ids.get('drawing').innerHTML,/AB = 6 cm/);

  // Các bài V3 cũ vẫn tồn tại và hoạt động bình thường
  for(const [id,grade] of [['H6-13',6],['H7-03',7],['H8-13',8],['H9-28',9]]){
   assert.ok(demos[id],`${id} phải còn tồn tại`);
   assert.equal(demos[id].grade,grade);
   assert.ok(validateDemo(demos[id]));
  }
 }finally{
  globalThis.document=prevDoc;
  globalThis.window=prevWin;
  globalThis.history=prevHist;
  globalThis.requestAnimationFrame=prevRaf;
  globalThis.cancelAnimationFrame=prevCaf;
  globalThis.setTimeout=prevSet;
  globalThis.clearTimeout=prevClear;
 }
});
