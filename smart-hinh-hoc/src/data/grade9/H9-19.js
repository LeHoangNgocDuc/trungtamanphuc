import {SVG_UNITS_PER_CM,dist,circleIntersections} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-19 – Vẽ hai đường tròn rời nhau ở ngoài (d > R + r). */
export function createH919Lesson({rCm=2.2,r2Cm=1.8,dCm=6.2}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM,d=dCm*SVG_UNITS_PER_CM;
 if(!(rCm>0.8&&r2Cm>0.6&&dCm>rCm+r2Cm&&dCm<=8.0)){
  throw new Error('H9-19: Hai đường tròn ở ngoài nhau đòi hỏi d > R + r.');
 }
 const O=[480-d/2,285],Op=[480+d/2,285];
 const A=[O[0]+R,O[1]],B=[Op[0]-r,Op[1]];
 const cuts=circleIntersections(O,R,Op,r);
 const gap=dist(A,B);
 const verified=dist(O,Op)>R+r&&cuts.length===0&&Math.abs(gap-(d-R-r))<1e-6;
 const proof={rCm,r2Cm,dCm,sumRadiiCm:rCm+r2Cm,gapCm:gap/SVG_UNITS_PER_CM,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Khoảng cách hai tâm OO' = d = ${fmtCm(dCm)} cm > R + r = ${fmtCm(rCm+r2Cm)} cm.`,
  `Số điểm chung giữa hai đường tròn (O; R) và (O'; r) bằng 0.`,
  `Khoảng cách ngắn nhất giữa hai đường tròn bằng AB = d − (R + r) = ${fmtCm(dCm-(rCm+r2Cm))} cm.`
 ];

 return {
  id:'H9-19',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn rời nhau ở ngoài',sidebarTitle:'Hai đường tròn ở ngoài nhau',
  subtitle:`Dựng hai tâm O, O' cách nhau d = ${fmtCm(dCm)} cm > R + r = ${fmtCm(rCm+r2Cm)} cm và quay hai đường tròn (O; R), (O'; r)`,
  problem:`Cho trước R = ${fmtCm(rCm)} cm, r = ${fmtCm(r2Cm)} cm và khoảng cách hai tâm OO' = ${fmtCm(dCm)} cm. Vẽ hai đường tròn (O; R) và (O'; r), kiểm chứng hai đường tròn ở ngoài nhau.`,
  parameters:{rCm,r2Cm,dCm},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,Op,A,B,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm,gapCm:proof.gapCm,intersections:0},
  steps:[
   step(`Chấm hai tâm O, O' cách nhau OO' = ${fmtCm(dCm)} cm`,`Chấm tâm O ở bên trái trên lưới ô vở.`,'Đảm bảo khoảng cách d lớn hơn tổng R + r.',{type:'point',p:O,name:'O',smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Chấm tâm O thứ nhất ở bên trái.'),
   step(`Kẻ đoạn nối tâm OO' = ${fmtCm(dCm)} cm`,`Đặt thước kẻ đoạn nằm ngang OO' dài đúng ${fmtCm(dCm)} cm.`,'Đoạn nối tâm giúp xác định chính xác vị trí tương đối.',{type:'line',a:O,b:Op,rulerSpan:[O,Op],aux:true,focusPoints:[O,Op]},'ruler',1150,null,'',`Kẻ đoạn nối tâm O O phẩy dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step(`Đánh dấu tâm O'`,`Chấm điểm O' ở đầu bên phải cách O đúng ${fmtCm(dCm)} cm.`,'Bây giờ lần lượt quay hai đường tròn quanh O và O\'.',{type:'point',p:Op,name:"O'",smoothTouch:true,focusPoints:[Op]},'pencil',750,null,'','Đánh dấu tâm O phẩy ở bên phải.'),
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,includeCenterPoint:false,aux:false,result:true}),
   ...circleDrawSteps({center:Op,radius:r,centerName:"O'",rLabel:`${fmtCm(r2Cm)} cm`,includeCenterPoint:false,aux:false,result:true,fromPoint:[Op[0]+60,Op[1]-80]}),
   step('Đánh dấu hai điểm A, B trên OO\' chỉ rõ khoảng hở AB','Chấm điểm A trên (O) và B trên (O\') nằm giữa hai tâm.','AB = d − (R + r) > 0 chứng tỏ hai đường tròn rời nhau hoàn toàn.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',700,null,'','Chấm điểm A trên đường tròn tâm O.'),
   step('Chấm điểm B trên (O\') và nhấn mạnh khoảng cách AB','Chấm điểm B trên (O\') nằm đối diện với A trên OO\'.','Hai đường tròn không có điểm chung nào.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',700,null,'','Chấm điểm B trên đường tròn tâm O phẩy.'),
   step('Tô đậm đoạn khoảng hở AB','Tô nổi đoạn AB giữa hai đường tròn trên đường nối tâm OO\'.','AB > 0 tương đương d > R + r.',{type:'line',a:A,b:B,color:'#c04b14',width:3.8,focusPoints:[A,B]},'ruler',950,null,'','Quan sát khoảng cách hở A B giữa hai đường tròn.'),
   step('Kiểm tra và kết luận',`OO' = ${fmtCm(dCm)} cm > R + r = ${fmtCm(rCm+r2Cm)} cm ⇒ Hai đường tròn ở ngoài nhau (0 điểm chung).`,'Phân biệt hai trường hợp "không giao nhau": ở ngoài nhau (d > R + r) và đựng nhau (d < R − r).',{type:'finishSummary',conclusion:`OO' = ${fmtCm(dCm)} cm > R + r = ${fmtCm(rCm+r2Cm)} cm ⇒ rời nhau ở ngoài`,items:[`d > R + r (${fmtCm(dCm)} > ${fmtCm(rCm+r2Cm)} cm)`,'Số điểm chung: 0',`Khoảng hở AB = ${fmtCm(Number(proof.gapCm.toFixed(2)))} cm`]},'none',1300,null,'Đạt nếu OO\' > R + r và số giao điểm bằng 0.','Hoàn thành bài vẽ hai đường tròn rời nhau ở ngoài.')
  ]
 };
}
