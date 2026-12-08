import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 unitVector,
 circleIntersections,
 lineIntersection
} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-21 – Vẽ hai đường tròn cắt nhau tại hai điểm (|R - r| < d < R + r). */
export function createH921Lesson({rCm=2.8,r2Cm=2.2,dCm=3.8}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM,d=dCm*SVG_UNITS_PER_CM;
 if(!(rCm>=1.0&&r2Cm>=1.0&&dCm>Math.abs(rCm-r2Cm)+1e-4&&dCm<rCm+r2Cm-1e-4)){
  throw new Error('H9-21: Hai đường tròn cắt nhau đòi hỏi |R − r| < d < R + r.');
 }
 const O=[480-d/2,285],Op=[480+d/2,285];
 const cuts=circleIntersections(O,R,Op,r);
 if(cuts.length!==2)throw new Error('H9-21: Không tìm được đúng hai giao điểm.');
 const [A,B]=[...cuts].sort((u,v)=>u[1]-v[1]);
 const H=lineIntersection(O,Op,A,B);
 const perpDot=Math.abs(dot2(unitVector(O,Op),unitVector(A,B)));
 const equalHalf=Math.abs(dist(A,H)-dist(H,B))<1e-5;
 const symO=Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(Op,A)-r)<1e-6;
 const verified=perpDot<1e-7&&equalHalf&&symO&&cuts.length===2;
 const proof={rCm,r2Cm,dCm,abCm:dist(A,B)/SVG_UNITS_PER_CM,perpDot,equalHalf,intersectionCount:2,verified};

 const checkItems=[
  `|R − r| = ${fmtCm(Number(Math.abs(rCm-r2Cm).toFixed(2)))} cm < OO' = ${fmtCm(dCm)} cm < R + r = ${fmtCm(Number((rCm+r2Cm).toFixed(2)))} cm.`,
  `Hai đường tròn cắt nhau tại 2 điểm phân biệt A và B.`,
  `Đường nối tâm OO' là đường trung trực của dây chung AB (OO' ⊥ AB tại trung điểm H).`
 ];

 return {
  id:'H9-21',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn cắt nhau tại hai điểm',sidebarTitle:'Hai đường tròn cắt nhau',
  subtitle:`Đặt OO' = ${fmtCm(dCm)} cm thỏa |R − r| < OO' < R + r, quay (O; ${fmtCm(rCm)} cm) và (O'; ${fmtCm(r2Cm)} cm) cắt nhau tại A, B`,
  problem:`Cho R = ${fmtCm(rCm)} cm, r = ${fmtCm(r2Cm)} cm và OO' = ${fmtCm(dCm)} cm. Vẽ hai đường tròn (O; R) và (O'; r) cắt nhau tại A, B; kiểm chứng OO' ⊥ AB tại trung điểm H.`,
  parameters:{rCm,r2Cm,dCm},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,Op,A,B,H,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm,abCm:proof.abCm,intersections:2},
  steps:[
   step(`Chấm hai tâm O, O' cách nhau OO' = ${fmtCm(dCm)} cm`,`Chấm tâm O ở bên trái trên lưới ô vở.`,'Điều kiện cắt nhau: |R − r| < d < R + r.',{type:'point',p:O,name:'O',smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Chấm tâm O ở bên trái.'),
   step(`Kẻ đoạn nối tâm OO' = ${fmtCm(dCm)} cm`,`Đặt thước kẻ đoạn nằm ngang OO' dài ${fmtCm(dCm)} cm.`,'Đường nối tâm OO\' là trục đối xứng của cả hình gồm hai đường tròn.',{type:'line',a:O,b:Op,rulerSpan:[O,Op],color:'#155fa0',width:2.8,focusPoints:[O,Op]},'ruler',1100,null,'',`Kẻ đoạn nối tâm O O phẩy dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step(`Đánh dấu tâm O'`,`Chấm điểm O' ở đầu mút bên phải.`,'Khoảng cách OO\' nhỏ hơn tổng R + r nhưng lớn hơn |R − r|.',{type:'point',p:Op,name:"O'",smoothTouch:true,focusPoints:[Op]},'pencil',750,null,'','Đánh dấu tâm O phẩy ở bên phải.'),
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,includeCenterPoint:false,aux:false,result:true}),
   ...circleDrawSteps({center:Op,radius:r,centerName:"O'",rLabel:`${fmtCm(r2Cm)} cm`,includeCenterPoint:false,aux:false,result:true,fromPoint:[Op[0]+60,Op[1]-80]}),
   step('Đánh dấu hai giao điểm A và B của hai đường tròn','Chấm giao điểm phía trên A của hai đường tròn.','OA = R, O\'A = r.',{type:'point',p:A,name:'A',smoothTouch:true,color:'#c04b14',focusPoints:[A]},'pencil',750,null,'','Đánh dấu giao điểm phía trên A.'),
   step('Chấm giao điểm phía dưới B','Chấm giao điểm thứ hai B phía dưới đoạn OO\'.','A và B đối xứng nhau qua đường thẳng nối tâm OO\'.',{type:'point',p:B,name:'B',smoothTouch:true,color:'#c04b14',focusPoints:[B]},'pencil',750,null,'','Đánh dấu giao điểm phía dưới B.'),
   step('Kẻ dây chung AB cắt OO\' tại H','Đặt thước qua hai giao điểm A và B rồi kẻ dây cung chung AB cắt OO\' tại H.','OO\' vuông góc AB tại trung điểm H của AB.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.4,focusPoints:[A,B,H]},'ruler',1100,null,'','Đặt thước kẻ dây chung A B.'),
   step('Chấm H và đánh dấu góc vuông, hai nửa bằng nhau','Chấm giao điểm H và ký hiệu góc vuông tại H.','Vì OA = OB và O\'A = O\'B nên OO\' là đường trung trực của AB.',{type:'point',p:H,name:'H',aux:true,smoothTouch:true,focusPoints:[H]},'pencil',700,null,'','Đánh dấu giao điểm H.'),
   step('Đánh dấu góc vuông tại H và HA = HB','Vẽ ký hiệu góc vuông tại H.','OO\' ⊥ AB tại H.',{type:'rightAngle',vertex:H,u:[-1,0],v:[0,-1],size:13,focusPoints:[H]},'pencil',750,null,'','Đánh dấu góc vuông tại H.'),
   step('Ký hiệu HA = HB','Gạch ký hiệu bằng nhau trên đoạn HA và HB.','H là trung điểm của dây chung AB.',{type:'ticks',pairs:[{a:A,b:H,count:1},{a:H,b:B,count:1}],count:1,focusPoints:[H]},'pencil',800,null,'','Đánh dấu H A bằng H B.'),
   step('Kiểm tra và kết luận',`|R − r| < OO' < R + r ⇒ hai đường tròn cắt nhau tại A, B và OO' là đường trung trực của AB.`,'Nhớ cặp công thức đối xứng: hai giao điểm ⇔ |R − r| < d < R + r.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[-1,0],v:[0,-1],size:13},conclusion:`Hai đường tròn cắt nhau tại A, B · OO' ⊥ AB tại H (HA = HB)`,items:[`|R − r| < d < R + r`,'Số giao điểm: 2 (A và B)','OO\' là trung trực dây chung AB']},'none',1300,null,'Đạt nếu |R − r| < d < R + r, 2 giao điểm A, B và OO\' ⊥ AB tại trung điểm H.','Hoàn thành bài vẽ hai đường tròn cắt nhau tại hai điểm.')
  ]
 };
}
