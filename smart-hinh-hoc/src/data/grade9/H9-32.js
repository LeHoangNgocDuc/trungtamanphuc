import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_29,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-32 – Vẽ tứ giác nội tiếp đường tròn và kiểm chứng tổng hai góc đối bằng 180°. */
export function createH932Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-32: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const A=polar(O,R,-(145*Math.PI)/180);
 const B=polar(O,R,-(38*Math.PI)/180);
 const C=polar(O,R,(28*Math.PI)/180);
 const D=polar(O,R,(132*Math.PI)/180);

 const angA=angleBetweenRaysDeg(A,D,B),angB=angleBetweenRaysDeg(B,A,C);
 const angC=angleBetweenRaysDeg(C,B,D),angD=angleBetweenRaysDeg(D,C,A);
 const onCircle=[A,B,C,D].every(p=>Math.abs(dist(O,p)-R)<1e-6);
 const sumAC=angA+angC,sumBD=angB+angD;
 const oppOk=Math.abs(sumAC-180)<1e-5&&Math.abs(sumBD-180)<1e-5;
 const verified=onCircle&&oppOk;
 const proof={rCm,angA,angB,angC,angD,sumAC,sumBD,onCircle,oppOk,verified};

 const checkItems=[
  `Cả bốn đỉnh A, B, C, D cùng nằm trên đường tròn (O; ${fmtCm(rCm)} cm).`,
  `Tổng số đo cặp góc đối thứ nhất: ∠A + ∠C = ${angA.toFixed(1)}° + ${angC.toFixed(1)}° = 180°.`,
  `Tổng số đo cặp góc đối thứ hai: ∠B + ∠D = ${angB.toFixed(1)}° + ${angD.toFixed(1)}° = 180°.`
 ];

 return {
  id:'H9-32',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tứ giác nội tiếp đường tròn',sidebarTitle:'Tứ giác nội tiếp đường tròn',
  subtitle:`Lấy 4 điểm A, B, C, D liên tiếp trên (O; ${fmtCm(rCm)} cm), nối tứ giác ABCD và kiểm chứng tổng hai góc đối bằng 180°`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm). Lấy bốn điểm A, B, C, D phân biệt theo thứ tự trên đường tròn, nối thành tứ giác ABCD và kiểm chứng tổng các cặp góc đối.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH9_29,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,angA,angB,angC,angD,sumAC,sumBD},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy 4 điểm A, B, C, D theo thứ tự trên đường tròn','Chấm điểm A ở góc phần tư trên–trái.','Bốn đỉnh của tứ giác nội tiếp phải cùng nằm trên đường tròn.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',650,null,'','Chấm đỉnh A trên đường tròn.'),
   step('Chấm đỉnh B','Chấm điểm B ở phần trên–phải theo chiều kim đồng hồ.','Không chọn hai điểm trùng nhau.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',650,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm điểm C ở phần dưới–phải trên đường tròn.','Các điểm lấy nối tiếp vòng quanh đường tròn để bốn cạnh không tự cắt nhau.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',650,null,'','Chấm đỉnh C.'),
   step('Chấm đỉnh D','Chấm điểm D ở phần dưới–trái trên đường tròn.','Bây giờ nối 4 cạnh của tứ giác ABCD.',{type:'point',p:D,name:'D',smoothTouch:true,focusPoints:[D]},'pencil',650,null,'','Chấm đỉnh D.'),
   step('Nối bốn cạnh AB, BC, CD, DA của tứ giác nội tiếp','Đặt thước nối cạnh AB.','Cạnh AB là một dây cung.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.4},'ruler',900,null,'','Nối cạnh A B.'),
   step('Nối cạnh BC','Đặt thước nối B với C.','Cạnh thứ hai BC.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#0c7866',width:3.4},'ruler',900,null,'','Nối cạnh B C.'),
   step('Nối cạnh CD','Đặt thước nối C với D.','Cạnh thứ ba CD.',{type:'line',a:C,b:D,rulerSpan:[C,D],color:'#0c7866',width:3.4},'ruler',900,null,'','Nối cạnh C D.'),
   step('Nối cạnh DA khép kín tứ giác nội tiếp ABCD','Đặt thước nối D với A hoàn chỉnh tứ giác nội tiếp ABCD.','(O; R) là đường tròn ngoại tiếp tứ giác ABCD.',{type:'line',a:D,b:A,rulerSpan:[D,A],color:'#0c7866',width:3.4},'ruler',900,null,'','Nối cạnh D A khép kín tứ giác nội tiếp.'),
   step('Đánh dấu cặp góc đối ∠A và ∠C','Vẽ cung góc tại đỉnh A và đỉnh C để đối chiếu: hai góc cùng chắn hai cung bù nhau nên tổng bằng 180°.','∠A + ∠C = 1/2 sđ(cung BCD + cung DAB) = 180°.',{type:'angleMark',vertex:A,start:Math.atan2(B[1]-A[1],B[0]-A[0]),end:Math.atan2(D[1]-A[1],D[0]-A[0]),radius:32,tickCount:1,focusPoints:[A]},'pencil',850,null,'','Đánh dấu góc đỉnh A.'),
   step('Đánh dấu góc đối đỉnh C','Vẽ cung góc đối diện tại đỉnh C.','Tương tự ∠B + ∠D = 180°.',{type:'angleMark',vertex:C,start:Math.atan2(D[1]-C[1],D[0]-C[0]),end:Math.atan2(B[1]-C[1],B[0]-C[0]),radius:32,tickCount:1,focusPoints:[C]},'pencil',850,null,'','Đánh dấu góc đỉnh C.'),
   step('Kiểm tra và kết luận',`ABCD nội tiếp (O; ${fmtCm(rCm)} cm) ⇒ ∠A + ∠C = ${sumAC.toFixed(0)}° và ∠B + ∠D = ${sumBD.toFixed(0)}°.`,'Bốn đỉnh đều cách O một khoảng R; hai góc đối của tứ giác nội tiếp luôn bù nhau (tổng 180°).',{type:'finishSummary',conclusion:'Tứ giác ABCD nội tiếp (O) ⇒ ∠A + ∠C = ∠B + ∠D = 180°',items:[`OA = OB = OC = OD = ${fmtCm(rCm)} cm`,`∠A + ∠C = ${angA.toFixed(1)}° + ${angC.toFixed(1)}° = 180°`,`∠B + ∠D = ${angB.toFixed(1)}° + ${angD.toFixed(1)}° = 180°`]},'none',1300,null,'Đạt nếu OA = OB = OC = OD = R và tổng hai góc đối bằng 180°.','Hoàn thành bài vẽ tứ giác nội tiếp đường tròn.')
  ]
 };
}
