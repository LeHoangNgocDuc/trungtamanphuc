import {SVG_UNITS_PER_CM,dist,circleIntersections} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps,tangentAtPointSteps} from './_helpers.js';

/** H9-22 – Vẽ hai đường tròn tiếp xúc trong (d = R - r > 0). */
export function createH922Lesson({rCm=3.2,r2Cm=1.9}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM,d=R-r;
 if(!(rCm>r2Cm&&r2Cm>=0.6&&rCm<=4.0)){
  throw new Error('H9-22: Tiếp xúc trong đòi hỏi R > r > 0 và d = R − r.');
 }
 const O=[450,285],Op=[O[0]+d,O[1]],T=[O[0]+R,O[1]];
 const cuts=circleIntersections(O,R,Op,r);
 const tangentsOk=Math.abs(dist(O,Op)-(R-r))<1e-6&&Math.abs(dist(O,T)-R)<1e-6&&Math.abs(dist(Op,T)-r)<1e-6&&cuts.length===1;
 const proof={rCm,r2Cm,dCm:d/SVG_UNITS_PER_CM,intersectionCount:cuts.length,verified:tangentsOk};

 const checkItems=[
  `Khoảng cách hai tâm đúng bằng hiệu hai bán kính: OO' = d = R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm.`,
  `Điểm O' nằm giữa O và tiếp điểm chung T (OT = R, O'T = r).`,
  `Hai đường tròn có 1 điểm chung T và chung tiếp tuyến vuông góc đường nối tâm OO' tại T.`
 ];

 return {
  id:'H9-22',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn tiếp xúc trong',sidebarTitle:'Hai đường tròn tiếp xúc trong',
  subtitle:`Đặt khoảng cách hai tâm OO' = R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm, quay (O; R) và (O'; r) chạm nhau tại tiếp điểm T`,
  problem:`Cho R = ${fmtCm(rCm)} cm > r = ${fmtCm(r2Cm)} cm. Vẽ hai đường tròn (O; R) và (O'; r) tiếp xúc trong nhau; xác định tiếp điểm T và vẽ tiếp tuyến chung tại T.`,
  parameters:{rCm,r2Cm},tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,Op,T,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm:proof.dCm,intersections:1},
  steps:[
   step(`Chấm tâm O và tâm O' cách nhau OO' = R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm`,`Chấm tâm O trên lưới ô vở cho đường tròn lớn.`,'Đặt O lệch nhẹ sang trái để đủ chỗ cho đường tròn bán kính lớn R.',{type:'point',p:O,name:'O',smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Chấm tâm O của đường tròn lớn.'),
   step(`Kẻ đoạn nối tâm OO' = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm`,`Đặt thước kẻ đoạn nằm ngang từ O sang phải dài đúng R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm.`,'Tia OO\' kéo dài qua O\' đúng một khoảng r sẽ chạm đường tròn ngoài tại T.',{type:'line',a:O,b:T,rulerSpan:[O,T],aux:true,focusPoints:[O,Op,T]},'ruler',1100,null,'',`Kẻ tia từ O đi qua O phẩy có đoạn nối tâm dài R trừ r bằng ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} xăng-ti-mét.`),
   step(`Đánh dấu tâm O' của đường tròn nhỏ`,`Chấm tâm O' cách O đúng bằng R − r.`,'O\' nằm bên trong đường tròn lớn (O).',{type:'point',p:Op,name:"O'",smoothTouch:true,focusPoints:[Op]},'pencil',750,null,'','Đánh dấu tâm O phẩy.'),
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,includeCenterPoint:false,aux:false,result:true}),
   ...circleDrawSteps({center:Op,radius:r,centerName:"O'",rLabel:`${fmtCm(r2Cm)} cm`,includeCenterPoint:false,aux:false,result:true,startAngle:0,fromPoint:[Op[0]+60,Op[1]-80]}),
   step('Đánh dấu tiếp điểm chung T trên tia OO\'','Chấm tiếp điểm duy nhất T ở bên phải nơi hai đường tròn chạm nhau.','O\' nằm giữa O và T vì OT = OO\' + O\'T = (R − r) + r = R.',{type:'point',p:T,name:'T',smoothTouch:true,color:'#c04b14',focusPoints:[T]},'pencil',850,null,'','Chấm tiếp điểm chung T.'),
   ...tangentAtPointSteps({O,T,tName:'T',oName:'O',p0:[T[0],T[1]-140],p1:[T[0],T[1]+140],side:1,result:false,lineLabel:{p:[T[0],T[1]-140],dx:10,dy:-8,text:'Δ'}}),
   step('Kiểm tra và kết luận',`OO' = R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm ⇒ hai đường tròn tiếp xúc trong tại T trên tia OO'.`,'Phân biệt: tiếp xúc ngoài thì T nằm giữa O và O\' (d = R + r); tiếp xúc trong thì O\' nằm giữa O và T (d = R − r).',{type:'finishSummary',conclusion:`OO' = R − r ⇒ tiếp xúc trong tại T (O' nằm giữa O và T)`,items:[`d = R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm`,'Số giao điểm: 1 (tiếp điểm T)','Tiếp tuyến chung Δ ⊥ OT tại T']},'none',1300,null,'Đạt nếu OO\' = R − r, OT = R, O\'T = r và chỉ có 1 giao điểm T.','Hoàn thành bài vẽ hai đường tròn tiếp xúc trong.')
  ]
 };
}
