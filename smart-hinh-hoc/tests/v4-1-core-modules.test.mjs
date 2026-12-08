import test from 'node:test';
import assert from 'node:assert/strict';
import {
 planLabels,
 labelKey,
 seg,
 arcObstacle,
 circleObstacle,
 markRect,
 pointObstacle,
 setLabelOverride,
 clearLabelOverride,
 segRectDist
} from '../src/render/labelLayout.js';
import {
 getLessonLabelLayout,
 getStepLabelLayout,
 verifyLabelLayout,
 computeEffectiveLabelFont,
 invalidateLessonLayout
} from '../src/guide/labelPlan.js';
import {
 snapToGrid,
 isOnGrid,
 snapClientPoint,
 evenCellEndpoint,
 GRID_MINOR,
 GRID_MAJOR
} from '../src/core/gridSnap.js';
import {
 constructMidpointWithCompass,
 verifyMidpointCompass
} from '../src/core/midpointCompass.js';
import {
 renderGuidedScene,
 activeCompassState,
 activeStrokeEndpoint
} from '../src/guide/engine.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {dist,easeInOutCubic,easeOutQuad,projectToLine,triangleCentroid,mathToSvg,project3DTo2D} from '../src/core/geometry.js';

const close=(a,b,eps=1e-5)=>assert.ok(Math.abs(a-b)<=eps,`Expected ${a} ≈ ${b}`);

test('V4.1 Module 1 (labelLayout): Không đè nét chính, cung cong thực, ký hiệu, nhãn khác và không vượt khung SVG',()=>{
 const A=[220,420],B=[680,420],C=[420,170];
 const obstacles=[
  seg(A,B),seg(B,C),seg(C,A),
  circleObstacle([450,310],95),
  markRect(412,170,22,22), // ký hiệu góc tại C
  markRect(440,410,20,20), // ký hiệu bằng nhau trên AB
  pointObstacle(A,labelKey('A',A)),
  pointObstacle(B,labelKey('B',B)),
  pointObstacle(C,labelKey('C',C))
 ];
 const reqs=[
  {key:labelKey('A',A),p:A,text:'A'},
  {key:labelKey('B',B),p:B,text:'B'},
  {key:labelKey('C',C),p:C,text:'C'}
 ];
 const res1=planLabels(reqs,obstacles,{fontSize:21});
 const res2=planLabels(reqs,obstacles,{fontSize:21});
 assert.equal(res1.problems.length,0,'Không có va chạm trên tam giác + đường tròn + ký hiệu');
 for(const k of res1.labels.keys()){
  const l1=res1.labels.get(k),l2=res2.labels.get(k);
  // Tái lập ổn định 100%
  close(l1.cx,l2.cx,1e-9);
  close(l1.cy,l2.cy,1e-9);
  // Không đặt trùng tâm điểm
  assert.ok(Math.hypot(l1.cx-reqs.find(r=>r.key===k).p[0],l1.cy-reqs.find(r=>r.key===k).p[1])>10);
  // Không cắt ba cạnh chính
  assert.ok(segRectDist(A,B,l1.rect)>2);
  assert.ok(segRectDist(B,C,l1.rect)>2);
  assert.ok(segRectDist(C,A,l1.rect)>2);
 }

 // Kiểm tra cung tròn dùng hình dạng cong thực (không phải bounding box giả):
 // Cung lớn tâm (100,100) bán kính 400 từ 0 đến pi/2 có bounding box [100..500, 100..500],
 // nhưng điểm P(220,220) cách đường cong thực ~230px -> nhãn quanh P không bị báo va chạm giả!
 const P=[220,220];
 const arcRes=planLabels(
  [{key:labelKey('P',P),p:P,text:'P'}],
  [arcObstacle([100,100],400,0,Math.PI/2),pointObstacle(P,labelKey('P',P))],
  {fontSize:21}
 );
 assert.equal(arcRes.problems.length,0);
 assert.equal(arcRes.labels.get(labelKey('P',P)).leader,false,'Không bị đẩy xa bởi bounding box giả của cung tròn');

 // Điểm sát mép bảng SVG không bị đẩy nhãn ra ngoài khung 960x650
 const edgePt=[18,22];
 const edgeRes=planLabels([{key:labelKey('E',edgePt),p:edgePt,text:'E'}],[pointObstacle(edgePt,labelKey('E',edgePt))],{fontSize:21});
 const eRect=edgeRes.labels.get(labelKey('E',edgePt)).rect;
 assert.ok(eRect.x>=6&&eRect.y>=6&&eRect.x+eRect.w<=954&&eRect.y+eRect.h<=644);
});

