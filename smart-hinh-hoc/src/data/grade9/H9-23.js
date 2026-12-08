import {SVG_UNITS_PER_CM,circleIntersections} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-23 – Vẽ hai đường tròn đồng tâm (d = 0, R ≠ r). */
export function createH923Lesson({rCm=3.2,r2Cm=1.8}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM;
 if(!(rCm>r2Cm&&r2Cm>=0.6&&rCm<=4.2)){
  throw new Error('H9-23: Hai đường tròn đồng tâm phân biệt đòi hỏi R > r > 0.');
 }
 const O=[480,285];
 const A=[O[0]+r,O[1]],B=[O[0]+R,O[1]];
 const cuts=circleIntersections(O,R,O,r);
 const verified=R>r&&cuts.length===0;
 const proof={rCm,r2Cm,dCm:0,diffCm:rCm-r2Cm,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Hai tâm trùng nhau: d = OO' = 0.`,
  `Hai bán kính khác nhau: R = ${fmtCm(rCm)} cm > r = ${fmtCm(r2Cm)} cm ⇒ 0 điểm chung.`,
  `Khoảng cách xuyên tâm theo mọi hướng giữa hai đường tròn đều không đổi và bằng R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm.`
 ];

 return {
  id:'H9-23',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn đồng tâm',sidebarTitle:'Hai đường tròn đồng tâm',
  subtitle:`Giữ cố định mũi kim compa tại cùng một tâm O, lần lượt quay (O; ${fmtCm(rCm)} cm) và (O; ${fmtCm(r2Cm)} cm)`,
  problem:`Vẽ hai đường tròn đồng tâm O có bán kính R = ${fmtCm(rCm)} cm và r = ${fmtCm(r2Cm)} cm. So sánh vị trí tương đối và khoảng cách tâm d.`,
  parameters:{rCm,r2Cm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm:0,diffCm:proof.diffCm,intersections:0},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step(`Đưa compa đặt lại đúng tâm O giữ nguyên vị trí tâm`,`Đặt mũi kim compa trùng khít lại đúng điểm tâm O ban đầu.`,'Hai đường tròn đồng tâm bắt buộc có d = 0.',{type:'compassPlace',from:[O[0]+110,O[1]-95],to:O,radius:R,fromAngle:-Math.PI/2,angle:-Math.PI/2,fromLifted:true,focusPoints:[O]},'compass',950,{kind:'compass',center:O,radius:R,angle:-Math.PI/2},'','Đưa mũi kim com pa trở lại chính xác tâm O.'),
   step(`Thu hẹp bán kính về r = ${fmtCm(r2Cm)} cm`,`Khép hai chân compa lại đúng bằng r = ${fmtCm(r2Cm)} cm.`,'Không để mũi kim bị trượt khỏi điểm O.',{type:'compassOpen',center:O,fromRadius:R,radius:r,angle:-Math.PI/2,badge:`r = ${fmtCm(r2Cm)} cm`,focusPoints:[O]},'compass',1100,{kind:'compass',center:O,radius:r,angle:-Math.PI/2},'',`Thu hẹp bán kính com pa còn ${fmtCm(r2Cm)} xăng-ti-mét.`),
   step(`Quay đường tròn đồng tâm (O; ${fmtCm(r2Cm)} cm)`,`Quay compa tròn 360° tạo đường tròn trong cùng tâm O.`,'Hai đường tròn đồng tâm với R > r là trường hợp đặc biệt của hai đường tròn đựng nhau (d = 0 < R − r).',{type:'circle',center:O,radius:r,startAngle:-Math.PI/2,color:'#155fa0',width:3.2,focusPoints:[O]},'compass',1950,{kind:'compass',center:O,radius:r,angle:-Math.PI/2},'',`Quay com pa trọn 360 độ tạo đường tròn thứ hai đồng tâm O.`),
   step('Nhấc compa và minh họa hai bán kính R, r trên cùng tia','Nhấc compa ra ngoài.','Chấm hai điểm trên cùng bán kính để kiểm tra khoảng cách không đổi R − r.',{type:'compassRemove',from:O,to:[O[0]+120,O[1]-90],radius:r,angle:-Math.PI/2},'compass',750,null,'','Nhấc com pa ra khỏi hình.'),
   step('Kẻ bán kính OA = r và OB = R trên cùng một tia','Chấm điểm A trên (O; r) và B trên (O; R) cùng nằm trên tia nằm ngang.','Khoảng cách giữa hai đường tròn ở mọi hướng đều là AB = R − r.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A trên đường tròn trong.'),
   step('Chấm điểm B trên (O; R)','Chấm điểm B thẳng hàng bên ngoài A.','OB = R, OA = r.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B trên đường tròn ngoài.'),
   step('Kẻ đoạn thẳng OB đi qua A','Đặt thước nối O qua A tới B để minh họa hai bán kính cùng gốc tâm O.','Hai đường tròn có 0 điểm chung.',{type:'line',a:O,b:B,rulerSpan:[O,B],color:'#0c7866',width:3,focusPoints:[O,A,B]},'ruler',1050,null,'','Nối O qua A đến B minh họa hai bán kính R và r.'),
   step('Kiểm tra và kết luận',`d = 0 < R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm ⇒ hai đường tròn đồng tâm, 0 điểm chung.`,'Trường hợp duy nhất tâm hai đường tròn trùng nhau là d = 0.',{type:'finishSummary',conclusion:`Hai đường tròn đồng tâm (d = 0, R ≠ r) · 0 điểm chung`,items:[`d = 0 cm (< R − r)`,`R = ${fmtCm(rCm)} cm, r = ${fmtCm(r2Cm)} cm`,'Bề rộng giữa hai đường tròn: R − r']},'none',1300,null,'Đạt nếu d = 0, R ≠ r và hai đường tròn có 0 giao điểm.','Hoàn thành bài vẽ hai đường tròn đồng tâm.')
  ]
 };
}
