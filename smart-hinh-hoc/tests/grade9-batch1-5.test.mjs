import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data/demos.js';
import {createH902Lesson} from '../src/data/grade9/H9-02.js';
import {createH903Lesson} from '../src/data/grade9/H9-03.js';
import {createH904Lesson} from '../src/data/grade9/H9-04.js';
import {createH906Lesson} from '../src/data/grade9/H9-06.js';
import {createH907Lesson} from '../src/data/grade9/H9-07.js';
import {createH908Lesson} from '../src/data/grade9/H9-08.js';
import {createH909Lesson} from '../src/data/grade9/H9-09.js';
import {createH910Lesson} from '../src/data/grade9/H9-10.js';
import {createH911Lesson} from '../src/data/grade9/H9-11.js';
import {createH912Lesson} from '../src/data/grade9/H9-12.js';
import {createH913Lesson} from '../src/data/grade9/H9-13.js';
import {createH914Lesson} from '../src/data/grade9/H9-14.js';
import {createH915Lesson} from '../src/data/grade9/H9-15.js';
import {createH916Lesson} from '../src/data/grade9/H9-16.js';
import {createH917Lesson} from '../src/data/grade9/H9-17.js';
import {createH918Lesson} from '../src/data/grade9/H9-18.js';
import {createH919Lesson} from '../src/data/grade9/H9-19.js';
import {createH920Lesson} from '../src/data/grade9/H9-20.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {getStepLabelLayout,verifyLabelLayout} from '../src/guide/labelPlan.js';
import {easeInOutCubic,easeOutQuad} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

