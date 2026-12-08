import {
 SVG_UNITS_PER_CM,
 dist,
 angle,
 polar,
 cross2,
 unitVector,
 lineIntersection,
 angleBetweenRaysDeg,
 verifySimpleQuad,
 verifyParallelLines
} from '../../core/geometry.js';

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
const SRC_B10='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 10 (trang 48–51): Tứ giác';
const SRC_B11='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 11 (trang 52–56): Hình thang cân';
const SRC_B12='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 12 (trang 57–61): Hình bình hành';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H8-01 – Vẽ tứ giác và hai đường chéo. */
export function createH801QuadrilateralLesson({
 A=[270,420],B=[670,425],C=[605,190],D=[330,170]
}={}){
 const q=verifySimpleQuad(A,B,C,D);
 if(!q.verified)throw new Error('H8-01: Bốn điểm A, B, C, D không tạo thành một tứ giác đơn hợp lệ (bị thẳng hàng hoặc tự cắt).');
 const sumAngles=q.angA+q.angB+q.angC+q.angD;
 const proof={...q,sumAngles,sumIs360:Math.abs(sumAngles-360)<1e-4,verified:q.verified&&Math.abs(sumAngles-360)<1e-4};
 const checkItems=[
  'Bốn đoạn thẳng AB, BC, CD, DA khép kín, không có hai cạnh nào cắt nhau ngoài đỉnh chung.',
  'Hai đường chéo AC và BD nối hai cặp đỉnh đối diện của tứ giác.',
  `Tổng bốn góc trong của tứ giác lồi: ∠A + ∠B + ∠C + ∠D = ${sumAngles.toFixed(0)}°.`
 ];
 return {
  id:'H8-01',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tứ giác và hai đường chéo',sidebarTitle:'Vẽ tứ giác và hai đường chéo',
  subtitle:'Chấm bốn đỉnh A, B, C, D không tự cắt, kẻ bốn cạnh, hai đường chéo và kiểm tra tổng góc 360°',
  problem:'Vẽ tứ giác lồi ABCD, kẻ hai đường chéo AC, BD và chỉ rõ bốn góc trong của tứ giác.',
  parameters:{A,B,C,D},tools:['Thước thẳng','Bút chì'],source:SRC_B10,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D},proof,validation:proof,measure:{sumAngles},
  steps:[
   step('Chấm đỉnh A','Em chấm đỉnh A ở góc dưới bên trái.','Đặt bốn đỉnh sao cho không có ba điểm nào thẳng hàng.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở góc dưới bên trái.'),
   step('Chấm đỉnh B','Em chấm đỉnh B ở góc dưới bên phải.','Giữ khoảng cách rõ ràng với A.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh B ở góc dưới bên phải.'),
   step('Chấm đỉnh C','Em chấm đỉnh C ở phía trên bên phải.','Điểm C nối tiếp sau B để tứ giác không bị tự cắt.',{type:'point',p:C,name:'C',dx:18,dy:-12,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh C ở phía trên bên phải.'),
   step('Chấm đỉnh D','Em chấm đỉnh D ở phía trên bên trái theo đúng vòng A – B – C – D.','Không đảo thứ tự C và D khiến hai cạnh chéo cắt nhau.',{type:'point',p:D,name:'D',dx:-18,dy:-12,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh D ở phía trên bên trái theo đúng thứ tự vòng A, B, C, D.'),
   step('Đặt thước và kẻ cạnh AB','Em đặt thước qua A, B rồi kẻ cạnh thứ nhất AB.','Mép thước đi qua đúng A và B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1200,null,'','Em đặt thước qua A, B rồi kẻ cạnh thứ nhất A B.'),
   step('Đặt thước và kẻ cạnh BC','Em đặt thước qua B, C rồi kẻ cạnh thứ hai BC.','Kẻ nối tiếp từ B đến C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1200,null,'','Em đặt thước qua B, C rồi kẻ cạnh thứ hai B C.'),
   step('Đặt thước và kẻ cạnh CD','Em đặt thước qua C, D rồi kẻ cạnh thứ ba CD.','Dừng đầu bút đúng tại D.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1200,null,'','Em đặt thước qua C, D rồi kẻ cạnh thứ ba C D.'),
   step('Đặt thước và kẻ cạnh DA','Em đặt thước qua D, A rồi kẻ cạnh DA khép kín tứ giác ABCD.','Kiểm tra bốn cạnh không tự cắt nhau.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',1200,null,'','Em đặt thước qua D, A rồi kẻ cạnh D A khép kín tứ giác A B C D.'),
   step('Đặt thước qua hai đỉnh đối A và C','Em đặt mép thước thẳng đi qua hai đỉnh đối diện A và C.','Đường chéo phải nối hai đỉnh đối diện, không phải hai đỉnh kề.',{type:'rulerPlace',fromOrigin:[A[0]-20,A[1]+90],fromAngle:angle(A,C)+.18,a:A,b:C,length:dist(A,C),focusPoints:[A,C]},'ruler',1150,{kind:'ruler',a:A,b:C},'','Em đặt mép thước thẳng đi qua hai đỉnh đối diện A và C.'),
   step('Kẻ đường chéo thứ nhất AC','Giữ thước cố định, em kẻ đường chéo AC.','Kẻ thẳng gọn từ A đến C.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',1250,null,'','Giữ thước cố định, em kẻ đường chéo thứ nhất A C.'),
   step('Đặt thước và kẻ đường chéo thứ hai BD','Em đặt thước qua hai đỉnh đối diện B và D rồi kẻ đường chéo BD.','Hai đường chéo cắt nhau ở miền trong của tứ giác lồi.',{type:'line',a:B,b:D,rulerSpan:[B,D],focusPoints:[B,D]},'ruler',1300,null,'','Em đặt thước qua hai đỉnh đối diện B và D rồi kẻ đường chéo thứ hai B D.'),
   step('Làm nổi bật bốn góc của tứ giác','Em đánh dấu các góc trong tại bốn đỉnh A, B, C, D của tứ giác.','Tổng bốn góc của một tứ giác luôn bằng 360 độ.',{type:'angleMark',vertex:A,radius:38,start:angle(A,D),end:angle(A,B),tickCount:1,focusPoints:[A,B,C,D]},'pencil',1100,null,'','Em đánh dấu và quan sát bốn góc trong tại bốn đỉnh A, B, C, D.'),
   step('Kiểm tra và kết luận',`Tứ giác ABCD hợp lệ có 4 cạnh, 2 đường chéo AC, BD và tổng bốn góc bằng ${sumAngles.toFixed(0)}°.`,'Không nối nhầm thứ tự đỉnh làm hình bị tự cắt.',{type:'finishSummary',vertex:A,conclusion:'Tứ giác ABCD và hai đường chéo AC, BD (tổng 4 góc = 360°)',items:['4 cạnh không tự cắt','2 đường chéo AC, BD','∠A+∠B+∠C+∠D = 360°']},'none',1300,null,'Đạt nếu tứ giác không tự cắt và tổng bốn góc bằng 360°.','Tứ giác A B C D đã hoàn thành với bốn cạnh, hai đường chéo A C, B D và tổng bốn góc bằng ba trăm sáu mươi độ.')
  ]
 };
}

/** H8-02 – Vẽ hình thang cân biết đáy lớn, góc ở đáy và cạnh bên. */
export function createH802IsoscelesTrapezoidLesson({abCm=7,legCm=4,baseAngleDeg=65}={}){
 if(!(abCm>0&&legCm>0&&baseAngleDeg>20&&baseAngleDeg<88))throw new Error('H8-02: Dữ kiện hình thang cân không hợp lệ.');
 const ab=abCm*SVG_UNITS_PER_CM,leg=legCm*SVG_UNITS_PER_CM,rad=(baseAngleDeg*Math.PI)/180;
 if(2*leg*Math.cos(rad)>=ab-20)throw new Error('H8-02: Đáy trên bị suy biến; cần giảm cạnh bên hoặc tăng góc ở đáy.');
 const A=[305,430],B=[A[0]+ab,A[1]];
 const D=polar(A,leg,-rad);
 const C=polar(B,leg,Math.PI+rad);
 const markA=polar(A,215,-rad),markB=polar(B,215,Math.PI+rad);
 const rayA=polar(A,leg+55,-rad),rayB=polar(B,leg+55,Math.PI+rad);
 const dLineEnd=[B[0]+20,D[1]];
 const par=verifyParallelLines(A,B,D,C);
 const ad=dist(A,D),bc=dist(B,C),ac=dist(A,C),bd=dist(B,D);
 const q=verifySimpleQuad(A,B,C,D);
 const proof={
  ...par,ad:ad/SVG_UNITS_PER_CM,bc:bc/SVG_UNITS_PER_CM,ac,bd,
  equalLegs:Math.abs(ad-bc)<1e-5,equalDiags:Math.abs(ac-bd)<1e-5,
  simple:q.verified,
  verified:par.verified&&Math.abs(ad-bc)<1e-5&&q.verified
 };
 const checkItems=[
  `Hai đáy song song: AB ∥ CD (AB = ${fmtCm(abCm)} cm).`,
  `Hai cạnh bên bằng nhau: AD = BC = ${fmtCm(legCm)} cm.`,
  `Hai góc kề đáy AB bằng nhau: ∠A = ∠B = ${baseAngleDeg}°.`
 ];
 return {
  id:'H8-02',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình thang cân',sidebarTitle:'Vẽ hình thang cân',
  subtitle:`Đáy lớn AB = ${fmtCm(abCm)} cm, góc ở đáy ∠A = ∠B = ${baseAngleDeg}°, cạnh bên AD = BC = ${fmtCm(legCm)} cm`,
  problem:`Dựng hình thang cân ABCD (AB ∥ CD) biết đáy lớn AB = ${fmtCm(abCm)} cm, góc ở đáy ∠A = ${baseAngleDeg}° và cạnh bên AD = ${fmtCm(legCm)} cm.`,
  parameters:{abCm,legCm,baseAngleDeg},tools:['Thước thẳng','Thước đo góc','Ê-ke','Bút chì'],source:SRC_B11,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,ab,leg,baseAngleDeg},proof,validation:proof,measure:{ab:abCm,leg:legCm,baseAngleDeg},
  steps:[
   step('Chấm A và đo đáy lớn AB',`Em chấm đỉnh A rồi đo vẽ cạnh đáy lớn AB = ${fmtCm(abCm)} cm.`,'Chỉ biết một đáy và góc ở đáy thì chưa đủ kích thước duy nhất; cần biết thêm cạnh bên hoặc chiều cao.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở đầu trái đáy lớn.'),
   step('Kẻ cạnh đáy lớn AB',`Em đặt thước và kẻ đoạn thẳng AB dài ${fmtCm(abCm)} cm.`,'Dừng bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1200,null,'',`Em kẻ cạnh đáy lớn A B dài ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B','Em đặt tên đầu mút bên phải là B.','Chuẩn bị dựng góc ở đáy tại A.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đỉnh B.'),
   step(`Đặt thước đo góc tại A đánh dấu ${baseAngleDeg}°`,`Đặt tâm thước tại A, vạch 0° trùng AB rồi đánh dấu góc ${baseAngleDeg}°.`,'Đọc đúng thang bắt đầu từ 0° trên tia AB.',{type:'protractorMark',center:A,degrees:baseAngleDeg,rotation:0,face:1,markPoint:markA,aux:true,focusPoints:[A,markA]},'protractor',1300,null,'',`Đặt tâm thước đo góc tại A và đánh dấu góc ${baseAngleDeg} độ.`),
   step('Kẻ tia Ax xác định hướng cạnh bên AD','Em đặt thước qua A và điểm dấu rồi kẻ tia Ax hướng lên trên.','Tia Ax tạo với AB góc 65 độ.',{type:'line',a:A,b:rayA,rulerSpan:[A,rayA],aux:true},'ruler',1150,null,'','Em đặt thước qua A và điểm dấu rồi kẻ tia A x.'),
   step(`Đo AD = ${fmtCm(legCm)} cm và chấm đỉnh D`,`Đặt vạch 0 tại A dọc tia Ax, đo đúng ${fmtCm(legCm)} cm rồi chấm đỉnh D.`,'Đo dọc đúng phương tia Ax.',{type:'point',p:D,name:'D',dx:-20,dy:-10,smoothTouch:true,focusPoints:[D]},'pencil',950,null,'',`Em đo đúng ${fmtCm(legCm)} xăng-ti-mét trên tia A x rồi chấm đỉnh D.`),
   step('Tô đậm cạnh bên AD','Em tô đậm cạnh bên thứ nhất AD.','AD có độ dài 4 cm.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true},'ruler',1050,null,'','Em tô đậm cạnh bên thứ nhất A D.'),
   step('Đặt ê-ke và thước dẫn dựng đường qua D song song AB','Áp cạnh góc vuông ê-ke theo AB rồi trượt dọc thước dẫn lên đến đúng điểm D.','Không dùng cạnh huyền ê-ke.',{type:'setSquareSlide',from:[D[0],A[1]],to:D,along:[240,0],guide:[[D[0],A[1]],D],side:-1,focusPoints:[D]},'setsquare',1450,{kind:'setsquare',at:D,along:[240,0],side:-1},'','Em trượt ê ke dọc thước dẫn lên đến đúng điểm D để dựng đáy trên song song với A B.'),
   step('Kẻ tia phụ qua D song song với AB','Giữ ê-ke tại D, kẻ đường phụ nằm ngang song song với AB.','Đáy trên CD nằm trên đường thẳng này.',{type:'line',a:D,b:dLineEnd,rulerSpan:[D,dLineEnd],aux:true},'setsquare',1200,null,'','Giữ ê ke tại D, em kẻ đường phụ song song với A B.'),
   step(`Đặt thước đo góc tại B đánh dấu góc ${baseAngleDeg}°`,`Tại B, đặt tâm thước đo góc căn vạch 0° trùng tia BA và đánh dấu góc ${baseAngleDeg}° cùng phía trên AB.`,'Hai góc kề một đáy của hình thang cân phải bằng nhau.',{type:'protractorMark',center:B,degrees:180-baseAngleDeg,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1300,null,'',`Tại B, em đánh dấu góc ở đáy bằng ${baseAngleDeg} độ cùng phía trên A B.`),
   step('Kẻ tia từ B cắt đường song song tại C','Đặt thước qua B và điểm dấu, kẻ tia cắt đường thẳng song song qua D tại C.','Giao điểm C xác định duy nhất đỉnh thứ tư.',{type:'line',a:B,b:rayB,rulerSpan:[B,rayB],aux:true,focusPoints:[C]},'ruler',1200,null,'','Em kẻ tia từ B qua điểm dấu cắt đường song song tại đỉnh C.'),
   step('Chấm đỉnh C và hoàn thiện đáy CD, cạnh bên BC','Em chấm giao điểm C rồi tô đậm đáy nhỏ CD và cạnh bên BC.','Kiểm tra CD song song AB.',{type:'point',p:C,name:'C',dx:18,dy:-10,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm C.'),
   step('Tô đậm đáy nhỏ CD','Nối chính xác D với C tạo đáy nhỏ CD.','Dừng đúng tại C.',{type:'line',a:D,b:C,rulerSpan:[D,C],result:true},'ruler',1050,null,'','Em tô đậm đáy nhỏ C D.'),
   step('Tô đậm cạnh bên BC','Nối B với C hoàn thiện hình thang cân ABCD.','Cạnh BC dài đúng bằng AD.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em tô đậm cạnh bên B C.'),
   step('Đánh dấu AB ∥ CD, AD = BC và ∠A = ∠B','Đánh dấu mũi tên hai đáy song song và gạch bằng nhau trên hai cạnh bên AD, BC.','Phân biệt ký hiệu song song (mũi tên) với ký hiệu bằng nhau (gạch ngang).',{type:'parallelMarks',pairs:[{a:A,b:B,count:1},{a:D,b:C,count:1}],focusPoints:[A,B,C,D]},'pencil',1100,null,'','Em đánh dấu hai đáy A B và C D song song.'),
   step('Đánh dấu hai cạnh bên bằng nhau AD = BC','Đánh dấu 1 gạch cho hai cạnh bên AD và BC bằng nhau.','AD = BC = 4 cm.',{type:'ticks',pairs:[{a:A,b:D,count:1},{a:B,b:C,count:1}],count:1},'pencil',1000,null,'','Em đánh dấu hai cạnh bên A D và B C bằng nhau.'),
   step('Kiểm tra và kết luận',`Hình thang cân ABCD có AB ∥ CD, ∠A = ∠B = ${baseAngleDeg}° và hai cạnh bên AD = BC = ${fmtCm(legCm)} cm.`,'Kiểm tra lại cả điều kiện hai đáy song song và hai góc kề đáy bằng nhau.',{type:'finishSummary',vertex:C,conclusion:`Hình thang cân ABCD (AB ∥ CD, AD = BC = ${fmtCm(legCm)} cm)`,items:['AB ∥ CD',`AD = BC = ${fmtCm(legCm)} cm`,`∠A = ∠B = ${baseAngleDeg}°`]},'none',1300,null,'Đạt nếu AB ∥ CD, AD = BC và hình không suy biến.',`Hình thang cân A B C D đã hoàn thành với hai đáy song song, hai góc kề đáy bằng ${baseAngleDeg} độ và hai cạnh bên cùng bằng ${fmtCm(legCm)} xăng-ti-mét.`)
  ]
 };
}

/** H8-03 – Vẽ hình thang cân và hai đường chéo (kiểm chứng AC = BD). */
export function createH803IsoscelesTrapezoidDiagonalsLesson(){
 const base=createH802IsoscelesTrapezoidLesson();
 const {A,B,C,D}=base.geometry;
 const ac=dist(A,C)/SVG_UNITS_PER_CM,bd=dist(B,D)/SVG_UNITS_PER_CM;
 const equalDiags=Math.abs(ac-bd)<1e-6;
 const proof={...base.proof,ac,bd,equalDiags,verified:base.proof.verified&&equalDiags};
 const checkItems=[
  'ABCD là hình thang cân có AB ∥ CD và AD = BC.',
  `Hai đường chéo có độ dài bằng nhau: AC = BD ≈ ${ac.toFixed(2)} cm.`,
  'Định lí: Trong hình thang cân, hai đường chéo bằng nhau.'
 ];
 return {
  id:'H8-03',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình thang cân và hai đường chéo',sidebarTitle:'Hình thang cân và hai đường chéo',
  subtitle:'Trên hình thang cân ABCD, lần lượt đặt thước kẻ AC, nhấc thước, đặt thước kẻ BD và kiểm tra AC = BD',
  problem:'Cho hình thang cân ABCD (AB ∥ CD). Hãy kẻ hai đường chéo AC, BD và kiểm tra độ dài của chúng.',
  parameters:base.parameters,tools:['Thước thẳng','Bút chì'],source:SRC_B11,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,ac,bd},proof,validation:proof,measure:{ac,bd},
  steps:[
   step('Dựng đáy AB của hình thang cân','Em dựng hình thang cân ABCD chuẩn từ bài H8-02: bắt đầu với đáy lớn AB.','Giữ đúng tỉ lệ đối xứng của hình thang cân.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',850,null,'','Em kẻ đáy lớn A B của hình thang cân.'),
   step('Dựng cạnh bên AD, đáy CD và cạnh bên BC','Hoàn thiện các cạnh của hình thang cân ABCD.','AB song song CD và AD bằng BC.',{type:'line',a:A,b:D,rulerSpan:[A,D]},'ruler',750,null,'','Kẻ cạnh bên A D.'),
   step('Kẻ đáy nhỏ CD','Kẻ đáy nhỏ CD song song AB.','Giữ nét rõ ràng.',{type:'line',a:D,b:C,rulerSpan:[D,C]},'ruler',750,null,'','Kẻ đáy nhỏ C D.'),
   step('Khép kín cạnh bên BC và ghi tên 4 đỉnh','Nối B với C hoàn thiện hình thang cân ABCD.','Chuẩn bị đặt thước kẻ từng đường chéo.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',750,null,'','Nối cạnh bên B C.'),
   step('Ghi tên bốn đỉnh A, B, C, D','Ghi rõ tên bốn đỉnh A, B, C, D.','Xác định hai cặp đỉnh đối diện A–C và B–D.',{type:'point',p:A,name:'A',dx:-20,dy:14},'pencil',500,null,'','Ghi tên đỉnh A.'),
   step('Ghi tên đỉnh B, C, D','Ghi tên đỉnh B, C, D.','Chuẩn bị kẻ đường chéo AC.',{type:'point',p:B,name:'B',dx:20,dy:14},'pencil',450,null,'','Ghi tên đỉnh B.'),
   step('Ghi tên C và D','Ghi tên đỉnh C.','Tiếp tục đỉnh D.',{type:'point',p:C,name:'C',dx:18,dy:-10},'pencil',450,null,'','Ghi tên đỉnh C.'),
   step('Hoàn tất tên đỉnh D','Ghi tên đỉnh D.','Bắt đầu kẻ đường chéo thứ nhất AC.',{type:'point',p:D,name:'D',dx:-18,dy:-10},'pencil',450,null,'','Ghi tên đỉnh D.'),
   step('Đặt thước đi qua hai đỉnh A và C','Em đặt mép thước thẳng đi qua đúng hai đỉnh đối diện A và C.','Căn mép thước sát cả A lẫn C.',{type:'rulerPlace',fromOrigin:[A[0]-25,A[1]+90],fromAngle:angle(A,C)+.2,a:A,b:C,length:dist(A,C),focusPoints:[A,C]},'ruler',1250,{kind:'ruler',a:A,b:C},'','Em đặt mép thước thẳng đi qua hai đỉnh đối diện A và C.'),
   step('Kẻ đường chéo AC','Giữ thước cố định, em kẻ đường chéo AC từ A đến C.','Dừng đầu bút đúng tại C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1350,{kind:'ruler',a:A,b:C},'','Giữ thước cố định, em kẻ đường chéo A C.'),
   step('Nhấc thước khỏi AC','Em nhấc thước ra khỏi đường chéo AC.','Chuẩn bị chuyển thước sang hai đỉnh B và D.',{type:'rulerLift',a:A,b:C,length:dist(A,C),toOrigin:[A[0]-35,A[1]+105],toAngle:angle(A,C)+.1,liftPx:25,endOpacity:.08,focusPoints:[]},'ruler',1000,null,'','Em nhấc thước thẳng ra khỏi đường chéo A C.'),
   step('Đặt thước đi qua hai đỉnh B và D','Em đặt mép thước thẳng đi qua hai đỉnh đối diện B và D.','Căn mép thước đi qua đúng cả B và D.',{type:'rulerPlace',fromOrigin:[B[0]+25,B[1]+90],fromAngle:angle(B,D)-.2,a:B,b:D,length:dist(B,D),focusPoints:[B,D]},'ruler',1250,{kind:'ruler',a:B,b:D},'','Em đặt mép thước thẳng đi qua hai đỉnh đối diện B và D.'),
   step('Kẻ đường chéo BD','Giữ thước cố định, em kẻ đường chéo thứ hai BD.','Quan sát độ dài BD so với AC.',{type:'line',a:B,b:D,rulerSpan:[B,D],result:true},'ruler',1350,{kind:'ruler',a:B,b:D},'','Giữ thước cố định, em kẻ đường chéo thứ hai B D.'),
   step('Nhấc thước khỏi BD','Em nhấc thước ra để đo và đánh dấu hai đường chéo.','Hai đường chéo cắt nhau trên trục đối xứng của hình thang cân.',{type:'rulerLift',a:B,b:D,length:dist(B,D),toOrigin:[B[0]+35,B[1]+105],toAngle:angle(B,D)-.1,liftPx:25,endOpacity:.08,focusPoints:[]},'ruler',1000,null,'','Em nhấc thước thẳng ra khỏi đường chéo B D.'),
   step('Đánh dấu AC = BD','Đo kiểm tra thấy AC và BD bằng nhau, em đánh dấu cùng hai gạch lên hai đường chéo.','Trong hình thang cân, hai đường chéo luôn bằng nhau.',{type:'ticks',pairs:[{a:A,b:C,count:2},{a:B,b:D,count:2}],count:2,focusPoints:[A,B,C,D]},'pencil',1200,null,'','Em đánh dấu hai đường chéo A C và B D có độ dài bằng nhau.'),
   step('Kiểm tra và kết luận',`Trong hình thang cân ABCD, hai đường chéo bằng nhau: AC = BD ≈ ${ac.toFixed(2)} cm.`,'Hình thang thường (không cân) thì hai đường chéo không bằng nhau.',{type:'finishSummary',vertex:C,conclusion:`Hai đường chéo hình thang cân bằng nhau (AC = BD ≈ ${ac.toFixed(2)} cm)`,items:['AB ∥ CD, AD = BC',`AC ≈ ${ac.toFixed(2)} cm`,`BD ≈ ${bd.toFixed(2)} cm (AC = BD)`]},'none',1300,null,'Đạt nếu AC = BD trong sai số số học.','Trong hình thang cân A B C D, hai đường chéo A C và B D luôn có độ dài bằng nhau.')
  ]
 };
}

/**
 * H8-04 – BÀI MẪU CHUẨN QUAN TRỌNG NHẤT CỦA LỚP 8:
 * Dựng hình bình hành ABCD biết AB = 6 cm, AD = 4 cm và góc DAB = 60° (27 bước đơn thao tác!).
 */
export function createH804ParallelogramLesson({abCm=6,adCm=4,angleADeg=60}={}){
 if(!(abCm>0&&adCm>0&&angleADeg>10&&angleADeg<170)){
  throw new Error('H8-04: Độ dài hai cạnh kề phải dương và góc xen giữa thuộc (10°, 170°).');
 }
 const ab=abCm*SVG_UNITS_PER_CM,ad=adCm*SVG_UNITS_PER_CM,rad=(angleADeg*Math.PI)/180;
 const A=[275,425];
 const B=[A[0]+ab,A[1]];
 const D=polar(A,ad,-rad);
 // Công thức bắt buộc: C = B + D - A
 const C=[B[0]+D[0]-A[0],B[1]+D[1]-A[1]];

 const rABLen=Math.max(ab+50,360),rABEnd=polar(A,rABLen,0);
 const nearOrigin=[A[0]-15,A[1]+68],nearEnd=polar(nearOrigin,rABLen,0.04);
 const mark60=polar(A,215,-rad);
 const rADLen=Math.max(ad+75,280),rADEnd=polar(A,rADLen,-rad);
 const rayADEnd=polar(A,ad+55,-rad);

 // Đường phụ qua B song song AD và đường phụ qua D song song AB
 const uAD=unitVector(A,D),uAB=unitVector(A,B);
 const bParEnd=[B[0]+uAD[0]*(ad+55),B[1]+uAD[1]*(ad+55)];
 const dParEnd=[D[0]+uAB[0]*(ab+55),D[1]+uAB[1]*(ab+55)];
 const cIntersect=lineIntersection(B,bParEnd,D,dParEnd);

 const parAB_DC=verifyParallelLines(A,B,D,C);
 const parAD_BC=verifyParallelLines(A,D,B,C);
 const angDAB=angleBetweenRaysDeg(A,B,D);
 const q=verifySimpleQuad(A,B,C,D);
 const proof={
  ab:dist(A,B)/SVG_UNITS_PER_CM,
  cd:dist(C,D)/SVG_UNITS_PER_CM,
  ad:dist(A,D)/SVG_UNITS_PER_CM,
  bc:dist(B,C)/SVG_UNITS_PER_CM,
  angDAB,
  parAB_DC:parAB_DC.verified,
  parAD_BC:parAD_BC.verified,
  cMatchesIntersection:dist(C,cIntersect)<1e-6,
  simple:q.verified,
  verified:Boolean(
   parAB_DC.verified&&parAD_BC.verified&&
   Math.abs(dist(A,B)-ab)<1e-6&&Math.abs(dist(C,D)-ab)<1e-6&&
   Math.abs(dist(A,D)-ad)<1e-6&&Math.abs(dist(B,C)-ad)<1e-6&&
   Math.abs(angDAB-angleADeg)<1e-5&&dist(C,cIntersect)<1e-6&&q.verified
  )
 };
 if(!proof.verified)throw new Error('H8-04: Kiểm chứng hình bình hành ABCD không đạt.');

 const alongAD=[uAD[0]*210,uAD[1]*210];
 const alongAB=[uAB[0]*240,uAB[1]*240];
 const checkItems=[
  `AB ∥ CD và AD ∥ BC (tích có hướng từng cặp cạnh đối bằng 0).`,
  `AB = CD = ${fmtCm(abCm)} cm và AD = BC = ${fmtCm(adCm)} cm.`,
  `Góc ∠DAB = ${angleADeg}°, giao điểm C = B + D − A trùng khít giao hai đường song song.`
 ];

 return {
  id:'H8-04',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình bình hành biết hai cạnh kề và một góc',sidebarTitle:'Dựng hình bình hành (2 cạnh kề, 1 góc)',
  subtitle:`Bài mẫu chuẩn Lớp 8: Dựng hình bình hành ABCD biết AB = ${fmtCm(abCm)} cm, AD = ${fmtCm(adCm)} cm, ∠DAB = ${angleADeg}°`,
  problem:`Dựng hình bình hành ABCD biết AB = ${fmtCm(abCm)} cm, AD = ${fmtCm(adCm)} cm và ∠DAB = ${angleADeg}°.`,
  parameters:{abCm,adCm,angleADeg},tools:['Thước thẳng','Thước đo góc','Ê-ke','Bút chì'],source:SRC_B12,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,mark60,bParEnd,dParEnd,ab,ad,angleADeg},proof,validation:proof,
  measure:{ab:abCm,ad:adCm,cd:proof.cd,bc:proof.bc,angleDAB:angDAB},
  steps:[
   step('Chấm điểm A','Em chấm một điểm nhỏ trên giấy và đặt tên là A.','Không chấm quá to.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',900,null,'','Em chấm một điểm nhỏ trên giấy và đặt tên là A.'),
   step('Đặt thước gần điểm A','Em đưa thước thẳng vào, đặt gần điểm A.','Không để thước che mất điểm A.',{type:'rulerPlace',fromOrigin:[A[0]-35,A[1]+135],fromAngle:.12,a:nearOrigin,b:nearEnd,length:rABLen,focusPoints:[A]},'ruler',1100,{kind:'ruler',a:nearOrigin,b:nearEnd},'','Em đưa thước thẳng vào, đặt gần điểm A.'),
   step('Căn vạch số 0 trùng với A',`Em trượt thước đến khi vạch 0 trùng điểm A và xác định vạch ${fmtCm(abCm)} cm.`,'Không dùng mép ngoài của thước thay cho vạch 0.',{type:'rulerMarkFocus',enterFrom:{origin:nearOrigin,angle:.04},a:A,b:rABEnd,length:rABLen,sweepFromCm:0,sweepToCm:abCm,marks:[{cm:0,label:'0'},{cm:abCm,label:`${fmtCm(abCm)} cm`}],guidePoint:B,badge:`Vạch 0 tại A → ${fmtCm(abCm)} cm`,focusPoints:[A,B]},'ruler',1350,{kind:'ruler',a:A,b:rABEnd},'',`Em đưa vạch không của thước trùng với điểm A và tìm vạch ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu điểm B',`Em tìm vạch ${fmtCm(abCm)} xăng-ti-mét rồi chấm điểm B.`,'Không nhầm xăng-ti-mét và mi-li-mét.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rABEnd}},'pencil',950,{kind:'ruler',a:A,b:rABEnd},'',`Em tìm vạch ${fmtCm(abCm)} xăng-ti-mét rồi chấm điểm B.`),
   step('Kẻ đoạn thẳng AB','Em giữ thước cố định rồi kẻ đoạn AB.','Không kẻ dài quá điểm B.',{type:'line',a:A,b:B,rulerSpan:[A,rABEnd],result:true},'ruler',1350,{kind:'ruler',a:A,b:rABEnd},'','Em giữ thước cố định rồi kẻ đoạn A B.'),
   step('Nhấc thước khỏi AB','Em nhấc thước ra khỏi đoạn AB.','Không làm nhòe nét vừa kẻ.',{type:'rulerLift',a:A,b:rABEnd,length:rABLen,toOrigin:[A[0]-30,A[1]+125],toAngle:.08,liftPx:25,endOpacity:.08,focusPoints:[]},'ruler',1000,null,'','Em nhấc thước thẳng ra khỏi đoạn A B.'),
   step('Đặt tâm thước đo góc tại A','Em đặt tâm thước đo góc đúng tại đỉnh A.','Không đặt lệch tâm thước khỏi A.',{type:'protractorPlace',from:[A[0]+110,A[1]-100],center:A,fromRotation:-15,rotation:-10,face:1,focusPoints:[A]},'protractor',1200,{kind:'protractor',center:A,rotation:-10,face:1},'','Em đặt tâm thước đo góc đúng tại điểm A.'),
   step('Căn vạch 0° theo tia AB','Em xoay thước để vạch 0 độ nằm trùng trên đoạn AB.','Kiểm tra lại cả tâm tại A và vạch 0° trên AB.',{type:'protractorAlign',center:A,fromRotation:-10,rotation:0,face:1,baselineEnd:B,focusPoints:[A]},'protractor',1150,{kind:'protractor',center:A,rotation:0,face:1},'','Em xoay thước để vạch không độ nằm trùng trên tia A B.'),
   step(`Đánh dấu góc ${angleADeg}°`,`Em tìm vạch ${angleADeg} độ rồi chấm một dấu nhỏ.`,'Không đọc nhầm thang đo ngược chiều.',{type:'protractorMark',center:A,degrees:angleADeg,rotation:0,face:1,markPoint:mark60,aux:true,focusPoints:[mark60]},'protractor',1300,{kind:'protractor',center:A,rotation:0,face:1,mark:angleADeg},'',`Em tìm vạch ${angleADeg} độ rồi chấm một dấu nhỏ.`),
   step('Cất thước đo góc','Em nhấc thước đo góc ra khỏi bảng vẽ.','Giữ rõ dấu chấm góc vừa lấy.',{type:'protractorLift',center:A,to:[A[0]+120,A[1]-105],rotation:0,face:1,focusPoints:[A,mark60]},'protractor',1000,null,'','Em nhấc thước đo góc ra.'),
   step('Đặt thước đi qua A và điểm dấu','Em đặt và xoay thước thẳng đi qua A và điểm vừa đánh dấu.','Mép thước phải đi qua đúng cả hai điểm.',{type:'rulerPlace',fromOrigin:[A[0]-75,A[1]+80],fromAngle:-rad+.25,a:A,b:rADEnd,length:rADLen,focusPoints:[A,mark60]},'ruler',1250,{kind:'ruler',a:A,b:rADEnd},'','Em đặt thước đi qua A và điểm vừa đánh dấu.'),
   step('Kẻ tia phụ theo hướng AD','Em kẻ một tia phụ bắt đầu từ A theo hướng vừa xác định.','Tia xuất phát đúng từ đỉnh A.',{type:'line',a:A,b:rayADEnd,rulerSpan:[A,rADEnd],aux:true},'ruler',1250,{kind:'ruler',a:A,b:rADEnd},'','Em kẻ một tia bắt đầu từ A theo hướng sáu mươi độ vừa xác định.'),
   step(`Căn vạch 0 tại A và đọc vạch ${fmtCm(adCm)} cm`,`Giữ vạch 0 tại A dọc tia vừa kẻ, em tìm vạch ${fmtCm(adCm)} xăng-ti-mét.`,'Đo dọc đúng theo tia từ vạch số 0.',{type:'rulerMarkFocus',a:A,b:rADEnd,sweepFromCm:0,sweepToCm:adCm,marks:[{cm:0,label:'0'},{cm:adCm,label:`${fmtCm(adCm)} cm`}],guidePoint:D,badge:`AD = ${fmtCm(adCm)} cm`,focusPoints:[D]},'ruler',1300,{kind:'ruler',a:A,b:rADEnd},'',`Em căn vạch không tại A và đọc vạch ${fmtCm(adCm)} xăng-ti-mét trên thước.`),
   step('Đánh dấu đỉnh D',`Em chấm điểm D đúng tại vạch ${fmtCm(adCm)} xăng-ti-mét.`,'Không làm thước xê dịch khi chấm D.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rADEnd}},'pencil',950,{kind:'ruler',a:A,b:rADEnd},'',`Em chấm điểm D cách A đúng ${fmtCm(adCm)} xăng-ti-mét.`),
   step('Tô rõ cạnh AD và nhấc thước','Em tô rõ đoạn thẳng AD rồi nhấc thước ra.','Dừng đúng tại D.',{type:'line',a:A,b:D,rulerSpan:[A,rADEnd],result:true},'ruler',1150,null,'','Em tô rõ đoạn thẳng A D.'),
   step('Đặt ê-ke theo cạnh AD','Em đặt một cạnh góc vuông của ê-ke trùng với cạnh AD.','Không đặt nhầm cạnh huyền ê-ke.',{type:'setSquarePlace',at:A,along:alongAD,side:1,focusPoints:[A,D]},'setsquare',1250,{kind:'setsquare',at:A,along:alongAD,side:1},'','Em đặt một cạnh góc vuông của ê ke trùng với đường A D.'),
   step('Đặt thước đỡ cố định','Em đặt thước thẳng sát cạnh góc vuông còn lại của ê-ke làm thước đỡ.','Giữ chặt thước đỡ không xê dịch.',{type:'guideRuler',a:A,b:B,along:alongAD,focusPoints:[A,B]},'ruler',1150,null,'','Em giữ thước thẳng áp sát làm thước đỡ cố định.'),
   step('Trượt ê-ke đến điểm B','Em giữ thước đỡ rồi trượt ê-ke song song đến đúng điểm B.','Cạnh dựng của ê-ke giữ nguyên phương song song với AD.',{type:'setSquareSlide',from:A,to:B,along:alongAD,guide:[A,B],side:1,focusPoints:[B]},'setsquare',1500,{kind:'setsquare',at:B,along:alongAD,side:1},'','Em giữ thước đỡ rồi trượt ê ke đến điểm B.'),
   step('Kẻ đường phụ qua B song song AD','Giữ ê-ke tại B, em kẻ một đường thẳng phụ đi qua B theo mép ê-ke.','Đường phụ này song song với AD.',{type:'line',a:B,b:bParEnd,rulerSpan:[B,bParEnd],aux:true,focusPoints:[B]},'setsquare',1300,null,'','Em kẻ một đường thẳng phụ qua B song song với A D.'),
   step('Đặt ê-ke theo cạnh AB','Bây giờ em đặt một cạnh góc vuông của ê-ke trùng với cạnh AB.','Chuẩn bị dựng đường qua D song song với AB.',{type:'setSquarePlace',at:A,along:alongAB,side:-1,focusPoints:[A,B]},'setsquare',1200,{kind:'setsquare',at:A,along:alongAB,side:-1},'','Em đặt một cạnh góc vuông của ê ke trùng với cạnh A B.'),
   step('Đặt thước đỡ cho lượt trượt thứ hai','Em đặt thước thẳng sát cạnh góc vuông kia của ê-ke rồi giữ cố định.','Không để thước đỡ dịch chuyển.',{type:'guideRuler',a:A,b:D,along:alongAB,focusPoints:[A,D]},'ruler',1150,null,'','Em đặt thước đỡ cố định dọc cạnh góc vuông còn lại của ê ke.'),
   step('Trượt ê-ke đến điểm D','Em trượt ê-ke dọc thước đỡ lên đến đúng điểm D.','Cạnh ngang của ê-ke vẫn song song với AB.',{type:'setSquareSlide',from:A,to:D,along:alongAB,guide:[A,D],side:-1,focusPoints:[D]},'setsquare',1450,{kind:'setsquare',at:D,along:alongAB,side:-1},'','Em trượt ê ke dọc thước đỡ lên đến điểm D.'),
   step('Kẻ đường phụ qua D song song AB','Giữ ê-ke tại D, em kẻ đường phụ qua D song song với AB cắt đường phụ qua B.','Hai đường phụ cắt nhau xác định đỉnh thứ tư.',{type:'line',a:D,b:dParEnd,rulerSpan:[D,dParEnd],aux:true,focusPoints:[C]},'setsquare',1300,null,'','Em kẻ đường phụ qua D song song với A B cắt đường phụ trước.'),
   step('Đánh dấu giao điểm C','Em nhấc ê-ke ra, chấm giao điểm của hai đường vừa dựng và gọi là C.','C phải nằm đúng tại giao điểm hai đường phụ.',{type:'point',p:C,name:'C',dx:18,dy:-10,smoothTouch:true,focusPoints:[C]},'pencil',1000,null,'','Em đánh dấu giao điểm của hai đường vừa dựng và gọi là C.'),
   step('Đặt thước tô rõ cạnh BC','Em đặt thước qua B và C rồi tô rõ cạnh BC.','Không gộp hai cạnh vào một thao tác.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true,focusPoints:[B,C]},'ruler',1200,null,'','Em dùng thước tô rõ cạnh B C.'),
   step('Đặt thước tô rõ cạnh CD','Em đặt thước qua D và C rồi tô rõ cạnh CD khép kín hình bình hành.','Dừng đầu bút đúng tại C.',{type:'line',a:D,b:C,rulerSpan:[D,C],result:true,focusPoints:[D,C]},'ruler',1200,null,'','Em dùng thước tô rõ cạnh C D khép kín hình bình hành.'),
   step('Đánh dấu hai cặp cạnh đối song song','Em đánh dấu một mũi tên cho cặp AB ∥ DC và hai mũi tên cho cặp AD ∥ BC.','Hai cặp cạnh khác nhau dùng số mũi tên khác nhau.',{type:'parallelMarks',pairs:[{a:A,b:B,count:1},{a:D,b:C,count:1},{a:A,b:D,count:2},{a:B,b:C,count:2}],focusPoints:[A,B,C,D]},'pencil',1350,null,'','Em đánh dấu hai cặp cạnh đối song song với nhau.'),
   step('Kiểm tra và kết luận',`Hai cặp cạnh đối song song (AB ∥ CD, AD ∥ BC) nên ABCD là hình bình hành với AB = CD = ${fmtCm(abCm)} cm, AD = BC = ${fmtCm(adCm)} cm, ∠A = ${angleADeg}°.`,'Nét dựng phụ tự động mờ đi và có thể bật lại khi cần xem cách dựng.',{type:'finishSummary',vertex:A,conclusion:`ABCD là hình bình hành (AB=${fmtCm(abCm)}, AD=${fmtCm(adCm)} cm, ∠A=${angleADeg}°)`,angleLabels:[{p:polar(A,78,-rad/2),text:`${angleADeg}°`}],items:['AB ∥ CD, AD ∥ BC',`AB = CD = ${fmtCm(abCm)} cm`,`AD = BC = ${fmtCm(adCm)} cm`]},'none',1400,null,'Đạt nếu AB ∥ CD, AD ∥ BC, AB = CD = 6 cm, AD = BC = 4 cm và ∠DAB = 60°.',`Em hãy quan sát: hai cặp cạnh đối song song nên A B C D là hình bình hành với A B bằng C D bằng ${fmtCm(abCm)} xăng-ti-mét, A D bằng B C bằng ${fmtCm(adCm)} xăng-ti-mét và góc A bằng ${angleADeg} độ.`)
  ]
 };
}

export function createBatch1Lessons(){
 return [
  createH801QuadrilateralLesson(),
  createH802IsoscelesTrapezoidLesson(),
  createH803IsoscelesTrapezoidDiagonalsLesson(),
  createH804ParallelogramLesson()
 ];
}
