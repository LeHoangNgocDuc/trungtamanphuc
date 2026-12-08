import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH5,SRC_CH5_14,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-09 – Vẽ cung nhỏ, cung lớn giữa hai điểm trên đường tròn. */
export function createH909Lesson({rCm=3.2,minorDeg=110}={}){
 if(!(rCm>1.5&&rCm<=4.2&&minorDeg>20&&minorDeg<180))throw new Error('H9-09: Cung nhỏ phải có số đo trong (20°; 180°) và bán kính thuộc (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const a1=-Math.PI/2-(minorDeg*Math.PI)/360;
 const a2=-Math.PI/2+(minorDeg*Math.PI)/360;
 const A=polar(O,R,a1),B=polar(O,R,a2);
 const M=polar(O,R,-Math.PI/2); // Điểm trên cung nhỏ
 const N=polar(O,R,Math.PI/2); // Điểm trên cung lớn
 const ang=angleBetweenRaysDeg(O,A,B);
 const majorDeg=360-ang;
 const verified=Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(O,B)-R)<1e-6&&Math.abs(ang-minorDeg)<1e-5&&Math.abs(ang+majorDeg-360)<1e-6;
 const proof={rCm,minorDeg:ang,majorDeg,verified};

 const checkItems=[
  `Hai điểm A, B chia đường tròn (O; ${fmtCm(rCm)} cm) thành hai cung: cung nhỏ AmB (${minorDeg}°) và cung lớn AnB (${360-minorDeg}°).`,
  `Số đo cung nhỏ bằng số đo góc ở tâm ∠AOB = ${minorDeg}°.`,
  `Tổng số đo cung nhỏ và cung lớn luôn bằng 360°.`
 ];

 return {
  id:'H9-09',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ cung nhỏ, cung lớn giữa hai điểm trên đường tròn',sidebarTitle:'Cung nhỏ và cung lớn',
  subtitle:`Lấy hai điểm A, B trên (O; ${fmtCm(rCm)} cm) chia đường tròn thành cung nhỏ AmB (${minorDeg}°) và cung lớn AnB (${360-minorDeg}°)`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm) và hai điểm A, B nằm trên đường tròn sao cho ∠AOB = ${minorDeg}°. Xác định và phân biệt cung nhỏ AmB với cung lớn AnB.`,
  parameters:{rCm,minorDeg},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_14,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,M,N,R},proof,validation:proof,
  measure:{rCm,minorDeg:ang,majorDeg},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm hai điểm A và B trên đường tròn','Lấy hai điểm phân biệt A, B nằm trên đường tròn tâm O (không đối xứng qua tâm O).','Nếu A và B đối xứng qua O thì hai cung là hai nửa đường tròn bằng nhau (180°).',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm điểm A trên đường tròn.'),
   step('Chấm điểm B trên đường tròn','Chấm điểm B sao cho hai điểm A, B không tạo thành đường kính.','Đường tròn được chia thành hai phần cung khác độ dài.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',750,null,'','Chấm điểm B trên đường tròn.'),
   step('Nối hai bán kính OA và OB để thấy góc ở tâm','Kẻ bán kính OA và OB để xác định góc ở tâm ∠AOB chắn cung AB.','Số đo cung nhỏ bằng số đo góc ở tâm chắn cung đó.',{type:'line',a:O,b:A,rulerSpan:[O,A],aux:true,focusPoints:[O,A]},'ruler',950,null,'','Nối bán kính O A.'),
   step('Kẻ bán kính OB','Đặt thước nối O với B.','Góc ở tâm ∠AOB = 110°.',{type:'line',a:O,b:B,rulerSpan:[O,B],aux:true,focusPoints:[O,B]},'ruler',950,null,'','Nối bán kính O B.'),
   step('Chấm điểm M (cung nhỏ) và N (cung lớn) để ký hiệu rõ hai cung','Chấm điểm M nằm giữa A, B trên phần cung ngắn và N trên phần cung dài đối diện.','Thường dùng 3 chữ cái AmB, AnB để phân biệt cung nhỏ và cung lớn.',{type:'point',p:M,name:'M',smoothTouch:true,focusPoints:[M]},'pencil',700,null,'','Chấm điểm M trên cung nhỏ.'),
   step('Chấm điểm N trên cung lớn','Chấm điểm N ở phần cung phía dưới đường tròn.','Bây giờ ta tô màu phân biệt cung nhỏ và cung lớn.',{type:'point',p:N,name:'N',smoothTouch:true,focusPoints:[N]},'pencil',700,null,'','Chấm điểm N trên cung lớn.'),
   step('Tô đậm cung nhỏ AmB','Dùng bút chì màu cam tô rõ cung nhỏ AmB nằm bên trong góc ở tâm ∠AOB.','Cung nhỏ có số đo nhỏ hơn 180°.',{type:'arc',center:O,radius:R,start:a1,end:a2,color:'#c04b14',width:5,focusPoints:[A,M,B]},'pencil',1250,null,'','Tô đậm cung nhỏ A M B có số đo 110 độ.'),
   step('Tô đậm cung lớn AnB','Dùng bút chì màu xanh tô rõ cung lớn AnB phần còn lại của đường tròn.','Số đo cung lớn = 360° − số đo cung nhỏ = 250°.',{type:'arc',center:O,radius:R,start:a2,end:a1+Math.PI*2,color:'#155fa0',width:4.5,focusPoints:[A,N,B]},'pencil',1350,null,'','Tô đậm cung lớn A N B có số đo 250 độ.'),
   step('Đánh dấu góc ở tâm ∠AOB','Vẽ ký hiệu cung góc ∠AOB tại tâm O.','∠AOB chắn cung nhỏ AmB.',{type:'angleMark',vertex:O,start:a1,end:a2,radius:42,tickCount:1,focusPoints:[O]},'pencil',850,null,'','Đánh dấu góc ở tâm A O B.'),
   step('Kiểm tra và kết luận',`Cung nhỏ AmB có số đo ${minorDeg}°; cung lớn AnB có số đo 360° − ${minorDeg}° = ${360-minorDeg}°.`,'Cung nhỏ có số đo < 180°, cung lớn có số đo > 180°, nửa đường tròn là 180°.',{type:'finishSummary',conclusion:`Cung nhỏ AmB = ${minorDeg}° · Cung lớn AnB = ${360-minorDeg}° (tổng 360°)`,items:[`Cung nhỏ AmB: ${minorDeg}° (< 180°)`,`Cung lớn AnB: ${360-minorDeg}° (> 180°)`,`∠AOB = ${minorDeg}° (góc ở tâm)`]},'none',1300,null,'Đạt nếu AmB < 180°, AnB > 180° và sđ(AmB) + sđ(AnB) = 360°.','Hoàn thành bài phân biệt cung nhỏ và cung lớn giữa hai điểm trên đường tròn.')
  ]
 };
}
