import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {perpendicularFrame,projectToLine,dist,cross2,shortestAngleLerp,easeOutQuad,easeInOutCubic} from '../src/core/geometry.js';
import {setSquare,setSquareSlidePose} from '../src/instruments/setSquare.js';
import {lessons} from '../src/lessons/registry.js';
import {renderScene,LESSON_CAMERA_Y} from '../src/render/scene.js';
import {toolFor} from '../src/render/primitives.js';
import {ConstructionPlayer} from '../src/core/player.js';
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
const same=(p,q)=>{near(p[0],q[0]);near(p[1],q[1]);};

test('Ê-ke: đặt đúng chân H và trượt 75 đơn vị theo BC, kể cả đường nghiêng',()=>{
 for(const [A,B,C] of [
  [[120,80],[0,0],[300,0]],[[150,220],[0,0],[300,0]],
  [[-75,90],[0,0],[0,300]],[[330,180],[80,100],[310,350]],
  [[220,80],[410,220],[190,350]]
 ]){
  const f=perpendicularFrame(A,B,C),h=projectToLine(A,B,C),start=setSquareSlidePose(A,B,C,0),end=setSquareSlidePose(A,B,C,1);
  same(f.foot,h);same(end.at,h);same([start.at[0]+f.unit[0]*75,start.at[1]+f.unit[1]*75],h);
  near(f.unit[0]*f.normal[0]+f.unit[1]*f.normal[1],0);
  near(f.unit[0]**2+f.unit[1]**2,1);near(f.normal[0]**2+f.normal[1]**2,1);
  same([h[0]+f.normal[0]*f.altitude,h[1]+f.normal[1]*f.altitude],A);
  assert.equal(f.side,cross2(f.unit,[A[0]-h[0],A[1]-h[1]])<-1e-8?-1:1);
  assert.match(setSquare(h,C,'g',1,{target:A}),/data-tool="set-square"/);
 }
});
test('Ê-ke từ chối cạnh BC suy biến',()=>assert.throws(()=>perpendicularFrame([1,2],[5,5],[5,5])));
test('Góc quay chọn cung ngắn nhất (350° lên 10°) và easing đồng bộ',()=>{
 const r=Math.PI/180;
 near(shortestAngleLerp(350*r,10*r,.5)/r,360);
 near(shortestAngleLerp(10*r,350*r,.5)/r,0);
 near(easeOutQuad(.5),.75);near(easeInOutCubic(.5),.5);
});
test('Các bài sao chép có chuỗi đo / dời / lấy điểm, không xuất kết quả ngay',()=>{
 const expected={copySegment:[1,0],copyAngleProtractor:[0,1],copyAngleCompass:[1,0],congruentSSS:[3,0],congruentSAS:[2,1],congruentASA:[1,2]};
 for(const [id,[nComp,nPro]] of Object.entries(expected)){
  const seq=lessons[id].steps.map(s=>s.kind);
  assert.equal(seq.filter(k=>k==='compassMeasure').length,nComp,id);
  assert.equal(seq.filter(k=>k==='protractorMeasure').length,nPro,id);
  for(let i=0;i<seq.length;i++){
   if(seq[i]==='compassMeasure')assert.equal(seq[i+1],'transfer',`${id}: compa phải dời sau khi đo`);
   if(seq[i]==='protractorMeasure')assert.equal(seq[i+1],'protractorTransfer',`${id}: thước đo góc phải dời`);
  }
 }
});
test('Compa giữ nguyên khẩu độ khi dời AB sang A′B′',()=>{
 const seq=lessons.copySegment.steps;
 const measure=seq.find(s=>s.kind==='compassMeasure');
 const move=seq.find(s=>s.kind==='transfer');
 const draw=seq.find(s=>s.kind==='arc');
 near(measure.r,move.r);near(move.r,draw.obj.r);
 near(dist(measure.c,measure.target),move.r);
 assert.match(toolFor(move,.5),/Giữ R = AB/);
});
test('Thước đo góc giữ nguyên số đo và hướng sau khi chuyển sang O′',()=>{
 const seq=lessons.copyAngleProtractor.steps;
 const original=seq.find(s=>s.kind==='protractorMeasure');
 const move=seq.find(s=>s.kind==='protractorTransfer');
 const mark=seq.find(s=>s.kind==='protractorMark');
 near(original.degrees,move.degrees);near(move.degrees,mark.degrees);
 same(move.to,mark.o);
});
test('Đầu bút kẻ nét thẳng nằm đúng tại vị trí mực cuối hiện ra',()=>{
 const step={kind:'line',title:'Nối',desc:'',why:'',obj:{k:'line',a:[100,100],b:[300,300],result:true},add:[],duration:2000};
 const lesson={title:'Mô phỏng',base:[],steps:[step]};
 const out=renderScene(lesson,{cursor:0,busy:true,progress:.25},{showTools:true});
 // Ease-out-quad(.25)=.4375; the finished stroke is at (187.5,187.5).
 assert.match(out,/d="M100,100L187\.5,187\.5" stroke="#236956"/);
 assert.match(out,/transform="translate\(187\.5,187\.5\) rotate\(-48\) scale\(0\.9\)"/);
 assert.ok(LESSON_CAMERA_Y<=-45&&LESSON_CAMERA_Y>=-70);
});
test('Nét phụ mờ dần ở cuối pha kẻ và bật lại được khi xem dấu vết',()=>{
 const helper={k:'arc',c:[450,330],r:90,a:-1,b:1,aux:true};
 const line={k:'line',a:[400,200],b:[500,300],result:true};
 const lesson={title:'Dựng thử',base:[helper],steps:[{kind:'line',duration:2000,obj:line,add:[line]}]};
 const during=renderScene(lesson,{cursor:0,busy:true,progress:.25},{showTools:false});
 const finishing=renderScene(lesson,{cursor:0,busy:true,progress:.99},{showTools:false});
 const final=renderScene(lesson,{cursor:1,busy:false,progress:0},{showAux:false,showTools:false});
 const review=renderScene(lesson,{cursor:1,busy:false,progress:0},{showAux:true,showTools:false});
 assert.match(during,/stroke-dasharray="6 5"/);
 assert.match(finishing,/opacity="0\.0/);
 assert.doesNotMatch(final,/stroke-dasharray="6 5"/);
 assert.match(review,/stroke-dasharray="6 5"/);
});
test('Timeline trả về tiến độ nội suy với rAF và hủy callback cũ',()=>{
 let frames=[],time=0;
 const player=new ConstructionPlayer({requestFrame:cb=>(frames.push(cb),frames.length),cancelFrame:()=>{},onChange:()=>{}});
 player.load([{duration:1000}]);player.next();
 const advance=()=>{time+=100;const cb=frames.shift();cb(time);};
 advance();advance();
 near(player.state.progress,.064); // 64ms cap prevents inactive-frame jumps
 near(player.state.movementProgress,easeInOutCubic(.064));
 near(player.state.strokeProgress,easeOutQuad(.064));
 player.reset();assert.equal(player.busy,false);
});
test('Giao diện khóa trong 100dvh và đặt điều khiển / bước trước bảng SVG',async()=>{
 const html=await readFile(new URL('../classic.html',import.meta.url),'utf8');
 const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
 for(const id of ['stepBox','playback','stepTrack','stepsDetail'])assert.ok(html.indexOf(`id="${id}"`)<html.indexOf('id="board"'),id);
 assert.match(css,/html,body\{height:100%;height:100dvh;overflow:hidden\}/);
 assert.match(css,/\.steps-detail ol\{position:absolute/);
 assert.match(css,/\.paper\{flex:1 1 0/);
});