export function assertGrade9Lesson(l){
 assert.ok(l,`Thiếu bài`);
 const id=l.id;
 assert.ok(validateDemo(l),`${id} validateDemo`);
 assert.equal(l.grade,9,`${id} grade=9`);
 assert.equal(l.template,'v4',`${id} template=v4`);
 assert.equal(l.status,'approved',`${id} status=approved`);
 assert.equal(l.reviewStatus,'Đã nghiệm thu',`${id} reviewStatus`);
 assert.ok(['sgk-practice','sgk-supported','web-extension'].includes(l.sourceType),`${id} sourceType hợp lệ`);
 assert.equal(l.proof?.verified,true,`${id} proof.verified`);
 assert.ok(l.steps.length>=10,`${id} có >= 10 bước`);
 for(let i=0;i<l.steps.length;i++){
  assert.ok(resolveStepSpeech(l.steps[i]).length>=10,`${id} bước ${i+1} thiếu voice speech`);
  const svg=renderGuidedScene(l,{cursor:i,busy:true,progress:.5,movementProgress:easeInOutCubic(.5),strokeProgress:easeOutQuad(.5)},{grid:'notebook',showAux:true,showTools:true});
  assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} bước ${i+1} lỗi NaN/undefined`);
 }
 const done=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 assert.match(done,/Đã hoàn thành bài dựng/,`${id} finishSummary`);
 const layout=getStepLabelLayout(l,l.steps.length,{showAux:false});
 const lv=verifyLabelLayout(layout);
 assert.equal(lv.length,0,`${id} vi phạm nhãn: ${JSON.stringify(lv)}`);
}

test('Toán 9 Đợt 1 (H9-01..H9-04): Tam giác vuông lượng giác và vẽ đường tròn tâm O',()=>{
 for(const id of ['H9-01','H9-02','H9-03','H9-04'])assertGrade9Lesson(demos[id]);
 // Kiểm tra đủ 3 biến thể của H9-02
 assert.equal(demos['H9-02'].variants.length,3);
 for(const v of demos['H9-02'].variants)assertGrade9Lesson(v.lesson);
 assert.throws(()=>createH902Lesson({mode:'invalid'}));
 assert.throws(()=>createH903Lesson({distCm:0,elevDeg:30}));
 assert.throws(()=>createH903Lesson({distCm:6,elevDeg:85}));
 assert.throws(()=>createH904Lesson({rCm:0}));
 assert.throws(()=>createH904Lesson({rCm:5}));
});

test('Toán 9 Đợt 2 (H9-05..H9-08): Tâm đường tròn từ hai dây, đường kính, dây vuông góc và dây cách đều tâm',()=>{
 for(const id of ['H9-05','H9-06','H9-07','H9-08'])assertGrade9Lesson(demos[id]);
 assert.throws(()=>createH906Lesson({rCm:1}));
 assert.throws(()=>createH907Lesson({rCm:3,ohCm:3.2}));
 assert.throws(()=>createH908Lesson({rCm:3,dCm:3}));
 assert.throws(()=>createH908Lesson({rCm:3,dCm:-0.5}));
});

test('Toán 9 Đợt 3 (H9-09..H9-12): Cung nhỏ/lớn, góc ở tâm, hình quạt tròn và hình vành khuyên',()=>{
 for(const id of ['H9-09','H9-10','H9-11','H9-12'])assertGrade9Lesson(demos[id]);
 assert.throws(()=>createH909Lesson({rCm:3,minorDeg:180}));
 assert.throws(()=>createH910Lesson({rCm:3,deg:0}));
 assert.throws(()=>createH911Lesson({rCm:3,deg:180}));
 assert.throws(()=>createH912Lesson({rOuterCm:2,rInnerCm:2.5}));
});

test('Toán 9 Đợt 4 (H9-13..H9-16): Vị trí tương đối đường thẳng–đường tròn và dựng tiếp tuyến tại T',()=>{
 for(const id of ['H9-13','H9-14','H9-15','H9-16'])assertGrade9Lesson(demos[id]);
 assert.equal(demos['H9-13'].proof.intersectionCount,0);
 assert.equal(demos['H9-14'].proof.intersectionCount,2);
 assert.equal(demos['H9-15'].proof.intersectionCount,1);
 assert.equal(demos['H9-16'].proof.intersectionCount,1);
 assert.throws(()=>createH913Lesson({rCm:3,dCm:2.5}));
 assert.throws(()=>createH914Lesson({rCm:3,dCm:3.2}));
 assert.throws(()=>createH915Lesson({rCm:0.5}));
 assert.throws(()=>createH916Lesson({rCm:4.5}));
});

test('Toán 9 Đợt 5 (H9-17..H9-20): Bài trọng tâm H9-17 hai tiếp tuyến từ P và vị trí hai đường tròn',()=>{
 for(const id of ['H9-17','H9-18','H9-19','H9-20'])assertGrade9Lesson(demos[id]);
 const h17=demos['H9-17'];
 assert.equal(h17.proof.opGtR,true);
 assert.equal(h17.proof.omEqMp,true);
 assert.equal(h17.proof.mtEqualMo,true);
 assert.equal(h17.proof.otEqualR,true);
 assert.equal(h17.proof.perp1,true);
 assert.equal(h17.proof.perp2,true);
 assert.equal(h17.proof.tangentsEqual,true);
 assert.equal(h17.proof.anglePEqual,true);
 assert.equal(h17.proof.angleOEqual,true);
 // Bảo đảm trung điểm M chưa xuất hiện trước khi kẻ trung trực EF
 const efIdx=h17.steps.findIndex(s=>s.action?.type==='line'&&/(E,\s*F|EF)/.test(s.title));
 const mIdx=h17.steps.findIndex(s=>s.action?.type==='point'&&s.action?.name==='M');
 assert.ok(efIdx>0&&mIdx>efIdx,'H9-17 phải kẻ đường trung trực EF xong mới chấm trung điểm M');
 // Chặn điểm P nằm trong hoặc trên đường tròn
 assert.throws(()=>createH917Lesson({O:[320,290],rCm:2.4,P:[380,290]}));
 assert.throws(()=>createH917Lesson({O:[320,290],rCm:2.4,P:[440,290]}));
 assert.throws(()=>createH918Lesson({O:[330,295],rCm:2.4,P:[350,295]}));
 assert.throws(()=>createH919Lesson({rCm:2.2,r2Cm:1.8,dCm:3.5}));
 assert.throws(()=>createH920Lesson({rCm:4.5,r2Cm:3.0}));
});
