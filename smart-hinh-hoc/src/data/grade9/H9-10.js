import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH5,SRC_CH5_14,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-10 – Vẽ góc ở tâm chắn một cung có số đo cho trước. */
export function createH910Lesson({rCm=3.2,deg=70}={}){
 if(!(rCm>1.5&&rCm<=4.2&&deg>0&&deg<180))throw new Error('H9-10: Số đo góc ở tâm phải trong (0°; 180°) và R ∈ (1,5; 4,2] cm.');
 const O=[480,295],R=rCm*SVG_UNITS_PER_CM,rad=(deg*Math.PI)/180;
 const A=[O[0]+R,O[1]],B=polar(O,R,-rad);
 const markP=polar(O,215,-rad);
 const ang=angleBetweenRaysDeg(O,A,B);
 const arcCm=(Math.PI*rCm*deg)/180;
 const verified=Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(O,B)-R)<1e-6&&Math.abs(ang-deg)<1e-5;
 const proof={rCm,deg,angActual:ang,arcCm,verified};

 const checkItems=[
  `Đỉnh O của góc trùng với tâm đường tròn (O; ${fmtCm(rCm)} cm).`,
  `Số đo góc ở tâm đo được chính xác ∠AOB = ${deg}°.`,
  `Số đo cung nhỏ AB bị chắn bằng ${deg}°; độ dài cung l = π·R·${deg}/180 ≈ ${arcCm.toFixed(2)} cm.`
 ];

 return {
  id:'H9-10',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ góc ở tâm chắn một cung có số đo cho trước',sidebarTitle:'Vẽ góc ở tâm theo số đo',
  subtitle:`Dựng đường tròn (O; ${fmtCm(rCm)} cm) và đặt thước đo góc tại tâm O để vẽ ∠AOB = ${deg}° chắn cung AB`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm). Dùng thước đo góc và thước thẳng vẽ góc ở tâm ∠AOB = ${deg}°, xác định cung bị chắn AB.`,
  parameters:{rCm,deg},tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_CH5_14,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,R},proof,validation:proof,
  measure:{rCm,deg:ang,arcCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy điểm A trên đường tròn và kẻ bán kính OA','Chấm điểm A bên phải tâm O trên đường tròn, sau đó kẻ bán kính OA nằm ngang làm cạnh đầu góc.','Đỉnh góc ở tâm phải đặt đúng tại tâm O của đường tròn.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm điểm A bên phải trên đường tròn.'),
   step('Kẻ bán kính đầu OA','Đặt thước thẳng kẻ bán kính OA.','Tâm O là đỉnh của góc ở tâm cần dựng.',{type:'line',a:O,b:A,rulerSpan:[O,A],result:true,focusPoints:[O,A]},'ruler',1000,null,'','Kẻ bán kính O A.'),
   step(`Đặt thước đo góc tại O và đánh dấu vạch ${deg}°`,`Đặt tâm thước đo góc trùng đúng tâm O, vạch 0° trùng bán kính OA và chấm vạch ${deg}°.`,'Đọc vạch số tăng dần từ 0° trên tia OA.',{type:'protractorMark',center:O,degrees:deg,rotation:0,face:1,markPoint:markP,aux:true,focusPoints:[O,markP]},'protractor',1300,{kind:'protractor',center:O,rotation:0,face:1,mark:deg},'',`Đặt thước đo góc trùng tâm O, vạch không độ dọc theo O A và đánh dấu vạch ${deg} độ.`),
   step('Nhấc thước đo góc','Nhấc thước đo góc ra để nhìn rõ tâm O và dấu vạch vừa chấm.','Chuẩn bị nối tia thứ hai.',{type:'protractorLift',center:O,rotation:0,face:1,toCenter:[O[0]-80,O[1]-110],endOpacity:0},'protractor',800,null,'','Nhấc thước đo góc ra khỏi hình.'),
   step('Kẻ bán kính OB cắt đường tròn tại B','Đặt thước qua tâm O và dấu góc vừa chấm, kẻ bán kính OB dừng tại giao điểm B trên đường tròn.','Chấm giao điểm B ngay trên nét đường tròn.',{type:'line',a:O,b:B,rulerSpan:[O,markP],result:true,focusPoints:[O,B]},'ruler',1150,null,'','Đặt thước qua O và vạch đánh dấu, kẻ bán kính O B.'),
   step('Chấm điểm B và tô nổi cung AB bị chắn','Chấm giao điểm B trên đường tròn.','Cung nhỏ AB nằm bên trong ∠AOB gọi là cung bị chắn.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',750,null,'','Chấm điểm B trên đường tròn.'),
   step('Tô đậm cung bị chắn AB và ký hiệu góc ở tâm','Tô đậm cung nhỏ AB bị chắn bởi góc ở tâm ∠AOB.','Số đo cung nhỏ bằng chính số đo góc ở tâm chắn nó.',{type:'arc',center:O,radius:R,start:-rad,end:0,color:'#c04b14',width:5,focusPoints:[A,B]},'pencil',1100,null,'','Tô đậm cung bị chắn A B.'),
   step('Đánh dấu cung góc ở tâm ∠AOB','Vẽ ký hiệu cung góc tại tâm O cho ∠AOB = 70°.','Đỉnh góc nằm tại tâm O và hai cạnh cắt đường tròn tại A, B.',{type:'angleMark',vertex:O,start:-rad,end:0,radius:44,tickCount:1,focusPoints:[O]},'pencil',850,null,'','Đánh dấu góc ở tâm A O B.'),
   step('Kiểm tra và kết luận',`∠AOB = ${deg}° là góc ở tâm chắn cung nhỏ AB ⇒ sđ(AB) = ${deg}°; độ dài l ≈ ${arcCm.toFixed(2)} cm.`,'Phân biệt hai khái niệm: số đo cung (độ) và độ dài cung (cm).',{type:'finishSummary',conclusion:`∠AOB = ${deg}° ⇒ cung bị chắn AB có số đo ${deg}°`,items:[`Đỉnh O trùng tâm đường tròn`,`∠AOB = ${deg}°`,`Độ dài cung AB ≈ ${arcCm.toFixed(2)} cm`]},'none',1300,null,`Đạt nếu OA = OB = R và ∠AOB = ${deg}°.`,`Hoàn thành vẽ góc ở tâm ${deg} độ chắn cung A B.`)
  ]
 };
}
