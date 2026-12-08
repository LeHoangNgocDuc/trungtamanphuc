import {SVG_UNITS_PER_CM,dist,polar} from '../../core/geometry.js';
import {CH5,SRC_CH5_13,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-06 – Vẽ và phân biệt bán kính, đường kính, dây cung. */
export function createH906Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-06: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const A=[O[0]-R,O[1]],B=[O[0]+R,O[1]]; // Đường kính AB nằm ngang
 const C=polar(O,R,-(125*Math.PI)/180); // Bán kính OC
 const D=polar(O,R,-(42*Math.PI)/180),E=polar(O,R,(32*Math.PI)/180); // Dây cung DE không qua tâm

 const lenAB=dist(A,B),lenOC=dist(O,C),lenDE=dist(D,E);
 const midO=[(A[0]+B[0])/2,(A[1]+B[1])/2];
 const verified=Math.abs(lenAB-2*R)<1e-6&&Math.abs(lenOC-R)<1e-6&&lenDE<lenAB&&dist(midO,O)<1e-6;
 const proof={rCm,abCm:lenAB/SVG_UNITS_PER_CM,ocCm:lenOC/SVG_UNITS_PER_CM,deCm:lenDE/SVG_UNITS_PER_CM,verified};
 const checkItems=[
  `Bán kính OC = R = ${fmtCm(rCm)} cm (nối tâm O với điểm C trên đường tròn).`,
  `Đường kính AB = 2R = ${fmtCm(2*rCm)} cm (dây đi qua tâm O, là dây lớn nhất).`,
  `Dây cung DE ≈ ${(lenDE/SVG_UNITS_PER_CM).toFixed(1)} cm < AB (nối hai điểm trên đường tròn không qua O).`
 ];

 return {
  id:'H9-06',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ và phân biệt bán kính, đường kính, dây cung',sidebarTitle:'Bán kính, đường kính, dây cung',
  subtitle:`Trên đường tròn (O; ${fmtCm(rCm)} cm), vẽ đường kính AB, bán kính OC và dây cung DE`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm). Vẽ một đường kính AB, một bán kính OC và một dây cung DE không đi qua tâm O; so sánh độ dài dây DE và đường kính AB.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_13,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,E,R},proof,validation:proof,
  measure:{rCm,diamCm:2*rCm,chordCm:proof.deCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy hai điểm A, B đối xứng nhau qua tâm O để vẽ đường kính','Chấm điểm A bên trái đường tròn, sau đó đặt thước qua A và O cắt đường tròn tại B.','Đường kính bắt buộc phải đi qua tâm O.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm điểm A trên đường tròn để vẽ đường kính.'),
   step('Kẻ đường kính AB đi qua tâm O','Đặt thước qua A và O, kéo thẳng sang phía đối diện cắt đường tròn tại B.','Đường kính AB có độ dài bằng 2 lần bán kính.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#155fa0',width:4.2,focusPoints:[A,O,B]},'ruler',1200,null,'','Đặt thước đi qua A và tâm O, kẻ đường kính A B.'),
   step('Đánh dấu đầu mút B của đường kính','Chấm giao điểm B của đường thẳng qua AO với đường tròn.','O là trung điểm của đường kính AB.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',750,null,'','Em đánh dấu điểm B.'),
   step('Lấy điểm C trên cung phía trên để vẽ bán kính OC','Chấm điểm C thuộc phần cung phía trên đường tròn.','Bán kính chỉ nối từ tâm O đến một điểm trên đường tròn.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',750,null,'','Chấm điểm C trên đường tròn.'),
   step('Kẻ bán kính OC','Đặt thước nối từ tâm O đến điểm C vừa chấm.','Mọi bán kính của cùng một đường tròn đều bằng nhau (OC = OA = OB).',{type:'line',a:O,b:C,rulerSpan:[O,C],color:'#0c7866',width:4,focusPoints:[O,C]},'ruler',1050,null,'','Đặt thước nối O với C tạo bán kính O C.'),
   step('Lấy hai điểm D và E trên đường tròn để vẽ dây cung','Chấm điểm D ở góc phần tư trên–phải trên đường tròn.','Dây cung nối hai điểm bất kì nằm trên đường tròn.',{type:'point',p:D,name:'D',smoothTouch:true,focusPoints:[D]},'pencil',750,null,'','Chấm hai điểm D và E trên đường tròn.'),
   step('Chấm điểm E không đối tâm với D','Chấm điểm E phía dưới đường kính AB sao cho đoạn DE không đi qua O.','Đường kính cũng là một dây cung (dây lớn nhất).',{type:'point',p:E,name:'E',smoothTouch:true,focusPoints:[E]},'pencil',750,null,'','Em chấm điểm E trên đường tròn.'),
   step('Kẻ dây cung DE','Đặt thước nối D và E tạo thành dây cung DE (không qua tâm O).','Quan sát trực quan thấy dây DE ngắn hơn đường kính AB.',{type:'line',a:D,b:E,rulerSpan:[D,E],color:'#c04b14',width:4,focusPoints:[D,E]},'ruler',1100,null,'','Đặt thước nối D với E tạo dây cung D E.'),
   step('Nhấn mạnh kết luận và so sánh độ dài',`Đường kính AB = ${fmtCm(2*rCm)} cm đi qua O; bán kính OC = ${fmtCm(rCm)} cm; dây DE ≈ ${(lenDE/SVG_UNITS_PER_CM).toFixed(1)} cm < AB.`,'Trong một đường tròn, đường kính là dây cung có độ dài lớn nhất.',{type:'finishSummary',highlightSegments:[{a:A,b:B}],conclusion:`Đường kính AB = 2R là dây lớn nhất · Bán kính OC = R · Dây DE < AB`,items:[`Bán kính OC = ${fmtCm(rCm)} cm`,`Đường kính AB = ${fmtCm(2*rCm)} cm (qua O)`,`Dây DE ≈ ${(lenDE/SVG_UNITS_PER_CM).toFixed(1)} cm ≤ AB`]},'none',1300,null,'Đạt nếu OA = OB = OC = R, AB qua O và DE không qua O nên DE < AB.','Hoàn thành bài phân biệt bán kính, đường kính và dây cung.')
  ]
 };
}
