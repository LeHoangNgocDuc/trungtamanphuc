import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH801QuadrilateralLesson,
 createH802IsoscelesTrapezoidLesson,
 createH803IsoscelesTrapezoidDiagonalsLesson,
 createH804ParallelogramLesson
} from '../src/data/grade8/batch1-quads-base.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

test('Toán 8 Đợt 1 (H8-01..H8-04): Cấu trúc V4, mẫu chuẩn H8-04 28 bước, kiểm chứng hình học và SVG hữu hạn',()=>{
 for(const id of ['H8-01','H8-02','H8-03','H8-04']){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,8);
  assert.equal(l.template,'v4');
  assert.ok(l.parameters&&l.validation&&l.sourceType,`${id} thiếu trường chuẩn lớp 8`);
  assert.equal(l.proof.verified,true,id);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
 }

 // Kiểm tra chuyên sâu H8-04 mẫu chuẩn
 const h804=createH804ParallelogramLesson();
 assert.equal(h804.steps.length,28);
 assert.equal(h804.proof.cMatchesIntersection,true);
 assert.ok(Math.abs(h804.proof.ab-6)<1e-6&&Math.abs(h804.proof.ad-4)<1e-6&&Math.abs(h804.proof.angDAB-60)<1e-5);

 // Chặn tứ giác tự cắt ở H8-01
 assert.throws(()=>createH801QuadrilateralLesson({A:[200,400],B:[600,200],C:[600,400],D:[200,200]}),/tự cắt|hợp lệ/);
 // H8-02 & H8-03: hai đường chéo hình thang cân bằng nhau
 assert.equal(createH803IsoscelesTrapezoidDiagonalsLesson().proof.equalDiags,true);
 assert.throws(()=>createH802IsoscelesTrapezoidLesson({abCm:3,legCm:5,baseAngleDeg:30}));
});
