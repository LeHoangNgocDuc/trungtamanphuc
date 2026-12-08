import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 unitVector,
 lineIntersection,
 angleBetweenRaysDeg,
 verifySimpleQuad,
 verifyParallelLines
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='',speechText='')=>({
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

const CH3='Chương III · Tứ giác';
const SRC_B12='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 12 (trang 57–61): Hình bình hành';
const SRC_B13='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 13 (trang 62–66): Hình chữ nhật';
const SRC_B14='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 14 (trang 67–72): Hình thoi và hình vuông';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H8-05 – Dựng hình bình hành qua hai đường chéo cắt nhau tại trung điểm O. */
export function createH805ParallelogramDiagonalsLesson({acCm=7,bdCm=5,diagAngleDeg=55}={}){
 if(!(acCm>0&&bdCm>0&&diagAngleDeg>10&&diagAngleDeg<170))throw new Error('H8-05: Hai đường chéo phải dương và không trùng phương.');
 const oa=(acCm/2)*SVG_UNITS_PER_CM,ob=(bdCm/2)*SVG_UNITS_PER_CM,rad=(diagAngleDeg*Math.PI)/180;
 const O=[480,305];
 const A=polar(O,oa,Math.PI),C=polar(O,oa,0);
 const D=polar(O,ob,-rad),B=polar(O,ob,Math.PI-rad);
 const line2Top=polar(O,ob+45,-rad),line2Bot=polar(O,ob+45,Math.PI-rad);
 const markAng=polar(O,215,-rad);
 const par1=verifyParallelLines(A,B,D,C),par2=verifyParallelLines(A,D,B,C);
 const q=verifySimpleQuad(A,B,C,D);
 const proof={
  oa:dist(O,A)/SVG_UNITS_PER_CM,oc:dist(O,C)/SVG_UNITS_PER_CM,
  ob:dist(O,B)/SVG_UNITS_PER_CM,od:dist(O,D)/SVG_UNITS_PER_CM,
  bisectAC:Math.abs(dist(O,A)-dist(O,C))<1e-6,
  bisectBD:Math.abs(dist(O,B)-dist(O,D))<1e-6,
  par1:par1.verified,par2:par2.verified,simple:q.verified,
  verified:par1.verified&&par2.verified&&q.verified&&Math.abs(dist(O,A)-dist(O,C))<1e-6&&Math.abs(dist(O,B)-dist(O,D))<1e-6
 };
 const checkItems=[
  `O là trung điểm của đường chéo AC (OA = OC = ${fmtCm(acCm/2)} cm).`,
  `O là trung điểm của đường chéo BD (OB = OD = ${fmtCm(bdCm/2)} cm) và BD không nằm trên AC.`,
  'Tứ giác có hai đường chéo cắt nhau tại trung điểm mỗi đường là hình bình hành.'
 ];
 return {
  id:'H8-05',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình bình hành bằng hai đường chéo',sidebarTitle:'Hình bình hành qua hai đường chéo',
  subtitle:`AC = ${fmtCm(acCm)} cm và BD = ${fmtCm(bdCm)} cm cắt nhau tại trung điểm chung O`,
  problem:`Dựng hình bình hành ABCD biết hai đường chéo AC = ${fmtCm(acCm)} cm và BD = ${fmtCm(bdCm)} cm cắt nhau tại trung điểm chung O (góc giữa hai đường chéo bằng ${diagAngleDeg}°).`,
  parameters:{acCm,bdCm,diagAngleDeg},tools:['Thước thẳng','Thước đo góc','Compa','Bút chì'],source:SRC_B12,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D},proof,validation:proof,measure:{oa:proof.oa,ob:proof.ob},
  steps:[
   step('Chấm A và C tạo đường chéo AC',`Em kẻ đường chéo nằm ngang AC dài ${fmtCm(acCm)} cm.`,'Đặt AC ở chính giữa trang giấy.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',1150,null,'',`Em kẻ đường chéo thứ nhất A C dài ${fmtCm(acCm)} xăng-ti-mét.`),
   step('Đặt tên hai đầu mút A và C','Em ghi tên đỉnh A bên trái và đỉnh C bên phải.','A và C là hai đỉnh đối diện.',{type:'point',p:A,name:'A',dx:-20,dy:10,smoothTouch:true},'pencil',750,null,'','Em ghi tên đỉnh A ở đầu bên trái.'),
   step('Ghi tên đỉnh C và chuẩn bị dựng trung điểm O','Em ghi tên đỉnh C rồi dùng compa dựng trung điểm O của đoạn AC.','OA phải đúng bằng OC.',{type:'point',p:C,name:'C',dx:20,dy:10,smoothTouch:true},'pencil',700,null,'','Em ghi tên đỉnh C ở đầu bên phải và chuẩn bị dùng com pa dựng trung điểm O.'),
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'O',pName:'P',qName:'Q',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step(`Đặt thước đo góc tại O đánh dấu góc ${diagAngleDeg}°`,`Đặt tâm thước tại O, đánh dấu góc ${diagAngleDeg}° để dựng phương đường chéo thứ hai.`,'Hai đường chéo không được cùng nằm trên một đường thẳng.',{type:'protractorMark',center:O,degrees:diagAngleDeg,rotation:0,face:1,markPoint:markAng,aux:true,focusPoints:[O,markAng]},'protractor',1250,null,'',`Đặt tâm thước đo góc tại O và đánh dấu góc ${diagAngleDeg} độ.`),
   step('Kẻ đường thẳng phụ đi qua O','Em đặt thước qua O và điểm dấu, kẻ đường thẳng đi qua O về cả hai phía.','Đường chéo BD nằm trên đường thẳng này.',{type:'line',a:line2Bot,b:line2Top,rulerSpan:[line2Bot,line2Top],aux:true,focusPoints:[O]},'ruler',1200,null,'','Em đặt thước qua O và điểm dấu rồi kẻ đường thẳng phụ về cả hai phía của O.'),
   step(`Mở compa bán kính ${fmtCm(bdCm/2)} cm tại O`,`Đặt mũi kim tại O, mở compa rộng bằng nửa BD (${fmtCm(bdCm/2)} cm).`,'Cả hai nửa OB và OD đều bằng bán kính này.',{type:'compassOpen',center:O,fromRadius:60,radius:ob,angle:-rad+.25,badge:`OB = OD = ${fmtCm(bdCm/2)} cm`,focusPoints:[O]},'compass',1200,{kind:'compass',center:O,radius:ob,angle:-rad+.25},'',`Đặt mũi kim tại O, em mở com pa bán kính ${fmtCm(bdCm/2)} xăng-ti-mét.`),
   step('Quay cung xác định đỉnh D phía trên','Giữ kim tại O, quay cung cắt đường thẳng phụ phía trên tại D.','OD = 2,5 cm.',{type:'arc',center:O,radius:ob,start:-rad+.25,end:-rad-.25,aux:true,focusPoints:[D]},'compass',1150,{kind:'compass',center:O,radius:ob,angle:-rad-.25},'','Giữ kim tại O, quay cung cắt đường phụ phía trên tại D.'),
   step('Quay cung đối diện xác định đỉnh B phía dưới','Giữ nguyên tâm O và bán kính, quay cung cắt phần tia đối phía dưới tại B.','OB = OD nên O là trung điểm BD.',{type:'arc',center:O,radius:ob,start:Math.PI-rad-.25,end:Math.PI-rad+.25,aux:true,focusPoints:[B]},'compass',1150,null,'','Giữ nguyên độ mở tại O, quay cung phía dưới xác định điểm B.'),
   step('Đánh dấu B, D và tô đoạn BD','Em chấm hai giao điểm D và B rồi tô rõ đường chéo BD.','B và D nằm đối xứng nhau qua O.',{type:'point',p:D,name:'D',dx:16,dy:-12,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh D ở phía trên.'),
   step('Chấm đỉnh B và tô đường chéo BD','Chấm đỉnh B ở phía dưới rồi tô đường chéo BD.','Hai đường chéo cắt nhau tại O.',{type:'point',p:B,name:'B',dx:-18,dy:16,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh B ở phía dưới.'),
   step('Tô đậm đường chéo BD','Nối đoạn thẳng BD đi qua O.','Kiểm tra OB = OD.',{type:'line',a:B,b:D,rulerSpan:[B,D]},'ruler',1000,null,'','Em tô rõ đường chéo B D.'),
   step('Đánh dấu OA = OC và OB = OD','Gạch 1 vạch cho OA = OC và 2 vạch cho OB = OD.','Hai đường chéo khác độ dài dùng số gạch khác nhau.',{type:'ticks',pairs:[{a:O,b:A,count:1},{a:O,b:C,count:1},{a:O,b:B,count:2},{a:O,b:D,count:2}],count:1,focusPoints:[O]},'pencil',1250,null,'','Em đánh dấu O A bằng O C và O B bằng O D.'),
   step('Nối bốn cạnh AB, BC, CD, DA','Em lần lượt đặt thước nối A với B và B với C.','Nối đúng thứ tự vòng A – B – C – D.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1050,null,'','Em đặt thước nối cạnh A B.'),
   step('Nối cạnh BC','Đặt thước nối B với C.','Giữ nét thẳng rõ ràng.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em nối cạnh B C.'),
   step('Nối cạnh CD và DA','Đặt thước nối C với D.','Sắp khép kín hình bình hành.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1050,null,'','Em nối cạnh C D.'),
   step('Nối cạnh DA khép kín hình','Đặt thước nối D về A hoàn thiện hình bình hành ABCD.','Quan sát hai cặp cạnh đối song song.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',1050,null,'','Em nối cạnh D A hoàn thiện hình bình hành A B C D.'),
   step('Kiểm tra và kết luận',`Vì OA = OC = ${fmtCm(acCm/2)} cm và OB = OD = ${fmtCm(bdCm/2)} cm nên tứ giác ABCD là hình bình hành.`,'Dấu hiệu nhận biết: Tứ giác có hai đường chéo cắt nhau tại trung điểm mỗi đường là hình bình hành.',{type:'finishSummary',vertex:O,conclusion:`ABCD là hình bình hành (OA=OC=${fmtCm(acCm/2)}, OB=OD=${fmtCm(bdCm/2)} cm)`,items:[`OA = OC = ${fmtCm(acCm/2)} cm`,`OB = OD = ${fmtCm(bdCm/2)} cm`,'AB ∥ CD và AD ∥ BC']},'none',1300,null,'Đạt nếu OA = OC, OB = OD và hai đường chéo không trùng nhau.',`Vì hai đường chéo cắt nhau tại trung điểm O của mỗi đường nên tứ giác A B C D là hình bình hành.`)
  ]
 };
}

/** H8-06 – Vẽ hình chữ nhật biết chiều dài và chiều rộng. */
export function createH806RectangleSidesLesson({abCm=6.5,adCm=4}={}){
 if(!(abCm>0&&adCm>0))throw new Error('H8-06: Chiều dài và chiều rộng phải dương.');
 const ab=abCm*SVG_UNITS_PER_CM,ad=adCm*SVG_UNITS_PER_CM;
 const A=[315,430],B=[A[0]+ab,A[1]],D=[A[0],A[1]-ad],C=[B[0],D[1]];
 const rayAD=[A[0],D[1]-55],bPar=[B[0],D[1]-55],dPar=[B[0]+55,D[1]];
 const cInt=lineIntersection(B,bPar,D,dPar);
 const dots=[
  Math.abs(dot2(unitVector(A,B),unitVector(A,D))),
  Math.abs(dot2(unitVector(B,A),unitVector(B,C))),
  Math.abs(dot2(unitVector(C,B),unitVector(C,D))),
  Math.abs(dot2(unitVector(D,A),unitVector(D,C)))
 ];
 const allRight=dots.every(d=>d<1e-8);
 const proof={
  ab:abCm,ad:adCm,allRight,
  oppositeEqual:Math.abs(dist(A,B)-dist(D,C))<1e-6&&Math.abs(dist(A,D)-dist(B,C))<1e-6,
  cMatches:dist(C,cInt)<1e-6,
  verified:allRight&&dist(C,cInt)<1e-6
 };
 const checkItems=[`AB = CD = ${fmtCm(abCm)} cm và AD = BC = ${fmtCm(adCm)} cm.`,'Cả bốn góc tại A, B, C, D đều bằng 90° (tích vô hướng bằng 0).','Tứ giác có bốn góc vuông là hình chữ nhật.'];
 return {
  id:'H8-06',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình chữ nhật biết chiều dài và chiều rộng',sidebarTitle:'Vẽ hình chữ nhật (dài, rộng)',
  subtitle:`Chiều dài AB = ${fmtCm(abCm)} cm, chiều rộng AD = ${fmtCm(adCm)} cm bằng thước và ê-ke`,
  problem:`Dựng hình chữ nhật ABCD biết chiều dài AB = ${fmtCm(abCm)} cm và chiều rộng AD = ${fmtCm(adCm)} cm.`,
  parameters:{abCm,adCm},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B13,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,ab,ad},proof,validation:proof,measure:{ab:abCm,ad:adCm},
  steps:[
   step('Chấm A và vẽ cạnh chiều dài AB',`Em chấm A rồi đo vẽ đoạn thẳng AB = ${fmtCm(abCm)} cm.`,'Căn đúng vạch số 0 tại A.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở góc trái dưới.'),
   step('Kẻ đoạn thẳng AB',`Em kẻ cạnh chiều dài AB = ${fmtCm(abCm)} cm.`,'Dừng đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1200,null,'',`Em kẻ cạnh chiều dài A B bằng ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B','Em đặt tên đỉnh B ở đầu bên phải.','Chuẩn bị đặt ê-ke vuông góc tại A.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh B.'),
   step('Đặt ê-ke vuông góc tại A','Áp một cạnh góc vuông ê-ke trùng AB, đỉnh góc vuông đặt đúng tại A.','Không dùng cạnh huyền ê-ke.',{type:'setSquarePlace',at:A,along:[240,0],side:-1,focusPoints:[A]},'setsquare',1200,{kind:'setsquare',at:A,along:[240,0],side:-1},'','Em đặt đỉnh góc vuông của ê ke đúng tại A, một cạnh trùng với A B.'),
   step('Kẻ tia vuông góc tại A','Giữ ê-ke cố định, kẻ tia thẳng đứng lên trên từ A.','Tia này vuông góc với AB tại A.',{type:'line',a:A,b:rayAD,rulerSpan:[A,rayAD],aux:true},'setsquare',1200,null,'','Em kẻ tia vuông góc thẳng đứng lên trên từ A.'),
   step(`Đo chiều rộng AD = ${fmtCm(adCm)} cm`,`Đặt vạch 0 tại A dọc tia vuông góc, đo ${fmtCm(adCm)} cm và chấm đỉnh D.`,'Đo chính xác chiều rộng.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true,focusPoints:[D]},'pencil',950,null,'',`Em đo chiều rộng A D bằng ${fmtCm(adCm)} xăng-ti-mét và chấm đỉnh D.`),
   step('Tô rõ cạnh AD','Tô đậm đoạn chiều rộng AD.','Dừng đúng tại D.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true},'ruler',1050,null,'','Em tô rõ cạnh chiều rộng A D.'),
   step('Dựng đường qua B song song AD bằng ê-ke','Trượt ê-ke dọc AB đến đỉnh B rồi kẻ tia vuông góc lên trên (song song với AD).','Hai đường cùng vuông góc với AB thì song song với nhau.',{type:'setSquareSlide',from:A,to:B,along:[240,0],guide:[A,B],side:-1,focusPoints:[B]},'setsquare',1350,{kind:'setsquare',at:B,along:[240,0],side:-1},'','Em trượt ê ke dọc cạnh A B sang đỉnh B.'),
   step('Kẻ tia phụ qua B song song AD','Kẻ tia phụ thẳng đứng qua B theo cạnh ê-ke.','Giữ ê-ke thật vuông.',{type:'line',a:B,b:bPar,rulerSpan:[B,bPar],aux:true},'setsquare',1150,null,'','Em kẻ tia phụ qua B song song với A D.'),
   step('Dựng đường qua D song song AB','Đặt ê-ke vuông góc với AD tại D rồi kẻ tia nằm ngang song song với AB cắt tia qua B.','Giao điểm hai tia xác định đỉnh C.',{type:'line',a:D,b:dPar,rulerSpan:[D,dPar],aux:true,focusPoints:[C]},'setsquare',1200,null,'','Em dựng tia qua D song song với A B cắt tia qua B tại C.'),
   step('Chấm đỉnh C và tô rõ BC, CD','Em chấm giao điểm C rồi tô đậm hai cạnh BC và CD.','Kiểm tra BC = AD và CD = AB.',{type:'point',p:C,name:'C',dx:20,dy:-8,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm C.'),
   step('Tô rõ cạnh BC','Nối B với C.','BC dài đúng 4 cm.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em tô rõ cạnh B C.'),
   step('Tô rõ cạnh CD','Nối D với C khép kín hình chữ nhật ABCD.','CD dài đúng 6,5 cm.',{type:'line',a:D,b:C,rulerSpan:[D,C],result:true},'ruler',1050,null,'','Em tô rõ cạnh C D khép kín hình chữ nhật A B C D.'),
   step('Đánh dấu bốn góc vuông','Em lần lượt đánh dấu ký hiệu góc vuông tại A, B, C, D.','Hình chữ nhật có đủ bốn góc vuông 90°.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:16,focusPoints:[A,B,C,D]},'pencil',900,null,'','Em đánh dấu góc vuông tại A và các đỉnh còn lại.'),
   step('Đánh dấu góc vuông tại B, C, D','Hoàn tất ký hiệu góc vuông tại B, C và D.','Bốn góc đều bằng 90 độ.',{type:'rightAngle',vertex:B,u:[-1,0],v:[0,-1],size:16},'pencil',750,null,'','Đánh dấu góc vuông tại B.'),
   step('Đánh dấu góc vuông tại C và D','Đánh dấu góc vuông tại C.','Tiếp tục góc D.',{type:'rightAngle',vertex:C,u:[-1,0],v:[0,1],size:16},'pencil',700,null,'','Đánh dấu góc vuông tại C.'),
   step('Hoàn tất góc vuông tại D','Đánh dấu góc vuông tại D.','Đủ 4 góc vuông.',{type:'rightAngle',vertex:D,u:[1,0],v:[0,1],size:16},'pencil',700,null,'','Đánh dấu góc vuông tại D.'),
   step('Kiểm tra và kết luận',`ABCD có 4 góc 90°, AB = CD = ${fmtCm(abCm)} cm và AD = BC = ${fmtCm(adCm)} cm nên là hình chữ nhật.`,'Có thể kiểm tra thêm hai đường chéo AC và BD bằng nhau.',{type:'finishSummary',vertex:C,conclusion:`Hình chữ nhật ABCD (${fmtCm(abCm)} cm × ${fmtCm(adCm)} cm, 4 góc 90°)`,items:[`AB = CD = ${fmtCm(abCm)} cm`,`AD = BC = ${fmtCm(adCm)} cm`,'4 góc vuông 90°']},'none',1300,null,'Đạt nếu bốn góc đều bằng 90° và các cặp cạnh đối bằng nhau.',`Tứ giác A B C D có bốn góc vuông và hai cặp cạnh đối bằng nhau nên là hình chữ nhật.`)
  ]
 };
}

/** H8-07 – Dựng hình chữ nhật từ hai đường chéo bằng nhau cắt nhau tại trung điểm O. */
export function createH807RectangleDiagonalsLesson({diagCm=7,angleDeg=50}={}){
 if(!(diagCm>0&&angleDeg>15&&angleDeg<165))throw new Error('H8-07: Độ dài đường chéo phải dương và hai đường chéo không trùng nhau.');
 const R=(diagCm/2)*SVG_UNITS_PER_CM,rad=(angleDeg*Math.PI)/180;
 const O=[480,305];
 const A=polar(O,R,Math.PI),C=polar(O,R,0);
 const D=polar(O,R,-rad),B=polar(O,R,Math.PI-rad);
 const line2Top=polar(O,R+40,-rad),line2Bot=polar(O,R+40,Math.PI-rad);
 const dots=[
  Math.abs(dot2(unitVector(A,B),unitVector(A,D))),
  Math.abs(dot2(unitVector(B,A),unitVector(B,C))),
  Math.abs(dot2(unitVector(C,B),unitVector(C,D))),
  Math.abs(dot2(unitVector(D,A),unitVector(D,C)))
 ];
 const allRight=dots.every(d=>d<1e-7);
 const proof={
  ac:dist(A,C)/SVG_UNITS_PER_CM,bd:dist(B,D)/SVG_UNITS_PER_CM,
  equalDiags:Math.abs(dist(A,C)-dist(B,D))<1e-6,
  equalHalves:Math.abs(dist(O,A)-R)<1e-6&&Math.abs(dist(O,B)-R)<1e-6&&Math.abs(dist(O,C)-R)<1e-6&&Math.abs(dist(O,D)-R)<1e-6,
  allRight,
  verified:allRight&&Math.abs(dist(A,C)-dist(B,D))<1e-6
 };
 const checkItems=[`AC = BD = ${fmtCm(diagCm)} cm và OA = OB = OC = OD = ${fmtCm(diagCm/2)} cm.`,'Hai đường chéo bằng nhau và cắt nhau tại trung điểm mỗi đường.','Bốn góc của tứ giác ABCD đều bằng 90° ⇒ ABCD là hình chữ nhật.'];
 return {
  id:'H8-07',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình chữ nhật từ hai đường chéo',sidebarTitle:'Hình chữ nhật qua hai đường chéo',
  subtitle:`Hai đường chéo AC = BD = ${fmtCm(diagCm)} cm cắt nhau tại trung điểm chung O`,
  problem:`Dựng hình chữ nhật ABCD biết hai đường chéo AC = BD = ${fmtCm(diagCm)} cm cắt nhau tại trung điểm O tạo góc ${angleDeg}°.`,
  parameters:{diagCm,angleDeg},tools:['Thước thẳng','Thước đo góc','Compa','Bút chì'],source:SRC_B13,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,measure:{ac:proof.ac,bd:proof.bd},
  steps:[
   step('Chấm tâm chung O và kẻ đường thẳng thứ nhất','Em chấm điểm O ở giữa giấy rồi kẻ một đường thẳng nằm ngang đi qua O.','O sẽ là trung điểm chung của cả hai đường chéo.',{type:'point',p:O,name:'O',dx:6,dy:26,smoothTouch:true},'pencil',850,null,'','Em chấm điểm O ở giữa giấy làm trung điểm chung.'),
   step('Kẻ đường thẳng thứ nhất qua O','Kẻ đường thẳng nằm ngang qua O.','Đường chéo AC nằm trên đường này.',{type:'line',a:[O[0]-R-40,O[1]],b:[O[0]+R+40,O[1]],rulerSpan:[[O[0]-R-40,O[1]],[O[0]+R+40,O[1]]],aux:true},'ruler',1100,null,'','Em kẻ đường thẳng thứ nhất đi qua O.'),
   step(`Kẻ đường thẳng thứ hai qua O tạo góc ${angleDeg}°`,`Dùng thước đo góc xác định hướng ${angleDeg}° rồi kẻ đường thẳng thứ hai qua O (không trùng đường thứ nhất).`,'Hai đường chéo phải phân biệt.',{type:'line',a:line2Bot,b:line2Top,rulerSpan:[line2Bot,line2Top],aux:true,focusPoints:[O]},'ruler',1200,null,'',`Em kẻ đường thẳng thứ hai đi qua O tạo góc ${angleDeg} độ với đường thứ nhất.`),
   step(`Mở compa bán kính R = ${fmtCm(diagCm/2)} cm tại O`,`Đặt mũi kim tại O, mở bán kính R = ${fmtCm(diagCm/2)} cm (nửa đường chéo) rồi quay đường tròn cắt hai đường thẳng tại 4 đỉnh.`,'Vì AC = BD nên cả A, B, C, D đều cách O cùng một khoảng R!',{type:'circle',center:O,radius:R,aux:true,focusPoints:[O]},'compass',1600,null,'',`Đặt mũi kim tại O, em mở bán kính ${fmtCm(diagCm/2)} xăng-ti-mét và quay đường tròn cắt hai đường thẳng tại bốn đỉnh.`),
   step('Đánh dấu A và C đối xứng qua O','Chấm hai giao điểm trên đường thứ nhất là A và C, rồi tô rõ đường chéo AC.','OA = OC = R.',{type:'point',p:A,name:'A',dx:-22,dy:8,smoothTouch:true},'pencil',800,null,'','Em chấm hai đỉnh đối xứng A và C trên đường thứ nhất.'),
   step('Chấm C và tô đường chéo AC','Chấm đỉnh C bên phải.','Tô rõ đường chéo AC.',{type:'point',p:C,name:'C',dx:22,dy:8,smoothTouch:true},'pencil',700,null,'','Chấm đỉnh C.'),
   step('Tô đậm đường chéo AC','Tô rõ đoạn thẳng AC qua O.','AC = 7 cm.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',950,null,'','Tô rõ đường chéo A C.'),
   step('Đánh dấu B và D đối xứng qua O','Chấm hai giao điểm trên đường thứ hai là B và D, rồi tô rõ đường chéo BD.','OB = OD = R.',{type:'point',p:D,name:'D',dx:16,dy:-14,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh D và đỉnh B đối xứng qua O trên đường thứ hai.'),
   step('Chấm B và tô đường chéo BD','Chấm đỉnh B phía dưới.','Tô rõ đường chéo BD.',{type:'point',p:B,name:'B',dx:-18,dy:16,smoothTouch:true},'pencil',700,null,'','Chấm đỉnh B.'),
   step('Tô đậm đường chéo BD','Tô rõ đoạn thẳng BD qua O.','BD = AC = 7 cm.',{type:'line',a:B,b:D,rulerSpan:[B,D]},'ruler',950,null,'','Tô rõ đường chéo B D.'),
   step('Nối bốn đỉnh A, B, C, D','Đặt thước nối lần lượt bốn cạnh AB, BC, CD, DA.','Nối đúng vòng A – B – C – D.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1000,null,'','Em nối cạnh A B.'),
   step('Nối cạnh BC','Nối B với C.','Góc B tự động vuông vì chắn đường kính AC.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1000,null,'','Em nối cạnh B C.'),
   step('Nối cạnh CD','Nối C với D.','Tiếp tục cạnh cuối DA.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1000,null,'','Em nối cạnh C D.'),
   step('Nối cạnh DA khép kín hình chữ nhật','Nối D về A hoàn thiện hình chữ nhật ABCD.','Bốn góc của ABCD đều là góc vuông.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',1000,null,'','Em nối cạnh D A khép kín hình chữ nhật A B C D.'),
   step('Đánh dấu OA = OB = OC = OD','Gạch cùng một ký hiệu trên bốn nửa đường chéo OA, OB, OC, OD.','Hình bình hành có hai đường chéo bằng nhau là hình chữ nhật.',{type:'ticks',pairs:[{a:O,b:A,count:1},{a:O,b:B,count:1},{a:O,b:C,count:1},{a:O,b:D,count:1}],count:1,focusPoints:[O]},'pencil',1200,null,'','Em đánh dấu bốn nửa đường chéo O A, O B, O C, O D bằng nhau.'),
   step('Kiểm tra và kết luận',`Vì AC = BD = ${fmtCm(diagCm)} cm và cắt nhau tại trung điểm O nên ABCD là hình chữ nhật (bốn góc đều bằng 90°).`,'Nếu hai đường chéo cắt nhau tại trung điểm nhưng không bằng nhau thì chỉ là hình bình hành thường.',{type:'finishSummary',vertex:O,conclusion:`Hình chữ nhật ABCD (AC = BD = ${fmtCm(diagCm)} cm)`,items:[`AC = BD = ${fmtCm(diagCm)} cm`,'OA = OB = OC = OD','4 góc đều bằng 90°']},'none',1300,null,'Đạt nếu AC = BD, cắt nhau tại trung điểm O và 4 góc bằng 90°.','Vì hai đường chéo bằng nhau và cắt nhau tại trung điểm O nên tứ giác A B C D là hình chữ nhật.')
  ]
 };
}

/** H8-08 – Dựng hình thoi biết cạnh và một góc (lấy AD = AB bằng compa, rồi dựng song song). */
export function createH808RhombusSideAngleLesson({sideCm=5,angleDeg=60}={}){
 if(!(sideCm>0&&angleDeg>15&&angleDeg<165))throw new Error('H8-08: Cạnh hình thoi phải dương và góc thuộc (15°, 165°).');
 const s=sideCm*SVG_UNITS_PER_CM,rad=(angleDeg*Math.PI)/180;
 const A=[295,430],B=[A[0]+s,A[1]],D=polar(A,s,-rad);
 const C=[B[0]+D[0]-A[0],B[1]+D[1]-A[1]];
 const markA=polar(A,215,-rad),rayAD=polar(A,s+55,-rad);
 const uAD=unitVector(A,D);
 const bPar=[B[0]+uAD[0]*(s+50),B[1]+uAD[1]*(s+50)],dPar=[D[0]+s+50,D[1]];
 const sides=[dist(A,B),dist(B,C),dist(C,D),dist(D,A)];
 const allEqual=sides.every(x=>Math.abs(x-s)<1e-5);
 const par1=verifyParallelLines(A,B,D,C),par2=verifyParallelLines(A,D,B,C);
 const proof={
  sideCm,angleDeg:angleBetweenRaysDeg(A,B,D),
  allEqual,par1:par1.verified,par2:par2.verified,
  perpDiags:Math.abs(dot2(unitVector(A,C),unitVector(B,D)))<1e-6,
  verified:allEqual&&par1.verified&&par2.verified
 };
 const checkItems=[`Bốn cạnh bằng nhau: AB = BC = CD = DA = ${fmtCm(sideCm)} cm.`,`Góc ∠DAB = ${angleDeg}°; hai cặp cạnh đối song song.`,'Hai đường chéo AC và BD tự động vuông góc với nhau.'];
 return {
  id:'H8-08',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình thoi biết cạnh và một góc',sidebarTitle:'Dựng hình thoi (cạnh, 1 góc)',
  subtitle:`Cạnh AB = ${fmtCm(sideCm)} cm, ∠DAB = ${angleDeg}°, dùng compa lấy AD = AB rồi dựng hai đường song song`,
  problem:`Dựng hình thoi ABCD biết độ dài cạnh bằng ${fmtCm(sideCm)} cm và ∠DAB = ${angleDeg}°.`,
  parameters:{sideCm,angleDeg},tools:['Thước thẳng','Thước đo góc','Compa','Ê-ke','Bút chì'],source:SRC_B14,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,s,angleDeg},proof,validation:proof,measure:{side:sideCm,angleDeg},
  steps:[
   step('Chấm A và vẽ cạnh AB',`Em chấm đỉnh A rồi kẻ cạnh AB dài ${fmtCm(sideCm)} cm.`,'Cả bốn cạnh của hình thoi sẽ bằng đúng độ dài AB này.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở góc trái dưới.'),
   step('Kẻ đoạn thẳng AB',`Kẻ đoạn thẳng AB = ${fmtCm(sideCm)} cm.`,'Dừng đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1200,null,'',`Em kẻ cạnh A B dài ${fmtCm(sideCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B','Đặt tên đỉnh B ở đầu mút bên phải.','Chuẩn bị dựng góc tại A.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh B.'),
   step(`Đặt thước đo góc tại A đánh dấu ${angleDeg}°`,`Đặt tâm thước tại A, vạch 0° trùng AB rồi đánh dấu vạch ${angleDeg}°.`,'Đọc đúng thang từ 0° trên cạnh AB.',{type:'protractorMark',center:A,degrees:angleDeg,rotation:0,face:1,markPoint:markA,aux:true,focusPoints:[A,markA]},'protractor',1300,null,'',`Đặt tâm thước đo góc tại A và đánh dấu góc ${angleDeg} độ.`),
   step('Kẻ tia Ax theo hướng góc vừa đánh dấu','Đặt thước qua A và điểm dấu, kẻ tia phụ Ax.','Đỉnh D sẽ nằm trên tia Ax.',{type:'line',a:A,b:rayAD,rulerSpan:[A,rayAD],aux:true},'ruler',1150,null,'','Em đặt thước qua A và điểm dấu rồi kẻ tia phụ A x.'),
   step('Đặt compa tại A mở đúng bằng AB','Đặt mũi kim tại A và mở đầu chì chạm đúng đỉnh B để lấy bán kính AB.','Dùng compa giúp lấy AD = AB chính xác tuyệt đối.',{type:'compassOpen',center:A,fromRadius:70,radius:s,angle:0,badge:`r = AB = ${fmtCm(sideCm)} cm`,focusPoints:[A,B]},'compass',1250,{kind:'compass',center:A,radius:s,angle:0},'','Đặt mũi kim tại A, em mở com pa chạm đúng điểm B.'),
   step('Quay cung cắt tia Ax tại D','Giữ kim tại A và khẩu độ AB, quay cung tròn cắt tia Ax tại đỉnh D.','Ta được AD = AB.',{type:'arc',center:A,radius:s,start:0,end:-rad-.15,aux:true,focusPoints:[D]},'compass',1400,null,'','Giữ kim tại A, em quay cung tròn cắt tia A x tại đỉnh D.'),
   step('Chấm đỉnh D và tô rõ cạnh AD','Chấm giao điểm D trên tia Ax rồi tô rõ cạnh AD.','AD dài đúng 5 cm bằng AB.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true},'pencil',850,null,'','Em chấm giao điểm D.'),
   step('Tô rõ cạnh AD','Tô đậm đoạn thẳng AD.','Chuẩn bị dựng các đường song song tìm C.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true},'ruler',1050,null,'','Em tô rõ cạnh A D.'),
   step('Trượt ê-ke qua B kẻ đường song song AD','Đặt cạnh góc vuông ê-ke theo AD, giữ thước đỡ rồi trượt sang B để kẻ đường song song với AD.','Giữ nguyên phương song song khi trượt.',{type:'setSquareSlide',from:A,to:B,along:[uAD[0]*210,uAD[1]*210],guide:[A,B],side:1,focusPoints:[B]},'setsquare',1400,{kind:'setsquare',at:B,along:[uAD[0]*210,uAD[1]*210],side:1},'','Em trượt ê ke sang B để dựng đường song song với A D.'),
   step('Kẻ đường phụ qua B song song AD','Kẻ đường phụ qua B theo mép ê-ke.','Đường này chứa cạnh BC.',{type:'line',a:B,b:bPar,rulerSpan:[B,bPar],aux:true},'setsquare',1150,null,'','Em kẻ đường phụ qua B song song với A D.'),
   step('Kẻ đường phụ qua D song song AB','Tương tự, trượt ê-ke lên D để kẻ đường phụ qua D song song với AB cắt đường qua B tại C.','Giao điểm hai đường song song là đỉnh C.',{type:'line',a:D,b:dPar,rulerSpan:[D,dPar],aux:true,focusPoints:[C]},'setsquare',1200,null,'','Em kẻ đường phụ qua D song song với A B cắt đường trước tại C.'),
   step('Chấm đỉnh C và hoàn thiện BC, CD','Em chấm giao điểm C rồi đặt thước tô rõ BC và CD.','C = B + D − A.',{type:'point',p:C,name:'C',dx:18,dy:-10,smoothTouch:true,focusPoints:[C]},'pencil',850,null,'','Em chấm giao điểm C.'),
   step('Tô rõ cạnh BC và CD','Đặt thước tô rõ cạnh BC.','Tiếp tục cạnh CD.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em tô rõ cạnh B C.'),
   step('Tô rõ cạnh CD','Đặt thước tô rõ cạnh CD khép kín hình thoi ABCD.','Kiểm tra bốn cạnh bằng nhau.',{type:'line',a:D,b:C,rulerSpan:[D,C],result:true},'ruler',1050,null,'','Em tô rõ cạnh C D khép kín hình thoi A B C D.'),
   step('Đánh dấu bốn cạnh bằng nhau','Em gạch cùng một ký hiệu trên cả bốn cạnh AB, BC, CD, DA.','Hình bình hành có hai cạnh kề bằng nhau là hình thoi.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:B,b:C,count:1},{a:C,b:D,count:1},{a:D,b:A,count:1}],count:1,focusPoints:[A,B,C,D]},'pencil',1250,null,'','Em đánh dấu cả bốn cạnh A B, B C, C D và D A bằng nhau.'),
   step('Kiểm tra và kết luận',`Tứ giác ABCD có bốn cạnh bằng nhau (AB = BC = CD = DA = ${fmtCm(sideCm)} cm) và ∠A = ${angleDeg}° nên là hình thoi.`,'Có thể dùng compa từ B và D cùng bán kính AB để tìm C nhanh trên giấy.',{type:'finishSummary',vertex:C,conclusion:`Hình thoi ABCD (4 cạnh = ${fmtCm(sideCm)} cm, ∠A = ${angleDeg}°)`,items:[`AB=BC=CD=DA=${fmtCm(sideCm)} cm`,`∠DAB = ${angleDeg}°`,'AB ∥ CD, AD ∥ BC']},'none',1300,null,'Đạt nếu bốn cạnh bằng nhau và các cạnh đối song song.',`Tứ giác A B C D có bốn cạnh bằng nhau cùng bằng ${fmtCm(sideCm)} xăng-ti-mét nên là hình thoi.`)
  ]
 };
}

export function createBatch2Lessons(){
 return [
  createH805ParallelogramDiagonalsLesson(),
  createH806RectangleSidesLesson(),
  createH807RectangleDiagonalsLesson(),
  createH808RhombusSideAngleLesson()
 ];
}
