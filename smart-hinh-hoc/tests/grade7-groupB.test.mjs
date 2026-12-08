import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH708TriangleSSSLesson,
 createH709TriangleSASLesson,
 createH710TriangleASALesson,
 createH711CopyTriangleSSSLesson,
 createH712CopyTriangleSASLesson,
 createH713CopyTriangleASALesson
} from '../src/data/grade7/groupB-congruence.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const GROUP_B=['H7-08','H7-09','H7-10','H7-11','H7-12','H7-13'];

test('Đợt B (H7-08..H7-13): Đủ 6 bài tam giác bằng nhau chuẩn V4, lời đọc tiếng Việt và SVG hữu hạn',()=>{
 for(const id of GROUP_B){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,7,id);
  assert.equal(l.template,'v4',id);
  assert.equal(l.proof?.verified,true,`${id} proof.verified phải là true`);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   for(const raw of [0,.5,1]){
    const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:raw,movementProgress:easeInOutCubic(raw),strokeProgress:easeOutQuad(raw)},{grid:'notebook',showAux:false,showTools:true});
    assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
   }
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
 }
});

test('Đợt B: Kiểm chứng c.c.c, c.g.c, g.c.g, chép hình có pha đo-dời compa và chặn dữ kiện không hợp lệ',()=>{
 // H7-08 bất đẳng thức tam giác
 assert.throws(()=>createH708TriangleSSSLesson({abCm:6,acCm:2,bcCm:3}),/bất đẳng thức/);
 const l08=createH708TriangleSSSLesson({abCm:7,acCm:5,bcCm:6});
 assert.equal(l08.proof.verified,true);

 // H7-09 c.g.c & H7-10 g.c.g
 assert.throws(()=>createH709TriangleSASLesson({abCm:5,acCm:4,angleADeg:180}));
 assert.throws(()=>createH710TriangleASALesson({abCm:5,angleADeg:100,angleBDeg:90}),/180°/);

 // H7-11, H7-12, H7-13 phải có thao tác đo compa (compassOpen) và dời giữ nguyên khẩu độ (compassTransfer)
 for(const fn of [createH711CopyTriangleSSSLesson,createH712CopyTriangleSASLesson,createH713CopyTriangleASALesson]){
  const l=fn();
  assert.equal(l.proof.verified,true,l.id);
  assert.ok(l.steps.some(s=>s.action.type==='compassOpen'),`${l.id} phải có bước đo bằng compa`);
  assert.ok(l.steps.some(s=>s.action.type==='compassTransfer'),`${l.id} phải có bước dời compa giữ nguyên khẩu độ`);
 }
});
