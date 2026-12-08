import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {
 createH702SupplementaryLesson,
 createH704CheckBisectorLesson,
 createH705ParallelTransversalLesson,
 createH706CorrespondingAlternateLesson,
 createH707ParallelThroughPointLesson
} from '../src/data/grade7/groupA-angles.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const GROUP_A=['H7-01','H7-02','H7-03','H7-04','H7-05','H7-06','H7-07'];

test('Đợt A (H7-01..H7-07): Đủ 7 bài Chương III, chuẩn V4, lời đọc tiếng Việt và SVG hữu hạn ở mọi khung',()=>{
 for(const id of GROUP_A){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id}`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,7,id);
  assert.equal(l.template,'v4',id);
  assert.equal(l.proof?.verified,true,`${id} proof.verified phải là true`);

  const instances=Array.isArray(l.variants)?l.variants.map(v=>v.lesson):[l];
  for(const inst of instances){
   for(let i=0;i<inst.steps.length;i++){
    assert.ok(resolveStepSpeech(inst.steps[i]).length>=10,`${id} bước ${i+1} cần lời đọc`);
    for(const raw of [0,.5,1]){
     const svg=renderGuidedScene(inst,{cursor:i,busy:true,progress:raw,movementProgress:easeInOutCubic(raw),strokeProgress:easeOutQuad(raw)},{grid:'notebook',showAux:false,showTools:true});
     assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
    }
   }
   const done=renderGuidedScene(inst,{cursor:inst.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
   assert.match(done,/Đã hoàn thành bài dựng/,`${id} phải có tổng kết hoàn thành`);
  }
 }
});

test('Đợt A: Kiểm chứng hình học kề bù 180°, kiểm tra phân giác đúng/sai, song song tích có hướng = 0 và chặn dữ kiện sai',()=>{
 const l02=createH702SupplementaryLesson({angleDeg:48});
 assert.ok(Math.abs(l02.proof.sum-180)<1e-6);
 assert.throws(()=>createH702SupplementaryLesson({angleDeg:180}));

 const l04True=createH704CheckBisectorLesson({angleDeg:80,rayDeg:40});
 assert.equal(l04True.proof.isBisector,true);
 const l04False=createH704CheckBisectorLesson({angleDeg:80,rayDeg:30});
 assert.equal(l04False.proof.isBisector,false);

 const l05=createH705ParallelTransversalLesson();
 assert.ok(Math.abs(l05.proof.cross)<1e-7);
 assert.equal(l05.proof.equalCorresponding,true);

 const l06=createH706CorrespondingAlternateLesson();
 assert.equal(l06.variants.length,2);
 assert.equal(l06.variants[0].lesson.proof.equalCorresponding,true);
 assert.equal(l06.variants[1].lesson.proof.equalAlternate,true);

 const l07=createH707ParallelThroughPointLesson();
 assert.ok(Math.abs(l07.proof.cross)<1e-7);
 assert.equal(l07.proof.aOnLine,true);
 assert.throws(()=>createH707ParallelThroughPointLesson({dA:[180,400],dB:[780,400],A:[450,400]}),/ngoài đường thẳng/);
});
