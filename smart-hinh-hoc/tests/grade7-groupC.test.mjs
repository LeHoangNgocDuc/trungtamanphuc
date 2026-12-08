import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH714RightTwoLegsLesson,
 createH715RightHypotenuseAngleLesson,
 createH716RightHypotenuseLegLesson,
 createH717IsoscelesBaseSideLesson,
 createH718IsoscelesBaseAngleLesson,
 createH719EquilateralTriangleLesson,
 createH720FoldPerpendicularBisectorLesson
} from '../src/data/grade7/groupC-special-triangles.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const GROUP_C=['H7-14','H7-15','H7-16','H7-17','H7-18','H7-19','H7-20','H7-21'];

test('Đợt C (H7-14..H7-21): Đủ 8 bài tam giác đặc biệt & trung trực chuẩn V4, lời đọc tiếng Việt và SVG hữu hạn',()=>{
 for(const id of GROUP_C){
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

test('Đợt C: Kiểm chứng tam giác vuông (Pythagore, dot=0), cân, đều (60°), gấp giấy H7-20 không dùng compa và chặn dữ kiện sai',()=>{
 const l14=createH714RightTwoLegsLesson({abCm:6,acCm:8});
 assert.ok(Math.abs(l14.proof.bc-10)<1e-6);

 const l15=createH715RightHypotenuseAngleLesson({bcCm:7,angleBDeg:35});
 assert.equal(l15.proof.perpendicular,true);
 assert.throws(()=>createH715RightHypotenuseAngleLesson({bcCm:7,angleBDeg:90}));

 const l16=createH716RightHypotenuseLegLesson({bcCm:5,abCm:3});
 assert.ok(Math.abs(l16.proof.ac-4)<1e-5);
 assert.throws(()=>createH716RightHypotenuseLegLesson({bcCm:5,abCm:5}));

 const l17=createH717IsoscelesBaseSideLesson({baseCm:5,sideCm:6});
 assert.equal(l17.proof.equalSides,true);
 assert.throws(()=>createH717IsoscelesBaseSideLesson({baseCm:10,sideCm:5}));

 const l18=createH718IsoscelesBaseAngleLesson({baseCm:6,baseAngleDeg:55});
 assert.equal(l18.proof.equalSides,true);
 assert.throws(()=>createH718IsoscelesBaseAngleLesson({baseCm:6,baseAngleDeg:90}));

 const l19=createH719EquilateralTriangleLesson({sideCm:5});
 assert.ok(Math.abs(l19.proof.aA-60)<1e-4&&Math.abs(l19.proof.aB-60)<1e-4&&Math.abs(l19.proof.aC-60)<1e-4);

 // H7-20 gấp giấy: phải dùng paperFold, tuyệt đối không dùng compa
 const l20=createH720FoldPerpendicularBisectorLesson();
 assert.equal(l20.proof.verified,true);
 assert.ok(l20.steps.some(s=>s.action.type==='paperFold'&&s.action.phase==='fold'));
 assert.ok(l20.steps.every(s=>s.instrument!=='compass'),'H7-20 gấp giấy không được giả làm thao tác compa');
});
