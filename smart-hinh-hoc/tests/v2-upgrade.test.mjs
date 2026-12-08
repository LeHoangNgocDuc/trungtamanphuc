import test from 'node:test';
import assert from 'node:assert/strict';
import {construct,requiredPicks,resolveAnchors} from '../src/board/constructions.js';
import {createSegmentLesson} from '../src/lessons/base.js';
import {lessonCatalog,lessons} from '../src/lessons/registry.js';
import {gridBackground} from '../src/render/scene.js';
import {setSquare} from '../src/instruments/setSquare.js';
import {dist} from '../src/core/geometry.js';
const pts=[{k:'point',p:[100,200],name:'A',id:'a'},{k:'point',p:[300,200],name:'B',id:'b'},{k:'point',p:[100,80],name:'C',id:'c'}];
test('Lớp 6–9 có bài học, gồm 2 tam giác cân, 3 trường hợp bằng nhau',()=>{
 for(const g of ['Lớp 6','Lớp 7','Lớp 8','Lớp 9'])assert.ok(lessonCatalog.some(x=>x.group===g));
 for(const id of ['isosceles','isoscelesAngle','congruentSSS','congruentSAS','congruentASA','rightHypAngle','rightHypLeg','tangent','doubleTangent','circumcircle','incircle'])assert.ok(lessons[id]?.steps.length>2,id);
});
test('Đoạn thẳng 1–15 cm chính xác 50 đơn vị mỗi cm',()=>{for(const cm of [1,2.5,6,10,15]){const s=createSegmentLesson(cm).steps.find(s=>s.kind==='line').obj;assert.equal(dist(s.a,s.b),50*cm);}for(const x of [0,15.1,2.2,NaN])assert.throws(()=>createSegmentLesson(x));});
test('Bảng: trung điểm và trung trực đúng qua trung điểm',()=>{const middle=construct('midpoint',[0,1],pts);assert.deepEqual(middle.find(s=>s.k==='point').p,[200,200]);const middleLine=construct('bisector',[0,1],pts).find(s=>s.k==='line');assert.equal(middleLine.a[0],200);assert.equal(middleLine.b[0],200);});
test('Bảng: vuông góc và song song đúng vectơ',()=>{const items=[...pts,{k:'line',a:[200,350],b:[500,350]}];const perpendicular=construct('perp',[2,3],items).find(s=>s.k==='line');assert.equal(perpendicular.b[0],100);assert.ok(Math.abs(perpendicular.a[0]-100)<1e-8);const parallel=construct('parallel',[2,3],items)[0];assert.equal(parallel.a[1],80);assert.equal(parallel.b[1],80);});
test('Các đối tượng bám theo điểm đã dịch chuyển qua ID',()=>{const s=[...pts,{k:'line',a:[100,200],b:[300,200],refA:'a',refB:'b'}];const dragged=s.map(x=>x.id==='a'?{...x,p:[220,240]}:x);assert.deepEqual(resolveAnchors(dragged)[3].a,[220,240]);});
test('Bảng ô vở 5 ly/cm, ê-ke có dấu thương hiệu Đ',()=>{assert.match(gridBackground('notebook'),/gnotebook/);assert.equal(gridBackground('white'),'');const svg=setSquare([100,100],[220,100]);assert.match(svg,/Ê-KE/);assert.match(svg,/>Đ</);assert.equal(requiredPicks('anglemark'),3);});

test('Mọi góc đánh dấu bằng thước đo có số đo thuộc 0°–180°',()=>{for(const [id,l] of Object.entries(lessons)){for(const st of l.steps.filter(x=>x.kind==='protractorMark'))assert.ok(st.degrees>0&&st.degrees<=180,`${id}: ${st.degrees}`);}});
