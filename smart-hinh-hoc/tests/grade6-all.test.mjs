import test from 'node:test';
import assert from 'node:assert/strict';
import {grades} from '../src/data/catalog.js';
import {demos} from '../src/data/demos.js';
import {createGrade6Lessons} from '../src/data/grade6/index.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';

const EXPECTED_GRADE6_IDS=Array.from({length:33},(_,i)=>`H6-${String(i+1).padStart(2,'0')}`);

test('Khối 6: Đủ 33/33 mã bài H6-01..H6-33 khớp danh mục SGK KNTT và dùng khuôn mẫu V4',()=>{
 const grade6CatalogIds=grades.find(g=>g.id===6).chapters
  .flatMap(c=>c.lessons.map(l=>l.id))
  .filter(id=>id.startsWith('H6-'))
  .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 assert.deepEqual(grade6CatalogIds,EXPECTED_GRADE6_IDS);

 const list=createGrade6Lessons();
 assert.deepEqual(list.map(l=>l.id),EXPECTED_GRADE6_IDS);
 for(const l of list){
  assert.ok(validateDemo(l),l.id);
  assert.equal(l.grade,6,l.id);
  assert.equal(l.template,'v4',`${l.id} phải dùng chuẩn V4`);
  assert.ok(l.problem&&l.source&&l.sourceNote&&l.chapter&&Array.isArray(l.tools)&&l.tools.length>=1,`${l.id} thiếu metadata`);
  assert.ok(l.steps.length>=10,`${l.id} cần >= 10 bước đơn thao tác`);
  assert.equal(l.steps.at(-1).action.type,'finishSummary',`${l.id} phải kết thúc bằng bước finishSummary`);
  assert.equal(l.proof?.verified,true,`${l.id} chứng minh hình học phải đạt verified=true`);
  assert.ok(demos[l.id],`${l.id} phải được đăng ký trong demos`);
 }
});

test('Khối 6: Toàn bộ 33 bài kết xuất SVG hợp lệ ở nhiều khung trung gian và trạng thái hoàn thành',()=>{
 for(const id of EXPECTED_GRADE6_IDS){
  const lesson=demos[id];
  for(let i=0;i<lesson.steps.length;i++){
   for(const raw of [0,.35,.75,1]){
    const svg=renderGuidedScene(lesson,{
     cursor:i,
     busy:true,
     progress:raw,
     movementProgress:easeInOutCubic(raw),
     strokeProgress:easeOutQuad(raw)
    },{grid:'notebook',showAux:false,showTools:true});
    assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1} raw=${raw}`);
   }
   const idle=renderGuidedScene(lesson,{cursor:i+1,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(idle,/\b(?:NaN|undefined|Infinity)\b/,`${id} idle sau bước ${i+1}`);
  }
  const doneSvg=renderGuidedScene(lesson,{cursor:lesson.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
  assert.match(doneSvg,/Đã hoàn thành bài dựng/,`${id} phải có tổng kết hoàn thành`);
  const doneAux=renderGuidedScene(lesson,{cursor:lesson.steps.length,busy:false,progress:0},{grid:'notebook',showAux:true,showTools:false});
  assert.doesNotMatch(doneAux,/\b(?:NaN|undefined|Infinity)\b/,`${id} hoàn thành (bật nét phụ)`);
 }
});

test('Khối 6: Hai bài mở rộng W-01, W-13 giữ nguyên trạng thái chưa kích hoạt; lớp 7-9 bảo toàn',()=>{
 assert.equal(demos['W-01'],undefined);
 assert.equal(demos['W-13'],undefined);
 for(const id of ['H7-03','H8-13','H9-28']){
  assert.ok(demos[id],`${id} phải được giữ nguyên`);
  assert.ok(validateDemo(demos[id]));
 }
});
