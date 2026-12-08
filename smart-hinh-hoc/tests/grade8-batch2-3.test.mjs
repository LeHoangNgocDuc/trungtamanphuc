import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH805ParallelogramDiagonalsLesson,
 createH806RectangleSidesLesson,
 createH807RectangleDiagonalsLesson,
 createH808RhombusSideAngleLesson
} from '../src/data/grade8/batch2-quads-special.js';
import {
 createH809RhombusDiagonalsLesson,
 createH810SquareSideLesson,
 createH811SquareDiagonalLesson
} from '../src/data/grade8/batch3-rhombus-square.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

test('Toán 8 Đợt 2 (H8-05..H8-08): Hình bình hành, chữ nhật, hình thoi chuẩn V4 và SVG hữu hạn',()=>{
 for(const id of ['H8-05','H8-06','H8-07','H8-08']){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,8);
  assert.equal(l.template,'v4');
  assert.equal(l.proof.verified,true,id);
  for(let i=0;i<l.steps.length;i++){
   assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1}`);
   const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
  }
  const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(done,/Đã hoàn thành bài dựng/,id);
 }
 assert.equal(createH805ParallelogramDiagonalsLesson().proof.bisectBD,true);
 assert.equal(createH806RectangleSidesLesson().proof.allRight,true);
 assert.equal(createH807RectangleDiagonalsLesson().proof.allRight,true);
 assert.equal(createH808RhombusSideAngleLesson().proof.allEqual,true);
 assert.throws(()=>createH805ParallelogramDiagonalsLesson({acCm:6,bdCm:4,diagAngleDeg:0}));
});

test('Toán 8 Đợt 3 (H8-09..H8-11): Hình thoi hai đường chéo và hình vuông chuẩn V4',()=>{
 for(const id of ['H8-09','H8-10','H8-11']){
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
 assert.equal(createH809RhombusDiagonalsLesson().proof.perpDiags,true);
 assert.equal(createH810SquareSideLesson().proof.allRight,true);
 assert.equal(createH811SquareDiagonalLesson().proof.equalDiags,true);
 assert.throws(()=>createH810SquareSideLesson({sideCm:-2}));
});
