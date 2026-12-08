import test from 'node:test';
import assert from 'node:assert/strict';
import {grades} from '../src/data/catalog.js';
import {demos} from '../src/data/demos.js';
import {createGrade7Lessons} from '../src/data/grade7/index.js';
import {
 createH734PieChartLesson,
 createH735LineChartLesson,
 createH736BoxCubeLesson,
 createH737RightPrismLesson
} from '../src/data/grade7/groupE-charts-solids.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const EXPECTED_GRADE7_IDS=Array.from({length:37},(_,i)=>`H7-${String(i+1).padStart(2,'0')}`);

test('Đợt E (H7-34..H7-37): Biểu đồ quạt tròn 360°, biểu đồ đoạn thẳng, hình hộp/lập phương và lăng trụ đứng',()=>{
 const l34=createH734PieChartLesson();
 assert.equal(l34.proof.sumIs360,true);
 assert.equal(l34.proof.sumIs100,true);
 assert.throws(()=>createH734PieChartLesson({data:[{label:'A',value:0}]}));

 const l35=createH735LineChartLesson();
 assert.equal(l35.proof.coordsValid,true);
 assert.throws(()=>createH735LineChartLesson({pointsData:[{label:'T2',value:20}]}));

 const l36=createH736BoxCubeLesson();
 assert.equal(l36.variants.length,2);
 for(const v of l36.variants){
  assert.equal(v.lesson.proof.verified,true);
  assert.equal(v.lesson.proof.hiddenEdges,3);
  const svg=renderGuidedScene(v.lesson,{cursor:v.lesson.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(svg,/stroke-dasharray="8 6"/,'Cạnh khuất hình khối phải vẽ bằng nét đứt');
 }

 const l37=createH737RightPrismLesson();
 assert.equal(l37.variants.length,2);
 for(const v of l37.variants){
  assert.equal(v.lesson.proof.verified,true);
  const svg=renderGuidedScene(v.lesson,{cursor:v.lesson.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(svg,/stroke-dasharray="8 6"/,'Cạnh khuất lăng trụ đứng phải vẽ bằng nét đứt');
 }
});

test('Khối 7 tổng hợp: Đủ 37/37 mã bài H7-01..H7-37 không trùng mã, chuẩn V4, kết xuất SVG sạch và bảo toàn Lớp 6/8/9',()=>{
 const catalogG7=grades.find(g=>g.id===7).chapters
  .flatMap(c=>c.lessons.map(l=>l.id))
  .filter(id=>id.startsWith('H7-'))
  .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 assert.deepEqual(catalogG7,EXPECTED_GRADE7_IDS);

 const list=createGrade7Lessons();
 const ids=list.map(l=>l.id).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 assert.deepEqual(ids,EXPECTED_GRADE7_IDS,'Phải có đủ và không trùng 37 mã bài H7-01..H7-37');

 for(const id of EXPECTED_GRADE7_IDS){
  const l=demos[id];
  assert.ok(l,`Thiếu ${id} trong demos`);
  assert.ok(validateDemo(l),id);
  assert.equal(l.grade,7,id);
  assert.equal(l.template,'v4',id);
  assert.equal(l.status,'approved',`${id} phải ở trạng thái approved`);
  assert.equal(l.reviewStatus,'Đã nghiệm thu',`${id} phải ở trạng thái Đã nghiệm thu`);
  assert.equal(l.proof?.verified,true,`${id} proof.verified phải là true`);

  const instances=Array.isArray(l.variants)?l.variants.map(v=>v.lesson):[l];
  for(const inst of instances){
   assert.ok(inst.steps.length>=10,`${id} cần >= 10 bước đơn thao tác`);
   for(let i=0;i<inst.steps.length;i++){
    assert.ok(resolveStepSpeech(inst.steps[i]).length>=10,`${id} bước ${i+1} cần lời đọc tiếng Việt`);
    const svg=renderGuidedScene(inst,{cursor:i,busy:true,progress:0.5,movementProgress:easeInOutCubic(0.5),strokeProgress:easeOutQuad(0.5)},{grid:'notebook',showAux:false,showTools:true});
    assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1}`);
   }
   const done=renderGuidedScene(inst,{cursor:inst.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
   assert.match(done,/Đã hoàn thành bài dựng/,id);
  }
 }

 // Bảo toàn nguyên vẹn Lớp 6 (33 bài), Lớp 8 (H8-13), Lớp 9 (H9-28) và bài mở rộng W-02..W-06 giữ nguyên chưa kích hoạt
 assert.equal(Object.values(demos).filter(x=>x.grade===6).length,33);
 assert.ok(demos['H8-13']&&demos['H9-28']);
 assert.equal(demos['H7-21'].reviewStatus,'Đã nghiệm thu');
 assert.equal(demos['W-02'],undefined);
});
