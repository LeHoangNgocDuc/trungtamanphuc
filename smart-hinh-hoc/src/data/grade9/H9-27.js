import {SVG_UNITS_PER_CM,dist,polar,dot2,unitVector,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_27,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-27 – Vẽ góc nội tiếp chắn nửa đường tròn (∠ACB = 90°). */
export function createH927Lesson({rCm=3.2,cDeg=-55}={}){
 if(!(rCm>1.5&&rCm<=4.2&&cDeg>-165&&cDeg<-15))throw new Error('H9-27: Cần 1,5 < R ≤ 4,2 cm và C nằm trên nửa đường tròn khác A, B.');
 const O=[480,300],R=rCm*SVG_UNITS_PER_CM;
 const A=[O[0]-R,O[1]],B=[O[0]+R,O[1]];
 const C=polar(O,R,(cDeg*Math.PI)/180);
 const dotACBC=Math.abs(dot2(unitVector(C,A),unitVector(C,B)));
 const angC=angleBetweenRaysDeg(C,A,B);
 const pythErr=Math.abs(dist(C,A)**2+dist(C,B)**2-dist(A,B)**2);
 const verified=dotACBC<1e-6&&Math.abs(angC-90)<1e-5&&pythErr<1e-2;
 const proof={rCm,angC,dotACBC,abCm:dist(A,B)/SVG_UNITS_PER_CM,acCm:dist(C,A)/SVG_UNITS_PER_CM,bcCm:dist(C,B)/SVG_UNITS_PER_CM,verified};

 const checkItems=[
  `AB là đường kính của đường tròn (O; ${fmtCm(rCm)} cm) chắn nửa đường tròn số đo 180°.`,
  `C nằm trên đường tròn (C khác A, B) ⇒ ∠ACB = 1/2 · 180° = 90° (AC ⊥ BC).`,
  `Độ dài các cạnh thỏa Pythagore: AC² + BC² = AB² = ${(2*rCm).toFixed(1)}².`
 ];

 return {
  id:'H9-27',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ góc nội tiếp chắn nửa đường tròn',sidebarTitle:'Góc chắn nửa đường tròn',
  subtitle:`Kẻ đường kính AB của (O; ${fmtCm(rCm)} cm), lấy C ∈ (O) bất kì rồi kiểm chứng bằng ê-ke và tính toán ∠ACB = 90°`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm) và đường kính AB. Lấy một điểm C trên đường tròn (khác A và B), nối CA, CB và chứng tỏ ∠ACB = 90°.`,
  parameters:{rCm,cDeg},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH9_27,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,R},proof,validation:proof,
  measure:{rCm,angC,abCm:proof.abCm,acCm:proof.acCm,bcCm:proof.bcCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Kẻ đường kính AB đi qua tâm O','Đặt thước qua tâm O kẻ đường kính nằm ngang AB.','Đường kính AB chia đường tròn thành hai nửa đường tròn có số đo 180°.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true,focusPoints:[A,O,B]},'ruler',1100,null,'','Kẻ đường kính A B đi qua tâm O.'),
   step('Chấm hai đầu đường kính A và B','Đánh dấu hai điểm A và B trên đường tròn.','Mọi điểm trên nửa đường tròn phía trên đều tạo với AB một góc 90°.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Đánh dấu điểm A.'),
   step('Chấm đầu mút B','Chấm điểm B ở đầu bên phải đường kính.','Bây giờ tô nổi nửa đường tròn phía dưới (hoặc phía trên) bị chắn.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Đánh dấu điểm B.'),
   step('Lấy điểm C bất kì thuộc đường tròn (C ≠ A, B)','Chấm điểm C nằm trên nửa đường tròn phía trên (C không trùng A, B).','Trung tuyến CO = OA = OB = R = AB/2.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',800,null,'','Chấm điểm C trên nửa đường tròn phía trên.'),
   step('Kẻ hai dây cung CA và CB tạo góc nội tiếp ∠ACB','Nối C với A bằng thước thẳng.','∠ACB chắn nửa đường tròn phía dưới AB.',{type:'line',a:C,b:A,rulerSpan:[C,A],color:'#0c7866',width:3.6,focusPoints:[C,A]},'ruler',1000,null,'','Nối C với A.'),
   step('Nối dây cung CB','Đặt thước nối C với B hoàn thành tam giác nội tiếp ABC.','Tia AB nhìn từ C luôn dưới góc vuông.',{type:'line',a:C,b:B,rulerSpan:[C,B],color:'#0c7866',width:3.6,focusPoints:[C,B]},'ruler',1000,null,'','Nối C với B.'),
   step('Áp góc vuông của ê-ke vào đỉnh C để kiểm chứng ∠ACB = 90°','Đặt đỉnh góc vuông ê-ke trùng C và áp cạnh góc vuông dọc theo CA: thấy cạnh kia trùng khít CB!', 'Đây chính là cơ sở của cách dựng hai tiếp tuyến ở bài H9-17.',{type:'setSquarePlace',at:C,along:[A[0]-C[0],A[1]-C[1]],side:1,focusPoints:[C]},'setsquare',1300,{kind:'setsquare',at:C,along:[A[0]-C[0],A[1]-C[1]],side:1},'','Đặt góc vuông ê ke vào đỉnh C, kiểm tra hai cạnh góc vuông trùng khít C A và C B.'),
   step('Nhấc ê-ke và đánh dấu góc vuông tại C','Nhấc ê-ke ra ngoài và vẽ ký hiệu góc vuông ngay tại C.','∠ACB = 90° đúng với mọi vị trí C ≠ A, B trên (O).',{type:'setSquareLift',at:C,along:[A[0]-C[0],A[1]-C[1]],side:1,size:260,toAt:[C[0]+95,C[1]-70]},'setsquare',800,null,'','Nhấc ê ke ra ngoài.'),
   step('Vẽ ký hiệu góc vuông tại C','Vẽ ký hiệu góc vuông 90° ngay tại đỉnh C.','Định lí: góc nội tiếp chắn nửa đường tròn là góc vuông.',{type:'rightAngle',vertex:C,u:unitVector(C,A),v:unitVector(C,B),size:15,focusPoints:[C]},'pencil',900,null,'','Vẽ ký hiệu góc vuông tại đỉnh C.'),
   step('Kiểm tra và kết luận',`AB là đường kính ⇒ góc nội tiếp ∠ACB chắn nửa đường tròn luôn bằng 90° (AC ⊥ BC).`,'Kết quả hai chiều: ∠ACB = 90° ⇔ C nằm trên đường tròn đường kính AB.',{type:'finishSummary',highlightRightAngle:{vertex:C,u:unitVector(C,A),v:unitVector(C,B),size:15},conclusion:'Góc nội tiếp ∠ACB chắn nửa đường tròn đường kính AB luôn bằng 90°',items:[`AB là đường kính (sđ nửa tròn = 180°)`,`∠ACB = 90° (AC ⊥ BC)`,`CO = AB/2 = R = ${fmtCm(rCm)} cm`]},'none',1300,null,'Đạt nếu AB đi qua O, C thuộc (O) và CA ⊥ CB tại C.','Hoàn thành bài góc nội tiếp chắn nửa đường tròn bằng 90 độ.')
  ]
 };
}