test('V4.1 Module 1 (labelLayout): Mật độ cao tự tách nhãn + đường dẫn, đổi cỡ chữ TV / Zoom và kéo thủ công',()=>{
 // Nhiều điểm sát nhau cùng xuất hiện
 const cluster=[[480,320],[494,320],[480,334],[494,334],[487,308]].map((p,i)=>({
  key:labelKey(`P${i+1}`,p),p,text:`P${i+1}`
 }));
 const obs=cluster.map(c=>pointObstacle(c.p,c.key));
 const dense=planLabels(cluster,obs,{fontSize:20});
 const rects=[...dense.labels.values()].map(v=>v.rect);
 for(let i=0;i<rects.length;i++){
  for(let j=i+1;j<rects.length;j++){
   const dx=Math.max(rects[j].x-(rects[i].x+rects[i].w),rects[i].x-(rects[j].x+rects[j].w),0);
   const dy=Math.max(rects[j].y-(rects[i].y+rects[i].h),rects[i].y-(rects[j].y+rects[j].h),0);
   assert.ok(Math.hypot(dx,dy)>1,'Các nhãn mật độ cao không chồng lên nhau');
  }
 }

 // Đổi mức phóng to & cỡ chữ TV tính lại kích thước chữ hiệu dụng hợp lý
 const fNormal=computeEffectiveLabelFont({zoomScale:1,fontScale:1});
 const fZoomed=computeEffectiveLabelFont({zoomScale:2,fontScale:1});
 const fTv=computeEffectiveLabelFont({zoomScale:1,fontScale:1.34});
 assert.ok(fZoomed<fNormal,'Khi phóng to viewBox, kích thước đơn vị SVG của chữ giảm tương ứng để không phình to che hình');
 assert.ok(fTv>fNormal,'Chế độ TV tăng kích thước chữ rõ ràng');

 // Kéo nhãn thủ công + khôi phục tự động
 const mid=constructMidpointWithCompass({A:[250,320],B:[650,320],includeConclusion:true});
 const mockLesson={id:'TEST-DRAG',title:'Test drag',steps:mid.steps};
 const keyM=labelKey('M',mid.M);
 setLabelOverride('TEST-DRAG',keyM,48,-52);
 invalidateLessonLayout(mockLesson);
 const manualLay=getLessonLabelLayout(mockLesson,{fontSize:20.5});
 assert.equal(manualLay.labels.get(keyM).manual,true);
 close(manualLay.labels.get(keyM).cx,mid.M[0]+48);
 close(manualLay.labels.get(keyM).cy,mid.M[1]-52);
 clearLabelOverride('TEST-DRAG');
 invalidateLessonLayout(mockLesson);
 assert.equal(getLessonLabelLayout(mockLesson,{fontSize:20.5}).labels.get(keyM).manual,false);
});

