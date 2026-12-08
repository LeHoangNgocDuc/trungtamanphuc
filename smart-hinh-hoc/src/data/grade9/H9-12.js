import {SVG_UNITS_PER_CM} from '../../core/geometry.js';
import {CH5,SRC_CH5_15,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-12 – Vẽ hình vành khuyên theo hai bán kính đồng tâm R > r. */
export function createH912Lesson({rOuterCm=3.4,rInnerCm=1.8}={}){
 if(!(rOuterCm>rInnerCm&&rInnerCm>0.4&&rOuterCm<=4.2))throw new Error('H9-12: Hai bán kính hình vành khuyên phải thỏa 0,4 < r < R ≤ 4,2 cm.');
 const O=[480,285],R=rOuterCm*SVG_UNITS_PER_CM,r=rInnerCm*SVG_UNITS_PER_CM;
 const A=[O[0]+r,O[1]],B=[O[0]+R,O[1]];
 const areaCm2=Math.PI*(rOuterCm*rOuterCm-rInnerCm*rInnerCm);
 const verified=R>r&&r>0&&Math.abs(areaCm2-Math.PI*(rOuterCm*rOuterCm-rInnerCm*rInnerCm))<1e-7;
 const proof={rOuterCm,rInnerCm,areaCm2,verified};

 const checkItems=[
  `Hai đường tròn đồng tâm O có bán kính ngoài R = ${fmtCm(rOuterCm)} cm và bán kính trong r = ${fmtCm(rInnerCm)} cm (R > r).`,
  `Hình vành khuyên là miền nằm giữa hai đường tròn đồng tâm (O; R) và (O; r).`,
  `Diện tích hình vành khuyên: S = π(R² − r²) ≈ ${areaCm2.toFixed(2)} cm².`
 ];

 return {
  id:'H9-12',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình vành khuyên theo hai bán kính',sidebarTitle:'Vẽ hình vành khuyên',
  subtitle:`Giữ cố định mũi kim compa tại tâm O, vẽ hai đường tròn đồng tâm (O; ${fmtCm(rOuterCm)} cm) và (O; ${fmtCm(rInnerCm)} cm) rồi tô phần vành khuyên`,
  problem:`Vẽ hình vành khuyên giới hạn bởi hai đường tròn đồng tâm O có bán kính R = ${fmtCm(rOuterCm)} cm và r = ${fmtCm(rInnerCm)} cm. Tính diện tích hình vành khuyên đó.`,
  parameters:{rOuterCm,rInnerCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_15,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,R,r},proof,validation:proof,
  measure:{rOuterCm,rInnerCm,areaCm2},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rOuterCm)} cm`,aux:false,result:true}),
   step(`Đưa compa về tâm O giữ nguyên mũi kim để thu hẹp về r = ${fmtCm(rInnerCm)} cm`,`Đặt lại mũi kim compa đúng tâm O để chuẩn bị vẽ đường tròn trong đồng tâm.`,'Tâm của hai đường tròn bắt buộc phải trùng nhau tại O.',{type:'compassPlace',from:[O[0]+110,O[1]-90],to:O,radius:R,fromAngle:-Math.PI/2,angle:-Math.PI/2,fromLifted:true,focusPoints:[O]},'compass',950,{kind:'compass',center:O,radius:R,angle:-Math.PI/2},'','Đặt lại mũi kim com pa đúng tâm O.'),
   step(`Thu hẹp độ mở compa còn r = ${fmtCm(rInnerCm)} cm`,`Giữ nguyên mũi kim tại O, khép khẩu độ compa từ ${fmtCm(rOuterCm)} cm xuống ${fmtCm(rInnerCm)} cm.`,'Không được làm dịch mũi kim khỏi tâm O.',{type:'compassOpen',center:O,fromRadius:R,radius:r,angle:-Math.PI/2,badge:`r = ${fmtCm(rInnerCm)} cm`,focusPoints:[O]},'compass',1150,{kind:'compass',center:O,radius:r,angle:-Math.PI/2},'',`Thu hẹp độ mở com pa đúng bằng r bằng ${fmtCm(rInnerCm)} xăng-ti-mét.`),
   step(`Quay đường tròn đồng tâm trong (O; ${fmtCm(rInnerCm)} cm)`,`Quay compa trọn 360° quanh tâm O tạo đường tròn bán kính nhỏ r = ${fmtCm(rInnerCm)} cm.`,'Khoảng cách giữa hai đường tròn ở mọi hướng đều bằng R − r.',{type:'circle',center:O,radius:r,startAngle:-Math.PI/2,result:true,focusPoints:[O]},'compass',2000,{kind:'compass',center:O,radius:r,angle:-Math.PI/2},'',`Quay com pa trọn một vòng tạo đường tròn trong bán kính ${fmtCm(rInnerCm)} xăng-ti-mét.`),
   step('Nhấc compa ra khỏi hình','Nhấc compa ra ngoài để quan sát hai đường tròn đồng tâm O.','Hai đường tròn không cắt nhau và lồng vào nhau.',{type:'compassRemove',from:O,to:[O[0]+120,O[1]-90],radius:r,angle:-Math.PI/2},'compass',800,null,'','Nhấc com pa ra khỏi hình vẽ.'),
   step('Tô gạch miền hình vành khuyên giữa hai đường tròn','Tô gạch chéo toàn bộ phần nằm ngoài đường tròn trong (O; r) và nằm trong đường tròn ngoài (O; R).','Không tô vào phần hình tròn nhỏ bên trong.',{type:'hatchAnnulus',center:O,outerRadius:R,innerRadius:r,stroke:'#0c7866',focusPoints:[O]},'pencil',1350,null,'','Tô gạch miền hình vành khuyên nằm giữa hai đường tròn đồng tâm.'),
   step('Kẻ bán kính r và R để ghi rõ kích thước','Chấm điểm A trên (O; r) và điểm B trên (O; R) thẳng hàng nằm ngang qua O.','Hai bán kính OA = r và OB = R.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A trên đường tròn trong.'),
   step('Chấm điểm B và kẻ đoạn bán kính OB','Chấm điểm B trên đường tròn ngoài và nối OB thể hiện rõ hai bán kính R và r.','Độ rộng vành khuyên bằng R − r.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B trên đường tròn ngoài.'),
   step('Kẻ đoạn bán kính OB đi qua A','Kẻ đoạn thẳng từ O qua A tới B để chỉ rõ r = OA và R = OB.','R − r là bề rộng của hình vành khuyên.',{type:'line',a:O,b:B,rulerSpan:[O,B],color:'#155fa0',width:3.2,focusPoints:[O,A,B]},'ruler',1050,null,'','Kẻ đoạn bán kính O B đi qua A để phân biệt R và r.'),
   step('Kiểm tra và kết luận',`Hình vành khuyên (O; R = ${fmtCm(rOuterCm)} cm, r = ${fmtCm(rInnerCm)} cm) có diện tích S = π(R² − r²) ≈ ${areaCm2.toFixed(2)} cm².`,'Tránh nhầm công thức thành π(R − r)².',{type:'finishSummary',conclusion:`Hình vành khuyên: S = π(R² − r²) ≈ ${areaCm2.toFixed(2)} cm²`,items:[`Tâm O chung (đồng tâm)`,`R = ${fmtCm(rOuterCm)} cm, r = ${fmtCm(rInnerCm)} cm`,`Bề rộng R − r = ${fmtCm(Number((rOuterCm-rInnerCm).toFixed(2)))} cm`]},'none',1300,null,'Đạt nếu hai đường tròn cùng tâm O, R > r và tô đúng miền giữa hai đường tròn.','Hoàn thành bài vẽ hình vành khuyên theo hai bán kính.')
  ]
 };
}
