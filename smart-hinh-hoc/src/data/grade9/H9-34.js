import {
 SVG_UNITS_PER_CM,
 dist,
 cross2,
 unitVector,
 lineCircleIntersections,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH9,SRC_CH9_29,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-34 – Vẽ hình thang cân nội tiếp đường tròn bằng hai dây cung song song. */
export function createH934Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-34: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const yTop=O[1]-90,yBot=O[1]+65;
 const topCuts=lineCircleIntersections([200,yTop],[760,yTop],O,R);
 const botCuts=lineCircleIntersections([200,yBot],[760,yBot],O,R);
 if(topCuts.length!==2||botCuts.length!==2)throw new Error('H9-34: Hai đường thẳng song song phải cắt đường tròn tại 4 điểm.');
 const [A,B]=[...topCuts].sort((u,v)=>u[0]-v[0]);
 const [D,C]=[...botCuts].sort((u,v)=>u[0]-v[0]); // Thứ tự đỉnh ABCD theo chiều kim đồng hồ

 const parallelCross=Math.abs(cross2(unitVector(A,B),unitVector(D,C)));
 const ad=dist(A,D),bc=dist(B,C),ac=dist(A,C),bd=dist(B,D);
 const legsEqual=Math.abs(ad-bc)<1e-5;
 const diagEqual=Math.abs(ac-bd)<1e-5;
 const angA=angleBetweenRaysDeg(A,D,B),angC=angleBetweenRaysDeg(C,B,D);
 const opp180=Math.abs(angA+angC-180)<1e-5;
 const verified=parallelCross<1e-7&&legsEqual&&diagEqual&&opp180;
 const proof={rCm,parallelCross,adCm:ad/SVG_UNITS_PER_CM,bcCm:bc/SVG_UNITS_PER_CM,acCm:ac/SVG_UNITS_PER_CM,bdCm:bd/SVG_UNITS_PER_CM,angA,angC,verified};

 const checkItems=[
  'Hai dây đáy AB // DC nằm ngang cùng vuông góc trục đối xứng qua O.',
  `Hai cạnh bên bằng nhau: AD = BC ≈ ${proof.adCm.toFixed(2)} cm; hai đường chéo AC = BD.`,
  `Tổng hai góc đối bằng 180° (∠A + ∠C = 180°): mọi hình thang cân đều nội tiếp đường tròn.`
 ];

 return {
  id:'H9-34',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình thang cân nội tiếp đường tròn',sidebarTitle:'Hình thang cân nội tiếp',
  subtitle:`Kẻ hai dây cung song song AB // DC trong (O; ${fmtCm(rCm)} cm) để tạo hình thang cân ABCD nội tiếp với AD = BC`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Hãy dựng hai dây cung song song AB và DC không qua tâm (khác độ dài) để nối thành hình thang cân nội tiếp ABCD; kiểm chứng AD = BC và ∠A + ∠C = 180°.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH9_29,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,adCm:proof.adCm,bcCm:proof.bcCm,angA,angC},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Kẻ dây cung nằm ngang thứ nhất AB phía trên tâm O','Đặt thước nằm ngang phía trên tâm O kẻ dây cung AB cắt đường tròn tại A và B.','Hai dây song song tạo thành hai đáy của hình thang.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.6,focusPoints:[A,B]},'ruler',1050,null,'','Kẻ dây cung nằm ngang A B phía trên tâm O.'),
   step('Chấm hai đầu mút A và B','Chấm giao điểm A (trái) và B (phải).','AB là đáy nhỏ của hình thang cân.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A.'),
   step('Chấm đỉnh B','Chấm điểm B trên đường tròn.','Dây thứ hai DC sẽ được dựng song song với AB bằng ê-ke và thước.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B.'),
   step('Trượt ê-ke theo thước tựa kẻ dây DC // AB phía dưới O','Đặt thước dọc làm đường ray tựa, áp ê-ke song song với AB và trượt xuống phía dưới tâm O để kẻ dây đáy DC.','Vì DC ∥ AB nên tứ giác ABCD là hình thang nội tiếp đường tròn.',{type:'setSquareSlide',from:A,to:D,along:[180,0],guide:[A,D],side:-1,focusPoints:[D,C]},'setsquare',1200,{kind:'setsquare',at:D,along:[180,0],side:-1},'','Áp ê ke song song với A B và trượt xuống phía dưới tâm O.'),
   step('Kẻ dây đáy lớn DC // AB','Giữ chắc ê-ke và thước tựa, kẻ dây DC nằm ngang phía dưới O.','Cắt đường tròn tại D (trái) và C (phải).',{type:'line',a:D,b:C,withSetSquare:true,setSquareAt:D,along:[180,0],side:-1,color:'#0c7866',width:3.6,focusPoints:[D,C]},'setsquare',1150,null,'','Kẻ dây đáy D C song song với A B.'),
   step('Đánh dấu D, C và nối hai cạnh bên AD, BC','Chấm hai giao điểm D (trái) và C (phải).','Thứ tự đỉnh vòng quanh đường tròn là A, B, C, D.',{type:'point',p:D,name:'D',smoothTouch:true},'pencil',650,null,'','Chấm điểm D.'),
   step('Chấm đỉnh C','Chấm điểm C phía bên phải.','Chuẩn bị nối hai cạnh bên AD và BC.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm điểm C.'),
   step('Nối hai cạnh bên AD và BC','Nối A với D tạo cạnh bên thứ nhất.','Hai cung bị chắn giữa hai dây song song thì bằng nhau nên AD = BC.',{type:'line',a:A,b:D,rulerSpan:[A,D],color:'#0c7866',width:3.6,focusPoints:[A,D]},'ruler',950,null,'','Nối cạnh bên A D.'),
   step('Nối cạnh bên BC','Nối B với C khép kín hình thang cân ABCD.','Mọi hình thang nội tiếp đường tròn bắt buộc phải là hình thang cân.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#0c7866',width:3.6,focusPoints:[B,C]},'ruler',950,null,'','Nối cạnh bên B C khép kín hình thang cân A B C D.'),
   step('Đánh dấu hai đáy song song và hai cạnh bên bằng nhau','Vẽ ký hiệu song song trên hai đáy AB // DC.','Đo góc kiểm chứng ∠A + ∠C = 180°.',{type:'parallelMarks',pairs:[{a:A,b:B,count:1},{a:D,b:C,count:1}],count:1,focusPoints:[A,D]},'pencil',850,null,'','Đánh dấu hai đáy A B và D C song song.'),
   step('Ký hiệu hai cạnh bên AD = BC','Vẽ gạch bằng nhau trên hai cạnh bên AD và BC.','AD = BC vì chắn hai cung bằng nhau.',{type:'ticks',pairs:[{a:A,b:D,count:1},{a:B,b:C,count:1}],count:1,focusPoints:[A,B]},'pencil',850,null,'','Ký hiệu hai cạnh bên A D và B C bằng nhau.'),
   step('Kiểm tra và kết luận',`Hình thang cân ABCD nội tiếp (O; ${fmtCm(rCm)} cm): AB // DC, AD = BC ≈ ${proof.adCm.toFixed(2)} cm, ∠A + ∠C = 180°.`,'Hình thang bất kì KHÔNG phải hình thang cân thì hai đỉnh không thể cùng nằm trên một đường tròn.',{type:'finishSummary',conclusion:'Hình thang cân ABCD nội tiếp (O) · AB // DC, AD = BC',items:[`Hai dây đáy song song AB // DC`,`AD = BC ≈ ${proof.adCm.toFixed(2)} cm`,`∠A + ∠C = ∠B + ∠D = 180°`]},'none',1300,null,'Đạt nếu AB // DC, 4 đỉnh thuộc (O), AD = BC và ∠A + ∠C = 180°.','Hoàn thành bài vẽ hình thang cân nội tiếp đường tròn.')
  ]
 };
}
