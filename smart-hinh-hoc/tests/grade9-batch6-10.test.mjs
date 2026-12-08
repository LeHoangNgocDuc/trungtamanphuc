import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {demos,demoList} from '../src/data/demos.js';
import {grades} from '../src/data/catalog.js';
import {createGrade9Lessons} from '../src/data/grade9/index.js';
import {assertGrade9Lesson} from './grade9-batch1-5.test.mjs';
import {createH921Lesson} from '../src/data/grade9/H9-21.js';
import {createH922Lesson} from '../src/data/grade9/H9-22.js';
import {createH923Lesson} from '../src/data/grade9/H9-23.js';
import {createH924Lesson} from '../src/data/grade9/H9-24.js';
import {createH925Lesson} from '../src/data/grade9/H9-25.js';
import {createH927Lesson} from '../src/data/grade9/H9-27.js';
import {createH928Lesson} from '../src/data/grade9/H9-28.js';
import {createH932Lesson} from '../src/data/grade9/H9-32.js';
import {createH933Lesson} from '../src/data/grade9/H9-33.js';
import {createH935Lesson} from '../src/data/grade9/H9-35.js';
import {createH936Lesson} from '../src/data/grade9/H9-36.js';
import {createH937Lesson} from '../src/data/grade9/H9-37.js';
import {createH938Lesson} from '../src/data/grade9/H9-38.js';
import {createH939Lesson} from '../src/data/grade9/H9-39.js';
import {createH940Lesson} from '../src/data/grade9/H9-40.js';
import {createH941Lesson} from '../src/data/grade9/H9-41.js';
import {createH942Lesson} from '../src/data/grade9/H9-42.js';
import {createH943Lesson} from '../src/data/grade9/H9-43.js';

test('Toán 9 Đợt 6 (H9-21..H9-24): Vị trí tương đối hai đường tròn (cắt nhau, tiếp xúc trong, đồng tâm, đựng nhau)',()=>{
 for(const id of ['H9-21','H9-22','H9-23','H9-24'])assertGrade9Lesson(demos[id]);
 assert.equal(demos['H9-21'].proof.intersectionCount,2);
 assert.equal(demos['H9-22'].proof.intersectionCount,1);
 assert.equal(demos['H9-23'].proof.intersectionCount,0);
 assert.equal(demos['H9-24'].proof.intersectionCount,0);
 assert.throws(()=>createH921Lesson({rCm:2.8,r2Cm:1.2,dCm:5.0}));
 assert.throws(()=>createH922Lesson({rCm:2.0,r2Cm:2.5}));
 assert.throws(()=>createH923Lesson({rCm:2.0,r2Cm:2.0}));
 assert.throws(()=>createH924Lesson({rCm:3.0,r2Cm:1.5,dCm:2.0}));
});

test('Toán 9 Đợt 7 (H9-25..H9-28): Góc nội tiếp và nâng cấp V4.1 đường tròn ngoại tiếp H9-28',()=>{
 for(const id of ['H9-25','H9-26','H9-27','H9-28'])assertGrade9Lesson(demos[id]);
 assert.equal(demos['H9-28'].variants.length,2);
 for(const v of demos['H9-28'].variants)assertGrade9Lesson(v.lesson);
 assert.ok(demos['H9-28'].measure.OA>0);
 assert.throws(()=>createH925Lesson({rCm:3,centralDeg:180}));
 assert.throws(()=>createH927Lesson({rCm:3,cDeg:10}));
 assert.throws(()=>createH928Lesson({mode:'invalid'}));
});

test('Toán 9 Đợt 8 (H9-29..H9-33): Đồng quy trung trực/phân giác, đường tròn nội tiếp và tứ giác nội tiếp',()=>{
 for(const id of ['H9-29','H9-30','H9-31','H9-32','H9-33'])assertGrade9Lesson(demos[id]);
 assert.equal(demos['H9-29'].proof.concurrent,true);
 assert.equal(demos['H9-31'].proof.concurrent,true);
 assert.equal(demos['H9-33'].variants.length,2);
 for(const v of demos['H9-33'].variants)assertGrade9Lesson(v.lesson);
 assert.throws(()=>createH932Lesson({rCm:0.8}));
 assert.throws(()=>createH933Lesson({mode:'invalid'}));
});

test('Toán 9 Đợt 9 (H9-34..H9-38): Hình thang cân nội tiếp và đa giác đều nội tiếp (tam giác đều, vuông, lục giác đều)',()=>{
 for(const id of ['H9-34','H9-35','H9-36','H9-37','H9-38'])assertGrade9Lesson(demos[id]);
 assert.throws(()=>createH935Lesson({n:2}));
 assert.throws(()=>createH936Lesson({rCm:0.8}));
 assert.throws(()=>createH937Lesson({rCm:5.0}));
 assert.throws(()=>createH938Lesson({rCm:1.0}));
});

