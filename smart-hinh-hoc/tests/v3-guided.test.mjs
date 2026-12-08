import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {grades} from '../src/data/catalog.js';
import {demos,demoList} from '../src/data/demos.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {dist,lerp,angle} from '../src/core/geometry.js';
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`Expected ${a} ~= ${b}`);
test('Mục lục có 157 mã duy nhất, 4 lớp, chapter đúng danh mục',()=>{
 const all=grades.flatMap(g=>g.chapters.flatMap(c=>c.lessons));assert.equal(all.length,157);
 assert.equal(new Set(all.map(x=>x.id)).size,157);assert.deepEqual(grades.map(g=>g.id),[6,7,8,9]);
 assert.deepEqual(grades.map(g=>g.chapters.reduce((n,c)=>n+c.lessons.length,0)),[35,44,33,45]);
 assert.equal(all.filter(l=>l.id.startsWith('W')).length,13);
});
test('Bốn bài có cấu trúc step rõ lời thoại/cảnh báo và đúng dụng cụ',()=>{
 for(const id of ['H6-13','H7-03','H8-13','H9-28'])assert.ok(demos[id],id);
 for(let n=1;n<=33;n++){const id=`H6-${String(n).padStart(2,'0')}`;assert.ok(demos[id],`Thiếu bài khối 6: ${id}`);}
 for(const l of demoList){assert.ok(validateDemo(l));assert.ok(l.steps.length>=10);assert.ok(l.steps.every(s=>s.action&&s.teacher&&s.warning&&s.title&&s.instrument));}
});
test('Lớp 6: trung điểm nằm trên AB và chia AB làm hai phần bằng nhau',()=>{
 const m=demos['H6-13'].measure;close(m.AB,8);close(m.AM,4);close(m.MB,4);
 const steps=demos['H6-13'].steps,point=steps.find(s=>s.title==='Đánh dấu trung điểm M').action;
 const main=steps.find(s=>s.title==='Kẻ đoạn thẳng AB').action;
 close(dist(main.a,point.p),dist(point.p,main.b));
 close(dist(main.a,main.b),dist(main.a,point.p)+dist(point.p,main.b));
});
test('Lớp 7: OM=ON, MP=NP, phân giác chia góc 60 thành hai phần bằng nhau',()=>{
 const m=demos['H7-03'].measure;close(m.OM,m.ON);close(m.MP,m.NP);close(m.whole,2*m.half);
 const pts=demos['H7-03'].steps.filter(x=>x.action?.type==='point');
 const O=pts.find(x=>x.action.name==='O').action.p;
 const P=pts.find(x=>x.action.name==='P').action.p;
 close(angle(O,P),-Math.PI/6);
});
test('Lớp 8: MN song song với BC, Thalès chia đều hai cạnh',()=>{
 const m=demos['H8-13'].measure;close(m.parallelCross,0);m.ratios.forEach(x=>close(x,.5));
 const slide=demos['H8-13'].steps.find(x=>x.action?.type==='setSquareSlide');
 const edge=demos['H8-13'].steps.find(x=>x.action?.withSetSquare).action;
 close((edge.b[0]-edge.a[0])*slide.action.along[1]-(edge.b[1]-edge.a[1])*slide.action.along[0],0);
});
test('Lớp 9: tâm ngoại tiếp cách đều ba đỉnh',()=>{const m=demos['H9-28'].measure;close(m.OA,m.OB);close(m.OA,m.OC);});
test('Render được tất cả khung chính và khung trung gian, không có NaN/undefined',()=>{
 for(const l of demoList){for(let i=0;i<l.steps.length;i++){
  const frame={cursor:i,busy:true,progress:.43,movementProgress:.39,strokeProgress:.67};
  const img=renderGuidedScene(l,frame,{grid:'notebook',showTools:true});
  assert.ok(img.includes('linearGradient'));assert.ok(img.includes('<path')||img.includes('<circle'));assert.doesNotMatch(img,/\b(?:NaN|undefined|Infinity)\b/);
 }
 const all=renderGuidedScene(l,{cursor:l.steps.length,busy:false,progress:0},{grid:'white'});assert.match(all,/Đã hoàn thành bài dựng/);
 }
});
test('Trang chủ mới có hai cấp điều hướng và vùng hướng dẫn độc lập; V2.1 còn giữ tại classic.html',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 for(const token of ['id="gradeTabs"','id="chapterList"','id="lessonSearch"','id="drawing"','id="teacherText"','id="warningText"','id="finishCard"','id="replay"','id="speed"'])assert.ok(html.includes(token),token);
 assert.ok(html.includes('/classic.html'));
 const old=await readFile(new URL('../classic.html',import.meta.url),'utf8');assert.ok(old.includes('src/app.js'));assert.ok(old.includes('id="board"'));
});
