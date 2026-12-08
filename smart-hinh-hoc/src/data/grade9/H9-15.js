import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 unitVector,
 pointLineDistance,
 lineCircleIntersections
} from '../../core/geometry.js';
import {CH5,SRC_CH5_16,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-15 – Vẽ đường thẳng tiếp xúc đường tròn tại một điểm (d = R). */
export function createH915Lesson({rCm=2.8}={}){
 if(!(rCm>1.2&&rCm<=4.2))throw new Error('H9-15: Bán kính phải nằm trong (1,2; 4,2] cm.');
 const O=[480,310],R=rCm*SVG_UNITS_PER_CM;
 const H=[O[0],O[1]-R];
 const p0=[230,H[1]],p1=[730,H[1]];
 const cuts=lineCircleIntersections(p0,p1,O,R);
 const dActual=pointLineDistance(O,p0,p1);
 const perpDot=Math.abs(dot2(unitVector(O,H),unitVector(p0,p1)));
 const verified=Math.abs(dActual-R)<1e-6&&cuts.length===1&&dist(cuts[0],H)<1e-6&&perpDot<1e-7;
 const proof={rCm,dActualCm:dActual/SVG_UNITS_PER_CM,intersectionCount:cuts.length,perpDot,verified};

 const checkItems=[
  `Khoảng cách từ tâm O tới đường thẳng đúng bằng bán kính: OH = d = R = ${fmtCm(rCm)} cm.`,
  `Đường thẳng và đường tròn chỉ có duy nhất 1 điểm chung H (tiếp điểm).`,
  `Đường thẳng tiếp xúc với đường tròn gọi là tiếp tuyến và vuông góc với bán kính OH tại H.`
 ];

 return {
  id:'H9-15',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường thẳng tiếp xúc đường tròn tại một điểm',sidebarTitle:'Đường thẳng tiếp xúc đường tròn',
  subtitle:`Trên (O; ${fmtCm(rCm)} cm), lấy điểm H ở đỉnh trên (OH = R) và dùng ê-ke vẽ tiếp tuyến đi qua H vuông góc OH`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Lấy điểm H trên đường tròn và dựng đường thẳng tiếp xúc với đường tròn tại đúng điểm H (d = R).`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,H,p0,p1,R},proof,validation:proof,
  measure:{rCm,dCm:rCm,intersections:1},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy điểm tiếp xúc H trên đỉnh đường tròn','Chấm điểm H nằm đúng trên đường tròn sao cho OH có độ dài bằng R.','OH vừa là bán kính vừa là khoảng cách từ O tới tiếp tuyến.',{type:'point',p:H,name:'H',smoothTouch:true,focusPoints:[H]},'pencil',800,null,'','Chấm điểm H trên đỉnh đường tròn.'),
   step(`Kẻ bán kính OH = ${fmtCm(rCm)} cm`,`Đặt thước nối tâm O với tiếp điểm H.`,`Bán kính OH = R = ${fmtCm(rCm)} cm.`,{type:'line',a:O,b:H,rulerSpan:[O,H],result:true,focusPoints:[O,H]},'ruler',1050,null,'',`Kẻ bán kính O H dài ${fmtCm(rCm)} xăng-ti-mét.`),
   step('Đặt ê-ke vuông góc với OH tại điểm H','Áp một cạnh góc vuông ê-ke dọc theo bán kính OH sao cho đỉnh vuông trùng đúng H.','Dùng ê-ke giúp đường thẳng chạm đúng một điểm duy nhất H.',{type:'setSquarePlace',at:H,along:[0,220],side:-1,focusPoints:[H]},'setsquare',1150,{kind:'setsquare',at:H,along:[0,220],side:-1},'','Áp ê ke trùng với O H và đặt đỉnh vuông tại tiếp điểm H.'),
   step('Kẻ đường thẳng tiếp xúc với đường tròn tại H','Giữ ê-ke và kéo bút chì qua H dọc cạnh góc vuông còn lại.','Đường thẳng chỉ chạm đường tròn đúng tại H, không cắt xuyên vào trong.',{type:'line',a:p0,b:p1,withSetSquare:true,setSquareAt:H,along:[0,220],side:-1,color:'#c04b14',width:3.8,focusPoints:[H]},'setsquare',1250,null,'','Kẻ đường thẳng tiếp xúc với đường tròn tại duy nhất điểm H.'),
   step('Nhấc ê-ke và đánh dấu góc vuông tại tiếp điểm H','Nhấc ê-ke ra ngoài để quan sát điểm tiếp xúc H.','Không vẽ hai giao điểm khi d = R.',{type:'setSquareLift',at:H,along:[0,220],side:-1,size:260,toAt:[H[0]+90,H[1]-80]},'setsquare',800,null,'','Nhấc ê ke ra khỏi bảng vẽ.'),
   step('Đánh dấu ký hiệu góc vuông tại H','Vẽ ký hiệu góc vuông tại tiếp điểm H thể hiện OH ⊥ tiếp tuyến.','Dấu hiệu nhận biết: đi qua điểm trên (O) và vuông góc bán kính tại điểm đó.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,1],size:15,focusPoints:[H]},'pencil',900,null,'','Đánh dấu góc vuông tại tiếp điểm H.'),
   step('Kiểm tra và kết luận',`OH = d = R = ${fmtCm(rCm)} cm và OH ⊥ đường thẳng tại H ⇒ có đúng 1 điểm chung H (tiếp tuyến).`,'Cả hai mệnh đề đều đúng: d = R ⇔ tiếp xúc tại 1 điểm duy nhất.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[1,0],v:[0,1],size:15},conclusion:`d = OH = R = ${fmtCm(rCm)} cm ⇒ tiếp xúc tại 1 điểm H`,items:[`d = R = ${fmtCm(rCm)} cm`,'Số điểm chung: 1 (tiếp điểm H)','Tiếp tuyến vuông góc bán kính OH']},'none',1300,null,'Đạt nếu OH = R, OH ⊥ tiếp tuyến tại H và chỉ có 1 điểm chung H.','Hoàn thành bài vẽ đường thẳng tiếp xúc đường tròn tại một điểm.')
  ]
 };
}
