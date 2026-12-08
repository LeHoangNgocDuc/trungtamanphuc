import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH5,SRC_CH5_15,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-11 – Vẽ hình quạt tròn theo góc ở tâm và bán kính. */
export function createH911Lesson({rCm=3.2,deg=75}={}){
 if(!(rCm>1.5&&rCm<=4.2&&deg>10&&deg<180))throw new Error('H9-11: Cần có 10° < n < 180° và 1,5 < R ≤ 4,2 cm.');
 const O=[480,295],R=rCm*SVG_UNITS_PER_CM,rad=(deg*Math.PI)/180;
 const A=[O[0]+R,O[1]],B=polar(O,R,-rad);
 const markP=polar(O,215,-rad);
 const ang=angleBetweenRaysDeg(O,A,B);
 const arcCm=(Math.PI*rCm*deg)/180;
 const areaCm2=(Math.PI*rCm*rCm*deg)/360;
 const verified=Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(O,B)-R)<1e-6&&Math.abs(ang-deg)<1e-5;
 const proof={rCm,deg,angActual:ang,arcCm,areaCm2,verified};

 const checkItems=[
  `Hình quạt tròn giới hạn bởi hai bán kính OA = OB = ${fmtCm(rCm)} cm và cung tròn AB (${deg}°).`,
  `Độ dài cung: l = π·R·n/180 ≈ ${arcCm.toFixed(2)} cm.`,
  `Diện tích hình quạt: S = π·R²·n/360 = l·R/2 ≈ ${areaCm2.toFixed(2)} cm².`
 ];

 return {
  id:'H9-11',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình quạt tròn theo góc ở tâm và bán kính',sidebarTitle:'Vẽ hình quạt tròn',
  subtitle:`Dựng hình quạt tròn bán kính R = ${fmtCm(rCm)} cm, góc ở tâm n = ${deg}° và tô gạch phần quạt OAB`,
  problem:`Vẽ hình quạt tròn thuộc đường tròn (O; ${fmtCm(rCm)} cm) ứng với góc ở tâm ∠AOB = ${deg}°. Tính độ dài cung AB và diện tích hình quạt tròn OAB.`,
  parameters:{rCm,deg},tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_CH5_15,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,R},proof,validation:proof,
  measure:{rCm,deg:ang,arcCm,areaCm2},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm điểm A và kẻ bán kính OA','Chấm điểm A trên đường tròn theo hướng nằm ngang bên phải và kẻ bán kính OA.','Bán kính OA là biên thứ nhất của hình quạt.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm điểm A trên đường tròn.'),
   step('Kẻ bán kính OA','Đặt thước nối O với A.','OA = 3,2 cm.',{type:'line',a:O,b:A,rulerSpan:[O,A],result:true},'ruler',950,null,'','Kẻ bán kính O A.'),
   step(`Đặt thước đo góc tại O đánh dấu góc ở tâm n = ${deg}°`,`Đặt tâm thước đo góc tại O, vạch 0° trùng OA và chấm vạch ${deg}°.`,'Góc ở tâm quyết định phần tỉ lệ diện tích quạt tròn so với cả hình tròn.',{type:'protractorMark',center:O,degrees:deg,rotation:0,face:1,markPoint:markP,aux:true,focusPoints:[O,markP]},'protractor',1300,{kind:'protractor',center:O,rotation:0,face:1,mark:deg},'',`Đặt thước đo góc tại O, đánh dấu góc ở tâm ${deg} độ.`),
   step('Kẻ bán kính OB tạo biên thứ hai của hình quạt','Đặt thước qua O và dấu góc vừa chấm, kẻ bán kính OB tới đường tròn.','Không kéo dài vượt ra ngoài đường tròn.',{type:'line',a:O,b:B,rulerSpan:[O,markP],result:true,focusPoints:[O,B]},'ruler',1150,null,'','Kẻ bán kính O B.'),
   step('Đánh dấu điểm B và ký hiệu góc ở tâm','Chấm điểm B trên đường tròn và đánh dấu góc ∠AOB.','Hình quạt tròn OAB là phần hình tròn nằm giữa hai bán kính OA, OB và cung AB.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',750,null,'','Đánh dấu điểm B.'),
   step('Ký hiệu góc ở tâm ∠AOB','Đánh dấu cung góc ∠AOB tại tâm O.','Số đo góc ở tâm n = 75°.',{type:'angleMark',vertex:O,start:-rad,end:0,radius:44,tickCount:1,focusPoints:[O]},'pencil',850,null,'','Đánh dấu góc ở tâm A O B.'),
   step('Tô gạch vùng hình quạt tròn OAB','Tô gạch chéo phân biệt phần hình quạt tròn giới hạn bởi OA, OB và cung nhỏ AB.','Tô kín đúng trong hai bán kính và cung tròn, không tràn ra ngoài.',{type:'hatchSector',center:O,radius:R,start:-rad,end:0,stroke:'#0c7866',focusPoints:[O,A,B]},'pencil',1350,null,'','Tô gạch phần hình quạt tròn O A B.'),
   step('Tô viền cung tròn AB','Tô đậm cung tròn AB để thấy rõ đường bao ngoài hình quạt.','Độ dài cung l = π·R·n/180.',{type:'arc',center:O,radius:R,start:-rad,end:0,color:'#c04b14',width:4.5,focusPoints:[A,B]},'pencil',950,null,'','Tô viền cung tròn A B.'),
   step('Kiểm tra và kết luận',`Hình quạt OAB (R = ${fmtCm(rCm)} cm, n = ${deg}°): cung l ≈ ${arcCm.toFixed(2)} cm, diện tích S ≈ ${areaCm2.toFixed(2)} cm².`,'Nhớ liên hệ S_quạt / S_tròn = n / 360 = l / (2πR).',{type:'finishSummary',conclusion:`Hình quạt OAB: l ≈ ${arcCm.toFixed(2)} cm · S ≈ ${areaCm2.toFixed(2)} cm²`,items:[`R = ${fmtCm(rCm)} cm, n = ${deg}°`,`l = πRn/180 ≈ ${arcCm.toFixed(2)} cm`,`S = πR²n/360 ≈ ${areaCm2.toFixed(2)} cm²`]},'none',1300,null,`Đạt nếu OA = OB = ${fmtCm(rCm)} cm và ∠AOB = ${deg}°.`,`Hoàn thành vẽ hình quạt tròn bán kính ${fmtCm(rCm)} xăng-ti-mét, góc ${deg} độ.`)
  ]
 };
}
