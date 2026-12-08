import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_27,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-25 – Vẽ góc nội tiếp chắn một cung đường tròn và so sánh với góc ở tâm. */
export function createH925Lesson({rCm=3.2,centralDeg=110}={}){
 if(!(rCm>1.5&&rCm<=4.2&&centralDeg>30&&centralDeg<170))throw new Error('H9-25: Bán kính ∈ (1,5; 4,2] cm và số đo cung bị chắn ∈ (30°; 170°).');
 const O=[480,290],R=rCm*SVG_UNITS_PER_CM;
 const aStart=(90-centralDeg/2)*Math.PI/180; // Phải dưới
 const aEnd=(90+centralDeg/2)*Math.PI/180; // Trái dưới
 const B=polar(O,R,aStart),A=polar(O,R,aEnd);
 const C=polar(O,R,-(70*Math.PI)/180); // Đỉnh trên cung lớn

 const angC=angleBetweenRaysDeg(C,A,B);
 const angO=angleBetweenRaysDeg(O,A,B);
 const ratioOk=Math.abs(angC*2-angO)<1e-5;
 const onCircle=Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(O,B)-R)<1e-6&&Math.abs(dist(O,C)-R)<1e-6;
 const verified=ratioOk&&onCircle;
 const proof={rCm,centralDeg:angO,inscribedDeg:angC,ratioOk,onCircle,verified};

 const checkItems=[
  `Ba điểm A, B, C nằm trên đường tròn (O; ${fmtCm(rCm)} cm) với C nằm bên ngoài cung nhỏ AB.`,
  `Góc ở tâm ∠AOB = ${angO.toFixed(1)}°, góc nội tiếp ∠ACB = ${angC.toFixed(1)}°.`,
  `Định lí góc nội tiếp: số đo góc nội tiếp bằng nửa số đo cung bị chắn (∠ACB = 1/2 ∠AOB).`
 ];

 return {
  id:'H9-25',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ góc nội tiếp chắn một cung đường tròn',sidebarTitle:'Vẽ góc nội tiếp',
  subtitle:`Trên (O; ${fmtCm(rCm)} cm), lấy cung nhỏ AB (${centralDeg}°) và đỉnh C thuộc cung lớn, nối CA, CB và đối chiếu ∠ACB = 1/2 ∠AOB`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm), lấy hai điểm A, B trên đường tròn tạo góc ở tâm ∠AOB = ${centralDeg}° và lấy điểm C trên cung lớn AB. Vẽ góc nội tiếp ∠ACB chắn cung nhỏ AB và kiểm chứng ∠ACB = 1/2 ∠AOB.`,
  parameters:{rCm,centralDeg},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH9_27,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,R},proof,validation:proof,
  measure:{rCm,centralDeg:angO,inscribedDeg:angC},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm hai điểm A, B tạo cung bị chắn ở phía dưới đường tròn','Chấm điểm A bên trái–dưới và B bên phải–dưới trên đường tròn (O).','Cung nhỏ AB ở phía dưới sẽ đóng vai trò cung bị chắn.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',700,null,'','Chấm điểm A trên đường tròn.'),
   step('Chấm điểm B tạo cung nhỏ AB','Chấm điểm B đối xứng phía bên phải đường tròn.','Khoảng cung nhỏ AB ở phía dưới có số đo bằng ∠AOB.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',700,null,'','Chấm điểm B trên đường tròn.'),
   step('Tô đậm cung bị chắn AB','Dùng màu cam tô rõ cung nhỏ AB ở phía dưới đường tròn.','Mọi góc có đỉnh trên cung lớn AB và hai cạnh qua A, B đều chắn cung AB này.',{type:'arc',center:O,radius:R,start:aStart,end:aEnd,color:'#c04b14',width:5,focusPoints:[A,B]},'pencil',1100,null,'','Tô nổi cung nhỏ A B bị chắn.'),
   step('Chấm đỉnh C thuộc đường tròn (nằm trên cung lớn AB)','Chấm điểm C nằm phía trên đường tròn (O), không trùng A hoặc B.','Đỉnh góc nội tiếp bắt buộc phải nằm trên đường tròn.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',800,null,'','Chấm đỉnh C nằm trên cung lớn A B.'),
   step('Kẻ hai dây cung CA và CB tạo góc nội tiếp ∠ACB','Đặt thước nối C với A thành cạnh thứ nhất của góc nội tiếp.','Hai cạnh của góc nội tiếp chứa hai dây cung xuất phát từ C.',{type:'line',a:C,b:A,rulerSpan:[C,A],color:'#0c7866',width:3.4,focusPoints:[C,A]},'ruler',1050,null,'','Kẻ dây cung C A.'),
   step('Kẻ dây cung CB','Đặt thước nối C với B hoàn chỉnh góc nội tiếp ∠ACB.','∠ACB chắn cung nhỏ AB.',{type:'line',a:C,b:B,rulerSpan:[C,B],color:'#0c7866',width:3.4,focusPoints:[C,B]},'ruler',1050,null,'','Kẻ dây cung C B.'),
   step('Kẻ hai bán kính phụ OA, OB để đối chiếu với góc ở tâm ∠AOB','Kẻ OA và OB bằng nét phụ để so sánh ∠AOB với ∠ACB.','Góc ở tâm đỉnh O (∠AOB) cùng chắn cung AB.',{type:'line',a:O,b:A,rulerSpan:[O,A],aux:true},'ruler',850,null,'','Kẻ bán kính phụ O A.'),
   step('Kẻ bán kính phụ OB','Nối O với B bằng nét phụ.','Ta đối chiếu ∠ACB với 1/2 ∠AOB.',{type:'line',a:O,b:B,rulerSpan:[O,B],aux:true},'ruler',850,null,'','Kẻ bán kính phụ O B.'),
   step('Đánh dấu góc nội tiếp ∠ACB và góc ở tâm ∠AOB','Vẽ ký hiệu cung góc ở đỉnh C và ở tâm O.','∠AOB = 110° ⇒ ∠ACB = 55°.',{type:'angleMark',vertex:C,start:Math.atan2(B[1]-C[1],B[0]-C[0]),end:Math.atan2(A[1]-C[1],A[0]-C[0]),radius:36,tickCount:1,focusPoints:[C]},'pencil',850,null,'','Đánh dấu góc nội tiếp A C B.'),
   step('Đánh dấu cung góc ở tâm ∠AOB','Vẽ ký hiệu góc ở tâm O (2 vạch).','Số đo góc ở tâm gấp đôi góc nội tiếp cùng chắn một cung.',{type:'angleMark',vertex:O,start:aStart,end:aEnd,radius:36,tickCount:2,focusPoints:[O]},'pencil',850,null,'','Đánh dấu góc ở tâm A O B.'),
   step('Kiểm tra và kết luận',`∠ACB = ${angC.toFixed(1)}° = 1/2 ∠AOB (${angO.toFixed(1)}°) = 1/2 sđ(cung AB).`,'Tránh nhầm lẫn: đỉnh góc nội tiếp phải nằm TRÊN đường tròn, không nằm trong hay ngoài đường tròn.',{type:'finishSummary',conclusion:`Góc nội tiếp ∠ACB = ${angC.toFixed(1)}° = 1/2 ∠AOB (${angO.toFixed(1)}°)`,items:[`Đỉnh C ∈ (O), hai dây CA, CB`,`∠AOB = ${angO.toFixed(1)}° (góc ở tâm)`,`∠ACB = ${angC.toFixed(1)}° (góc nội tiếp)`]},'none',1300,null,'Đạt nếu A, B, C thuộc (O) và ∠ACB = 1/2 ∠AOB.','Hoàn thành bài vẽ góc nội tiếp chắn một cung đường tròn.')
  ]
 };
}
