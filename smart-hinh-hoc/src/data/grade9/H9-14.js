import {
 SVG_UNITS_PER_CM,
 dist,
 pointLineDistance,
 lineCircleIntersections
} from '../../core/geometry.js';
import {CH5,SRC_CH5_16,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-14 – Vẽ đường thẳng cắt đường tròn tại hai điểm (d < R). */
export function createH914Lesson({rCm=3.1,dCm=1.6}={}){
 if(!(rCm>1.5&&rCm<=4.2&&dCm>=0&&dCm<rCm))throw new Error('H9-14: Cát tuyến của đường tròn đòi hỏi 0 ≤ d < R.');
 const O=[480,295],R=rCm*SVG_UNITS_PER_CM,dPx=dCm*SVG_UNITS_PER_CM;
 const H=[O[0],O[1]-dPx];
 const p0=[230,H[1]],p1=[730,H[1]];
 const cuts=lineCircleIntersections(p0,p1,O,R);
 if(cuts.length!==2)throw new Error('H9-14: Đường thẳng phải cắt đường tròn tại đúng 2 điểm.');
 const [A,B]=[...cuts].sort((u,v)=>u[0]-v[0]);
 const dActual=pointLineDistance(O,p0,p1);
 const verified=Math.abs(dActual-dPx)<1e-6&&dActual<R&&Math.abs(dist(A,H)-dist(H,B))<1e-5;
 const proof={rCm,dCm,dActualCm:dActual/SVG_UNITS_PER_CM,abCm:dist(A,B)/SVG_UNITS_PER_CM,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Khoảng cách từ tâm O đến cát tuyến là OH = d = ${fmtCm(dCm)} cm < R = ${fmtCm(rCm)} cm.`,
  `Đường thẳng cắt đường tròn tại hai điểm phân biệt A, B (AB ≈ ${proof.abCm.toFixed(2)} cm).`,
  `OH ⊥ AB tại trung điểm H của đoạn thẳng AB.`
 ];

 return {
  id:'H9-14',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường thẳng cắt đường tròn tại hai điểm',sidebarTitle:'Đường thẳng cắt đường tròn',
  subtitle:`Dựng OH = ${fmtCm(dCm)} cm < R = ${fmtCm(rCm)} cm rồi kẻ cát tuyến vuông góc OH cắt (O; R) tại hai điểm A, B`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Dựng đường thẳng a cách tâm O một khoảng d = ${fmtCm(dCm)} cm < R, xác định hai giao điểm A, B và kiểm tra H là trung điểm của AB.`,
  parameters:{rCm,dCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,H,A,B,p0,p1,R},proof,validation:proof,
  measure:{rCm,dCm,abCm:proof.abCm,intersections:2},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step(`Đo từ tâm O lên trên đoạn OH = ${fmtCm(dCm)} cm`,`Từ tâm O kẻ đoạn thẳng đứng dài ${fmtCm(dCm)} cm < R lên phía trên.`,'Vì d < R nên điểm H nằm bên trong đường tròn.',{type:'line',a:O,b:H,rulerSpan:[O,H],aux:true,focusPoints:[O,H]},'ruler',1050,null,'',`Từ tâm O, kẻ đoạn O H thẳng đứng lên trên dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step('Chấm điểm H nằm trong đường tròn','Đánh dấu chân đường vuông góc H tại đầu mút trên.','H nằm trong hình tròn nên đường thẳng qua H chắc chắn cắt đường tròn.',{type:'point',p:H,name:'H',smoothTouch:true,focusPoints:[H]},'pencil',750,null,'','Chấm điểm H bên trong đường tròn.'),
   step('Áp ê-ke vuông góc với OH tại H','Áp một cạnh góc vuông ê-ke dọc theo OH, đỉnh vuông đặt tại H.','Đảm bảo OH vuông góc với đường thẳng sắp kẻ.',{type:'setSquarePlace',at:H,along:[0,220],side:-1,focusPoints:[H]},'setsquare',1150,{kind:'setsquare',at:H,along:[0,220],side:-1},'','Áp ê ke dọc theo O H tại đỉnh vuông H.'),
   step('Kẻ cát tuyến đi qua H cắt đường tròn tại hai điểm','Giữ ê-ke tại H, kẻ đường thẳng đi qua H xuyên qua hai phía của đường tròn.','Đường thẳng cắt đường tròn tại 2 điểm gọi là cát tuyến.',{type:'line',a:p0,b:p1,withSetSquare:true,setSquareAt:H,along:[0,220],side:-1,color:'#0c7866',width:3.4,focusPoints:[A,B]},'setsquare',1200,null,'','Kẻ đường thẳng đi qua H cắt đường tròn tại hai điểm.'),
   step('Đánh dấu hai giao điểm A và B','Chấm hai giao điểm A (bên trái) và B (bên phải) trên đường tròn.','Khoảng cách giữa A và B là 2√(R² − d²).',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',700,null,'','Chấm giao điểm A.'),
   step('Đánh dấu giao điểm thứ hai B','Chấm điểm B bên phải.','Kiểm tra AH = HB.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',700,null,'','Chấm giao điểm B.'),
   step('Đánh dấu góc vuông tại H và hai nửa bằng nhau AH = HB','Vẽ ký hiệu góc vuông tại H.','OH là đường cao hạ từ tâm xuống dây AB nên H là trung điểm AB.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,1],size:14,focusPoints:[H]},'pencil',800,null,'','Đánh dấu góc vuông tại H.'),
   step('Ký hiệu hai nửa AH = HB','Đánh dấu gạch bằng nhau trên HA và HB.','Hệ thức dây cung: HA = HB = √(R² − OH²).',{type:'ticks',pairs:[{a:A,b:H,count:1},{a:H,b:B,count:1}],count:1,focusPoints:[H]},'pencil',800,null,'','Ký hiệu H A bằng H B.'),
   step('Kiểm tra và kết luận',`OH = ${fmtCm(dCm)} cm < R = ${fmtCm(rCm)} cm ⇒ Đường thẳng cắt đường tròn tại 2 điểm A, B; AB ≈ ${proof.abCm.toFixed(2)} cm.`,'Khi d → 0 cát tuyến trở thành đường kính dài nhất; khi d → R cát tuyến tiến tới tiếp tuyến.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[1,0],v:[0,1],size:14},conclusion:`d = OH = ${fmtCm(dCm)} cm < R ⇒ cắt đường tròn tại 2 điểm A, B`,items:[`d < R (${fmtCm(dCm)} < ${fmtCm(rCm)} cm)`,`Số điểm chung: 2 (A, B)`,`HA = HB = √(R² − d²)`]},'none',1300,null,'Đạt nếu d < R, đường thẳng cắt đường tròn tại 2 điểm A, B và HA = HB.','Hoàn thành bài vẽ đường thẳng cắt đường tròn tại hai điểm.')
  ]
 };
}
