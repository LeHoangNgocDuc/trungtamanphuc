import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 pointLineDistance,
 tangentLineAtPoint,
 lineCircleIntersections
} from '../../core/geometry.js';
import {
 CH5,
 SRC_CH5_16,
 NOTE_PRACTICE,
 fmtCm,
 step,
 circleDrawSteps,
 tangentAtPointSteps
} from './_helpers.js';

/** H9-16 – Dựng tiếp tuyến tại một điểm T thuộc đường tròn (O; R) bằng ê-ke vuông góc bán kính. */
export function createH916Lesson({rCm=2.9,angleDeg=-35}={}){
 if(!(rCm>1.2&&rCm<=4.0))throw new Error('H9-16: Bán kính phải nằm trong (1,2; 4,0] cm.');
 const O=[440,295],R=rCm*SVG_UNITS_PER_CM,rad=(angleDeg*Math.PI)/180;
 const T=polar(O,R,rad);
 const {p0,p1,uRad,uTan}=tangentLineAtPoint(O,T,175);
 const perpDot=Math.abs(dot2(uRad,unitVector(p0,p1)));
 const dCenter=pointLineDistance(O,p0,p1);
 const cuts=lineCircleIntersections(p0,p1,O,R);
 const verified=Math.abs(dist(O,T)-R)<1e-6&&perpDot<1e-7&&Math.abs(dCenter-R)<1e-6&&cuts.length===1;
 const proof={rCm,angleDeg,otCm:dist(O,T)/SVG_UNITS_PER_CM,dCenterCm:dCenter/SVG_UNITS_PER_CM,perpDot,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Tiếp điểm T thuộc đường tròn (O; ${fmtCm(rCm)} cm): OT = R = ${fmtCm(rCm)} cm.`,
  `Tiếp tuyến Δ vuông góc với bán kính OT chính xác tại tiếp điểm T (OT ⊥ Δ).`,
  `Khoảng cách từ tâm O tới đường thẳng Δ bằng R và chỉ có duy nhất 1 giao điểm T.`
 ];

 return {
  id:'H9-16',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng tiếp tuyến tại một điểm thuộc đường tròn bằng vuông góc với bán kính',sidebarTitle:'Dựng tiếp tuyến tại điểm T',
  subtitle:`Kẻ bán kính OT trong (O; ${fmtCm(rCm)} cm), trượt ê-ke dọc theo OT đến T rồi kẻ đường thẳng vuông góc với OT`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm) và một điểm T nằm trên đường tròn. Hãy dựng tiếp tuyến của đường tròn (O) tại điểm T bằng thước thẳng và ê-ke.`,
  parameters:{rCm,angleDeg},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,T,p0,p1,R},proof,validation:proof,
  measure:{rCm,otCm:proof.otCm,dCenterCm:proof.dCenterCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy tiếp điểm T trên đường tròn','Chấm một điểm T nằm chính xác trên đường tròn (O).','Nếu T không nằm trên đường tròn thì đường thẳng vuông góc sẽ không tiếp xúc đúng.',{type:'point',p:T,name:'T',smoothTouch:true,focusPoints:[T]},'pencil',800,null,'','Em chấm điểm T nằm trên đường tròn tâm O.'),
   step('Kẻ bán kính OT','Đặt thước qua tâm O và điểm T rồi kẻ bán kính OT.','Cần bán kính OT để làm đường chuẩn áp cạnh góc vuông của ê-ke.',{type:'line',a:O,b:T,rulerSpan:[O,T],result:true,focusPoints:[O,T]},'ruler',1100,null,'','Đặt thước nối tâm O với điểm T thành bán kính O T.'),
   ...tangentAtPointSteps({O,T,tName:'T',oName:'O',p0,p1,side:1,result:true,lineLabel:{p:p0,dx:-6,dy:-14,text:'Δ'}}),
   step('Kiểm tra kết quả tiếp tuyến tại T',`Δ đi qua T và OT ⊥ Δ tại T nên khoảng cách từ tâm O tới Δ đúng bằng R = ${fmtCm(rCm)} cm.`,'Không vẽ đường tiếp xúc bằng cách "ước lượng chạm mép cong" bằng thước thường.',{type:'finishSummary',highlightRightAngle:{vertex:T,u:[-uRad[0],-uRad[1]],v:uTan,size:15},conclusion:'Tiếp tuyến Δ qua T vuông góc bán kính OT (d(O, Δ) = R)',items:[`T ∈ (O; ${fmtCm(rCm)} cm)`,`Trượt ê-ke theo OT đến T`,`OT ⊥ Δ tại T, chỉ 1 giao điểm`]},'none',1300,null,'Đạt nếu T thuộc (O; R), OT ⊥ Δ tại T và d(O, Δ) = R.','Hoàn thành bài dựng tiếp tuyến tại một điểm thuộc đường tròn.')
  ]
 };
}
