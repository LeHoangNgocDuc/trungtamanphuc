import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH722AngleOppositeSideLesson,
 createH723PerpendicularOnLineLesson,
 createH724DropPerpendicularLesson,
 createH725ObliqueProjectionLesson,
 createH726TriangleInequalityLesson
} from '../src/data/grade7/groupD1-perpendicular.js';
import {
 createH728CentroidLesson,
 createH730IncenterLesson,
 createH731CircumcenterLesson,
 createH732AltitudeLesson,
 createH733OrthocenterLesson
} from '../src/data/grade7/groupD2-concurrent.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const GROUP_D=['H7-22','H7-23','H7-24','H7-25','H7-26','H7-27','H7-28','H7-29','H7-30','H7-31','H7-32','H7-33'];

test('Đợt D (H7-22..H7-33): Đủ 12 bài Chương IX chuẩn V4, biến thể nhọn/vuông/tù, lời đọc tiếng Việt và SVG hữu hạn',()=>{
 for(const id of GROUP_D){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,7,id);
  assert.equal(l.template,'v4',id);
  const instances=Array.isArray(l.variants)?l.variants.map(v=>v.lesson):[l];
  for(const inst of instances){
   assert.equal(inst.proof?.verified,true,`${id} (${inst.geometry?.kind||'default'}) proof.verified phải là true`);
   for(let i=0;i<inst.steps.length;i++){
    assert.ok(resolveStepSpeech(inst.steps[i]).length>=10,`${id} bước ${i+1}`);
    for(const raw of [0,.5,1]){
     const svg=renderGuidedScene(inst,{cursor:i,busy:true,progress:raw,movementProgress:easeInOutCubic(raw),strokeProgress:easeOutQuad(raw)},{grid:'notebook',showAux:false,showTools:true});
     assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
    }
   }
   const done=renderGuidedScene(inst,{cursor:inst.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
   assert.match(done,/Đã hoàn thành bài dựng/,id);
  }
 }
});

test('Đợt D: Kiểm chứng vuông góc, đường xiên > vuông góc, BĐT tam giác, trọng tâm 2:1, tâm nội/ngoại tiếp và trực tâm 3 loại tam giác',()=>{
 assert.equal(createH722AngleOppositeSideLesson().proof.orderMatches,true);
 assert.equal(createH723PerpendicularOnLineLesson().proof.perpendicular,true);
 assert.equal(createH724DropPerpendicularLesson().proof.perpendicular,true);
 assert.throws(()=>createH724DropPerpendicularLesson({dA:[180,425],dB:[780,425],A:[450,425]}),/ngoài đường thẳng/);
 assert.equal(createH725ObliqueProjectionLesson().proof.shorterPerp,true);
 assert.throws(()=>createH726TriangleInequalityLesson({abCm:8,acCm:3,bcCm:4}),/bất đẳng thức/);

 const g28=createH728CentroidLesson();
 assert.equal(g28.proof.concurrent,true);
 assert.equal(g28.proof.ratio2to1,true);

 const i30=createH730IncenterLesson();
 assert.equal(i30.proof.concurrent,true);
 assert.equal(i30.proof.equalDist,true);

 const o31=createH731CircumcenterLesson();
 assert.equal(o31.proof.concurrent,true);
 assert.equal(o31.proof.equalRadii,true);

 const a32=createH732AltitudeLesson();
 assert.equal(a32.variants.length,3);
 assert.equal(a32.variants[2].lesson.proof.outsideEdge,true,'Tam giác tù phải có chân đường cao nằm ngoài cạnh BC');

 const h33=createH733OrthocenterLesson();
 assert.equal(h33.variants.length,3);
 // Trực tâm tam giác tù phải nằm NGOÀI tam giác (y_H > y_BC = 265)
 const obt=h33.variants[2].lesson;
 assert.equal(obt.proof.concurrent,true);
 assert.ok(obt.geometry.H[1]>obt.geometry.B[1]+50,'Trực tâm tam giác tù phải nằm rõ ràng bên ngoài tam giác');
});