test('Toán 9 Đợt 10 (H9-39..H9-43): Ngũ giác/bát giác đều, phép quay và đồ thị parabol y = ax²',()=>{
 for(const id of ['H9-39','H9-40','H9-41','H9-42','H9-43'])assertGrade9Lesson(demos[id]);
 assert.equal(demos['H9-39'].variants.length,2);
 for(const v of demos['H9-39'].variants)assertGrade9Lesson(v.lesson);
 assert.equal(demos['H9-41'].variants.length,2);
 for(const v of demos['H9-41'].variants)assertGrade9Lesson(v.lesson);
 assert.equal(demos['H9-42'].variants.length,2);
 for(const v of demos['H9-42'].variants)assertGrade9Lesson(v.lesson);
 assert.throws(()=>createH939Lesson({shape:'hexagon'}));
 assert.throws(()=>createH940Lesson({rCm:3,rotateDeg:95}));
 assert.throws(()=>createH941Lesson({aCoeff:0}));
 assert.throws(()=>createH942Lesson({aCoeff:0}));
 assert.throws(()=>createH943Lesson({aCoeff:0}));
});

test('Khối 9 tổng hợp & Hồi quy toàn dự án: Đủ 43/43 bài H9-01..H9-43 sạch nhãn và bảo toàn Khối 6, 7, 8, W-11/W-12',()=>{
 const g9List=createGrade9Lessons();
 assert.equal(g9List.length,43,'Phải có đúng 43 bài Toán 9');
 const expectedIds=Array.from({length:43},(_,i)=>`H9-${String(i+1).padStart(2,'0')}`);
 const actualSorted=[...g9List.map(l=>l.id)].sort();
 assert.deepEqual(actualSorted,expectedIds,'Đủ 43 mã bài H9-01..H9-43 không trùng lặp');

 const g9Catalog=grades.find(g=>g.id===9);
 const catalogH9=g9Catalog.chapters.filter(c=>c.id!=='9-99').flatMap(c=>c.lessons.map(l=>l.id)).sort();
 assert.deepEqual(catalogH9,expectedIds,'Khớp tuyệt đối 43 mã bài Toán 9 trong catalog.js');

 for(const id of expectedIds){
  assertGrade9Lesson(demos[id]);
  if(Array.isArray(demos[id].variants)){
   for(const v of demos[id].variants)assertGrade9Lesson(v.lesson);
  }
 }

 // Bảo toàn Khối 6 (33), Khối 7 (37 Đã nghiệm thu), Khối 8 (31 Đã nghiệm thu) và giữ nguyên chưa dựng W-11, W-12
 assert.equal(demos['W-11'],undefined);
 assert.equal(demos['W-12'],undefined);
 assert.equal(demoList.filter(l=>l.grade===6).length,33);
 const g7=demoList.filter(l=>l.grade===7);
 assert.equal(g7.length,37);
 assert.ok(g7.every(l=>l.status==='approved'&&l.reviewStatus==='Đã nghiệm thu'));
 const g8=demoList.filter(l=>l.grade===8);
 assert.equal(g8.length,31);
 assert.ok(g8.every(l=>l.status==='approved'&&l.reviewStatus==='Đã nghiệm thu'));
});

test('UI Tích hợp Toán 9: Mở #H9-17, chuyển biến thể #H9-02 và #H9-42 (a > 0 ↔ a < 0) với Voice, Zoom, Fullscreen',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0;
 const spoken=[];
 const winListeners={};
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
  innerWidth:1280,innerHeight:800,location:{hash:'#H9-17'},
  speechSynthesis:synth,SpeechSynthesisUtterance:MockUtt,
  matchMedia:()=>({matches:false}),
  addEventListener:(t,fn)=>(winListeners[t]??=[]).push(fn),
  removeEventListener(){}
 };
 globalThis.history={replaceState:(_,__,h)=>{globalThis.window.location.hash=h;}};
 globalThis.requestAnimationFrame=cb=>{const id=++seq;raf.set(id,cb);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=cb=>{const id=++seq;timers.set(id,cb);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);
 try{
  await import(`../src/guide/app.js?h9Test=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H9-17');
  assert.equal(ids.get('app').dataset.template,'v4');
  assert.match(ids.get('gradeInfo').textContent,/43 bài có hoạt ảnh/);

  ids.get('voiceToggle').click();
  assert.equal(spoken.length,1);
  assert.equal(spoken[0].lang,'vi-VN');
  synth.finish();

  ids.get('zoomIn').click();
  assert.equal(ids.get('zoomLevel').textContent,'125%');
  await ids.get('fullscreenBtn').click();
  assert.equal(ids.get('app').classList.contains('is-fullscreen'),true);

  // Chuyển sang #H9-02 và thử biến thể cạnh kề
  globalThis.window.location.hash='#H9-02';
  (winListeners.hashchange||[]).forEach(fn=>fn());
  assert.equal(ids.get('lessonCode').textContent,'H9-02');
  assert.equal(ids.get('variantBar').children.length,3);
  ids.get('variantBar').children[1].click();
  assert.match(ids.get('lessonTitle').textContent,/Cạnh kề AB = 6 cm/);

  // Chuyển sang #H9-42 và đổi biến thể a > 0 sang a < 0
  globalThis.window.location.hash='#H9-42';
  (winListeners.hashchange||[]).forEach(fn=>fn());
  assert.equal(ids.get('lessonCode').textContent,'H9-42');
  assert.equal(ids.get('variantBar').children.length,2);
  ids.get('variantBar').children[1].click();
  assert.match(ids.get('lessonTitle').textContent,/−0,5x²/);
 }finally{
  Object.assign(globalThis,prev);
 }
});
