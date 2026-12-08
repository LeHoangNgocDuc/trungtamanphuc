import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {demos,demoList} from '../src/data/demos.js';
import {grades} from '../src/data/catalog.js';
import {createGrade8Lessons} from '../src/data/grade8/index.js';
import {
 createH821SimilarAALesson,
 createH822SimilarSSSLesson,
 createH823SimilarSASLesson,
 createH824ParallelSimilarTriangleLesson
} from '../src/data/grade8/batch6-similarity.js';
import {
 createH825HomothetyScaleLesson,
 createH826PythagorasSquaresLesson,
 createH827RightTriangleAltitudeLesson,
 createH828HypotenuseProjectionsLesson
} from '../src/data/grade8/batch7-pythagoras.js';
import {
 createH829RegularTriangularPyramidLesson,
 createH830RegularSquarePyramidLesson,
 createH831PyramidElementsLesson
} from '../src/data/grade8/batch8-pyramids3d.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

test('Toán 8 Đợt 6 (H8-21..H8-24): Tam giác đồng dạng g.g, c.c.c, c.g.c và đường song song chuẩn V4',()=>{
 for(const id of ['H8-21','H8-22','H8-23','H8-24']){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,8);
  assert.equal(l.template,'v4');
  assert.equal(l.proof.verified,true,id);
  assert.ok(l.steps.length>=10,id);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
 }
 assert.throws(()=>createH821SimilarAALesson({angA:100,angB:90}));
 assert.throws(()=>createH822SimilarSSSLesson({abCm:1,acCm:2,bcCm:10}));
 assert.throws(()=>createH822SimilarSSSLesson({scaleK:0}));
 assert.throws(()=>createH823SimilarSASLesson({angA:190}));
 assert.throws(()=>createH824ParallelSimilarTriangleLesson({ratio:1}));
});

test('Toán 8 Đợt 7 (H8-25..H8-28): Phóng to/thu nhỏ, Pythagore, đường cao & hình chiếu cạnh huyền',()=>{
 for(const id of ['H8-25','H8-26','H8-27','H8-28']){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,8);
  assert.equal(l.template,'v4');
  assert.equal(l.proof.verified,true,id);
  assert.ok(l.steps.length>=10,id);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
 }
 // H8-25: cả 2 biến thể phóng to k=2 và thu nhỏ k=1/2
 assert.equal(demos['H8-25'].variants.length,2);
 assert.equal(createH825HomothetyScaleLesson({mode:'reduce'}).proof.verified,true);
 // H8-26: 3 hình vuông nằm trọn trong khung 960x650
 const g26=createH826PythagorasSquaresLesson().geometry;
 for(const p of [g26.A,g26.B,g26.C,g26.A1,g26.B1,g26.A2,g26.C2,g26.B3,g26.C3]){
  assert.ok(p[0]>=40&&p[0]<=920&&p[1]>=40&&p[1]<=500,`Đỉnh ngoài khung: ${p}`);
 }
 // H8-27 & H8-28
 assert.equal(createH827RightTriangleAltitudeLesson().proof.perpCH,true);
 const l28=createH828HypotenuseProjectionsLesson();
 assert.equal(l28.sourceType,'Web – Mở rộng');
 assert.equal(l28.proof.sumProjections,true);
});

test('Toán 8 Đợt 8 (H8-29..H8-31): Hình chóp tam giác đều & tứ giác đều với mô hình tọa độ 3D chuẩn',()=>{
 for(const id of ['H8-29','H8-30','H8-31']){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,8);
  assert.equal(l.template,'v4');
  assert.equal(l.proof.verified,true,id);
  assert.ok(l.steps.length>=10,id);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
  assert.match(done,/stroke-dasharray="8 6"/,`${id} phải có cạnh/đường khuất nét đứt`);
 }
 const p29=createH829RegularTriangularPyramidLesson().proof;
 assert.equal(p29.baseEquilateral&&p29.lateralEqual&&p29.heightPerp&&p29.visibilityConsistent,true);
 const p30=createH830RegularSquarePyramidLesson().proof;
 assert.equal(p30.squareBase3D&&p30.lateralEqual3D&&p30.heightPerp3D&&p30.visOk,true);
 const p31=createH831PyramidElementsLesson().proof;
 assert.equal(p31.heightPerp&&p31.slantPerpEdge&&p31.pythSlant&&p31.slantDiffersLateral,true);
 assert.throws(()=>createH830RegularSquarePyramidLesson({halfSide3:-10,H3:200}));
});

