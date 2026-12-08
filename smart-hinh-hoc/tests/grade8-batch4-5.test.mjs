import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH812SegmentRatioLesson,
 createH813ThalesParallelLesson,
 createH814MidsegmentLesson,
 createH815ThreeMidsegmentsLesson,
 createH816AngleBisectorPropertyLesson
} from '../src/data/grade8/batch4-thales.js';
import {
 createH817CoordinateAxesLesson,
 createH818PlotPointsLesson,
 createH819LinearFunctionGraphLesson,
 createH820TwoLinesPositionLesson
} from '../src/data/grade8/batch5-coordinates.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

test('Toán 8 Đợt 4 (H8-12..H8-16): Định lí Thalès, đường trung bình và tính chất đường phân giác chuẩn V4',()=>{
 for(const id of ['H8-12','H8-13','H8-14','H8-15','H8-16']){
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
 // H8-12 tỉ số chính xác
 const l12=createH812SegmentRatioLesson({abCm:4,num:2,den:3});
 assert.ok(Math.abs(l12.proof.ratioActual-2/3)<1e-8);
 assert.throws(()=>createH812SegmentRatioLesson({abCm:0,num:2,den:3}));
 // H8-13 cả hai biến thể tỉ số 1/2 và 2/5
 assert.equal(demos['H8-13'].variants.length,2);
 const l13v2=demos['H8-13'].variants[1].lesson;
 assert.ok(validateDemo(l13v2));
 assert.ok(Math.abs(l13v2.proof.rAB-0.4)<1e-6&&Math.abs(l13v2.proof.rAC-0.4)<1e-6&&Math.abs(l13v2.proof.rBC-0.4)<1e-6);
 assert.throws(()=>createH813ThalesParallelLesson({ratio:1.2}));
 // H8-14, H8-15 đường trung bình
 assert.equal(createH814MidsegmentLesson().proof.halfOk,true);
 assert.equal(createH815ThreeMidsegmentsLesson().proof.verified,true);
 // H8-16 phân giác BD/DC = AB/AC
 const l16=createH816AngleBisectorPropertyLesson();
 assert.ok(Math.abs(l16.proof.ratioSides-l16.proof.ratioSegs)<1e-6);
 assert.ok(Math.abs(l16.proof.angBAD-l16.proof.angDAC)<1e-4);
});

test('Toán 8 Đợt 5 (H8-17..H8-20): Mặt phẳng tọa độ Oxy và đồ thị hàm số bậc nhất chuẩn V4',()=>{
 for(const id of ['H8-17','H8-18','H8-19','H8-20']){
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
 // H8-17: Ox ⊥ Oy, +Oy hướng lên trên trong SVG (J.y < O.y)
 const l17=createH817CoordinateAxesLesson();
 assert.equal(l17.proof.perpAxes,true);
 assert.ok(l17.geometry.J[1]<l17.geometry.O[1]);
 // H8-18: cả 2 bộ điểm dương, âm và trên trục tọa độ
 assert.equal(demos['H8-18'].variants.length,2);
 assert.equal(createH818PlotPointsLesson({variant:'set2'}).proof.verified,true);
 // H8-19: chặn hệ số góc a = 0
 assert.throws(()=>createH819LinearFunctionGraphLesson({a:0,b:3}));
 // H8-20: đủ 3 biến thể cắt nhau, song song, trùng nhau
 assert.equal(demos['H8-20'].variants.length,3);
 for(const v of demos['H8-20'].variants){
  assert.ok(validateDemo(v.lesson));
  assert.equal(v.lesson.proof.verified,true,v.id);
 }
 assert.throws(()=>createH820TwoLinesPositionLesson({mode:'invalid'}));
});
