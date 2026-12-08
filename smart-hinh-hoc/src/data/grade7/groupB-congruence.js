import {
 SVG_UNITS_PER_CM,
 dist,
 angle,
 polar,
 lineIntersection,
 angleBetweenRaysDeg,
 checkTriangleInequality,
 triangleFromSSS
} from '../../core/geometry.js';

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
const SRC_B13='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 13: Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất của tam giác';
const SRC_B14='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 14: Trường hợp bằng nhau thứ hai và thứ ba của tam giác';
const NOTE='Kịch bản mô phỏng quy trình dựng bằng thước, compa và thước đo góc theo kiến thức SGK Toán 7 KNTT, không phải trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H7-08 – Dựng tam giác biết ba cạnh (c.c.c). */
export function createH708TriangleSSSLesson({abCm=6,acCm=5,bcCm=4}={}){
 const ineq=checkTriangleInequality(abCm,acCm,bcCm);
 if(!ineq.valid)throw new Error(`H7-08: Bộ ba cạnh (${abCm}, ${acCm}, ${bcCm}) cm không thỏa mãn bất đẳng thức tam giác.`);
 const ab=abCm*SVG_UNITS_PER_CM,ac=acCm*SVG_UNITS_PER_CM,bc=bcCm*SVG_UNITS_PER_CM;
 const A=[310,425],B=[A[0]+ab,A[1]];
 const C=triangleFromSSS(A,B,ac,bc,-1);
 const rLen=Math.max(ab+45,350),rEnd=polar(A,rLen,0);
 const angAC=angle(A,C),angBC=angle(B,C);
 const proof={
  ab:dist(A,B)/SVG_UNITS_PER_CM,ac:dist(A,C)/SVG_UNITS_PER_CM,bc:dist(B,C)/SVG_UNITS_PER_CM,
  inequality:true,
  verified:Math.abs(dist(A,B)-ab)<1e-5&&Math.abs(dist(A,C)-ac)<1e-5&&Math.abs(dist(B,C)-bc)<1e-5
 };
 const checkItems=[
  `Kiểm tra bất đẳng thức tam giác: ${fmtCm(acCm)} + ${fmtCm(bcCm)} > ${fmtCm(abCm)}.`,
  `AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm.`,
  'Đỉnh C là giao điểm chính xác của hai cung tròn (A; AC) và (B; BC).'
 ];
 return {
  id:'H7-08',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác biết ba cạnh (c.c.c)',sidebarTitle:'Vẽ tam giác biết ba cạnh',
  subtitle:`Đề bài mẫu: Dựng ΔABC có AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm`,
  problem:`Dựng tam giác ABC biết độ dài ba cạnh AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm và BC = ${fmtCm(bcCm)} cm.`,
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B13,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,ab,ac,bc},proof,measure:{ab:proof.ab,ac:proof.ac,bc:proof.bc},
  steps:[
   step('Chấm đỉnh A','Em chấm một điểm nhỏ phía dưới bên trái và đặt tên là A.','Chừa đủ khoảng trống phía trên để quay hai cung tròn.',{type:'point',p:A,name:'A',dx:-20,dy:12,smoothTouch:true},'pencil',900,null,'','Em chấm một điểm nhỏ phía dưới bên trái và đặt tên là A.'),
   step('Đặt thước vạch 0 tại A',`Em đặt thước nằm ngang, căn vạch số 0 trùng điểm A và xác định vạch ${fmtCm(abCm)} cm.`,'Không đặt nhầm mép nhựa ngoài của thước vào A.',{type:'rulerMarkFocus',enterFrom:{origin:[A[0]-20,A[1]+95],angle:.08},a:A,b:rEnd,length:rLen,sweepFromCm:0,sweepToCm:abCm,marks:[{cm:0,label:'0'},{cm:abCm,label:`${fmtCm(abCm)} cm`}],guidePoint:B,badge:`AB = ${fmtCm(abCm)} cm`,focusPoints:[A,B]},'ruler',1350,{kind:'ruler',a:A,b:rEnd},'',`Em đặt thước nằm ngang, căn vạch số không trùng điểm A và xác định vạch ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B',`Em chấm điểm B đúng tại vạch ${fmtCm(abCm)} cm trên mép thước.`,'Không làm xê dịch thước khi chấm B.',{type:'point',p:B,name:'B',dx:20,dy:12,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rEnd}},'pencil',900,{kind:'ruler',a:A,b:rEnd},'',`Em chấm điểm B đúng tại vạch ${fmtCm(abCm)} xăng-ti-mét trên mép thước.`),
   step('Kẻ cạnh đáy AB','Em giữ thước rồi kẻ đoạn thẳng nối từ A đến B.','Dừng đầu bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1350,{kind:'ruler',a:A,b:rEnd},'','Em giữ thước rồi kẻ đoạn thẳng nối từ A đến B.'),
   step('Nhấc thước thẳng','Em nhấc thước ra khỏi cạnh AB để chuẩn bị dùng compa.','Giữ nguyên hai điểm A và B.',{type:'rulerLift',a:A,b:rEnd,length:rLen,toOrigin:[A[0]-30,A[1]+115],toAngle:.08,liftPx:25,endOpacity:.08,focusPoints:[]},'ruler',950,null,'','Em nhấc thước thẳng ra khỏi cạnh A B.'),
   step('Đặt compa tại A','Em đặt mũi nhọn compa trùng đúng điểm A.','Mũi kim không được đặt lệch khỏi A.',{type:'compassPlace',from:[A[0]-90,A[1]-110],to:A,radius:75,fromAngle:angAC+.3,angle:angAC+.35,focusPoints:[A]},'compass',1150,{kind:'compass',center:A,radius:75,angle:angAC+.35},'','Em đặt mũi nhọn com pa trùng đúng điểm A.'),
   step(`Mở compa bán kính ${fmtCm(acCm)} cm`,`Em mở compa có bán kính đúng bằng cạnh AC = ${fmtCm(acCm)} cm.`,'Kiểm tra độ mở compa đúng bằng độ dài cạnh AC.',{type:'compassOpen',center:A,fromRadius:75,radius:ac,angle:angAC+.35,badge:`AC = ${fmtCm(acCm)} cm`,focusPoints:[A]},'compass',1250,{kind:'compass',center:A,radius:ac,angle:angAC+.35},'',`Em mở com pa có bán kính đúng bằng cạnh A C là ${fmtCm(acCm)} xăng-ti-mét.`),
   step('Quay cung tròn tâm A','Giữ mũi kim tại A, em quay một cung tròn phía trên cạnh AB.','Không để đầu kim trượt khỏi điểm A.',{type:'arc',center:A,radius:ac,start:angAC+.35,end:angAC-.35,aux:true,focusPoints:[A]},'compass',1400,{kind:'compass',center:A,radius:ac,angle:angAC-.35},'','Giữ mũi kim tại A, em quay một cung tròn phía trên cạnh A B.'),
   step('Dời compa sang B','Em nhấc compa và chuyển mũi nhọn đặt đúng vào điểm B.','Đặt mũi kim chuẩn xác tại đỉnh B.',{type:'compassTransfer',from:A,to:B,radius:ac,fromAngle:angAC-.35,angle:angBC-.35,startLift:26,focusPoints:[B]},'compass',1300,{kind:'compass',center:B,radius:ac,angle:angBC-.35},'','Em nhấc com pa và chuyển mũi nhọn đặt đúng vào điểm B.'),
   step(`Chỉnh compa bán kính ${fmtCm(bcCm)} cm`,`Em điều chỉnh khẩu độ compa đúng bằng cạnh BC = ${fmtCm(bcCm)} cm.`,'Không quên chỉnh sang bán kính BC trước khi quay cung thứ hai.',{type:'compassOpen',center:B,fromRadius:ac,radius:bc,angle:angBC-.35,badge:`BC = ${fmtCm(bcCm)} cm`,focusPoints:[B]},'compass',1250,{kind:'compass',center:B,radius:bc,angle:angBC-.35},'',`Em điều chỉnh khẩu độ com pa đúng bằng cạnh B C là ${fmtCm(bcCm)} xăng-ti-mét.`),
   step('Quay cung tròn tâm B cắt cung A','Giữ mũi kim tại B, em quay cung tròn cắt cung đã vẽ từ A.','Hai cung phải cắt nhau rõ ràng để xác định đỉnh C.',{type:'arc',center:B,radius:bc,start:angBC-.35,end:angBC+.35,aux:true,focusPoints:[B,C]},'compass',1400,{kind:'compass',center:B,radius:bc,angle:angBC+.35},'','Giữ mũi kim tại B, em quay cung tròn cắt cung đã vẽ từ A.'),
   step('Cất compa','Em nhấc compa ra khỏi bảng vẽ để quan sát giao điểm hai cung.','Không xóa cung tròn trước khi chấm C.',{type:'compassRemove',from:B,to:[B[0]+140,B[1]-95],radius:bc,angle:angBC+.35,focusPoints:[C]},'compass',1050,null,'','Em nhấc com pa ra khỏi bảng vẽ để quan sát giao điểm hai cung.'),
   step('Đánh dấu đỉnh C','Em chấm giao điểm của hai cung tròn và gọi là C.','Điểm C phải nằm đúng trên cả hai cung tròn.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',950,null,'','Em chấm giao điểm của hai cung tròn và gọi là C.'),
   step('Đặt thước và nối cạnh AC','Em đặt thước qua A, C rồi kẻ đoạn thẳng AC.','Mép thước đi qua đúng cả hai điểm A và C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true,focusPoints:[A,C]},'ruler',1350,null,'','Em đặt thước qua A, C rồi kẻ đoạn thẳng A C.'),
   step('Đặt thước và nối cạnh BC','Em đặt thước qua B, C rồi kẻ đoạn thẳng BC để khép kín tam giác.','Kẻ dừng chính xác tại C và B.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true,focusPoints:[B,C]},'ruler',1350,null,'','Em đặt thước qua B, C rồi kẻ đoạn thẳng B C để khép kín tam giác.'),
   step('Kiểm tra và kết luận',`Tam giác ABC có đủ ba cạnh AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm và BC = ${fmtCm(bcCm)} cm.`,'Luôn đối chiếu đủ ba độ dài cạnh.',{type:'finishSummary',vertex:C,conclusion:`Đã dựng ΔABC (AB=${fmtCm(abCm)}, AC=${fmtCm(acCm)}, BC=${fmtCm(bcCm)} cm)`,items:[`AB = ${fmtCm(abCm)} cm`,`AC = ${fmtCm(acCm)} cm`,`BC = ${fmtCm(bcCm)} cm`]},'none',1300,null,'Đạt nếu độ dài ba cạnh đúng dữ kiện.',`Tam giác A B C có đủ ba cạnh A B bằng ${fmtCm(abCm)}, A C bằng ${fmtCm(acCm)} và B C bằng ${fmtCm(bcCm)} xăng-ti-mét.`)
  ]
 };
}

/** H7-09 – Dựng tam giác biết hai cạnh và góc xen giữa (c.g.c). */
export function createH709TriangleSASLesson({abCm=6,acCm=4.5,angleADeg=60}={}){
 if(!(abCm>0&&acCm>0&&angleADeg>0&&angleADeg<180))throw new Error('H7-09: Hai cạnh phải dương và góc xen giữa thuộc (0°, 180°).');
 const ab=abCm*SVG_UNITS_PER_CM,ac=acCm*SVG_UNITS_PER_CM,rad=(angleADeg*Math.PI)/180;
 const A=[310,430],B=[A[0]+ab,A[1]];
 const markD=polar(A,215,-rad);
 const rayEnd=polar(A,Math.max(ac+60,260),-rad);
 const C=polar(A,ac,-rad);
 const rLen=Math.max(ab+45,350),rEnd=polar(A,rLen,0);
 const rACLen=Math.max(ac+65,280),rACEnd=polar(A,rACLen,-rad);
 const angA=angleBetweenRaysDeg(A,B,C);
 const proof={ab:dist(A,B)/SVG_UNITS_PER_CM,ac:dist(A,C)/SVG_UNITS_PER_CM,angleA:angA,verified:Math.abs(dist(A,B)-ab)<1e-5&&Math.abs(dist(A,C)-ac)<1e-5&&Math.abs(angA-angleADeg)<1e-5};
 const checkItems=[`AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm.`,`Góc xen giữa ∠BAC = ${angleADeg}°.`,'Cạnh BC nối hai đầu mút B và C khép kín tam giác ABC.'];
 return {
  id:'H7-09',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác biết hai cạnh và góc xen giữa (c.g.c)',sidebarTitle:'Vẽ tam giác biết 2 cạnh và góc xen giữa',
  subtitle:`Đề bài mẫu: Dựng ΔABC có AB = ${fmtCm(abCm)} cm, ∠A = ${angleADeg}°, AC = ${fmtCm(acCm)} cm`,
  problem:`Dựng tam giác ABC biết AB = ${fmtCm(abCm)} cm, ∠A = ${angleADeg}° và AC = ${fmtCm(acCm)} cm.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SRC_B14,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,markD,abCm,acCm,angleADeg},proof,measure:{ab:proof.ab,ac:proof.ac,angleA:proof.angleA},
  steps:[
   step('Chấm đỉnh A','Em chấm điểm A làm đỉnh góc xen giữa.','Chấm nhỏ để đặt thước và thước đo góc thật khớp.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',900,null,'','Em chấm điểm A làm đỉnh góc xen giữa.'),
   step(`Đo và đánh dấu B (${fmtCm(abCm)} cm)`,`Em đặt vạch 0 tại A, đo đúng ${fmtCm(abCm)} cm để xác định đỉnh B.`,'Không đo từ đầu nhựa ngoài vạch 0.',{type:'rulerMarkFocus',enterFrom:{origin:[A[0]-20,A[1]+95],angle:.08},a:A,b:rEnd,length:rLen,sweepFromCm:0,sweepToCm:abCm,marks:[{cm:0,label:'0'},{cm:abCm,label:`${fmtCm(abCm)} cm`}],guidePoint:B,badge:`AB = ${fmtCm(abCm)} cm`,focusPoints:[A,B]},'ruler',1300,{kind:'ruler',a:A,b:rEnd},'',`Em đặt vạch không tại A, đo đúng ${fmtCm(abCm)} xăng-ti-mét để xác định đỉnh B.`),
   step('Chấm B và kẻ cạnh AB','Em chấm B rồi kẻ đoạn thẳng AB dài theo đề bài.','Dừng đầu chì chính xác tại B.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1350,{kind:'ruler',a:A,b:rEnd},'','Em kẻ đoạn thẳng A B dọc theo mép thước.'),
   step('Đặt tên đỉnh B','Em đánh dấu rõ điểm B ở đầu mút bên phải.','Giữ tên đỉnh B ngoài vùng vẽ góc.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',850,null,'','Em đánh dấu rõ điểm B ở đầu mút bên phải.'),
   step('Đặt thước đo góc tại đỉnh A','Em đặt tâm thước đo góc trùng đỉnh A và căn vạch 0° theo cạnh AB.','Đảm bảo vạch 0° trùng khít với đoạn AB.',{type:'protractorPlace',from:[A[0]+100,A[1]-100],center:A,fromRotation:-12,rotation:0,face:1,focusPoints:[A]},'protractor',1250,{kind:'protractor',center:A,rotation:0,face:1},'','Em đặt tâm thước đo góc trùng đỉnh A và căn vạch không độ theo cạnh A B.'),
   step(`Đánh dấu góc ${angleADeg}°`,`Tìm vạch ${angleADeg}° tính từ tia AB rồi chấm điểm dấu.`,'Đọc đúng thang bắt đầu từ 0° trên cạnh AB.',{type:'protractorMark',center:A,degrees:angleADeg,rotation:0,face:1,markPoint:markD,aux:true,focusPoints:[markD]},'protractor',1300,{kind:'protractor',center:A,rotation:0,face:1,mark:angleADeg},'',`Tìm vạch ${angleADeg} độ tính từ tia A B rồi chấm điểm dấu.`),
   step('Nhấc thước đo góc','Em nhấc thước đo góc ra để đặt thước thẳng qua A và điểm dấu.','Giữ nguyên điểm dấu góc.',{type:'protractorLift',center:A,to:[A[0]+120,A[1]-105],rotation:0,face:1,focusPoints:[A,markD]},'protractor',1000,null,'','Em nhấc thước đo góc ra để đặt thước thẳng.'),
   step('Kẻ tia Ax tạo góc đã cho','Em đặt thước qua A và điểm đánh dấu, rồi kẻ tia Ax.','Tia phải xuất phát từ A và đi qua chính xác điểm dấu.',{type:'line',a:A,b:rayEnd,rulerSpan:[A,rACEnd],aux:true,lineLabel:{p:rayEnd,text:'x',dx:14,dy:-10}},'ruler',1350,{kind:'ruler',a:A,b:rACEnd},'','Em đặt thước qua A và điểm đánh dấu rồi kẻ tia A x.'),
   step(`Đo cạnh AC = ${fmtCm(acCm)} cm trên tia Ax`,`Giữ vạch 0 tại A dọc theo tia Ax, em tìm vạch ${fmtCm(acCm)} cm để xác định đỉnh C.`,'Đo dọc đúng phương tia Ax.',{type:'rulerMarkFocus',a:A,b:rACEnd,sweepFromCm:0,sweepToCm:acCm,marks:[{cm:0,label:'0'},{cm:acCm,label:`${fmtCm(acCm)} cm`}],guidePoint:C,badge:`AC = ${fmtCm(acCm)} cm`,focusPoints:[C]},'ruler',1300,{kind:'ruler',a:A,b:rACEnd},'',`Giữ vạch không tại A dọc theo tia A x, em tìm vạch ${fmtCm(acCm)} xăng-ti-mét để xác định đỉnh C.`),
   step('Chấm đỉnh C và tô cạnh AC','Em chấm điểm C tại vạch đo rồi tô đậm cạnh AC.','C phải nằm đúng tại vị trí đo trên tia Ax.',{type:'point',p:C,name:'C',dx:-4,dy:-16,smoothTouch:true},'pencil',950,null,'','Em chấm đỉnh C tại vạch vừa đo.'),
   step('Kẻ đoạn thẳng AC','Em nối chính xác từ A đến C dọc mép thước.','Dừng đúng tại C.',{type:'line',a:A,b:C,rulerSpan:[A,rACEnd],result:true},'ruler',1200,null,'','Em nối chính xác đoạn thẳng A C.'),
   step('Nối cạnh còn lại BC','Em đặt thước qua B và C rồi kẻ cạnh BC khép kín tam giác.','Mép thước qua đúng cả B và C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true,focusPoints:[B,C]},'ruler',1350,null,'','Em đặt thước qua B và C rồi kẻ cạnh B C khép kín tam giác.'),
   step('Đánh dấu góc xen giữa ∠A',`Em đánh dấu cung góc ∠A = ${angleADeg}° xen giữa hai cạnh AB và AC.`,'Góc xen giữa nằm giữa đúng hai cạnh đã biết.',{type:'angleMark',vertex:A,radius:52,start:-rad,end:0,tickCount:1,focusPoints:[A]},'pencil',1050,null,'',`Em đánh dấu cung góc A bằng ${angleADeg} độ xen giữa hai cạnh A B và A C.`),
   step('Kiểm tra và kết luận',`Tam giác ABC có AB = ${fmtCm(abCm)} cm, ∠A = ${angleADeg}° và AC = ${fmtCm(acCm)} cm.`,'Kiểm tra đủ cả hai cạnh và góc xen giữa.',{type:'finishSummary',vertex:A,conclusion:`Đã dựng ΔABC theo c.g.c (AB=${fmtCm(abCm)}, ∠A=${angleADeg}°, AC=${fmtCm(acCm)})`,angleLabels:[{p:polar(A,86,-rad/2),text:`${angleADeg}°`}],items:[`AB = ${fmtCm(abCm)} cm`,`∠A = ${angleADeg}°`,`AC = ${fmtCm(acCm)} cm`]},'none',1300,null,'Đạt nếu đúng hai cạnh và góc xen giữa.',`Tam giác A B C đã dựng xong với A B bằng ${fmtCm(abCm)} xăng-ti-mét, góc A bằng ${angleADeg} độ và A C bằng ${fmtCm(acCm)} xăng-ti-mét.`)
  ]
 };
}

/** H7-10 – Dựng tam giác biết một cạnh và hai góc kề (g.c.g). */
export function createH710TriangleASALesson({abCm=6,angleADeg=50,angleBDeg=60}={}){
 if(!(abCm>0&&angleADeg>0&&angleBDeg>0&&angleADeg+angleBDeg<180)){
  throw new Error(`H7-10: Hai góc kề (${angleADeg}°, ${angleBDeg}°) phải dương và có tổng nhỏ hơn 180°.`);
 }
 const ab=abCm*SVG_UNITS_PER_CM;
 const radA=(angleADeg*Math.PI)/180,radB=(angleBDeg*Math.PI)/180;
 const A=[310,435],B=[A[0]+ab,A[1]];
 const rayA=polar(A,320,-radA);
 const rayB=polar(B,320,Math.PI+radB);
 const C=lineIntersection(A,rayA,B,rayB);
 if(!C)throw new Error('H7-10: Hai tia không cắt nhau.');
 const markA=polar(A,215,-radA);
 const markB=polar(B,215,Math.PI+radB);
 const rLen=Math.max(ab+45,350),rEnd=polar(A,rLen,0);
 const aA=angleBetweenRaysDeg(A,B,C),aB=angleBetweenRaysDeg(B,A,C),aC=angleBetweenRaysDeg(C,A,B);
 const proof={ab:dist(A,B)/SVG_UNITS_PER_CM,angleA:aA,angleB:aB,angleC:aC,verified:Math.abs(aA-angleADeg)<1e-4&&Math.abs(aB-angleBDeg)<1e-4&&Math.abs(aA+aB+aC-180)<1e-4};
 const checkItems=[`AB = ${fmtCm(abCm)} cm.`,`Hai góc kề cạnh AB: ∠A = ${angleADeg}° và ∠B = ${angleBDeg}° (tổng ${angleADeg+angleBDeg}° < 180°).`,`Hai tia cắt nhau tại C và ∠C = ${180-angleADeg-angleBDeg}°. `];
 return {
  id:'H7-10',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác biết một cạnh và hai góc kề (g.c.g)',sidebarTitle:'Vẽ tam giác biết 1 cạnh và 2 góc kề',
  subtitle:`Đề bài mẫu: Dựng ΔABC có AB = ${fmtCm(abCm)} cm, ∠A = ${angleADeg}°, ∠B = ${angleBDeg}°`,
  problem:`Dựng tam giác ABC biết AB = ${fmtCm(abCm)} cm và hai góc kề ∠A = ${angleADeg}°, ∠B = ${angleBDeg}°.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SRC_B14,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,markA,markB,abCm,angleADeg,angleBDeg},proof,measure:{ab:proof.ab,angleA:aA,angleB:aB,angleC:aC},
  steps:[
   step('Chấm A và đo cạnh AB',`Em chấm A, đặt vạch 0 tại A rồi đo đoạn AB = ${fmtCm(abCm)} cm.`,'Kiểm tra tổng hai góc kề phải nhỏ hơn 180 độ.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm điểm A ở phía dưới bên trái.'),
   step('Chấm đỉnh B và kẻ cạnh AB',`Em chấm B tại vạch ${fmtCm(abCm)} cm rồi kẻ cạnh đáy AB.`,'Đảm bảo đúng chiều dài AB.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1300,null,'',`Em kẻ cạnh đáy A B dài ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu tên đỉnh B','Em đặt tên đỉnh B ở đầu mút bên phải.','Giữ nhãn B rõ ràng.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu tên đỉnh B.'),
   step(`Đặt thước đo góc tại A và đánh dấu ${angleADeg}°`,`Đặt tâm thước tại A, vạch 0° trùng AB, em đánh dấu vạch ${angleADeg}°.`,'Đọc đúng thang bắt đầu từ 0° trên cạnh AB.',{type:'protractorMark',center:A,degrees:angleADeg,rotation:0,face:1,markPoint:markA,aux:true,focusPoints:[A,markA]},'protractor',1350,{kind:'protractor',center:A,rotation:0,face:1,mark:angleADeg},'',`Đặt tâm thước đo góc tại A, vạch không độ trùng A B, em đánh dấu vạch ${angleADeg} độ.`),
   step('Nhấc thước đo góc khỏi A','Em nhấc thước đo góc ra để kẻ tia thứ nhất từ A.','Không làm mờ điểm dấu.',{type:'protractorLift',center:A,to:[A[0]+110,A[1]-95],rotation:0,face:1,focusPoints:[A,markA]},'protractor',950,null,'','Em nhấc thước đo góc ra khỏi A.'),
   step('Kẻ tia Ax từ A qua điểm dấu','Em đặt thước qua A và điểm đánh dấu rồi kẻ tia Ax đủ dài lên trên.','Kẻ đủ dài để cắt được tia dựng từ B.',{type:'line',a:A,b:rayA,rulerSpan:[A,rayA],aux:true,lineLabel:{p:rayA,text:'x',dx:14,dy:-8}},'ruler',1350,null,'','Em đặt thước qua A và điểm đánh dấu rồi kẻ tia A x.'),
   step(`Đặt thước đo góc tại B và đánh dấu ${angleBDeg}°`,`Chuyển tâm thước đo góc sang B, căn vạch 0° trùng tia BA rồi đánh dấu vạch ${angleBDeg}° ở cùng phía trên AB.`,'Phải lấy góc về cùng phía trên cạnh AB với tia Ax.',{type:'protractorMark',center:B,degrees:180-angleBDeg,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1400,{kind:'protractor',center:B,rotation:0,face:1,mark:180-angleBDeg},'',`Chuyển tâm thước đo góc sang B, căn vạch không độ trùng tia B A rồi đánh dấu góc ${angleBDeg} độ ở cùng phía trên cạnh A B.`),
   step('Nhấc thước đo góc khỏi B','Em nhấc thước đo góc ra để kẻ tia thứ hai từ B.','Chuẩn bị đặt thước thẳng qua B và điểm dấu.',{type:'protractorLift',center:B,to:[B[0]-110,B[1]-95],rotation:0,face:1,focusPoints:[B,markB]},'protractor',950,null,'','Em nhấc thước đo góc ra khỏi B.'),
   step('Kẻ tia By cắt tia Ax','Em đặt thước qua B và điểm dấu rồi kẻ tia By cắt tia Ax tại giao điểm C.','Hai tia phải cắt nhau rõ ràng.',{type:'line',a:B,b:rayB,rulerSpan:[B,rayB],aux:true,lineLabel:{p:rayB,text:'y',dx:-14,dy:-8}},'ruler',1350,null,'','Em đặt thước qua B và điểm dấu rồi kẻ tia B y cắt tia A x.'),
   step('Đánh dấu giao điểm C','Em chấm giao điểm của hai tia Ax và By, đặt tên là C.','C là đỉnh thứ ba duy nhất của tam giác.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',950,null,'','Em chấm giao điểm của hai tia A x và B y, đặt tên là C.'),
   step('Tô đậm cạnh AC và BC','Em tô đậm hai cạnh AC và BC của tam giác ABC.','Chỉ tô đúng từ A đến C và từ B đến C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1150,null,'','Em tô đậm cạnh A C.'),
   step('Hoàn thiện cạnh BC','Em tô đậm tiếp cạnh BC để hoàn chỉnh tam giác ABC.','Không kéo nét thừa vượt quá C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1150,null,'','Em tô đậm tiếp cạnh B C để hoàn chỉnh tam giác A B C.'),
   step('Đánh dấu hai góc kề ∠A và ∠B',`Em đánh dấu cung góc ∠A = ${angleADeg}° và ∠B = ${angleBDeg}°.`,'Hai góc khác số đo dùng số gạch khác nhau.',{type:'angleMark',vertex:A,radius:50,start:-radA,end:0,tickCount:1,focusPoints:[A]},'pencil',1000,null,'',`Em đánh dấu cung góc A bằng ${angleADeg} độ.`),
   step('Đánh dấu góc ∠B',`Em đánh dấu hai gạch cho góc ∠B = ${angleBDeg}°.`,'Phân biệt rõ ∠A và ∠B.',{type:'angleMark',vertex:B,radius:50,start:Math.PI,end:Math.PI+radB,tickCount:2,focusPoints:[B]},'pencil',1000,null,'',`Em đánh dấu cung góc B bằng ${angleBDeg} độ.`),
   step('Kiểm tra và kết luận',`Tam giác ABC có AB = ${fmtCm(abCm)} cm, ∠A = ${angleADeg}° và ∠B = ${angleBDeg}° (suy ra ∠C = ${180-angleADeg-angleBDeg}°).`,'Kiểm tra tổng ba góc đúng 180 độ.',{type:'finishSummary',vertex:C,conclusion:`Đã dựng ΔABC theo g.c.g (AB=${fmtCm(abCm)}, ∠A=${angleADeg}°, ∠B=${angleBDeg}°)`,angleLabels:[{p:polar(A,82,-radA/2),text:`${angleADeg}°`},{p:polar(B,82,Math.PI+radB/2),text:`${angleBDeg}°`}],items:[`AB = ${fmtCm(abCm)} cm`,`∠A = ${angleADeg}°, ∠B = ${angleBDeg}°`,`∠C = ${180-angleADeg-angleBDeg}°`]},'none',1300,null,'Đạt nếu cạnh AB và hai góc kề đúng dữ kiện.',`Tam giác A B C đã dựng xong với cạnh A B dài ${fmtCm(abCm)} xăng-ti-mét, góc A bằng ${angleADeg} độ và góc B bằng ${angleBDeg} độ.`)
  ]
 };
}

/** H7-11 – Chép tam giác bằng tam giác mẫu theo c.c.c (đo – nhấc – dời – giữ nguyên khẩu độ). */
export function createH711CopyTriangleSSSLesson(){
 const A=[135,425],B=[355,425],ac=185,bc=165;
 const C=triangleFromSSS(A,B,ac,bc,-1);
 const ab=dist(A,B);
 const A2=[540,425],rayEnd=[835,425],B2=[A2[0]+ab,A2[1]];
 const C2=triangleFromSSS(A2,B2,ac,bc,-1);
 const angAC=angle(A,C),angBC=angle(B,C),angA2C2=angle(A2,C2),angB2C2=angle(B2,C2);
 const proof={
  eqAB:Math.abs(dist(A,B)-dist(A2,B2))<1e-5,
  eqAC:Math.abs(dist(A,C)-dist(A2,C2))<1e-5,
  eqBC:Math.abs(dist(B,C)-dist(B2,C2))<1e-5,
  verified:Math.abs(dist(A,B)-dist(A2,B2))<1e-5&&Math.abs(dist(A,C)-dist(A2,C2))<1e-5&&Math.abs(dist(B,C)-dist(B2,C2))<1e-5
 };
 const checkItems=["A'B' = AB (chép trực tiếp bằng compa).","A'C' = AC và B'C' = BC (cùng khẩu độ compa).","Kết luận: ΔA'B'C' = ΔABC theo trường hợp cạnh – cạnh – cạnh (c.c.c)."];
 return {
  id:'H7-11',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác bằng tam giác mẫu theo trường hợp c.c.c',sidebarTitle:'Chép tam giác theo c.c.c',
  subtitle:"Đo từng cạnh trên tam giác mẫu ΔABC bằng compa rồi dời sang dựng ΔA'B'C'",
  problem:"Cho trước tam giác mẫu ABC. Chỉ dùng thước thẳng không chia vạch và compa, hãy dựng tam giác A'B'C' bằng tam giác ABC theo trường hợp c.c.c.",
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B13,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,A2,B2,C2,ab,ac,bc},proof,measure:{ab,ac,bc},
  steps:[
   step('Quan sát tam giác mẫu ABC','Bên trái là tam giác mẫu ABC. Em dựng các cạnh AB, AC, BC của hình mẫu để đo.','Không ước lượng bằng mắt; mọi cạnh mới đều phải đo bằng compa.',{type:'line',a:A,b:B},'none',700,null,'','Bên trái là tam giác mẫu A B C.'),
   step('Hiển thị cạnh AC mẫu','Tiếp tục hiện cạnh AC và đỉnh A, B, C của tam giác mẫu.','Ghi nhớ các đỉnh tương ứng A, B, C.',{type:'line',a:A,b:C},'none',650,null,'','Cạnh A C của tam giác mẫu.'),
   step('Hiển thị cạnh BC và tên đỉnh mẫu','Hoàn tất hiển thị tam giác mẫu ABC trước khi bắt đầu chép hình.','Xác định ba cạnh cần đo là AB, AC và BC.',{type:'line',a:B,b:C},'none',650,null,'','Hoàn tất hiển thị tam giác mẫu A B C.'),
   step('Ghi tên ba đỉnh A, B, C','Em đánh dấu rõ tên đỉnh A của tam giác mẫu.','Đỉnh A sẽ tương ứng với A phẩy.',{type:'point',p:A,name:'A',dx:-18,dy:14},'none',550,null,'','Đỉnh A của tam giác mẫu.'),
   step('Ghi tên B và C mẫu','Đỉnh B nằm bên phải đáy mẫu; đỉnh C ở phía trên.','Chuẩn bị dựng tia gốc A phẩy ở bên phải.',{type:'point',p:B,name:'B',dx:16,dy:14},'none',550,null,'','Đỉnh B của tam giác mẫu.'),
   step('Ghi tên đỉnh C mẫu','Đánh dấu đỉnh C của tam giác mẫu.','Bắt đầu dựng hình mới bên phải.',{type:'point',p:C,name:'C',dx:0,dy:-14},'none',550,null,'','Đỉnh C của tam giác mẫu.'),
   step("Chấm A' và kẻ tia A'x","Ở phần bên phải, em chấm điểm A' rồi dùng thước kẻ tia A'x nằm ngang.",'Chừa đủ chỗ bên phải để chép đoạn AB.',{type:'point',p:A2,name:"A'",dx:-18,dy:14,smoothTouch:true},'pencil',900,null,'','Ở phần bên phải, em chấm điểm A phẩy.'),
   step("Kẻ tia A'x","Em dùng thước thẳng kẻ tia A'x từ A' sang bên phải.",'Tia A phẩy x phải dài hơn cạnh AB mẫu.',{type:'line',a:A2,b:rayEnd,rulerSpan:[A2,rayEnd],aux:true,lineLabel:{p:rayEnd,text:'x',dx:14,dy:6}},'ruler',1200,null,'','Em dùng thước thẳng kẻ tia A phẩy x từ A phẩy sang bên phải.'),
   step('Đặt compa đo cạnh AB mẫu','Em đặt mũi kim compa vào A rồi mở đầu chì chạm đúng đỉnh B trên tam giác mẫu.','Đầu chì phải trùng khít điểm B, không thừa không thiếu.',{type:'compassOpen',center:A,fromRadius:65,radius:ab,angle:0,badge:'Đo AB',focusPoints:[A,B]},'compass',1300,{kind:'compass',center:A,radius:ab,angle:0},'','Em đặt mũi kim com pa vào A rồi mở đầu chì chạm đúng đỉnh B trên tam giác mẫu.'),
   step("Nhấc và dời compa sang A'","Em nhẹ nhàng nhấc compa, giữ nguyên khẩu độ AB rồi chuyển mũi kim đặt vào A'.",'Tuyệt đối không khép hoặc mở thêm hai chân compa khi dời.',{type:'compassTransfer',from:A,to:A2,radius:ab,fromAngle:0,angle:-.25,startLift:26,badge:'Giữ nguyên AB',focusPoints:[A2]},'compass',1350,{kind:'compass',center:A2,radius:ab,angle:-.25},'','Em nhấc com pa, giữ nguyên khẩu độ A B rồi chuyển mũi kim đặt vào A phẩy.'),
   step("Quay cung xác định B'","Giữ kim tại A', em quay một cung nhỏ cắt tia A'x để xác định điểm B'.",'Giao điểm phải nằm ngay trên tia A phẩy x.',{type:'arc',center:A2,radius:ab,start:-.25,end:.25,aux:true,focusPoints:[B2]},'compass',1250,{kind:'compass',center:A2,radius:ab,angle:.25},'','Giữ kim tại A phẩy, em quay một cung nhỏ cắt tia A phẩy x để xác định điểm B phẩy.'),
   step("Chấm B' và nối A'B'","Em chấm giao điểm B' và tô đậm cạnh A'B' = AB.",'Đoạn A phẩy B phẩy bằng đúng cạnh AB mẫu.',{type:'point',p:B2,name:"B'",dx:18,dy:14,smoothTouch:true},'pencil',900,null,'','Em chấm giao điểm B phẩy.'),
   step("Tô đậm cạnh A'B'","Em tô đậm đoạn thẳng A'B'.",'Đảm bảo dừng đúng tại B phẩy.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2],result:true},'ruler',1100,null,'','Em tô đậm cạnh A phẩy B phẩy.'),
   step('Đặt compa đo cạnh AC mẫu','Em quay về hình mẫu, đặt kim tại A và mở compa chạm đúng đỉnh C.','Đo đúng khoảng cách từ A đến C.',{type:'compassOpen',center:A,fromRadius:ab,radius:ac,angle:angAC,badge:'Đo AC',focusPoints:[A,C]},'compass',1300,{kind:'compass',center:A,radius:ac,angle:angAC},'','Em quay về hình mẫu, đặt kim tại A và mở com pa chạm đúng đỉnh C.'),
   step("Dời compa sang A' và quay cung AC","Giữ nguyên khẩu độ AC, em dời mũi kim đến A' và chuẩn bị quay cung phía trên.",'Không làm thay đổi bán kính AC khi dời compa.',{type:'compassTransfer',from:A,to:A2,radius:ac,fromAngle:angAC,angle:angA2C2+.35,startLift:26,badge:'Giữ nguyên AC',focusPoints:[A2]},'compass',1350,{kind:'compass',center:A2,radius:ac,angle:angA2C2+.35},'','Giữ nguyên khẩu độ A C, em dời mũi kim đến A phẩy.'),
   step("Quay cung tâm A' bán kính AC","Giữ kim tại A', em quay một cung tròn phía trên cạnh A'B'.",'Cung phải đủ rộng để giao với cung tâm B phẩy.',{type:'arc',center:A2,radius:ac,start:angA2C2+.35,end:angA2C2-.35,aux:true,focusPoints:[A2]},'compass',1300,{kind:'compass',center:A2,radius:ac,angle:angA2C2-.35},'','Giữ kim tại A phẩy, em quay cung tròn bán kính bằng A C.'),
   step('Đo cạnh BC trên tam giác mẫu','Em đặt mũi kim tại B và mở đầu chì chạm đúng đỉnh C trên hình mẫu.','Đo chính xác độ dài cạnh BC.',{type:'compassOpen',center:B,fromRadius:ac,radius:bc,angle:angBC,badge:'Đo BC',focusPoints:[B,C]},'compass',1300,{kind:'compass',center:B,radius:bc,angle:angBC},'','Em đặt mũi kim tại B và mở đầu chì chạm đúng đỉnh C trên hình mẫu.'),
   step("Dời compa sang B' giữ nguyên BC","Giữ nguyên độ mở BC, em chuyển mũi kim đặt vào B'.",'Khẩu độ ở B phẩy phải bằng đúng BC.',{type:'compassTransfer',from:B,to:B2,radius:bc,fromAngle:angBC,angle:angB2C2-.35,startLift:26,badge:'Giữ nguyên BC',focusPoints:[B2]},'compass',1350,{kind:'compass',center:B2,radius:bc,angle:angB2C2-.35},'','Giữ nguyên độ mở B C, em chuyển mũi kim đặt vào B phẩy.'),
   step("Quay cung tâm B' cắt cung A'","Giữ kim tại B', em quay cung tròn cắt cung tâm A' vừa dựng.",'Giao điểm hai cung chính là đỉnh C phẩy.',{type:'arc',center:B2,radius:bc,start:angB2C2-.35,end:angB2C2+.35,aux:true,focusPoints:[C2]},'compass',1350,{kind:'compass',center:B2,radius:bc,angle:angB2C2+.35},'','Giữ kim tại B phẩy, em quay cung tròn cắt cung tâm A phẩy vừa dựng.'),
   step("Cất compa và đánh dấu đỉnh C'","Em cất compa, rồi chấm giao điểm hai cung và gọi là C'.",'Đỉnh C phẩy phải nằm đúng trên cả hai cung.',{type:'point',p:C2,name:"C'",dx:0,dy:-16,smoothTouch:true,focusPoints:[C2]},'pencil',1000,null,'','Em cất com pa, chấm giao điểm hai cung và gọi là C phẩy.'),
   step("Nối cạnh A'C' và B'C'","Em đặt thước nối A' với C'.",'Mép thước qua chính xác A phẩy và C phẩy.',{type:'line',a:A2,b:C2,rulerSpan:[A2,C2],result:true},'ruler',1200,null,'','Em đặt thước nối A phẩy với C phẩy.'),
   step("Nối cạnh B'C'","Em nối tiếp B' với C' để hoàn thiện tam giác A'B'C'.",'Dừng nét đúng tại hai đỉnh.',{type:'line',a:B2,b:C2,rulerSpan:[B2,C2],result:true},'ruler',1200,null,'','Em nối tiếp B phẩy với C phẩy để hoàn thiện tam giác A phẩy B phẩy C phẩy.'),
   step('Đánh dấu các cặp cạnh bằng nhau','Em đánh dấu 1 gạch cho AB = A\'B\', 2 gạch cho AC = A\'C\' và 3 gạch cho BC = B\'C\'.','Hai cạnh tương ứng dùng cùng số gạch.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:A2,b:B2,count:1},{a:A,b:C,count:2},{a:A2,b:C2,count:2},{a:B,b:C,count:3},{a:B2,b:C2,count:3}],count:1,focusPoints:[C,C2]},'pencil',1450,null,'','Em đánh dấu ba cặp cạnh tương ứng bằng nhau trên hai tam giác.'),
   step('Kiểm tra và kết luận',"Vì A'B' = AB, A'C' = AC và B'C' = BC nên ΔA'B'C' = ΔABC (c.c.c).",'Kiểm tra đầy đủ cả ba cặp cạnh tương ứng.',{type:'finishSummary',vertex:C2,conclusion:"ΔA'B'C' = ΔABC (c.c.c)",items:["A'B' = AB","A'C' = AC","B'C' = BC"]},'none',1350,null,'Đạt nếu ba cặp cạnh tương ứng bằng nhau.',"Vì A phẩy B phẩy bằng A B, A phẩy C phẩy bằng A C và B phẩy C phẩy bằng B C nên hai tam giác bằng nhau theo trường hợp cạnh cạnh cạnh.")
  ]
 };
}

/** H7-12 – Chép tam giác theo c.g.c (đo cạnh AB bằng compa, đo góc A bằng thước đo góc, đo cạnh AC bằng compa). */
export function createH712CopyTriangleSASLesson(){
 const A=[140,425],ab=205,ac=175,degA=55,radA=(degA*Math.PI)/180;
 const B=[A[0]+ab,A[1]],C=polar(A,ac,-radA);
 const A2=[545,425],rayX=[830,425],B2=[A2[0]+ab,A2[1]],C2=polar(A2,ac,-radA);
 const rayY2=polar(A2,240,-radA),mark2=polar(A2,215,-radA);
 const a1=angleBetweenRaysDeg(A,B,C),a2=angleBetweenRaysDeg(A2,B2,C2);
 const proof={
  eqAB:Math.abs(dist(A,B)-dist(A2,B2))<1e-5,
  eqAC:Math.abs(dist(A,C)-dist(A2,C2))<1e-5,
  eqAngleA:Math.abs(a1-a2)<1e-5,
  verified:Math.abs(dist(A,B)-dist(A2,B2))<1e-5&&Math.abs(dist(A,C)-dist(A2,C2))<1e-5&&Math.abs(a1-a2)<1e-5
 };
 const checkItems=["A'B' = AB (chép bằng compa).",`∠A' = ∠A = ${degA}° (đo và chuyển bằng thước đo góc).`,"A'C' = AC (chép bằng compa) ⇒ ΔA'B'C' = ΔABC (c.g.c)."];
 return {
  id:'H7-12',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác bằng tam giác mẫu theo trường hợp c.g.c',sidebarTitle:'Chép tam giác theo c.g.c',
  subtitle:"Chép cạnh AB bằng compa, đo và dựng góc xen giữa ∠A' = ∠A, rồi chép cạnh AC",
  problem:"Cho trước tam giác mẫu ABC. Hãy dựng tam giác A'B'C' bằng tam giác ABC theo trường hợp cạnh – góc – cạnh (c.g.c).",
  tools:['Thước thẳng','Compa','Thước đo góc','Bút chì'],source:SRC_B14,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,A2,B2,C2,degA},proof,measure:{ab,ac,degA},
  steps:[
   step('Hiển thị tam giác mẫu ABC','Quan sát tam giác mẫu ABC ở bên trái bảng vẽ.','Xác định hai cạnh AB, AC và góc xen giữa ∠A.',{type:'line',a:A,b:B},'none',650,null,'','Quan sát tam giác mẫu A B C ở bên trái bảng vẽ.'),
   step('Hiển thị cạnh AC và BC mẫu','Hoàn chỉnh ba cạnh của tam giác mẫu ABC.','Chuẩn bị đo cạnh AB trên hình mẫu.',{type:'line',a:A,b:C},'none',600,null,'','Cạnh A C của tam giác mẫu.'),
   step('Khép kín tam giác mẫu','Hiển thị cạnh BC và các đỉnh mẫu.','Bắt đầu dựng hình mới bên phải.',{type:'line',a:B,b:C},'none',600,null,'','Hoàn chỉnh tam giác mẫu A B C.'),
   step('Ghi tên đỉnh mẫu A, B, C','Ghi tên A, B, C rõ ràng trên tam giác mẫu.','Đỉnh A là đỉnh của góc xen giữa.',{type:'point',p:A,name:'A',dx:-18,dy:14},'none',550,null,'','Đỉnh A của tam giác mẫu.'),
   step('Đánh dấu B và C mẫu','Ghi tên B và C của tam giác mẫu.','Chuyển sang dựng tia gốc A phẩy.',{type:'point',p:B,name:'B',dx:16,dy:14},'none',500,null,'','Đỉnh B của tam giác mẫu.'),
   step('Đánh dấu C mẫu','Ghi tên đỉnh C của tam giác mẫu.','Chuẩn bị chấm A phẩy.',{type:'point',p:C,name:'C',dx:0,dy:-14},'none',500,null,'','Đỉnh C của tam giác mẫu.'),
   step("Chấm A' và kẻ tia A'x","Chấm điểm A' ở bên phải và kẻ tia A'x nằm ngang.",'Tia A phẩy x phải dài hơn AB.',{type:'point',p:A2,name:"A'",dx:-18,dy:14,smoothTouch:true},'pencil',850,null,'','Chấm điểm A phẩy ở bên phải.'),
   step("Kẻ tia A'x","Kẻ tia A'x từ A' sang bên phải bằng thước thẳng.",'Giữ thước thẳng ổn định.',{type:'line',a:A2,b:rayX,rulerSpan:[A2,rayX],aux:true,lineLabel:{p:rayX,text:'x',dx:14,dy:6}},'ruler',1100,null,'','Kẻ tia A phẩy x sang bên phải.'),
   step('Đo cạnh AB bằng compa','Đặt mũi kim tại A, mở đầu chì đến đúng B trên hình mẫu.','Đầu chì phải trùng đúng đỉnh B.',{type:'compassOpen',center:A,fromRadius:65,radius:ab,angle:0,badge:'Đo AB',focusPoints:[A,B]},'compass',1250,{kind:'compass',center:A,radius:ab,angle:0},'','Đặt mũi kim tại A, mở đầu chì đến đúng B trên hình mẫu.'),
   step("Dời compa sang A' chép cạnh A'B'","Giữ nguyên khẩu độ AB, chuyển mũi kim sang A' và quay cung cắt tia A'x tại B'.",'Không thay đổi độ mở compa khi dời.',{type:'compassTransfer',from:A,to:A2,radius:ab,fromAngle:0,angle:-.22,startLift:26,badge:'Giữ nguyên AB',focusPoints:[A2]},'compass',1300,{kind:'compass',center:A2,radius:ab,angle:-.22},'','Giữ nguyên khẩu độ A B, chuyển mũi kim sang A phẩy.'),
   step("Quay cung xác định B'","Quay cung nhỏ cắt tia A'x tại B'.",'Chấm đúng giao điểm.',{type:'arc',center:A2,radius:ab,start:-.22,end:.22,aux:true,focusPoints:[B2]},'compass',1150,null,'','Quay cung nhỏ cắt tia A phẩy x để xác định điểm B phẩy.'),
   step("Chấm B' và tô cạnh A'B'","Đánh dấu B' và tô đậm cạnh A'B' = AB.",'Cạnh thứ nhất đã chép chính xác.',{type:'point',p:B2,name:"B'",dx:18,dy:14,smoothTouch:true},'pencil',850,null,'','Đánh dấu B phẩy trên tia A phẩy x.'),
   step("Tô đậm cạnh A'B'","Tô đậm đoạn A'B'.",'Dừng bút tại B phẩy.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2],result:true},'ruler',1050,null,'','Tô đậm đoạn A phẩy B phẩy.'),
   step('Đo góc ∠A trên hình mẫu',`Đặt tâm thước đo góc tại A, căn vạch 0° trùng AB và đọc được ∠A = ${degA}°.`,'Đọc đúng thang từ 0° trên cạnh AB.',{type:'protractorMeasure',center:A,rotation:0,face:1,fromDeg:0,toDeg:degA,label:`∠A = ${degA}°`,focusPoints:[A]},'protractor',1400,{kind:'protractor',center:A,rotation:0,face:1},'',`Đặt tâm thước đo góc tại A, ta đo được góc A bằng ${degA} độ.`),
   step("Dời thước sang A' đánh dấu góc A'",`Chuyển thước đo góc sang đỉnh A', căn vạch 0° trùng A'B' rồi đánh dấu vạch ${degA}°.`,'Giữ đúng số đo góc vừa đo trên hình mẫu.',{type:'protractorMark',center:A2,degrees:degA,rotation:0,face:1,markPoint:mark2,aux:true,focusPoints:[A2,mark2]},'protractor',1350,null,'',`Chuyển thước đo góc sang đỉnh A phẩy, căn vạch không độ trùng A phẩy B phẩy rồi đánh dấu vạch ${degA} độ.`),
   step("Kẻ tia A'y tạo góc xen giữa","Đặt thước qua A' và điểm dấu, kẻ tia A'y.",'Tia A phẩy y tạo với A phẩy B phẩy góc bằng góc A.',{type:'line',a:A2,b:rayY2,rulerSpan:[A2,rayY2],aux:true,lineLabel:{p:rayY2,text:'y',dx:14,dy:-10}},'ruler',1250,null,'','Đặt thước qua A phẩy và điểm dấu rồi kẻ tia A phẩy y.'),
   step('Đo cạnh AC mẫu bằng compa','Đặt kim compa tại A, mở đầu chì chạm đúng đỉnh C trên hình mẫu.','Đo đúng độ dài cạnh AC.',{type:'compassOpen',center:A,fromRadius:ab,radius:ac,angle:-radA,badge:'Đo AC',focusPoints:[A,C]},'compass',1250,{kind:'compass',center:A,radius:ac,angle:-radA},'','Đặt kim com pa tại A, mở đầu chì chạm đúng đỉnh C trên hình mẫu.'),
   step("Dời compa sang A' giữ nguyên AC","Giữ nguyên khẩu độ AC, chuyển mũi kim đến A'.",'Không làm dịch chuyển hai chân compa.',{type:'compassTransfer',from:A,to:A2,radius:ac,fromAngle:-radA,angle:-radA+.25,startLift:26,badge:'Giữ nguyên AC',focusPoints:[A2]},'compass',1300,{kind:'compass',center:A2,radius:ac,angle:-radA+.25},'','Giữ nguyên khẩu độ A C, chuyển mũi kim đến A phẩy.'),
   step("Quay cung cắt tia A'y tại C'","Giữ kim tại A', quay cung nhỏ cắt tia A'y tại điểm C'.",'Giao điểm nằm ngay trên tia A phẩy y.',{type:'arc',center:A2,radius:ac,start:-radA+.25,end:-radA-.25,aux:true,focusPoints:[C2]},'compass',1200,null,'','Giữ kim tại A phẩy, quay cung nhỏ cắt tia A phẩy y tại điểm C phẩy.'),
   step("Chấm C' và nối A'C', B'C'","Chấm giao điểm C' trên tia A'y.",'C phẩy cách A phẩy đúng bằng AC.',{type:'point',p:C2,name:"C'",dx:0,dy:-16,smoothTouch:true},'pencil',900,null,'','Chấm giao điểm C phẩy trên tia A phẩy y.'),
   step("Tô đậm cạnh A'C' và nối B'C'","Em tô đậm A'C' rồi nối B'C' hoàn thiện tam giác.",'Nối đúng từ B phẩy đến C phẩy.',{type:'line',a:A2,b:C2,rulerSpan:[A2,C2],result:true},'ruler',1100,null,'','Em tô đậm cạnh A phẩy C phẩy.'),
   step("Nối cạnh B'C'","Kẻ đoạn thẳng nối B' với C'.",'Khép kín tam giác A phẩy B phẩy C phẩy.',{type:'line',a:B2,b:C2,rulerSpan:[B2,C2],result:true},'ruler',1150,null,'','Kẻ đoạn thẳng nối B phẩy với C phẩy.'),
   step('Đánh dấu cặp cạnh và góc xen giữa','Đánh dấu các cặp cạnh bằng nhau và góc xen giữa ∠A = ∠A\'.','Chú ý góc nằm xen giữa hai cạnh bằng nhau.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:A2,b:B2,count:1},{a:A,b:C,count:2},{a:A2,b:C2,count:2}],count:1,focusPoints:[A,A2]},'pencil',1250,null,'','Đánh dấu hai cặp cạnh tương ứng bằng nhau.'),
   step('Đánh dấu góc ∠A và ∠A\'',`Đánh dấu cung góc bằng nhau tại A và A' (${degA}°).`,'Hai góc xen giữa cùng kiểu ký hiệu.',{type:'angleMark',vertex:A,radius:44,start:-radA,end:0,tickCount:1,focusPoints:[A]},'pencil',950,null,'','Đánh dấu cung góc tại A.'),
   step("Đánh dấu góc ∠A'",`Đánh dấu cung góc tương ứng tại A' (${degA}°).`,'Hoàn tất ký hiệu c.g.c.',{type:'angleMark',vertex:A2,radius:44,start:-radA,end:0,tickCount:1,focusPoints:[A2]},'pencil',950,null,'','Đánh dấu cung góc tương ứng tại A phẩy.'),
   step('Kiểm tra và kết luận',`Vì A'B' = AB, ∠A' = ∠A = ${degA}° và A'C' = AC nên ΔA'B'C' = ΔABC (c.g.c).`,'Góc bằng nhau bắt buộc phải nằm xen giữa hai cạnh bằng nhau.',{type:'finishSummary',vertex:C2,conclusion:"ΔA'B'C' = ΔABC (c.g.c)",items:["A'B' = AB",`∠A' = ∠A = ${degA}°`,"A'C' = AC"]},'none',1300,null,'Đạt nếu hai cặp cạnh và góc xen giữa bằng nhau.',`Vì A phẩy B phẩy bằng A B, góc A phẩy bằng góc A bằng ${degA} độ và A phẩy C phẩy bằng A C nên hai tam giác bằng nhau theo trường hợp cạnh góc cạnh.`)
  ]
 };
}

/** H7-13 – Chép tam giác theo g.c.g (đo cạnh AB bằng compa, đo và dựng hai góc kề tại A' và B'). */
export function createH713CopyTriangleASALesson(){
 const A=[135,430],ab=205,degA=50,degB=60;
 const radA=(degA*Math.PI)/180,radB=(degB*Math.PI)/180;
 const B=[A[0]+ab,A[1]];
 const C=lineIntersection(A,polar(A,260,-radA),B,polar(B,260,Math.PI+radB));
 const A2=[540,430],rayX=[830,430],B2=[A2[0]+ab,A2[1]];
 const rayA2=polar(A2,265,-radA),rayB2=polar(B2,265,Math.PI+radB);
 const C2=lineIntersection(A2,rayA2,B2,rayB2);
 const markA2=polar(A2,215,-radA),markB2=polar(B2,215,Math.PI+radB);
 const proof={
  eqAB:Math.abs(dist(A,B)-dist(A2,B2))<1e-5,
  eqAngleA:Math.abs(angleBetweenRaysDeg(A,B,C)-angleBetweenRaysDeg(A2,B2,C2))<1e-4,
  eqAngleB:Math.abs(angleBetweenRaysDeg(B,A,C)-angleBetweenRaysDeg(B2,A2,C2))<1e-4,
  verified:Math.abs(dist(A,B)-dist(A2,B2))<1e-5&&Math.abs(angleBetweenRaysDeg(A,B,C)-degA)<1e-4&&Math.abs(angleBetweenRaysDeg(B2,A2,C2)-degB)<1e-4
 };
 const checkItems=["A'B' = AB (chép bằng compa).",`∠A' = ∠A = ${degA}° và ∠B' = ∠B = ${degB}°.`,"Kết luận: ΔA'B'C' = ΔABC theo trường hợp góc – cạnh – góc (g.c.g)."];
 return {
  id:'H7-13',grade:7,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác bằng tam giác mẫu theo trường hợp g.c.g',sidebarTitle:'Chép tam giác theo g.c.g',
  subtitle:"Chép cạnh đáy AB bằng compa, đo và dựng hai góc kề ∠A' = ∠A và ∠B' = ∠B",
  problem:"Cho trước tam giác mẫu ABC. Hãy dựng tam giác A'B'C' bằng tam giác ABC theo trường hợp góc – cạnh – góc (g.c.g).",
  tools:['Thước thẳng','Compa','Thước đo góc','Bút chì'],source:SRC_B14,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,A2,B2,C2,degA,degB},proof,measure:{ab,degA,degB},
  steps:[
   step('Hiển thị tam giác mẫu ABC','Quan sát tam giác mẫu ABC bên trái với cạnh AB và hai góc kề ∠A, ∠B.','Xác định đúng hai góc kề với cạnh AB.',{type:'line',a:A,b:B},'none',600,null,'','Quan sát tam giác mẫu A B C bên trái.'),
   step('Hoàn thiện hình mẫu','Hiển thị hai cạnh AC, BC của tam giác mẫu.','Chuẩn bị chép cạnh AB.',{type:'line',a:A,b:C},'none',550,null,'','Cạnh A C của tam giác mẫu.'),
   step('Khép tam giác mẫu','Hiển thị cạnh BC và tên ba đỉnh A, B, C.','Bắt đầu dựng bên phải.',{type:'line',a:B,b:C},'none',550,null,'','Cạnh B C của tam giác mẫu.'),
   step('Tên đỉnh mẫu A, B, C','Ghi tên A, B, C trên tam giác mẫu.','Đặt tên rõ ràng.',{type:'point',p:A,name:'A',dx:-18,dy:14},'none',500,null,'','Đỉnh A mẫu.'),
   step('Đánh dấu B và C mẫu','Ghi tên đỉnh B mẫu.','Chuẩn bị chấm đỉnh C.',{type:'point',p:B,name:'B',dx:16,dy:14},'none',450,null,'','Đỉnh B mẫu.'),
   step('Đánh dấu C mẫu','Ghi tên đỉnh C mẫu.','Chuyển sang hình mới bên phải.',{type:'point',p:C,name:'C',dx:0,dy:-14},'none',450,null,'','Đỉnh C mẫu.'),
   step("Chấm A' và kẻ tia A'x","Chấm A' và kẻ tia A'x nằm ngang sang phải.",'Tia A phẩy x dài hơn AB.',{type:'point',p:A2,name:"A'",dx:-18,dy:14,smoothTouch:true},'pencil',850,null,'','Chấm điểm A phẩy ở bên phải.'),
   step("Kẻ tia A'x","Kẻ tia A'x nằm ngang bằng thước thẳng.",'Giữ thước cố định.',{type:'line',a:A2,b:rayX,rulerSpan:[A2,rayX],aux:true,lineLabel:{p:rayX,text:'x',dx:14,dy:6}},'ruler',1050,null,'','Kẻ tia A phẩy x nằm ngang.'),
   step('Đo cạnh AB mẫu bằng compa','Đặt mũi kim vào A, mở compa chạm đúng đỉnh B mẫu.','Giữ mũi kim cố định tại A.',{type:'compassOpen',center:A,fromRadius:65,radius:ab,angle:0,badge:'Đo AB',focusPoints:[A,B]},'compass',1200,{kind:'compass',center:A,radius:ab,angle:0},'','Đặt mũi kim vào A, mở com pa chạm đúng đỉnh B mẫu.'),
   step("Dời compa sang A' giữ nguyên AB","Giữ nguyên khẩu độ AB, chuyển mũi kim sang A' rồi quay cung cắt tia A'x tại B'.",'Không làm thay đổi độ mở compa.',{type:'compassTransfer',from:A,to:A2,radius:ab,fromAngle:0,angle:-.2,startLift:26,badge:'Giữ nguyên AB',focusPoints:[A2]},'compass',1250,{kind:'compass',center:A2,radius:ab,angle:-.2},'','Giữ nguyên khẩu độ A B, chuyển mũi kim sang A phẩy.'),
   step("Quay cung xác định B'","Quay cung cắt tia A'x tại B'.",'Giao điểm là B phẩy.',{type:'arc',center:A2,radius:ab,start:-.2,end:.2,aux:true,focusPoints:[B2]},'compass',1150,null,'','Quay cung cắt tia A phẩy x tại B phẩy.'),
   step("Chấm B' và tô cạnh A'B'","Đánh dấu B' và tô đậm đoạn A'B' = AB.",'Cạnh xen giữa đã chép xong.',{type:'point',p:B2,name:"B'",dx:18,dy:14,smoothTouch:true},'pencil',850,null,'','Đánh dấu B phẩy.'),
   step("Tô đậm A'B'","Tô đậm đoạn thẳng A'B'.",'Dừng đúng tại B phẩy.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2],result:true},'ruler',1000,null,'','Tô đậm đoạn thẳng A phẩy B phẩy.'),
   step('Đo góc ∠A trên hình mẫu',`Đặt thước đo góc tại A, đo được ∠A = ${degA}°.`,'Đọc thang bắt đầu từ 0° trên AB.',{type:'protractorMeasure',center:A,rotation:0,face:1,fromDeg:0,toDeg:degA,label:`∠A = ${degA}°`,focusPoints:[A]},'protractor',1350,{kind:'protractor',center:A,rotation:0,face:1},'',`Đặt thước đo góc tại A, đo được góc A bằng ${degA} độ.`),
   step("Dời thước sang A' dựng góc A'",`Đặt thước tại A', đánh dấu vạch ${degA}° rồi kẻ tia từ A'.`,'Căn vạch 0° trùng A phẩy B phẩy.',{type:'protractorMark',center:A2,degrees:degA,rotation:0,face:1,markPoint:markA2,aux:true,focusPoints:[A2,markA2]},'protractor',1300,null,'',`Đặt thước đo góc tại A phẩy và đánh dấu vạch ${degA} độ.`),
   step("Kẻ tia thứ nhất từ A'","Đặt thước thẳng qua A' và điểm dấu rồi kẻ tia lên trên.",'Kẻ đủ dài để cắt tia từ B phẩy.',{type:'line',a:A2,b:rayA2,rulerSpan:[A2,rayA2],aux:true},'ruler',1200,null,'','Đặt thước thẳng qua A phẩy và điểm dấu rồi kẻ tia lên trên.'),
   step('Đo góc ∠B trên hình mẫu',`Đặt thước đo góc tại B, đo được góc kề ∠B = ${degB}°.`,'Đọc từ vạch 0° trên cạnh BA.',{type:'protractorMeasure',center:B,rotation:0,face:1,fromDeg:180-degB,toDeg:180,label:`∠B = ${degB}°`,focusPoints:[B]},'protractor',1350,{kind:'protractor',center:B,rotation:0,face:1},'',`Đặt thước đo góc tại B, đo được góc B bằng ${degB} độ.`),
   step("Dời thước sang B' dựng góc B'",`Chuyển thước sang B', đánh dấu góc ${degB}° ở cùng phía trên cạnh A'B'.`,'Lấy góc cùng nửa mặt phẳng với tia từ A phẩy.',{type:'protractorMark',center:B2,degrees:180-degB,rotation:0,face:1,markPoint:markB2,aux:true,focusPoints:[B2,markB2]},'protractor',1300,null,'',`Chuyển thước đo góc sang B phẩy và đánh dấu góc ${degB} độ ở cùng phía trên cạnh A phẩy B phẩy.`),
   step("Kẻ tia từ B' cắt tia từ A'","Kẻ tia từ B' qua điểm dấu cắt tia từ A' tại C'.",'Hai tia cắt nhau xác định duy nhất C phẩy.',{type:'line',a:B2,b:rayB2,rulerSpan:[B2,rayB2],aux:true},'ruler',1200,null,'','Kẻ tia từ B phẩy qua điểm dấu cắt tia từ A phẩy tại C phẩy.'),
   step("Chấm giao điểm C' và tô cạnh","Chấm giao điểm C' rồi tô đậm cạnh A'C' và B'C'.",'C phẩy là giao điểm chính xác của hai tia.',{type:'point',p:C2,name:"C'",dx:0,dy:-16,smoothTouch:true,focusPoints:[C2]},'pencil',900,null,'','Chấm giao điểm C phẩy.'),
   step("Tô đậm cạnh A'C'","Tô đậm cạnh A'C'.",'Dừng bút đúng tại C phẩy.',{type:'line',a:A2,b:C2,rulerSpan:[A2,C2],result:true},'ruler',1050,null,'','Tô đậm cạnh A phẩy C phẩy.'),
   step("Tô đậm cạnh B'C'","Tô đậm tiếp cạnh B'C' hoàn thiện ΔA'B'C'.",'Khép kín tam giác.',{type:'line',a:B2,b:C2,rulerSpan:[B2,C2],result:true},'ruler',1050,null,'','Tô đậm tiếp cạnh B phẩy C phẩy.'),
   step('Đánh dấu cạnh xen giữa và hai góc kề','Đánh dấu cạnh AB = A\'B\' bằng 1 gạch, góc A = A\' bằng 1 cung và góc B = B\' bằng 2 cung.','Cạnh bằng nhau phải nằm xen giữa hai góc bằng nhau.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:A2,b:B2,count:1}],count:1,focusPoints:[A2,B2]},'pencil',1100,null,'','Đánh dấu cạnh xen giữa bằng nhau.'),
   step('Đánh dấu cặp góc kề tại A và A\'',`Đánh dấu ∠A = ∠A' = ${degA}°.`,'Cùng 1 gạch cung.',{type:'angleMark',vertex:A2,radius:44,start:-radA,end:0,tickCount:1,focusPoints:[A2]},'pencil',950,null,'',`Đánh dấu góc A phẩy bằng ${degA} độ.`),
   step("Đánh dấu góc ∠B'",`Đánh dấu ∠B' = ∠B = ${degB}° bằng hai gạch cung.`,'Hoàn tất ký hiệu g.c.g.',{type:'angleMark',vertex:B2,radius:44,start:Math.PI,end:Math.PI+radB,tickCount:2,focusPoints:[B2]},'pencil',950,null,'',`Đánh dấu góc B phẩy bằng ${degB} độ.`),
   step('Kiểm tra và kết luận',`Vì ∠A' = ∠A = ${degA}°, A'B' = AB và ∠B' = ∠B = ${degB}° nên ΔA'B'C' = ΔABC (g.c.g).`,'Kiểm tra đủ hai góc kề và cạnh xen giữa.',{type:'finishSummary',vertex:C2,conclusion:"ΔA'B'C' = ΔABC (g.c.g)",items:[`∠A' = ∠A = ${degA}°`,"A'B' = AB",`∠B' = ∠B = ${degB}°`]},'none',1300,null,'Đạt nếu hai góc kề và cạnh xen giữa tương ứng bằng nhau.',`Vì góc A phẩy bằng góc A bằng ${degA} độ, cạnh A phẩy B phẩy bằng A B và góc B phẩy bằng góc B bằng ${degB} độ, nên hai tam giác bằng nhau theo trường hợp góc cạnh góc.`)
  ]
 };
}

export function createGroupBLessons(){
 return [
  createH708TriangleSSSLesson(),
  createH709TriangleSASLesson(),
  createH710TriangleASALesson(),
  createH711CopyTriangleSSSLesson(),
  createH712CopyTriangleSASLesson(),
  createH713CopyTriangleASALesson()
 ];
}