test('Khối 8 tổng hợp & Hồi quy toàn dự án: Đủ 31/31 bài H8-01..H8-31 đã nghiệm thu, bảo toàn Khối 6, 7, 9',()=>{
 const g8List=createGrade8Lessons();
 assert.equal(g8List.length,31,'Phải có đúng 31 bài Toán 8');
 const expectedIds=Array.from({length:31},(_,i)=>`H8-${String(i+1).padStart(2,'0')}`);
 assert.deepEqual(g8List.map(l=>l.id),expectedIds,'Thứ tự mã bài H8-01..H8-31');

 const g8Catalog=grades.find(g=>g.id===8);
 const catalogH8=g8Catalog.chapters.filter(c=>c.id!=='8-99').flatMap(c=>c.lessons.map(l=>l.id));
 assert.deepEqual(catalogH8,expectedIds,'Khớp tuyệt đối 31 mã bài SGK Toán 8 trong catalog.js');

 const validSources=new Set(['SGK – Thực hành','SGK – Kiến thức','Web – Mở rộng']);
 for(const id of expectedIds){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id} trong demos`);
  assert.equal(l.grade,8,id);
  assert.equal(l.template,'v4',id);
  assert.equal(l.status,'approved',`${id} phải ở trạng thái approved sau khi giáo viên nghiệm thu`);
  assert.equal(l.reviewStatus,'Đã nghiệm thu',`${id} phải có reviewStatus Đã nghiệm thu`);
  assert.ok(validSources.has(l.sourceType),`${id} thiếu sourceType hợp lệ`);
  assert.equal(l.proof?.verified,true,`${id} proof.verified`);
  assert.equal(l.validation?.verified,true,`${id} validation.verified`);
 }

 // Mở rộng W-09, W-10 giữ nguyên chưa dựng; Lớp 6 (33 bài), Lớp 7 (37 bài đã nghiệm thu), Lớp 9 (H9-28) nguyên vẹn
 assert.equal(demos['W-09'],undefined);
 assert.equal(demos['W-10'],undefined);
 assert.equal(demoList.filter(l=>l.grade===6).length,33,'Bảo toàn 33 bài Lớp 6');
 const g7=demoList.filter(l=>l.grade===7);
 assert.equal(g7.length,37,'Bảo toàn 37 bài Lớp 7');
 assert.ok(g7.every(l=>l.status==='approved'&&l.reviewStatus==='Đã nghiệm thu'),'Toàn bộ 37 bài Lớp 7 vẫn giữ trạng thái Đã nghiệm thu');
 assert.ok(demoList.filter(l=>l.grade===9).length>=1,'Khối 9 đã sẵn sàng');
 assert.ok(demos['H9-28']);
});

test('UI Tích hợp Toán 8: Mở Lớp 8 (H8-04, H8-20 biến thể, H8-30) với Voice tiếng Việt, Fullscreen và Zoom SVG',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0;
 const spoken=[];
 const synth={
  speaking:false,paused:false,cancelCount:0,active:null,
  getVoices:()=>[{name:'Microsoft An',lang:'vi-VN',voiceURI:'vi-an',localService:true}],
  speak(utt){this.speaking=true;this.paused=false;this.active=utt;spoken.push(utt);utt.onstart?.();},
  cancel(){this.cancelCount++;this.speaking=false;this.paused=false;this.active=null;},
  pause(){if(this.speaking)this.paused=true;},
  resume(){if(this.paused)this.paused=false;},
  finish(){const u=this.active;this.speaking=false;this.paused=false;this.active=null;u?.onend?.();},
  addEventListener(){},removeEventListener(){}
 };
 class MockUtt{constructor(t){this.text=t;this.lang='';this.voice=null;this.rate=1;this.pitch=1;}}
 class MockEl{
  constructor(tag='DIV'){
   this.tagName=tag.toUpperCase();this.dataset={};this.attrs={};this.handlers={};
   this.children=[];this.options=[];this.parentElement=null;
   this.hidden=false;this.disabled=false;this.checked=true;this.open=false;
   this.value='1';this.textContent='';this._html='';this.style={};
   const set=new Set();
   this.classList={
    add:(...xs)=>xs.forEach(x=>set.add(x)),
    remove:(...xs)=>xs.forEach(x=>set.delete(x)),
    toggle:(x,f)=>{const on=f===undefined?!set.has(x):Boolean(f);on?set.add(x):set.delete(x);return on;},
    contains:x=>set.has(x)
   };
  }
  set innerHTML(v){this._html=String(v);}
  get innerHTML(){return this._html;}
  append(...ns){for(const n of ns)if(n&&typeof n==='object'){n.parentElement=this;this.children.push(n);if(this.tagName==='SELECT'&&n.tagName==='OPTION')this.options.push(n);}}
  replaceChildren(...ns){this.children=[];this.options=[];this.append(...ns);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(t,fn){(this.handlers[t]??=[]).push(fn);}
  removeEventListener(t,fn){if(this.handlers[t])this.handlers[t]=this.handlers[t].filter(x=>x!==fn);}
  closest(sel){if(sel==='[data-grade]'){let c=this;while(c){if('grade' in c.dataset)return c;c=c.parentElement;}}return null;}
  click(){if(this.disabled)return;const ev={target:this,preventDefault(){}};this.onclick?.(ev);(this.handlers.click||[]).forEach(fn=>fn(ev));}
  change(){const ev={target:this,preventDefault(){}};this.onchange?.(ev);(this.handlers.change||[]).forEach(fn=>fn(ev));}
 }
 const ids=new Map();
 for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const [,tag,raw,id]=m;const el=new MockEl(tag);el.id=id;
  if(/\bhidden\b/.test(raw))el.hidden=true;
  if(id==='voiceRate')el.value='0.9';
  if(id==='fontSizeSelect')el.value='normal';
  ids.set(id,el);
 }
 const gradeBtns=[6,7,8,9].map(g=>{const b=new MockEl('BUTTON');b.dataset.grade=String(g);b.parentElement=ids.get('gradeTabs');return b;});
 const storageMap=new Map();
 const prev={
  document:globalThis.document,window:globalThis.window,history:globalThis.history,
  localStorage:globalThis.localStorage,requestAnimationFrame:globalThis.requestAnimationFrame,
  cancelAnimationFrame:globalThis.cancelAnimationFrame,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout
 };
 globalThis.localStorage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,String(v))};
 globalThis.document={
  hidden:false,fullscreenEnabled:false,fullscreenElement:null,
  getElementById:id=>ids.get(id)||null,
  querySelectorAll:sel=>sel==='[data-grade]'?gradeBtns:[],
  createElement:tag=>new MockEl(tag),
  addEventListener(){},removeEventListener(){}
 };
 globalThis.window={
  innerWidth:1280,innerHeight:800,location:{hash:'#H8-04'},
  speechSynthesis:synth,SpeechSynthesisUtterance:MockUtt,
  matchMedia:()=>({matches:false}),addEventListener(){},removeEventListener(){}
 };
 globalThis.history={replaceState:(_,__,h)=>{globalThis.window.location.hash=h;}};
 globalThis.requestAnimationFrame=cb=>{const id=++seq;raf.set(id,cb);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=cb=>{const id=++seq;timers.set(id,cb);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);
 try{
  await import(`../src/guide/app.js?h804Test=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H8-04');
  assert.equal(ids.get('stepCounter').textContent,'01/28');
  assert.equal(ids.get('app').dataset.template,'v4');
  assert.match(ids.get('gradeInfo').textContent,/31 bài có hoạt ảnh/);

  ids.get('voiceToggle').click();
  assert.equal(spoken.length,1);
  assert.equal(spoken[0].lang,'vi-VN');
  synth.finish();

  ids.get('zoomIn').click();
  assert.equal(ids.get('zoomLevel').textContent,'125%');
  ids.get('zoomReset').click();
  assert.equal(ids.get('zoomLevel').textContent,'100%');

  await ids.get('fullscreenBtn').click();
  assert.equal(ids.get('app').classList.contains('is-fullscreen'),true);
 }finally{
  Object.assign(globalThis,prev);
 }
});