test('V4.1 Module 2 (gridSnap): Bắt điểm tự do vào mắt lưới, bảo toàn điểm phụ thuộc và quy đổi chuẩn dưới Zoom/Pan',()=>{
 assert.deepEqual(snapToGrid([253,318],{g:GRID_MINOR}),[250,320]);
 assert.deepEqual(snapToGrid([263,338],{g:GRID_MAJOR}),[250,350]);
 assert.equal(isOnGrid([250,320],{g:10}),true);
 assert.equal(isOnGrid([255,320],{g:10}),false);

 // evenCellEndpoint chọn độ dài chẵn ô lưới để trung điểm đoạn ngang cũng khớp mắt lưới tự nhiên
 const [eA,eB]=evenCellEndpoint([252,321],[643,319],{g:10});
 assert.equal(isOnGrid(eA,{g:10})&&isOnGrid(eB,{g:10}),true);
 assert.equal(((eB[0]-eA[0])/10)%2,0);

 // Chuyển tọa độ chuột qua ma trận CTM khi đang Zoom 2x và Pan tới góc (240, 162.5)
 const mockSvg={
  createSVGPoint:()=>({
   x:0,y:0,
   matrixTransform(inv){return {x:this.x*inv.sx+inv.tx,y:this.y*inv.sy+inv.ty};}
  }),
  getScreenCTM:()=>({
   inverse:()=>({sx:0.5,sy:0.5,tx:240,ty:162.5})
  })
 };
 const snappedOn=snapClientPoint(mockSvg,106,79,{enabled:true,g:10});
 const rawOff=snapClientPoint(mockSvg,106,79,{enabled:false,g:10});
 close(rawOff[0],293);
 close(rawOff[1],202);
 assert.deepEqual(snappedOn,[290,200],'Khi bật bắt lưới dưới Zoom/Pan, điểm bắt đúng giao điểm ô vở (290, 200)');

 // Điểm phụ thuộc (chân đường cao, trọng tâm, điểm đồ thị y=ax+b, điểm chiếu 3D) giữ nguyên tọa độ toán học chính xác
 const A=[240,420],B=[670,420],C=[390,170];
 const H=projectToLine(C,A,B),G=triangleCentroid(A,B,C);
 close(G[0],(240+670+390)/3,1e-9); // 433.333... không làm tròn lên 430!
 assert.equal(isOnGrid(G,{g:10}),false,'Trọng tâm phụ thuộc giữ nguyên tọa độ thực 433.333..., tuyệt đối không ép vào mắt lưới');
 close(H[0],390,1e-9);
 const graphPt=mathToSvg([480,300],40,0.3,2*0.3-1); // x=0.3, y=-0.4 -> [492, 316]
 close(graphPt[0],492,1e-9);
 close(graphPt[1],316,1e-9);
 const pyrPt=project3DTo2D([-115,115,0],[470,380]);
 assert.equal(isOnGrid(pyrPt,{g:10}),false,'Điểm chiếu 3D giữ nguyên tọa độ chiếu chính xác');
});

