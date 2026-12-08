import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_27,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-26 – Vẽ các góc nội tiếp cùng chắn một cung và chứng minh bằng nhau. */
export function createH926Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-26: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,290],R=rCm*SVG_UNITS_PER_CM;
 const aStart=(40*Math.PI)/180,aEnd=(140*Math.PI)/180; // Cung nhỏ 100° ở đáy
 const B=polar(O,R,aStart),A=polar(O,R,aEnd);
 const C=polar(O,R,-(120*Math.PI)/180),D=polar(O,R,-(50*Math.PI)/180);
 const angC=angleBetweenRaysDeg(C,A,B),angD=angleBetweenRaysDeg(D,A,B);
 const equalAngles=Math.abs(angC-angD)<1e-5;
 const onCircle=[A,B,C,D].every(p=>Math.abs(dist(O,p)-R)<1e-6);
 const verified=equalAngles&&onCircle&&Math.abs(angC-50)<1e-5;
 const proof={rCm,angC,angD,arcDeg:100,equalAngles,onCircle,verified};

 const checkItems=[
  `Hai góc nội tiếp ∠ACB và ∠ADB cùng nằm trên (O; ${fmtCm(rCm)} cm) và cùng chắn cung nhỏ AB (100°).`,
  `Đo và tính được ∠ACB = ∠ADB = 50° = 1/2 sđ(cung AB).`,
  'Hệ quả quan trọng: các góc nội tiếp cùng chắn một cung thì bằng nhau.'
 ];

 return {
  id:'H9-26',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ các góc nội tiếp cùng chắn một cung',sidebarTitle:'Góc nội tiếp cùng chắn 1 cung',
  subtitle:`Lấy hai đỉnh C, D khác nhau trên cung lớn AB của (O; ${fmtCm(rCm)} cm), nối CA, CB và DA, DB để kiểm chứng ∠ACB = ∠ADB`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm) và cung nhỏ AB có số đo 100°. Lấy hai điểm phân biệt C, D cùng nằm trên cung lớn AB. Vẽ ∠ACB, ∠ADB và kiểm chứng ∠ACB = ∠ADB.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH9_27,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,angC,angD,arcDeg:100},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy hai điểm A, B xác định cung nhỏ AB ở phía dưới','Chấm hai điểm A (trái–dưới) và B (phải–dưới) trên đường tròn (O).','Cung nhỏ AB ở phía dưới là cung bị chắn chung.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A trên đường tròn.'),
   step('Chấm điểm B và tô nổi cung chung AB','Chấm điểm B ở bên phải–dưới trên đường tròn.','Cùng xét hai góc chắn chung cung nhỏ AB này.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B trên đường tròn.'),
   step('Tô đậm cung bị chắn chung AB','Dùng nét màu cam tô cung nhỏ AB ở phía dưới đường tròn.','Số đo cung AB = 100°.',{type:'arc',center:O,radius:R,start:aStart,end:aEnd,color:'#c04b14',width:5,focusPoints:[A,B]},'pencil',1050,null,'','Tô nổi cung nhỏ A B.'),
   step('Lấy hai đỉnh C và D trên cung lớn AB','Chấm điểm C (bên trái phía trên) trên cung lớn AB.','C và D ở cùng phía trên đường tròn.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',700,null,'','Chấm đỉnh C trên cung lớn.'),
   step('Chấm đỉnh thứ hai D trên cung lớn AB','Chấm điểm D (bên phải phía trên) cách biệt với C.','Cả hai góc ở C và D sẽ cùng hướng xuống dây AB.',{type:'point',p:D,name:'D',smoothTouch:true,focusPoints:[D]},'pencil',700,null,'','Chấm đỉnh D trên cung lớn.'),
   step('Vẽ góc nội tiếp thứ nhất ∠ACB','Nối dây cung CA và CB bằng màu xanh lục.','∠ACB chắn cung AB.',{type:'line',a:C,b:A,rulerSpan:[C,A],color:'#0c7866',width:3.2},'ruler',900,null,'','Nối C với A.'),
   step('Nối dây cung CB','Đặt thước nối C với B hoàn thành ∠ACB.','Số đo ∠ACB = 1/2 sđ(AB).',{type:'line',a:C,b:B,rulerSpan:[C,B],color:'#0c7866',width:3.2},'ruler',900,null,'','Nối C với B.'),
   step('Vẽ góc nội tiếp thứ hai ∠ADB','Nối dây cung DA và DB bằng màu xanh dương.','∠ADB cũng chắn đúng cung AB.',{type:'line',a:D,b:A,rulerSpan:[D,A],color:'#155fa0',width:3.2},'ruler',900,null,'','Nối D với A.'),
   step('Nối dây cung DB','Đặt thước nối D với B hoàn thành ∠ADB.','Hai góc cùng chắn một cung nên bằng nhau.',{type:'line',a:D,b:B,rulerSpan:[D,B],color:'#155fa0',width:3.2},'ruler',900,null,'','Nối D với B.'),
   step('Đánh dấu hai góc nội tiếp bằng nhau tại C và D','Vẽ hai cung góc bằng nhau (cùng 1 gạch) tại C và D.','Cả ∠ACB và ∠ADB đều bằng 50°.',{type:'angleMark',vertex:C,start:Math.atan2(B[1]-C[1],B[0]-C[0]),end:Math.atan2(A[1]-C[1],A[0]-C[0]),radius:36,tickCount:1,focusPoints:[C]},'pencil',800,null,'','Đánh dấu góc C.'),
   step('Đánh dấu góc nội tiếp thứ hai tại D','Vẽ cung góc 1 gạch tại D thể hiện ∠ADB = ∠ACB.','Hai đỉnh ở cùng một phía đối với AB.',{type:'angleMark',vertex:D,start:Math.atan2(B[1]-D[1],B[0]-D[0]),end:Math.atan2(A[1]-D[1],A[0]-D[0]),radius:36,tickCount:1,focusPoints:[D]},'pencil',800,null,'','Đánh dấu góc D bằng góc C.'),
   step('Kiểm tra và kết luận',`∠ACB = ∠ADB = ${angC.toFixed(1)}° = 1/2 sđ(AB) ⇒ các góc nội tiếp cùng chắn một cung thì bằng nhau.`,'Lưu ý: nếu hai đỉnh nằm về hai phía khác nhau của dây AB thì tổng hai góc bằng 180°, không bằng nhau (trừ góc 90°).',{type:'finishSummary',conclusion:`∠ACB = ∠ADB = ${angC.toFixed(1)}° (cùng chắn cung nhỏ AB)`,items:[`C, D cùng thuộc cung lớn AB`,`Cung chung AB = 100°`,`∠ACB = ∠ADB = ${angC.toFixed(1)}°`]},'none',1300,null,'Đạt nếu C, D cùng nằm trên một cung và ∠ACB = ∠ADB = 1/2 sđ(cung AB).','Hoàn thành bài hai góc nội tiếp cùng chắn một cung.')
  ]
 };
}
