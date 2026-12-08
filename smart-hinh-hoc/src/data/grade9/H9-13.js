import {
 SVG_UNITS_PER_CM,
 dist,
 pointLineDistance,
 lineCircleIntersections
} from '../../core/geometry.js';
import {CH5,SRC_CH5_16,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-13 – Vẽ đường thẳng không cắt đường tròn (d > R). */
export function createH913Lesson({rCm=2.5,dCm=3.6}={}){
 if(!(rCm>1.2&&rCm<=3.5&&dCm>rCm&&dCm<=4.2))throw new Error('H9-13: Đường thẳng không cắt đường tròn đòi hỏi khoảng cách d > R.');
 const O=[480,320],R=rCm*SVG_UNITS_PER_CM,dPx=dCm*SVG_UNITS_PER_CM;
 const H=[O[0],O[1]-dPx];
 const p0=[220,H[1]],p1=[740,H[1]];
 const dActual=pointLineDistance(O,p0,p1);
 const cuts=lineCircleIntersections(p0,p1,O,R);
 const verified=Math.abs(dActual-dPx)<1e-6&&dActual>R&&cuts.length===0;
 const proof={rCm,dCm,dActualCm:dActual/SVG_UNITS_PER_CM,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Khoảng cách từ tâm O tới đường thẳng là OH = d = ${fmtCm(dCm)} cm > R = ${fmtCm(rCm)} cm.`,
  `Số điểm chung giữa đường thẳng và đường tròn bằng 0 (không cắt nhau).`,
  `Độ lớn d > R là điều kiện cần và đủ để đường thẳng nằm ngoài đường tròn.`
 ];

 return {
  id:'H9-13',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường thẳng không cắt đường tròn',sidebarTitle:'Đường thẳng không cắt đường tròn',
  subtitle:`Dựng khoảng cách OH = ${fmtCm(dCm)} cm > R = ${fmtCm(rCm)} cm và đường thẳng đi qua H vuông góc OH`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Dựng đường thẳng a cách tâm O một khoảng d = ${fmtCm(dCm)} cm > R và kiểm chứng đường thẳng a không có điểm chung với đường tròn.`,
  parameters:{rCm,dCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,H,p0,p1,R},proof,validation:proof,
  measure:{rCm,dCm,intersections:0},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step(`Đo từ tâm O thẳng lên trên đoạn OH = ${fmtCm(dCm)} cm`,`Từ tâm O đặt thước thẳng đứng hướng lên trên, đo khoảng cách ${fmtCm(dCm)} cm > bán kính ${fmtCm(rCm)} cm.`,'Vì d > R nên điểm H nằm hoàn toàn ngoài đường tròn.',{type:'line',a:O,b:H,rulerSpan:[O,H],aux:true,focusPoints:[O,H]},'ruler',1100,null,'',`Từ tâm O, kẻ đoạn O H thẳng đứng lên trên dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step('Chấm điểm H nằm ngoài đường tròn','Đánh dấu chân đường vuông góc H phía trên đỉnh đường tròn.','Khoảng cách từ O đến đường thẳng a sẽ bằng đúng đoạn OH.',{type:'point',p:H,name:'H',smoothTouch:true,focusPoints:[H]},'pencil',750,null,'','Chấm điểm H ở đầu mút trên, nằm ngoài đường tròn.'),
   step('Áp ê-ke tại H vuông góc với OH','Đặt một cạnh góc vuông ê-ke trùng OH, đỉnh vuông đặt chính xác tại điểm H.','Phải đặt đúng góc vuông tại H thì OH mới là khoảng cách từ O tới đường thẳng.',{type:'setSquarePlace',at:H,along:[0,240],side:-1,focusPoints:[H]},'setsquare',1150,{kind:'setsquare',at:H,along:[0,240],side:-1},'','Áp ê ke trùng với O H tại đỉnh vuông H.'),
   step('Kẻ đường thẳng a đi qua H vuông góc với OH','Giữ ê-ke tại H, kẻ đường thẳng nằm ngang qua H theo cạnh góc vuông kia.','Quan sát đường thẳng a hoàn toàn nằm phía trên và không chạm đường tròn.',{type:'line',a:p0,b:p1,withSetSquare:true,setSquareAt:H,along:[0,240],side:-1,color:'#c04b14',width:3.6,focusPoints:[H]},'setsquare',1200,null,'','Kẻ đường thẳng đi qua H vuông góc với O H.'),
   step('Đánh dấu góc vuông tại H','Vẽ ký hiệu góc vuông tại H khẳng định OH ⊥ a.','Từ O hạ xuống a chỉ có OH là đường vuông góc ngắn nhất; mọi điểm khác trên a đều xa O hơn OH > R.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,1],size:14,focusPoints:[H]},'pencil',850,null,'','Đánh dấu góc vuông tại H.'),
   step('Kiểm tra và kết luận',`OH = ${fmtCm(dCm)} cm > R = ${fmtCm(rCm)} cm ⇒ Đường thẳng và đường tròn có 0 điểm chung.`,'Tránh đặt thước xiên không vuông góc vì khi đó độ dài đoạn nghiêng lớn hơn khoảng cách thực d.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[1,0],v:[0,1],size:14},conclusion:`d = OH = ${fmtCm(dCm)} cm > R = ${fmtCm(rCm)} cm ⇒ không cắt đường tròn`,items:[`d > R (${fmtCm(dCm)} > ${fmtCm(rCm)} cm)`,`OH ⊥ đường thẳng tại H`,'Số điểm chung: 0']},'none',1300,null,'Đạt nếu d > R, OH ⊥ a tại H và đường thẳng có 0 giao điểm với đường tròn.','Hoàn thành bài vẽ đường thẳng không cắt đường tròn.')
  ]
 };
}
