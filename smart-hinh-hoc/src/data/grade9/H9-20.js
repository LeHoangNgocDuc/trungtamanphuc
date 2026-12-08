import {SVG_UNITS_PER_CM,dist,circleIntersections} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps,tangentAtPointSteps} from './_helpers.js';

/** H9-20 – Vẽ hai đường tròn tiếp xúc ngoài (d = R + r). */
export function createH920Lesson({rCm=2.6,r2Cm=1.8}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM,d=R+r;
 if(!(rCm>=1.2&&r2Cm>=0.8&&rCm+r2Cm<=6.5)){
  throw new Error('H9-20: Bán kính không phù hợp để hiển thị hai đường tròn tiếp xúc ngoài.');
 }
 const O=[480-d/2,285],Op=[480+d/2,285],T=[O[0]+R,O[1]];
 const cuts=circleIntersections(O,R,Op,r);
 const tangentsOk=Math.abs(dist(O,Op)-(R+r))<1e-6&&Math.abs(dist(O,T)-R)<1e-6&&Math.abs(dist(Op,T)-r)<1e-6&&cuts.length===1;
 const proof={rCm,r2Cm,dCm:d/SVG_UNITS_PER_CM,sumRadiiCm:rCm+r2Cm,intersectionCount:cuts.length,verified:tangentsOk};

 const checkItems=[
  `Khoảng cách hai tâm đúng bằng tổng bán kính: OO' = d = R + r = ${fmtCm(rCm+r2Cm)} cm.`,
  `Tiếp điểm T nằm đúng trên đoạn nối tâm OO' sao cho OT = R và O'T = r.`,
  `Hai đường tròn tiếp xúc ngoài tại duy nhất 1 điểm T và có tiếp tuyến chung trong vuông góc OO' tại T.`
 ];

 return {
  id:'H9-20',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn tiếp xúc ngoài',sidebarTitle:'Hai đường tròn tiếp xúc ngoài',
  subtitle:`Đặt khoảng cách hai tâm OO' = R + r = ${fmtCm(rCm+r2Cm)} cm, quay (O; R) và (O'; r) chạm nhau tại tiếp điểm T ∈ OO'`,
  problem:`Cho R = ${fmtCm(rCm)} cm, r = ${fmtCm(r2Cm)} cm. Vẽ hai đường tròn (O; R) và (O'; r) tiếp xúc ngoài nhau tại T; vẽ tiếp tuyến chung tại tiếp điểm T.`,
  parameters:{rCm,r2Cm},tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,Op,T,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm:proof.dCm,intersections:1},
  steps:[
   step(`Chấm tâm O và đo đoạn nối tâm OO' = R + r = ${fmtCm(rCm+r2Cm)} cm`,`Chấm điểm O bên trái làm tâm đường tròn thứ nhất.`,'Để tiếp xúc ngoài, bắt buộc d = R + r.',{type:'point',p:O,name:'O',smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Chấm tâm O bên trái.'),
   step(`Kẻ đoạn nối tâm OO' = ${fmtCm(rCm+r2Cm)} cm`,`Đặt thước kẻ đoạn nằm ngang OO' dài đúng tổng hai bán kính ${fmtCm(rCm+r2Cm)} cm.`,'Ba điểm O, T, O\' sẽ thẳng hàng với T nằm giữa O và O\'.',{type:'line',a:O,b:Op,rulerSpan:[O,Op],aux:true,focusPoints:[O,Op]},'ruler',1150,null,'',`Kẻ đoạn nối tâm O O phẩy dài đúng bằng tổng hai bán kính là ${fmtCm(rCm+r2Cm)} xăng-ti-mét.`),
   step(`Đánh dấu tâm O'`,`Chấm điểm O' ở đầu bên phải.`,'Khoảng cách OO\' = R + r.',{type:'point',p:Op,name:"O'",smoothTouch:true,focusPoints:[Op]},'pencil',750,null,'','Chấm tâm O phẩy ở bên phải.'),
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,includeCenterPoint:false,aux:false,result:true}),
   ...circleDrawSteps({center:Op,radius:r,centerName:"O'",rLabel:`${fmtCm(r2Cm)} cm`,includeCenterPoint:false,aux:false,result:true,startAngle:Math.PI,fromPoint:[Op[0]+55,Op[1]-70]}),
   step('Đánh dấu tiếp điểm chung T trên OO\'','Chấm tiếp điểm duy nhất T nơi hai đường tròn chạm nhau trên đoạn nối tâm OO\'.','OT = R, O\'T = r ⇒ T nằm giữa O và O\'.',{type:'point',p:T,name:'T',smoothTouch:true,color:'#c04b14',focusPoints:[T]},'pencil',850,null,'','Chấm tiếp điểm chung T nằm ngay trên đoạn nối tâm O O phẩy.'),
   ...tangentAtPointSteps({O,T,tName:'T',oName:'O',p0:[T[0],T[1]-145],p1:[T[0],T[1]+145],side:1,result:false,lineLabel:{p:[T[0],T[1]-145],dx:10,dy:-8,text:'Δ'}}),
   step('Kiểm tra và kết luận',`OO' = ${fmtCm(rCm+r2Cm)} cm = R + r; T ∈ OO' với OT = ${fmtCm(rCm)} cm, O'T = ${fmtCm(r2Cm)} cm.`,'Khi hai đường tròn tiếp xúc ngoài, đường nối tâm luôn đi qua tiếp điểm và vuông góc với tiếp tuyến chung.',{type:'finishSummary',conclusion:`OO' = R + r = ${fmtCm(rCm+r2Cm)} cm ⇒ tiếp xúc ngoài tại T ∈ OO'`,items:[`d = R + r = ${fmtCm(rCm+r2Cm)} cm`,'Tiếp điểm duy nhất T ∈ OO\'','Δ ⊥ OO\' là tiếp tuyến chung']},'none',1300,null,'Đạt nếu OO\' = R + r, T nằm trên OO\' và hai đường tròn có 1 điểm chung T.','Hoàn thành bài vẽ hai đường tròn tiếp xúc ngoài.')
  ]
 };
}
