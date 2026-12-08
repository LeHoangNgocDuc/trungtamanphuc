import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 cross2,
 unitVector,
 circleIntersections,
 lineIntersection,
 angleBetweenRaysDeg,
 triangleFromSSS
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const step=(title,teacher,warning,action,instrument='none',duration=1300,afterTool=null,check='',speechText='')=>({
 title,
 teacher,
 speechText:speechText||teacher,
 warning,
 action,
 instrument,
 duration,
 afterTool,
 check
});

const CH4='Chương IV · Tam giác bằng nhau';
const SRC_B15='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 15: Các trường hợp bằng nhau của tam giác vuông';
const SRC_B16='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 16: Tam giác cân. Đường trung trực của đoạn thẳng';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 7 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H7-14 – Vẽ tam giác vuông biết hai cạnh góc vuông. */
export function createH714RightTwoLegsLesson({abCm=6,acCm=4}={}){
 if(!(abCm>0&&acCm>0))throw new Error('H7-14: Hai cạnh góc vuông phải là số dương.');
 const ab=abCm*SVG_UNITS_PER_CM,ac=acCm*SVG_UNITS_PER_CM;
 const A=[310,435],B=[A[0]+ab,A[1]],C=[A[0],A[1]-ac];
 const rayEnd=[A[0],A[1]-ac-65];
 const rLen=Math.max(ab+45,350),rEnd=polar(A,rLen,0);
 const along=[240,0];
 const dotAC=dot2(unitVector(A,B),unitVector(A,C));
 const bc=dist(B,C);
 const pythErr=Math.abs(ab*ab+ac*ac-bc*bc);
 const proof={
  dotABAC:dotAC,perpendicular:Math.abs(dotAC)<1e-8,
  ab:abCm,ac:acCm,bc:bc/SVG_UNITS_PER_CM,pythErr,
  verified:Math.abs(dotAC)<1e-8&&pythErr<1e-4
 };
 const checkItems=[`AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm.`,'Tích vô hướng hai cạnh góc vuông bằng 0 (∠BAC = 90°).',`Cạnh huyền BC ≈ ${(bc/SVG_UNITS_PER_CM).toFixed(2)} cm (thỏa AB² + AC² = BC²).`];
 return {
  id:'H7-14',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác vuông biết hai cạnh góc vuông',sidebarTitle:'Vẽ tam giác vuông biết 2 cạnh góc vuông',
  subtitle:`Đề bài mẫu: Dựng ΔABC vuông tại A với AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm`,
  problem:`Dựng tam giác ABC vuông tại A biết hai cạnh góc vuông AB = ${fmtCm(abCm)} cm và AC = ${fmtCm(acCm)} cm.`,
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B15,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,ab,ac},proof,measure:{ab:abCm,ac:acCm,bc:bc/SVG_UNITS_PER_CM,dot:dotAC},
  steps:[
   step('Chấm đỉnh góc vuông A','Em chấm điểm A làm đỉnh góc vuông của tam giác.','Chừa khoảng trống phía trên A để dựng cạnh góc vuông thứ hai.',{type:'point',p:A,name:'A',dx:-20,dy:16,smoothTouch:true},'pencil',900,null,'','Em chấm điểm A làm đỉnh góc vuông của tam giác.'),
   step(`Đo cạnh góc vuông AB = ${fmtCm(abCm)} cm`,`Em đặt vạch 0 tại A và xác định điểm B tại vạch ${fmtCm(abCm)} cm.`,'Căn đúng vạch số 0 tại A.',{type:'rulerMarkFocus',enterFrom:{origin:[A[0]-20,A[1]+95],angle:.08},a:A,b:rEnd,length:rLen,sweepFromCm:0,sweepToCm:abCm,marks:[{cm:0,label:'0'},{cm:abCm,label:`${fmtCm(abCm)} cm`}],guidePoint:B,badge:`AB = ${fmtCm(abCm)} cm`,focusPoints:[A,B]},'ruler',1300,{kind:'ruler',a:A,b:rEnd},'',`Em đặt vạch không tại A và xác định điểm B tại vạch ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Chấm B và kẻ cạnh AB','Em chấm điểm B rồi kẻ đoạn thẳng AB.','Dừng đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1250,null,'','Em kẻ đoạn thẳng A B dọc theo mép thước.'),
   step('Đánh dấu tên đỉnh B','Em ghi rõ tên đỉnh B ở đầu mút bên phải.','Giữ nhãn B rõ ràng.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu tên đỉnh B.'),
   step('Đặt ê-ke tại đỉnh vuông A','Em áp một cạnh góc vuông của ê-ke trùng cạnh AB, đỉnh góc vuông của ê-ke trùng đúng điểm A.','Không dùng cạnh huyền ê-ke để dựng góc vuông.',{type:'setSquarePlace',at:A,along,side:-1,focusPoints:[A]},'setsquare',1300,{kind:'setsquare',at:A,along,side:-1},'','Em áp một cạnh góc vuông của ê ke trùng cạnh A B, đỉnh góc vuông trùng đúng điểm A.'),
   step('Kẻ tia Ay vuông góc AB','Giữ ê-ke cố định, em kẻ tia Ay thẳng đứng lên trên dọc theo cạnh góc vuông còn lại.','Kẻ sát cạnh góc vuông của ê-ke từ A lên trên.',{type:'line',a:A,b:rayEnd,rulerSpan:[A,rayEnd],aux:true,lineLabel:{p:rayEnd,text:'y',dx:-16,dy:-6}},'setsquare',1350,{kind:'setsquare',at:A,along,side:-1},'','Giữ ê ke cố định, em kẻ tia A y thẳng đứng lên trên dọc theo cạnh góc vuông còn lại.'),
   step('Nhấc ê-ke khỏi đỉnh A','Em nhấc ê-ke ra để đặt thước chia vạch đo cạnh AC.','Tia Ay đã vuông góc với AB tại A.',{type:'setSquareLift',at:A,toAt:[A[0]-90,A[1]-70],along,side:-1,focusPoints:[A]},'setsquare',950,null,'','Em nhấc ê ke ra khỏi đỉnh A.'),
   step(`Đo cạnh AC = ${fmtCm(acCm)} cm trên tia Ay`,`Đặt vạch 0 tại A dọc tia Ay, em tìm vạch ${fmtCm(acCm)} cm để xác định đỉnh C.`,'Đo dọc chính xác theo tia Ay.',{type:'rulerMarkFocus',a:A,b:rayEnd,sweepFromCm:0,sweepToCm:acCm,marks:[{cm:0,label:'0'},{cm:acCm,label:`${fmtCm(acCm)} cm`}],guidePoint:C,badge:`AC = ${fmtCm(acCm)} cm`,focusPoints:[C]},'ruler',1300,{kind:'ruler',a:A,b:rayEnd},'',`Đặt vạch không tại A dọc tia A y, em tìm vạch ${fmtCm(acCm)} xăng-ti-mét để xác định đỉnh C.`),
   step('Chấm đỉnh C và tô cạnh AC','Em chấm điểm C tại vạch vừa đo rồi tô đậm cạnh AC.','Dừng đúng tại C.',{type:'point',p:C,name:'C',dx:-18,dy:-12,smoothTouch:true},'pencil',900,null,'','Em chấm đỉnh C tại vạch vừa đo.'),
   step('Tô đậm cạnh AC','Em nối chính xác đoạn thẳng AC.','Cạnh AC vuông góc AB.',{type:'line',a:A,b:C,rulerSpan:[A,rayEnd],result:true},'ruler',1100,null,'','Em nối chính xác đoạn thẳng A C.'),
   step('Nối cạnh huyền BC','Em đặt thước thẳng qua B và C rồi kẻ cạnh huyền BC.','Mép thước đi qua đúng cả B và C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true,focusPoints:[B,C]},'ruler',1350,null,'','Em đặt thước thẳng qua B và C rồi kẻ cạnh huyền B C.'),
   step('Đánh dấu góc vuông tại A','Em vẽ ký hiệu góc vuông tại đỉnh A.','Ký hiệu góc vuông đặt gọn giữa hai cạnh AB và AC.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:18,focusPoints:[A]},'pencil',1050,null,'','Em vẽ ký hiệu góc vuông tại đỉnh A.'),
   step('Kiểm tra và kết luận',`Tam giác ABC vuông tại A (tích vô hướng = 0) với AB = ${fmtCm(abCm)} cm và AC = ${fmtCm(acCm)} cm.`,'Kiểm tra lại bằng ê-ke và thước chia vạch.',{type:'finishSummary',vertex:A,highlightRightAngle:{vertex:A,u:[1,0],v:[0,-1],size:18},conclusion:`ΔABC vuông tại A (AB=${fmtCm(abCm)} cm, AC=${fmtCm(acCm)} cm)`,items:[`AB = ${fmtCm(abCm)} cm`,`AC = ${fmtCm(acCm)} cm`,'∠A = 90° (u·v = 0)']},'none',1300,null,'Đạt nếu ∠A = 90° và đúng độ dài hai cạnh góc vuông.',`Tam giác A B C vuông tại A với A B bằng ${fmtCm(abCm)} xăng-ti-mét và A C bằng ${fmtCm(acCm)} xăng-ti-mét.`)
  ]
 };
}

/** H7-15 – Vẽ tam giác vuông biết cạnh huyền và góc nhọn (nửa đường tròn đường kính BC + góc nhọn ∠B). */
export function createH715RightHypotenuseAngleLesson({bcCm=7,angleBDeg=35}={}){
 if(!(bcCm>0&&angleBDeg>5&&angleBDeg<85))throw new Error('H7-15: Cạnh huyền phải dương và góc nhọn thuộc (5°, 85°).');
 const bc=bcCm*SVG_UNITS_PER_CM,radB=(angleBDeg*Math.PI)/180;
 const B=[295,435],C=[B[0]+bc,B[1]],O=lerp(B,C,.5),R=bc/2;
 const abLen=bc*Math.cos(radB);
 const A=polar(B,abLen,-radB);
 const markB=polar(B,215,-radB);
 const rayB=polar(B,Math.min(bc,abLen+55),-radB);
 const uAB=unitVector(A,B),uAC=unitVector(A,C);
 const dotA=dot2(uAB,uAC),angB=angleBetweenRaysDeg(B,C,A);
 const proof={
  bc:bcCm,angleB:angB,dotA,
  perpendicular:Math.abs(dotA)<1e-6,
  onCircle:Math.abs(dist(O,A)-R)<1e-5,
  verified:Math.abs(dotA)<1e-6&&Math.abs(angB-angleBDeg)<1e-5&&Math.abs(dist(O,A)-R)<1e-5
 };
 const checkItems=[`Cạnh huyền BC = ${fmtCm(bcCm)} cm.`,`Góc nhọn ∠B = ${angleBDeg}° (suy ra ∠C = ${90-angleBDeg}°).`,'A thuộc nửa đường tròn đường kính BC nên ∠BAC = 90° (tích vô hướng = 0).'];
 return {
  id:'H7-15',grade:7,chapter:CH4,template:'v4',sourceType:'Web – Mở rộng',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác vuông biết cạnh huyền và một góc nhọn',sidebarTitle:'Vẽ tam giác vuông (cạnh huyền, góc nhọn)',
  subtitle:`Dựng nửa đường tròn đường kính BC = ${fmtCm(bcCm)} cm và tia góc nhọn ∠B = ${angleBDeg}°`,
  problem:`Dựng tam giác ABC vuông tại A biết cạnh huyền BC = ${fmtCm(bcCm)} cm và góc nhọn ∠B = ${angleBDeg}°.`,
  tools:['Thước thẳng','Compa','Thước đo góc','Bút chì'],source:SRC_B15,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,O,R,bcCm,angleBDeg},proof,measure:{bc:bcCm,angleB:angB,dotA},
  steps:[
   step('Chấm B và C tạo cạnh huyền BC',`Em vẽ cạnh huyền BC nằm ngang dài ${fmtCm(bcCm)} cm.`,'Vẽ cạnh huyền làm đường kính của nửa đường tròn.',{type:'point',p:B,name:'B',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đầu mút B của cạnh huyền.'),
   step('Kẻ cạnh huyền BC',`Em đặt thước và kẻ cạnh huyền BC = ${fmtCm(bcCm)} cm.`,'Đo đúng độ dài cạnh huyền.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1300,null,'',`Em kẻ cạnh huyền B C dài ${fmtCm(bcCm)} xăng-ti-mét.`),
   step('Đánh dấu C và chuẩn bị dựng trung điểm O','Em đánh dấu đỉnh C rồi dùng compa dựng trung điểm O của cạnh huyền BC.','Không chấm ước lượng trung điểm O hay đo chia đôi bằng thước.',{type:'point',p:C,name:'C',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đỉnh C và chuẩn bị dùng com pa dựng trung điểm O của B C.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'O',pName:'P',qName:'Q',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đặt compa tại O mở bán kính OB','Em đặt mũi kim compa vào O và mở đầu chì chạm đúng B.','Bán kính bằng một nửa độ dài cạnh huyền BC.',{type:'compassOpen',center:O,fromRadius:65,radius:R,angle:Math.PI,badge:`R = ${fmtCm(bcCm/2)} cm`,focusPoints:[O,B]},'compass',1250,{kind:'compass',center:O,radius:R,angle:Math.PI},'','Em đặt mũi kim com pa vào O và mở đầu chì chạm đúng B.'),
   step('Quay nửa đường tròn đường kính BC','Giữ kim tại O, em quay nửa đường tròn phía trên cạnh BC đi từ B sang C.','Mọi điểm trên nửa đường tròn đều nhìn đoạn BC dưới một góc vuông.',{type:'arc',center:O,radius:R,start:Math.PI,end:Math.PI*2,aux:true,focusPoints:[O]},'compass',1600,null,'','Giữ kim tại O, em quay nửa đường tròn đường kính B C ở phía trên.'),
   step(`Đặt thước đo góc tại B đánh dấu ${angleBDeg}°`,`Đặt tâm thước đo góc tại B, căn vạch 0° trùng BC rồi đánh dấu góc nhọn ${angleBDeg}°.`,'Đọc đúng thang từ 0° trên tia BC.',{type:'protractorMark',center:B,degrees:angleBDeg,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1350,null,'',`Đặt tâm thước đo góc tại B, căn vạch không độ trùng B C rồi đánh dấu góc ${angleBDeg} độ.`),
   step('Kẻ tia Bx cắt nửa đường tròn','Em đặt thước qua B và điểm dấu rồi kẻ tia Bx cắt nửa đường tròn tại điểm A.','Giao điểm A với nửa đường tròn là đỉnh góc vuông.',{type:'line',a:B,b:rayB,rulerSpan:[B,rayB],aux:true},'ruler',1300,null,'','Em đặt thước qua B và điểm dấu rồi kẻ tia B x cắt nửa đường tròn tại A.'),
   step('Chấm đỉnh góc vuông A','Em chấm giao điểm A nằm trên nửa đường tròn.','Điểm A khác B và khác C.',{type:'point',p:A,name:'A',dx:6,dy:-16,smoothTouch:true,focusPoints:[A]},'pencil',950,null,'','Em chấm giao điểm A trên nửa đường tròn.'),
   step('Tô đậm cạnh AB và nối AC','Em tô đậm cạnh góc vuông AB rồi đặt thước nối A với C.','Nối chính xác từ A đến C.',{type:'line',a:B,b:A,rulerSpan:[B,A],result:true},'ruler',1150,null,'','Em tô đậm cạnh góc vuông A B.'),
   step('Nối cạnh góc vuông AC','Em nối đỉnh A với đỉnh C để khép kín tam giác vuông ABC.','Kiểm tra ∠BAC đúng bằng 90 độ.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1200,null,'','Em nối đỉnh A với đỉnh C để khép kín tam giác vuông A B C.'),
   step('Đánh dấu góc vuông A và góc nhọn B','Em đánh dấu ký hiệu góc vuông tại A và cung góc nhọn tại B.','Góc vuông tại A chắn nửa đường tròn đường kính BC.',{type:'rightAngle',vertex:A,u:uAB,v:uAC,size:17,focusPoints:[A]},'pencil',1050,null,'','Em đánh dấu ký hiệu góc vuông tại A.'),
   step('Đánh dấu góc nhọn ∠B',`Em đánh dấu cung góc ∠B = ${angleBDeg}°.`,'Góc còn lại ∠C phụ với ∠B.',{type:'angleMark',vertex:B,radius:52,start:-radB,end:0,tickCount:1,focusPoints:[B]},'pencil',1000,null,'',`Em đánh dấu cung góc nhọn B bằng ${angleBDeg} độ.`),
   step('Kiểm tra và kết luận',`Tam giác ABC vuông tại A, cạnh huyền BC = ${fmtCm(bcCm)} cm và ∠B = ${angleBDeg}° (∠C = ${90-angleBDeg}°).`,'Kiểm tra đủ ba điều kiện: góc vuông, cạnh huyền và góc nhọn.',{type:'finishSummary',vertex:A,highlightRightAngle:{vertex:A,u:uAB,v:uAC,size:17},conclusion:`ΔABC vuông tại A (BC=${fmtCm(bcCm)} cm, ∠B=${angleBDeg}°)`,angleLabels:[{p:polar(B,86,-radB/2),text:`${angleBDeg}°`}],items:[`BC = ${fmtCm(bcCm)} cm`,`∠B = ${angleBDeg}°`,'∠A = 90° (u·v = 0)']},'none',1300,null,'Đạt nếu ∠A = 90°, BC đúng độ dài và ∠B đúng số đo.',`Tam giác A B C vuông tại A có cạnh huyền B C bằng ${fmtCm(bcCm)} xăng-ti-mét và góc nhọn B bằng ${angleBDeg} độ.`)
  ]
 };
}

/** H7-16 – Vẽ tam giác vuông biết cạnh huyền và một cạnh góc vuông (nửa đường tròn + cung bán kính cạnh góc vuông). */
export function createH716RightHypotenuseLegLesson({bcCm=6.5,abCm=4}={}){
 if(!(bcCm>0&&abCm>0&&abCm<bcCm))throw new Error('H7-16: Cạnh góc vuông phải dương và nhỏ hơn cạnh huyền.');
 const bc=bcCm*SVG_UNITS_PER_CM,ab=abCm*SVG_UNITS_PER_CM;
 const B=[305,435],C=[B[0]+bc,B[1]],O=lerp(B,C,.5),R=bc/2;
 const cuts=circleIntersections(O,R,B,ab);
 const A=cuts.find(p=>p[1]<B[1]);
 if(!A)throw new Error('H7-16: Không tìm được giao điểm A phía trên cạnh huyền BC.');
 const uAB=unitVector(A,B),uAC=unitVector(A,C);
 const dotA=dot2(uAB,uAC),ac=dist(A,C);
 const pythErr=Math.abs(ab*ab+ac*ac-bc*bc);
 const angBA=angle(B,A);
 const proof={
  bc:bcCm,ab:abCm,ac:ac/SVG_UNITS_PER_CM,dotA,pythErr,
  verified:Math.abs(dotA)<1e-6&&pythErr<1e-4&&Math.abs(dist(B,A)-ab)<1e-5
 };
 const checkItems=[`Cạnh huyền BC = ${fmtCm(bcCm)} cm, cạnh góc vuông AB = ${fmtCm(abCm)} cm.`,`∠BAC = 90° (tích vô hướng = 0).`,`Thỏa định lí Pythagore: AB² + AC² = BC² (AC ≈ ${(ac/SVG_UNITS_PER_CM).toFixed(2)} cm).`];
 return {
  id:'H7-16',grade:7,chapter:CH4,template:'v4',sourceType:'Web – Mở rộng',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác vuông biết cạnh huyền và một cạnh góc vuông',sidebarTitle:'Vẽ tam giác vuông (cạnh huyền, 1 cạnh gv)',
  subtitle:`Dựng nửa đường tròn đường kính BC = ${fmtCm(bcCm)} cm cắt cung (B; ${fmtCm(abCm)} cm)`,
  problem:`Dựng tam giác ABC vuông tại A biết cạnh huyền BC = ${fmtCm(bcCm)} cm và cạnh góc vuông AB = ${fmtCm(abCm)} cm.`,
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B15,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,O,R,bc,ab,ac},proof,measure:{bc:bcCm,ab:abCm,ac:ac/SVG_UNITS_PER_CM,pythErr},
  steps:[
   step('Chấm B và kẻ cạnh huyền BC',`Em vẽ cạnh huyền BC nằm ngang dài ${fmtCm(bcCm)} cm.`,'Cạnh huyền luôn là cạnh dài nhất của tam giác vuông.',{type:'point',p:B,name:'B',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đầu mút B của cạnh huyền.'),
   step('Kẻ cạnh huyền BC',`Em kẻ đoạn thẳng BC = ${fmtCm(bcCm)} cm dọc theo mép thước.`,'Dừng đúng tại C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1300,null,'',`Em kẻ cạnh huyền B C dài ${fmtCm(bcCm)} xăng-ti-mét.`),
   step('Đánh dấu C và chuẩn bị dựng trung điểm O','Em đặt tên đỉnh C rồi dùng compa dựng trung điểm O của BC.','Không ước lượng bằng mắt hay chia đôi bằng thước vạch.',{type:'point',p:C,name:'C',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đỉnh C và chuẩn bị dùng com pa dựng trung điểm O của B C.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'O',pName:'P',qName:'Q',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Mở compa bán kính OB và quay nửa đường tròn','Em đặt mũi kim tại O, mở compa tới B rồi quay nửa đường tròn phía trên cạnh BC.','Nửa đường tròn đi qua đúng cả B và C.',{type:'compassOpen',center:O,fromRadius:65,radius:R,angle:Math.PI,badge:`R = ${fmtCm(bcCm/2)} cm`,focusPoints:[O,B]},'compass',1200,{kind:'compass',center:O,radius:R,angle:Math.PI},'','Em đặt mũi kim tại O và mở com pa tới B.'),
   step('Quay nửa đường tròn đường kính BC','Giữ kim tại O, quay nửa đường tròn phía trên BC.','Tất cả các điểm trên nửa đường tròn đều tạo góc vuông với BC.',{type:'arc',center:O,radius:R,start:Math.PI,end:Math.PI*2,aux:true,focusPoints:[O]},'compass',1550,null,'','Em quay nửa đường tròn đường kính B C phía trên.'),
   step(`Đặt compa tại B mở bán kính ${fmtCm(abCm)} cm`,`Chuyển mũi kim sang B, em chỉnh khẩu độ compa đúng bằng cạnh góc vuông AB = ${fmtCm(abCm)} cm.`,'Bán kính phải nhỏ hơn cạnh huyền BC.',{type:'compassOpen',center:B,fromRadius:R,radius:ab,angle:angBA+.3,badge:`AB = ${fmtCm(abCm)} cm`,focusPoints:[B]},'compass',1250,{kind:'compass',center:B,radius:ab,angle:angBA+.3},'',`Chuyển mũi kim sang B, em chỉnh com pa đúng bằng ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Quay cung tâm B cắt nửa đường tròn','Giữ kim tại B, em quay cung tròn cắt nửa đường tròn tại điểm A.','Giao điểm A vừa cách B đúng 4 cm vừa tạo góc vuông.',{type:'arc',center:B,radius:ab,start:angBA+.3,end:angBA-.3,aux:true,focusPoints:[A]},'compass',1350,null,'','Giữ kim tại B, em quay cung tròn cắt nửa đường tròn tại A.'),
   step('Đánh dấu đỉnh góc vuông A','Em cất compa rồi chấm giao điểm A trên nửa đường tròn.','A nằm trên cả nửa đường tròn lẫn cung tâm B.',{type:'point',p:A,name:'A',dx:-8,dy:-16,smoothTouch:true,focusPoints:[A]},'pencil',950,null,'','Em chấm giao điểm A trên nửa đường tròn.'),
   step('Nối cạnh góc vuông AB','Em đặt thước nối B với A.','Cạnh AB dài đúng bằng bán kính cung tâm B.',{type:'line',a:B,b:A,rulerSpan:[B,A],result:true},'ruler',1200,null,'','Em đặt thước nối cạnh góc vuông A B.'),
   step('Nối cạnh góc vuông AC','Em nối tiếp A với C để hoàn thiện tam giác vuông ABC.','Khép kín tam giác.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1200,null,'','Em nối tiếp cạnh góc vuông A C để hoàn thiện tam giác vuông A B C.'),
   step('Đánh dấu góc vuông tại A','Em vẽ ký hiệu góc vuông tại A.','Góc A bằng 90 độ.',{type:'rightAngle',vertex:A,u:uAB,v:uAC,size:17,focusPoints:[A]},'pencil',1050,null,'','Em vẽ ký hiệu góc vuông tại A.'),
   step('Kiểm tra và kết luận',`Tam giác ABC vuông tại A, BC = ${fmtCm(bcCm)} cm, AB = ${fmtCm(abCm)} cm và thỏa định lí Pythagore AB² + AC² = BC².`,'Luôn kiểm tra AB < BC và góc A = 90°.',{type:'finishSummary',vertex:A,highlightRightAngle:{vertex:A,u:uAB,v:uAC,size:17},conclusion:`ΔABC vuông tại A (BC=${fmtCm(bcCm)}, AB=${fmtCm(abCm)} cm)`,items:[`BC = ${fmtCm(bcCm)} cm`,`AB = ${fmtCm(abCm)} cm`,'AB² + AC² = BC²']},'none',1300,null,'Đạt nếu ∠A = 90° và thỏa định lí Pythagore.',`Tam giác A B C vuông tại A có cạnh huyền B C bằng ${fmtCm(bcCm)} xăng-ti-mét và cạnh góc vuông A B bằng ${fmtCm(abCm)} xăng-ti-mét.`)
  ]
 };
}

/** H7-17 – Dựng tam giác cân biết đáy và cạnh bên. */
export function createH717IsoscelesBaseSideLesson({baseCm=5,sideCm=6}={}){
 if(!(baseCm>0&&sideCm>baseCm/2))throw new Error('H7-17: Cạnh bên phải lớn hơn nửa cạnh đáy để hai cung cắt nhau.');
 const base=baseCm*SVG_UNITS_PER_CM,side=sideCm*SVG_UNITS_PER_CM;
 const A=[355,445],B=[A[0]+base,A[1]];
 const C=triangleFromSSS(A,B,side,side,-1);
 const angAC=angle(A,C),angBC=angle(B,C);
 const aA=angleBetweenRaysDeg(A,B,C),aB=angleBetweenRaysDeg(B,A,C);
 const proof={
  base:dist(A,B)/SVG_UNITS_PER_CM,ca:dist(C,A)/SVG_UNITS_PER_CM,cb:dist(C,B)/SVG_UNITS_PER_CM,
  equalSides:Math.abs(dist(C,A)-dist(C,B))<1e-5,equalBaseAngles:Math.abs(aA-aB)<1e-5,
  verified:Math.abs(dist(C,A)-side)<1e-5&&Math.abs(dist(C,B)-side)<1e-5&&Math.abs(aA-aB)<1e-5
 };
 const checkItems=[`Đáy AB = ${fmtCm(baseCm)} cm.`,`Hai cạnh bên bằng nhau: CA = CB = ${fmtCm(sideCm)} cm.`,`Hai góc ở đáy bằng nhau: ∠A = ∠B ≈ ${aA.toFixed(1)}°.`];
 return {
  id:'H7-17',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác cân biết cạnh đáy và cạnh bên',sidebarTitle:'Vẽ tam giác cân (đáy, cạnh bên)',
  subtitle:`Đề bài mẫu: Dựng ΔCAB cân tại C có đáy AB = ${fmtCm(baseCm)} cm và cạnh bên CA = CB = ${fmtCm(sideCm)} cm`,
  problem:`Dựng tam giác cân CAB (cân tại C) biết cạnh đáy AB = ${fmtCm(baseCm)} cm và cạnh bên dài ${fmtCm(sideCm)} cm.`,
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B16,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,base,side},proof,measure:{base:proof.base,ca:proof.ca,cb:proof.cb},
  steps:[
   step('Chấm điểm A và B tạo cạnh đáy AB',`Em chấm điểm A rồi đo vẽ cạnh đáy AB = ${fmtCm(baseCm)} cm.`,'Đặt vạch 0 tại A, chấm B đúng tại vạch độ dài đáy.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm điểm A ở đầu bên trái cạnh đáy.'),
   step('Kẻ cạnh đáy AB',`Em kẻ đoạn thẳng AB dài ${fmtCm(baseCm)} cm.`,'Dừng bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1250,null,'',`Em kẻ cạnh đáy A B dài ${fmtCm(baseCm)} xăng-ti-mét.`),
   step('Đánh dấu điểm B','Em đặt tên đầu mút bên phải là B.','Chuẩn bị dùng compa quay hai cung bằng nhau.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đầu mút B.'),
   step(`Đặt compa tại A mở bán kính ${fmtCm(sideCm)} cm`,`Em đặt mũi kim vào A và mở compa rộng đúng bằng cạnh bên ${fmtCm(sideCm)} cm.`,'Bán kính phải lớn hơn nửa đáy AB.',{type:'compassOpen',center:A,fromRadius:70,radius:side,angle:angAC+.3,badge:`r = ${fmtCm(sideCm)} cm`,focusPoints:[A]},'compass',1250,{kind:'compass',center:A,radius:side,angle:angAC+.3},'',`Em đặt mũi kim vào A và mở com pa rộng bằng ${fmtCm(sideCm)} xăng-ti-mét.`),
   step('Quay cung tròn tâm A','Giữ mũi kim tại A, em quay một cung phía trên đoạn AB.','Không để mũi kim trượt khỏi A.',{type:'arc',center:A,radius:side,start:angAC+.3,end:angAC-.3,aux:true,focusPoints:[A]},'compass',1350,{kind:'compass',center:A,radius:side,angle:angAC-.3},'','Giữ mũi kim tại A, em quay một cung phía trên đoạn A B.'),
   step('Dời compa sang B giữ nguyên độ mở','Em nhấc compa và chuyển mũi kim sang B, tuyệt đối giữ nguyên bán kính vừa mở.','Hai cạnh bên phải bằng nhau nên khẩu độ compa không được đổi.',{type:'compassTransfer',from:A,to:B,radius:side,fromAngle:angAC-.3,angle:angBC-.3,startLift:26,badge:`Giữ nguyên ${fmtCm(sideCm)} cm`,focusPoints:[B]},'compass',1350,{kind:'compass',center:B,radius:side,angle:angBC-.3},'','Em nhấc com pa và chuyển mũi kim sang B, giữ nguyên độ mở.'),
   step('Quay cung tâm B cắt cung tâm A','Giữ kim tại B, em quay cung tròn cắt cung đã vẽ từ A tại đỉnh C.','Giao điểm C cách đều A và B.',{type:'arc',center:B,radius:side,start:angBC-.3,end:angBC+.3,aux:true,focusPoints:[C]},'compass',1350,null,'','Giữ kim tại B, em quay cung tròn cắt cung đã vẽ từ A tại đỉnh C.'),
   step('Đánh dấu đỉnh C','Em cất compa rồi chấm giao điểm hai cung, gọi là C.','C nằm đúng trên cả hai cung.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm hai cung và gọi là C.'),
   step('Nối cạnh bên CA','Em đặt thước qua C và A rồi kẻ cạnh bên CA.','Mép thước đi qua đúng cả hai điểm.',{type:'line',a:C,b:A,rulerSpan:[C,A],result:true},'ruler',1200,null,'','Em đặt thước nối cạnh bên C A.'),
   step('Nối cạnh bên CB','Em nối tiếp C với B để khép kín tam giác cân CAB.','Độ dài CB bằng đúng CA.',{type:'line',a:C,b:B,rulerSpan:[C,B],result:true},'ruler',1200,null,'','Em nối tiếp cạnh bên C B.'),
   step('Đánh dấu hai cạnh bên bằng nhau CA = CB','Em gạch hai ký hiệu giống nhau lên hai cạnh bên CA và CB.','Dùng cùng một kiểu dấu gạch cho hai cạnh bằng nhau.',{type:'ticks',pairs:[{a:C,b:A,count:1},{a:C,b:B,count:1}],count:1,focusPoints:[C]},'pencil',1150,null,'','Em đánh dấu hai cạnh bên C A và C B bằng nhau.'),
   step('Kiểm tra và kết luận',`Tam giác CAB có CA = CB = ${fmtCm(sideCm)} cm nên là tam giác cân tại C (∠A = ∠B).`,'Kiểm tra hai cạnh bên bằng nhau và hai góc ở đáy bằng nhau.',{type:'finishSummary',vertex:C,conclusion:`ΔCAB cân tại C (CA = CB = ${fmtCm(sideCm)} cm)`,items:[`Đáy AB = ${fmtCm(baseCm)} cm`,`CA = CB = ${fmtCm(sideCm)} cm`,'∠A = ∠B']},'none',1300,null,'Đạt nếu CA = CB đúng cạnh bên đã cho.',`Tam giác C A B có C A bằng C B bằng ${fmtCm(sideCm)} xăng-ti-mét nên là tam giác cân tại C.`)
  ]
 };
}

/** H7-18 – Dựng tam giác cân biết đáy và góc ở đáy. */
export function createH718IsoscelesBaseAngleLesson({baseCm=6,baseAngleDeg=55}={}){
 if(!(baseCm>0&&baseAngleDeg>10&&baseAngleDeg<85))throw new Error('H7-18: Góc ở đáy tam giác cân phải là góc nhọn (10° < α < 85°).');
 const base=baseCm*SVG_UNITS_PER_CM,rad=(baseAngleDeg*Math.PI)/180;
 const A=[310,435],B=[A[0]+base,A[1]];
 const rayA=polar(A,320,-rad),rayB=polar(B,320,Math.PI+rad);
 const C=lineIntersection(A,rayA,B,rayB);
 const markA=polar(A,215,-rad),markB=polar(B,215,Math.PI+rad);
 const aA=angleBetweenRaysDeg(A,B,C),aB=angleBetweenRaysDeg(B,A,C);
 const ca=dist(C,A),cb=dist(C,B);
 const proof={
  angleA:aA,angleB:aB,ca:ca/SVG_UNITS_PER_CM,cb:cb/SVG_UNITS_PER_CM,
  equalAngles:Math.abs(aA-aB)<1e-5,equalSides:Math.abs(ca-cb)<1e-5,
  verified:Math.abs(aA-baseAngleDeg)<1e-4&&Math.abs(aB-baseAngleDeg)<1e-4&&Math.abs(ca-cb)<1e-5
 };
 const checkItems=[`Đáy AB = ${fmtCm(baseCm)} cm.`,`Hai góc ở đáy bằng nhau: ∠A = ∠B = ${baseAngleDeg}° (∠C = ${180-2*baseAngleDeg}°).`,'Hai cạnh bên CA = CB nên ΔCAB cân tại C.'];
 return {
  id:'H7-18',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác cân biết cạnh đáy và số đo góc ở đáy',sidebarTitle:'Vẽ tam giác cân (đáy, góc ở đáy)',
  subtitle:`Dựng đáy AB = ${fmtCm(baseCm)} cm và hai góc ở đáy ∠A = ∠B = ${baseAngleDeg}°`,
  problem:`Dựng tam giác cân CAB biết cạnh đáy AB = ${fmtCm(baseCm)} cm và góc ở đáy ∠A = ∠B = ${baseAngleDeg}°.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SRC_B16,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,baseCm,baseAngleDeg},proof,measure:{angleA:aA,angleB:aB,ca:proof.ca,cb:proof.cb},
  steps:[
   step('Chấm A và kẻ cạnh đáy AB',`Em vẽ cạnh đáy AB nằm ngang dài ${fmtCm(baseCm)} cm.`,'Chừa khoảng trống phía trên để hai tia cắt nhau.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm điểm A ở đầu bên trái cạnh đáy.'),
   step('Kẻ cạnh đáy AB',`Em kẻ đoạn thẳng AB = ${fmtCm(baseCm)} cm.`,'Dừng bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1250,null,'',`Em kẻ cạnh đáy A B dài ${fmtCm(baseCm)} xăng-ti-mét.`),
   step('Đánh dấu đầu mút B','Em đặt tên đỉnh B ở đầu mút bên phải.','Hai góc ở đáy sẽ dựng về cùng phía trên cạnh AB.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đỉnh B.'),
   step(`Đặt thước đo góc tại A đánh dấu ${baseAngleDeg}°`,`Đặt tâm thước tại A, vạch 0° trùng AB, em đánh dấu vạch ${baseAngleDeg}°.`,'Đọc thang bắt đầu từ 0° trên cạnh AB.',{type:'protractorMark',center:A,degrees:baseAngleDeg,rotation:0,face:1,markPoint:markA,aux:true,focusPoints:[A,markA]},'protractor',1350,null,'',`Đặt tâm thước đo góc tại A, căn vạch không độ trùng A B rồi đánh dấu vạch ${baseAngleDeg} độ.`),
   step('Kẻ tia Ax từ A qua điểm dấu','Em đặt thước qua A và điểm dấu rồi kẻ tia Ax hướng lên trên.','Kẻ đủ dài để cắt tia dựng từ B.',{type:'line',a:A,b:rayA,rulerSpan:[A,rayA],aux:true,lineLabel:{p:rayA,text:'x',dx:14,dy:-8}},'ruler',1250,null,'','Em đặt thước qua A và điểm dấu rồi kẻ tia A x.'),
   step(`Đặt thước đo góc tại B đánh dấu ${baseAngleDeg}°`,`Chuyển tâm thước sang B, căn vạch 0° trùng tia BA và đánh dấu góc ${baseAngleDeg}° ở cùng phía trên AB.`,'Lấy đúng cùng phía trên đáy AB.',{type:'protractorMark',center:B,degrees:180-baseAngleDeg,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1350,null,'',`Chuyển tâm thước sang B, căn vạch không độ trùng tia B A rồi đánh dấu góc ${baseAngleDeg} độ ở cùng phía trên cạnh A B.`),
   step('Kẻ tia By cắt tia Ax tại C','Em đặt thước qua B và điểm dấu rồi kẻ tia By cắt tia Ax.','Hai tia cắt nhau xác định đỉnh C.',{type:'line',a:B,b:rayB,rulerSpan:[B,rayB],aux:true,lineLabel:{p:rayB,text:'y',dx:-14,dy:-8}},'ruler',1250,null,'','Em kẻ tia B y cắt tia A x tại C.'),
   step('Chấm đỉnh C và tô đậm CA, CB','Em chấm giao điểm C của hai tia Ax và By.','C nằm chính xác trên cả hai tia.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm C của hai tia.'),
   step('Tô đậm cạnh CA','Em tô đậm đoạn thẳng CA.','Dừng đúng tại C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1100,null,'','Em tô đậm cạnh C A.'),
   step('Tô đậm cạnh CB','Em tô đậm tiếp cạnh CB khép kín tam giác cân.','Kiểm tra CA = CB.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1100,null,'','Em tô đậm tiếp cạnh C B.'),
   step('Đánh dấu hai góc ở đáy và hai cạnh bên bằng nhau',`Em đánh dấu ∠A = ∠B = ${baseAngleDeg}° và hai cạnh bên CA = CB.`,'Hai góc ở đáy bằng nhau dùng cùng một kiểu cung.',{type:'angleMark',vertex:A,radius:48,start:-rad,end:0,tickCount:1,focusPoints:[A]},'pencil',950,null,'',`Em đánh dấu cung góc ở đáy tại A.`),
   step('Đánh dấu góc ở đáy ∠B','Em đánh dấu cung góc giống hệt tại B.','Hoàn tất ký hiệu hai góc ở đáy bằng nhau.',{type:'angleMark',vertex:B,radius:48,start:Math.PI,end:Math.PI+rad,tickCount:1,focusPoints:[B]},'pencil',950,null,'','Em đánh dấu cung góc ở đáy tại B.'),
   step('Đánh dấu hai cạnh bên bằng nhau','Em gạch dấu bằng nhau cho CA và CB.','Tam giác có hai góc bằng nhau là tam giác cân.',{type:'ticks',pairs:[{a:C,b:A,count:1},{a:C,b:B,count:1}],count:1,focusPoints:[C]},'pencil',1100,null,'','Em đánh dấu hai cạnh bên C A và C B bằng nhau.'),
   step('Kiểm tra và kết luận',`Tam giác CAB có ∠A = ∠B = ${baseAngleDeg}° nên cân tại C và có CA = CB.`,'Kiểm tra tổng ba góc đúng 180 độ.',{type:'finishSummary',vertex:C,conclusion:`ΔCAB cân tại C (∠A = ∠B = ${baseAngleDeg}°, CA = CB)`,angleLabels:[{p:polar(A,82,-rad/2),text:`${baseAngleDeg}°`},{p:polar(B,82,Math.PI+rad/2),text:`${baseAngleDeg}°`}],items:[`Đáy AB = ${fmtCm(baseCm)} cm`,`∠A = ∠B = ${baseAngleDeg}°`,'CA = CB']},'none',1300,null,'Đạt nếu hai góc ở đáy bằng nhau và CA = CB.',`Tam giác C A B có hai góc ở đáy bằng nhau cùng bằng ${baseAngleDeg} độ nên cân tại C và có C A bằng C B.`)
  ]
 };
}

/** H7-19 – Dựng tam giác đều bằng thước và compa. */
export function createH719EquilateralTriangleLesson({sideCm=5.5}={}){
 if(!(sideCm>0))throw new Error('H7-19: Cạnh tam giác đều phải dương.');
 const s=sideCm*SVG_UNITS_PER_CM;
 const A=[340,445],B=[A[0]+s,A[1]];
 const C=triangleFromSSS(A,B,s,s,-1);
 const angAC=angle(A,C),angBC=angle(B,C);
 const aA=angleBetweenRaysDeg(A,B,C),aB=angleBetweenRaysDeg(B,A,C),aC=angleBetweenRaysDeg(C,A,B);
 const proof={
  ab:dist(A,B)/SVG_UNITS_PER_CM,ac:dist(A,C)/SVG_UNITS_PER_CM,bc:dist(B,C)/SVG_UNITS_PER_CM,
  aA,aB,aC,
  verified:Math.abs(dist(A,B)-s)<1e-5&&Math.abs(dist(A,C)-s)<1e-5&&Math.abs(dist(B,C)-s)<1e-5&&Math.abs(aA-60)<1e-4&&Math.abs(aB-60)<1e-4&&Math.abs(aC-60)<1e-4
 };
 const checkItems=[`Ba cạnh bằng nhau: AB = AC = BC = ${fmtCm(sideCm)} cm.`,'Ba góc bằng nhau: ∠A = ∠B = ∠C = 60°.', 'Tam giác đều là trường hợp đặc biệt của tam giác cân.'];
 return {
  id:'H7-19',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác đều bằng thước và compa',sidebarTitle:'Vẽ tam giác đều',
  subtitle:`Dựng ΔABC đều có cạnh ${fmtCm(sideCm)} cm bằng compa giữ nguyên khẩu độ`,
  problem:`Dùng thước thẳng và compa dựng tam giác đều ABC có độ dài mỗi cạnh bằng ${fmtCm(sideCm)} cm.`,
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B16,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,side:s},proof,measure:{ab:proof.ab,ac:proof.ac,bc:proof.bc},
  steps:[
   step('Chấm A và kẻ cạnh AB',`Em chấm điểm A rồi đo vẽ cạnh AB = ${fmtCm(sideCm)} cm.`,'Cạnh AB cũng chính là bán kính để quay cả hai cung tròn.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở góc trái dưới.'),
   step('Kẻ cạnh AB',`Em kẻ đoạn thẳng AB dài ${fmtCm(sideCm)} cm.`,'Dừng đầu bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1250,null,'',`Em kẻ đoạn thẳng A B dài ${fmtCm(sideCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B','Em đặt tên đầu mút bên phải là B.','Chuẩn bị đặt compa tại A.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đỉnh B.'),
   step('Đặt compa tại A mở đúng bằng AB','Em đặt mũi kim tại A và mở đầu chì chạm đúng điểm B.','Khẩu độ compa bằng chính xác độ dài cạnh AB.',{type:'compassOpen',center:A,fromRadius:70,radius:s,angle:0,badge:`r = AB = ${fmtCm(sideCm)} cm`,focusPoints:[A,B]},'compass',1250,{kind:'compass',center:A,radius:s,angle:0},'','Em đặt mũi kim tại A và mở đầu chì chạm đúng điểm B.'),
   step('Quay cung tròn tâm A','Giữ mũi kim tại A, em quay cung tròn bán kính AB phía trên đoạn AB.','Không làm thay đổi khẩu độ khi quay.',{type:'arc',center:A,radius:s,start:angAC+.35,end:angAC-.35,aux:true,focusPoints:[A]},'compass',1350,{kind:'compass',center:A,radius:s,angle:angAC-.35},'','Giữ mũi kim tại A, em quay cung tròn bán kính A B phía trên đoạn A B.'),
   step('Dời compa sang B giữ nguyên khẩu độ','Em nhấc compa và chuyển mũi kim sang B, giữ nguyên độ mở bằng AB.','Tuyệt đối không khép hay mở thêm compa.',{type:'compassTransfer',from:A,to:B,radius:s,fromAngle:angAC-.35,angle:angBC-.35,startLift:26,badge:`Giữ nguyên ${fmtCm(sideCm)} cm`,focusPoints:[B]},'compass',1350,{kind:'compass',center:B,radius:s,angle:angBC-.35},'','Em nhấc com pa và chuyển mũi kim sang B, giữ nguyên độ mở bằng A B.'),
   step('Quay cung tâm B cắt cung tâm A','Giữ kim tại B, quay cung cắt cung đã vẽ từ A tại đỉnh C.','Giao điểm C cách đều A và B một khoảng bằng AB.',{type:'arc',center:B,radius:s,start:angBC-.35,end:angBC+.35,aux:true,focusPoints:[C]},'compass',1350,null,'','Giữ kim tại B, quay cung cắt cung đã vẽ từ A tại đỉnh C.'),
   step('Chấm đỉnh thứ ba C','Em cất compa rồi chấm giao điểm hai cung và gọi là C.','Đỉnh C nằm chính xác trên cả hai cung.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm hai cung và gọi là C.'),
   step('Nối cạnh AC và BC','Em đặt thước nối A với C.','Mép thước qua đúng A và C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1200,null,'','Em đặt thước nối cạnh A C.'),
   step('Nối cạnh BC','Em nối tiếp B với C để hoàn thiện tam giác đều ABC.','Khép kín ba cạnh bằng nhau.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1200,null,'','Em nối tiếp cạnh B C để hoàn thiện tam giác đều A B C.'),
   step('Đánh dấu ba cạnh bằng nhau','Em đánh dấu cùng một ký hiệu gạch trên cả ba cạnh AB, AC, BC.','Cả ba cạnh dùng cùng một kiểu dấu gạch.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:A,b:C,count:1},{a:B,b:C,count:1}],count:1,focusPoints:[C]},'pencil',1250,null,'','Em đánh dấu cả ba cạnh A B, A C và B C bằng nhau.'),
   step('Kiểm tra và kết luận',`Tam giác ABC có AB = AC = BC = ${fmtCm(sideCm)} cm nên là tam giác đều (∠A = ∠B = ∠C = 60°).`,'Kiểm tra đủ ba cạnh bằng nhau.',{type:'finishSummary',vertex:C,conclusion:`ΔABC đều (AB = AC = BC = ${fmtCm(sideCm)} cm)`,items:[`AB = AC = BC = ${fmtCm(sideCm)} cm`,'∠A = ∠B = ∠C = 60°','Tam giác cân đặc biệt']},'none',1300,null,'Đạt nếu ba cạnh bằng nhau và ba góc đều bằng 60°.',`Tam giác A B C có ba cạnh bằng nhau cùng bằng ${fmtCm(sideCm)} xăng-ti-mét nên là tam giác đều và có ba góc cùng bằng sáu mươi độ.`)
  ]
 };
}

/** H7-20 – Xác định đường trung trực của đoạn thẳng bằng gấp giấy (KHÔNG giả làm thao tác compa). */
export function createH720FoldPerpendicularBisectorLesson(){
 const sheet={x:195,y:135,width:570,height:340};
 const axisX=sheet.x+sheet.width/2; // 480
 const A=[310,305],B=[650,305],H=[axisX,305];
 const topCrease=[axisX,sheet.y+12],botCrease=[axisX,sheet.y+sheet.height-12];
 const dotPerp=dot2(unitVector(A,B),unitVector(topCrease,botCrease));
 const ah=dist(A,H),hb=dist(H,B);
 const proof={
  ah,hb,equalHalves:Math.abs(ah-hb)<1e-6,
  dotPerp,perpendicular:Math.abs(dotPerp)<1e-8,
  verified:Math.abs(ah-hb)<1e-6&&Math.abs(dotPerp)<1e-8
 };
 const checkItems=[
  'Khi gấp giấy để A trùng khít B, hai nửa đoạn thẳng chồng khít nhau nên AH = HB.',
  'Hai góc kề bù tạo bởi nếp gấp và AB chồng khít nhau nên mỗi góc bằng 90° (nếp gấp vuông góc AB).',
  'Kết luận: Đường nếp gấp d chính là đường trung trực của đoạn thẳng AB.'
 ];
 return {
  id:'H7-20',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Xác định đường trung trực của đoạn thẳng bằng gấp giấy',sidebarTitle:'Đường trung trực bằng gấp giấy',
  subtitle:'Trải tờ giấy vẽ đoạn AB, gấp cho A trùng B, miết nếp gấp và mở ra quan sát',
  problem:'Cho đoạn thẳng AB vẽ trên một tờ giấy phẳng. Hãy thực hành gấp giấy sao cho điểm B trùng khít điểm A để xác định đường trung trực của đoạn thẳng AB.',
  tools:['Tờ giấy phẳng','Thước thẳng','Bút chì'],source:SRC_B16,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{sheet,axisX,A,B,H,topCrease,botCrease},proof,measure:{ah,hb,dotPerp},
  steps:[
   step('Trải tờ giấy phẳng','Em trải một tờ giấy hình chữ nhật phẳng trên mặt bàn.','Giấy phải phẳng để khi gấp không bị lệch nếp.',{type:'paperFold',phase:'sheet',sheet,axisX,focusPoints:[H]},'none',1050,null,'','Em trải một tờ giấy hình chữ nhật phẳng trên mặt bàn.'),
   step('Chấm điểm A trên giấy','Em chấm điểm A ở nửa bên trái tờ giấy.','Chừa khoảng trống đối xứng cho điểm B ở nửa bên phải.',{type:'point',p:A,name:'A',dx:-20,dy:10,smoothTouch:true},'pencil',900,null,'','Em chấm điểm A ở nửa bên trái tờ giấy.'),
   step('Chấm điểm B trên giấy','Em chấm điểm B ở nửa bên phải tờ giấy, khác điểm A.','A và B là hai đầu mút của đoạn thẳng cần dựng trung trực.',{type:'point',p:B,name:'B',dx:20,dy:10,smoothTouch:true},'pencil',900,null,'','Em chấm điểm B ở nửa bên phải tờ giấy.'),
   step('Kẻ đoạn thẳng AB trên tờ giấy','Em dùng thước thẳng nối A với B trên mặt tờ giấy.','Kẻ thẳng gọn từ A đến B.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1250,null,'','Em dùng thước thẳng nối A với B trên mặt tờ giấy.'),
   step('Gấp tờ giấy sao cho B trùng khít A','Em gập nửa bên phải tờ giấy sang bên trái cho đến khi điểm B trùng khít lên điểm A.','Hai điểm A và B phải chồng thật khít lên nhau, không bị lệch.',{type:'paperFold',phase:'fold',sheet,axisX,A,B,focusPoints:[A]},'none',1750,null,'','Em gập nửa bên phải tờ giấy sang bên trái sao cho điểm B trùng khít lên điểm A.'),
   step('Miết thẳng nếp gấp','Giữ cố định hai điểm A, B trùng nhau, em miết dọc theo mép gập để tạo nếp gấp thật rõ.','Không buông tay làm A và B trượt lệch khi đang miết nếp.',{type:'paperFold',phase:'crease',sheet,axisX,A,B,focusPoints:[H]},'none',1350,null,'','Giữ cố định hai điểm A và B trùng nhau, em miết dọc theo mép gập để tạo nếp gấp thật rõ.'),
   step('Mở tờ giấy ra','Em nhẹ nhàng mở phẳng tờ giấy ra: xuất hiện một đường nếp gấp thẳng cắt đoạn AB.','Đường nếp gấp này được tạo hoàn toàn bằng gấp giấy, không cần compa.',{type:'paperFold',phase:'unfold',sheet,axisX,A,B,focusPoints:[H]},'none',1500,null,'','Em nhẹ nhàng mở phẳng tờ giấy ra. Ta thấy rõ một đường nếp gấp thẳng cắt đoạn A B.'),
   step('Tô rõ đường nếp gấp d','Em đặt thước dọc theo nếp gấp để tô rõ đường trung trực d.','Mép thước đặt trùng khít đường nếp gấp.',{type:'line',a:topCrease,b:botCrease,rulerSpan:[topCrease,botCrease],result:true,lineLabel:{p:topCrease,text:'d',dx:16,dy:12}},'ruler',1300,null,'','Em đặt thước dọc theo nếp gấp để tô rõ đường thẳng d.'),
   step('Đánh dấu giao điểm H','Em chấm giao điểm H của đường nếp gấp d với đoạn thẳng AB.','H nằm đúng trên cả đường nếp gấp và đoạn AB.',{type:'point',p:H,name:'H',dx:-20,dy:26,smoothTouch:true,focusPoints:[H]},'pencil',950,null,'','Em chấm giao điểm H của đường nếp gấp d với đoạn thẳng A B.'),
   step('Đánh dấu góc vuông tại H','Vì hai góc kề bù tại H chồng khít nhau khi gấp nên mỗi góc bằng 90°. Em đánh dấu góc vuông tại H.','Nếp gấp luôn vuông góc với đoạn AB.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,-1],size:18,focusPoints:[H]},'pencil',1050,null,'','Em đánh dấu góc vuông tại H vì hai góc kề bù chồng khít nhau nên đều bằng chín mươi độ.'),
   step('Đánh dấu AH = HB','Vì đoạn HB chồng khít lên đoạn HA khi gấp nên AH = HB. Em đánh dấu hai đoạn bằng nhau.','H chính là trung điểm của đoạn AB.',{type:'ticks',pairs:[{a:A,b:H,count:1},{a:H,b:B,count:1}],count:1,focusPoints:[H]},'pencil',1150,null,'','Vì đoạn H B chồng khít lên đoạn H A khi gấp nên A H bằng H B. Em đánh dấu hai đoạn bằng nhau.'),
   step('Kiểm tra và kết luận','Đường nếp gấp d vuông góc với AB tại trung điểm H. Vậy d là đường trung trực của đoạn thẳng AB.','Ghi nhớ: Đường trung trực của một đoạn thẳng vừa vuông góc vừa đi qua trung điểm của đoạn thẳng đó.',{type:'finishSummary',vertex:H,highlightSegments:[{a:A,b:H},{a:H,b:B}],highlightRightAngle:{vertex:H,u:[1,0],v:[0,-1],size:18},conclusion:'Nếp gấp d là đường trung trực của AB',items:['AH = HB (H là trung điểm)','d ⊥ AB tại H','Thực hành gấp giấy']},'none',1350,null,'Đạt nếu AH = HB và d vuông góc AB.', 'Đường nếp gấp d vuông góc với A B tại trung điểm H. Vậy d là đường trung trực của đoạn thẳng A B.')
  ]
 };
}

export function createGroupCLessons(){
 return [
  createH714RightTwoLegsLesson(),
  createH715RightHypotenuseAngleLesson(),
  createH716RightHypotenuseLegLesson(),
  createH717IsoscelesBaseSideLesson(),
  createH718IsoscelesBaseAngleLesson(),
  createH719EquilateralTriangleLesson(),
  createH720FoldPerpendicularBisectorLesson()
 ];
}