test('V4.1 Module 3 (constructMidpointWithCompass): Đủ mọi hướng đoạn thẳng, khẩu độ không đổi, đồng bộ đầu chì và tua lại sạch',()=>{
 const cases=[
  {label:'Đoạn nằm ngang',A:[240,320],B:[640,320]},
  {label:'Đoạn thẳng đứng',A:[480,150],B:[480,470]},
  {label:'Đoạn nghiêng',A:[230,430],B:[670,190]},
  {label:'Đoạn dài',A:[140,330],B:[820,330]},
  {label:'Đoạn ngắn',A:[440,310],B:[520,310]},
  {label:'Đoạn gần mép bảng dưới',A:[260,580],B:[660,580]},
  {label:'Hai điểm nhập ngược thứ tự (B, A)',A:[640,320],B:[240,320]}
 ];

 for(const c of cases){
  const res=constructMidpointWithCompass({A:c.A,B:c.B,includeConclusion:true});
  assert.equal(res.validation.verified,true,c.label);
  assert.equal(res.steps.length,20,`${c.label}: chế độ full đủ 20 bước chuẩn`);
  const v=verifyMidpointCompass(res);
  assert.equal(v.verified,true,c.label);
  close(v.AM,v.MB,1e-6);
  close(v.perpDot,0,1e-6);

  // Kiểm tra compa giữ nguyên bán kính r khi nhấc khỏi A (bước 6) và dời A -> B (bước 7)
  const liftAct=res.steps[5].action,transAct=res.steps[6].action;
  for(const raw of [0,.25,.5,.75,1]){
   const m=easeInOutCubic(raw),u=easeOutQuad(raw);
   close(activeCompassState(liftAct,raw,m,u).radius,res.r,1e-7);
   close(activeCompassState(transAct,raw,m,u).radius,res.r,1e-7);
  }

  // Không được hiển thị nhãn trung điểm M trước khi kẻ xong đường trung trực PQ (bước 14 = index 13; chấm M ở index 15)
  const fakeLesson={id:`MP-${c.label}`,title:c.label,steps:res.steps};
  const beforePQ=renderGuidedScene(fakeLesson,{cursor:14,busy:false,progress:0},{showTools:false});
  assert.doesNotMatch(beforePQ,/data-label-key="M\|/,`${c.label}: M không được xuất hiện trước bước đánh dấu giao điểm`);
  const afterM=renderGuidedScene(fakeLesson,{cursor:16,busy:false,progress:0},{showTools:false});
  assert.match(afterM,/data-label-key="M\|/,`${c.label}: M xuất hiện đúng sau khi kẻ PQ`);

  // Đầu chì trùng điểm cuối nét ở bước kẻ PQ (index 13) và các bước quay cung (3,4,7,8)
  for(const idx of [3,4,7,8,13]){
   const st=res.steps[idx];
   const u=easeOutQuad(0.6),m=easeInOutCubic(0.6);
   const endPt=activeStrokeEndpoint(st.action,u);
   const svg=renderGuidedScene(fakeLesson,{cursor:idx,busy:true,progress:0.6,movementProgress:m,strokeProgress:u},{showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/);
   if(st.action.type==='arc'){
    const cs=activeCompassState(st.action,0.6,m,u);
    close(dist(cs.pencil,endPt),0,1e-7);
   }else{
    assert.ok(svg.includes(`translate(${Number(endPt[0].toFixed(3))},${Number(endPt[1].toFixed(3))})`));
   }
  }

  // Không va chạm nhãn trên bài trung điểm
  const lay=getStepLabelLayout(fakeLesson,res.steps.length,{fontSize:20.5,auxVisible:false});
  assert.equal(verifyLabelLayout(lay).length,0,`${c.label}: không va chạm nhãn`);
 }

 // Chặn hai điểm trùng nhau & bán kính <= AB/2
 assert.throws(()=>constructMidpointWithCompass({A:[300,300],B:[300,300]}),/trùng nhau/);
 assert.throws(()=>constructMidpointWithCompass({A:[200,300],B:[600,300],radius:200}),/lớn hơn một nửa/);
 assert.throws(()=>constructMidpointWithCompass({A:[200,300],B:[600,300],radius:150}),/lớn hơn một nửa/);

 // Kiểm tra tua lui, xem lại và dựng lại không tạo đối tượng trùng
 const res=constructMidpointWithCompass({A:[250,320],B:[650,320],includeConclusion:true});
 const lesson={id:'MP-PLAYER',title:'Test player',steps:res.steps};
 let frames=new Map(),seq=0,now=0;
 const player=new ConstructionPlayer({
  requestFrame:cb=>{const id=++seq;frames.set(id,cb);return id;},
  cancelFrame:id=>frames.delete(id),
  delay:()=>1,cancelDelay:()=>{}
 });
 const finish=()=>{while(player.busy){now+=60;const fns=[...frames.values()];frames.clear();fns.forEach(f=>f(now));}};
 player.load(lesson.steps);
 player.seek(16);
 const snap16=renderGuidedScene(lesson,player.state,{showTools:true});
 player.seek(15);
 player.next(true);
 finish();
 assert.equal(renderGuidedScene(lesson,player.state,{showTools:true}),snap16,'Xem lại bước không tạo đối tượng trùng');
 player.reset();
 assert.equal(player.state.cursor,0);
});
