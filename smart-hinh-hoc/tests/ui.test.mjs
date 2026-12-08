// Lightweight DOM harness: verifies module integration and user actions.
// Does not substitute for layout / pointer testing in a real browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('UI khởi động, dựng góc, chuyển bảng vẽ, đặt điểm và hoàn tác',async()=>{
 const html=await readFile(new URL('../classic.html',import.meta.url),'utf8');let raf=new Map(),timers=new Map(),seq=0,clock=1,storage=new Map();
 class Element{
  constructor(){this.dataset={};this.handlers={};this.attrs={};this.hidden=false;this.value='';this.checked=true;this.disabled=false;this.textContent='';this.tagName='DIV';this.captured=new Set();this.style={setProperty(){}};const classes=new Set();this.classList={toggle:(x,force)=>{const on=force===undefined?!classes.has(x):force;on?classes.add(x):classes.delete(x);return on},remove:x=>classes.delete(x),contains:x=>classes.has(x)};this._html='';this.children=[];}
  set innerHTML(s){this._html=s;this.children=[...s.matchAll(/<button\b([^>]*)>/g)].map(m=>make(m[1],'BUTTON'));}get innerHTML(){return this._html;}
  querySelectorAll(selector){return selector==='button'?this.children:[]}
  addEventListener(n,f){this.handlers[n]=f}setAttribute(k,v){this.attrs[k]=v}scrollIntoView(){}getBoundingClientRect(){return{width:960}}getScreenCTM(){return{inverse:()=>({})}}setPointerCapture(n){this.captured.add(n)}hasPointerCapture(n){return this.captured.has(n)}releasePointerCapture(n){this.captured.delete(n)}
  click(){if(this.disabled)return;this.onclick?.({target:this});this.handlers.click?.({target:this})}
 }
 function make(attrs,tag='DIV'){const e=new Element();e.tagName=tag;for(const m of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){const[k,v]=[m[1],m[2]];if(k.startsWith('data-'))e.dataset[k.slice(5)]=v;else if(k==='value')e.value=v;}return e;}
 const ids=new Map([...html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g)].map(m=>[m[2],make(m[0],m[1].toUpperCase())]));
 const globalButtons=[...html.matchAll(/<button\b([^>]*)>/g)].map(m=>make(m[1],'BUTTON'));
 const $=id=>{assert.ok(ids.has(id),'Missing ID '+id);return ids.get(id)};
 globalThis.document={getElementById:$,querySelectorAll:s=>{const key=s.slice(6,-1);return globalButtons.filter(b=>key in b.dataset)},addEventListener(){},hidden:false};
 globalThis.matchMedia=()=>({matches:false});globalThis.ResizeObserver=class{constructor(f){this.f=f}observe(){this.f()}};
 globalThis.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}};
 globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.requestAnimationFrame=f=>{const id=++seq;raf.set(id,f);return id};globalThis.cancelAnimationFrame=id=>raf.delete(id);
 const realSet=globalThis.setTimeout,realClear=globalThis.clearTimeout;
 globalThis.setTimeout=f=>{const id=++seq;timers.set(id,f);return id};globalThis.clearTimeout=id=>timers.delete(id);
 try{
  await import('../src/app.js');assert.equal($('lessonTitle').textContent,'Dựng trung điểm');assert.match($('board').innerHTML,/Bàn|trung điểm/);
  $('lessonlist').children.find(b=>b.dataset.id==='angle').click();assert.equal($('angleSettings').hidden,false);$('angleValue').value='90';$('angleSettings').onsubmit({preventDefault(){}});assert.equal($('lessonTitle').textContent,'Vẽ góc 90°');
  $('next').click();for(let i=0;i<50;i++){clock+=50;const fs=[...raf.values()];raf.clear();fs.forEach(f=>f(clock))}assert.equal($('stepNum').textContent,1);
  $('freeMode').click();assert.equal($('freeToolbar').hidden,false);assert.equal($('playback').hidden,true);const ev={button:0,pointerId:1,clientX:320,clientY:340,preventDefault(){}};$('board').handlers.pointerdown(ev);assert.match($('board').innerHTML,/>A<\/text>/);$('undo').click();assert.doesNotMatch($('board').innerHTML,/>A<\/text>/);$('redo').click();assert.match($('board').innerHTML,/>A<\/text>/);
  $('lessonMode').click();assert.equal($('lessonTitle').textContent,'Vẽ góc 90°');assert.ok(storage.size>0);
 }finally{globalThis.setTimeout=realSet;globalThis.clearTimeout=realClear;}
});
