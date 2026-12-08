import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-35 – Vẽ đa giác đều n cạnh nội tiếp đường tròn bằng chia đều góc ở tâm 360°/n (thực hành đo góc). */
export function createH935Lesson({n=5,rCm=3.2}={}){
 if(!Number.isInteger(n)||n<3||n>10||!(rCm>1.5&&rCm<=4.2)){
  throw new Error('H9-35: Số cạnh n nguyên trong [3; 10] và bán kính ∈ (1,5; 4,2] cm.');
 }
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const stepDeg=360/n,stepRad=(2*Math.PI)/n;
 const pts=Array.from({length:n},(_,i)=>polar(O,R,-Math.PI/2+i*stepRad));
 const sideLens=pts.map((p,i)=>dist(p,pts[(i+1)%n]));
 const allSidesEqual=sideLens.every(L=>Math.abs(L-sideLens[0])<1e-5);
 const cAngs=pts.map((p,i)=>angleBetweenRaysDeg(O,p,pts[(i+1)%n]));
 const allAngEqual=cAngs.every(a=>Math.abs(a-stepDeg)<1e-5);
 const verified=allSidesEqual&&allAngEqual&&pts.every(p=>Math.abs(dist(O,p)-R)<1e-6);
 const proof={n,rCm,centralDeg:stepDeg,sideCm:sideLens[0]/SVG_UNITS_PER_CM,allSidesEqual,allAngEqual,verified};

 const labels=['A','B','C','D','E','F','G','H','I','J'].slice(0,n);
 const mark1=polar(O,210,-Math.PI/2+stepRad);
 const checkItems=[
  `Góc ở tâm chia đều: α = 360° / ${n} = ${fmtCm(Number(stepDeg.toFixed(1)))}°.`,
  `Tất cả ${n} đỉnh cùng cách đều tâm O đúng bán kính R = ${fmtCm(rCm)} cm.`,
  `Các cạnh đa giác đều bằng nhau: cạnh ≈ ${proof.sideCm.toFixed(2)} cm.`
 ];

 return {
  id:'H9-35',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đa giác đều nội tiếp đường tròn bằng chia đều góc ở tâm',sidebarTitle:'Đa giác đều chia góc ở tâm',
  subtitle:`Thực hành chia góc ở tâm 360°/${n} = ${fmtCm(Number(stepDeg.toFixed(1)))}° bằng thước đo góc quanh tâm O của (O; ${fmtCm(rCm)} cm)`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Bằng cách chia góc ở tâm thành ${n} phần bằng nhau (mỗi góc ${fmtCm(Number(stepDeg.toFixed(1)))}°), hãy vẽ đa giác đều ${n} cạnh nội tiếp đường tròn (O).`,
  parameters:{n,rCm},tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,pts,R,n},proof,validation:proof,
  measure:{n,rCm,centralDeg:stepDeg,sideCm:proof.sideCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step(`Chấm đỉnh đầu tiên ${labels[0]} và kẻ bán kính O${labels[0]}`,`Chấm đỉnh ${labels[0]} ở phía trên cùng của đường tròn và nối bán kính O${labels[0]} làm tia gốc 0°.`,`Mỗi góc ở tâm tiếp theo có số đo 360° / ${n} = ${fmtCm(Number(stepDeg.toFixed(1)))}°.`,{type:'point',p:pts[0],name:labels[0],smoothTouch:true,focusPoints:[pts[0]]},'pencil',700,null,'',`Chấm đỉnh đầu tiên ${labels[0]}.`),
   step(`Kẻ bán kính đầu O${labels[0]}`,`Đặt thước nối O với ${labels[0]}.`,'Tia chuẩn để đặt vạch 0° của thước đo góc.',{type:'line',a:O,b:pts[0],rulerSpan:[O,pts[0]],aux:true},'ruler',900,null,'',`Kẻ bán kính O ${labels[0]}.`),
   step(`Đặt thước đo góc tại tâm O đánh dấu góc ở tâm ${fmtCm(Number(stepDeg.toFixed(1)))}°`,`Đặt tâm thước đo góc tại O, vạch 0° trùng O${labels[0]} và đánh dấu góc ${fmtCm(Number(stepDeg.toFixed(1)))}° sang bên phải.`,'Lưu ý: đây là phép vẽ thực hành đo góc bằng thước đo góc (khác dựng thước – compa thuần túy).',{type:'protractorMark',center:O,degrees:stepDeg,rotation:-90,face:-1,markPoint:mark1,aux:true,focusPoints:[O,mark1]},'protractor',1300,{kind:'protractor',center:O,rotation:-90,face:-1,mark:stepDeg},'',`Đặt thước đo góc tại tâm O và đánh dấu góc ở tâm ${fmtCm(Number(stepDeg.toFixed(1)))} độ.`),
   step(`Kẻ bán kính O${labels[1]} và chấm đỉnh ${labels[1]}`,`Nối tâm O qua vạch vừa chấm cắt đường tròn tại ${labels[1]} và xoay tương tự các góc ${fmtCm(Number(stepDeg.toFixed(1)))}° liên tiếp.`,'Không thay đổi khoảng bán kính khi xác định giao điểm trên đường tròn.',{type:'line',a:O,b:pts[1],rulerSpan:[O,mark1],aux:true,focusPoints:[O,pts[1]]},'ruler',1000,null,'',`Kẻ bán kính O ${labels[1]}.`),
   ...pts.slice(1).map((pt,idx)=>step(`Chấm đỉnh ${labels[idx+1]} (góc ở tâm tích lũy ${(idx+1)*stepDeg}°)` ,`Đánh dấu đỉnh ${labels[idx+1]} nằm trên đường tròn sau khi quay thêm ${fmtCm(Number(stepDeg.toFixed(1)))}° từ đỉnh trước.`,'Các điểm chia đường tròn thành các cung bằng nhau.',{type:'point',p:pt,name:labels[idx+1],smoothTouch:true,focusPoints:[pt]},'pencil',600,null,'',`Đánh dấu đỉnh ${labels[idx+1]}.`)),
   ...pts.map((p,i)=>{
    const q=pts[(i+1)%n],la=labels[i],lb=labels[(i+1)%n];
    return step(`Nối cạnh ${la}${lb}`,`Đặt thước nối liên tiếp hai đỉnh kế nhau ${la} và ${lb}.`,`Tất cả ${n} cạnh đều bằng nhau.`,{type:'line',a:p,b:q,rulerSpan:[p,q],color:'#0c7866',width:3.5,focusPoints:[p,q]},'ruler',750,null,'',`Nối cạnh ${la} ${lb}.`);
   }),
   step('Kiểm tra và kết luận',`Đa giác đều ${n} cạnh nội tiếp (O; ${fmtCm(rCm)} cm): góc ở tâm = ${fmtCm(Number(stepDeg.toFixed(1)))}°, cạnh ≈ ${proof.sideCm.toFixed(2)} cm.`,'Phương pháp chia đều góc 360°/n bằng thước đo góc là cách thực hành trực quan cho đa giác đều n cạnh.',{type:'finishSummary',conclusion:`Đa giác đều ${n} cạnh nội tiếp (O; ${fmtCm(rCm)} cm) · góc tâm ${fmtCm(Number(stepDeg.toFixed(1)))}°`,items:[`Góc ở tâm: 360°/${n} = ${fmtCm(Number(stepDeg.toFixed(1)))}°`,`Các đỉnh đều cách O đúng ${fmtCm(rCm)} cm`,`Các cạnh đều ≈ ${proof.sideCm.toFixed(2)} cm`]},'none',1300,null,'Đạt nếu các đỉnh thuộc (O) và các góc ở tâm kế tiếp bằng 360°/n.','Hoàn thành vẽ đa giác đều nội tiếp bằng chia đều góc ở tâm.')
  ]
 };
}
