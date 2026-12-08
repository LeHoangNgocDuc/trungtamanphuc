import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector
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
const SRC_B14='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III, Bài 14 (trang 67–72): Hình thoi và hình vuông';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H8-09 – Dựng hình thoi bằng hai đường chéo vuông góc cắt nhau tại trung điểm O. */
export function createH809RhombusDiagonalsLesson({acCm=7,bdCm=4.5}={}){
 if(!(acCm>0&&bdCm>0))throw new Error('H8-09: Độ dài hai đường chéo phải dương.');
 const oa=(acCm/2)*SVG_UNITS_PER_CM,ob=(bdCm/2)*SVG_UNITS_PER_CM;
 const O=[480,305];
 const A=[O[0]-oa,O[1]],C=[O[0]+oa,O[1]];
 const D=[O[0],O[1]-ob],B=[O[0],O[1]+ob];
 const vTop=[O[0],O[1]-ob-45],vBot=[O[0],O[1]+ob+45];
 const s=dist(A,B);
 const sidesEqual=[dist(B,C),dist(C,D),dist(D,A)].every(x=>Math.abs(x-s)<1e-6);
 const perpDiags=Math.abs(dot2(unitVector(A,C),unitVector(B,D)))<1e-8;
 const bisect=Math.abs(dist(O,A)-dist(O,C))<1e-6&&Math.abs(dist(O,B)-dist(O,D))<1e-6;
 const proof={acCm,bdCm,sideCm:s/SVG_UNITS_PER_CM,sidesEqual,perpDiags,bisect,verified:sidesEqual&&perpDiags&&bisect};
 const checkItems=[`AC ⊥ BD tại trung điểm chung O (OA = OC = ${fmtCm(acCm/2)} cm, OB = OD = ${fmtCm(bdCm/2)} cm).`,`Bốn cạnh bằng nhau: AB = BC = CD = DA ≈ ${(s/SVG_UNITS_PER_CM).toFixed(2)} cm.`,'Tứ giác có hai đường chéo vuông góc với nhau tại trung điểm mỗi đường là hình thoi.'];
 return {
  id:'H8-09',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình thoi bằng hai đường chéo',sidebarTitle:'Hình thoi qua hai đường chéo',
  subtitle:`AC = ${fmtCm(acCm)} cm và BD = ${fmtCm(bdCm)} cm vuông góc tại trung điểm chung O`,
  problem:`Dựng hình thoi ABCD biết hai đường chéo AC = ${fmtCm(acCm)} cm và BD = ${fmtCm(bdCm)} cm.`,
  parameters:{acCm,bdCm},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B14,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,oa,ob},proof,validation:proof,measure:{ac:acCm,bd:bdCm,side:proof.sideCm},
  steps:[
   step('Kẻ đường chéo thứ nhất AC',`Em kẻ đường chéo nằm ngang AC dài ${fmtCm(acCm)} cm.`,'Đặt AC ở chính giữa bảng vẽ.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',1150,null,'',`Em kẻ đường chéo thứ nhất A C dài ${fmtCm(acCm)} xăng-ti-mét.`),
   step('Ghi tên A, C và chuẩn bị dựng trung điểm O','Ghi tên hai đầu mút A, C rồi dùng compa dựng trung điểm O của AC.','OA = OC.',{type:'point',p:A,name:'A',dx:-20,dy:8,smoothTouch:true},'pencil',750,null,'','Em ghi tên đỉnh A ở đầu bên trái.'),
   step('Ghi tên đỉnh C','Ghi tên đỉnh C bên phải để chuẩn bị dựng trung điểm O bằng compa.','Không đo chia đôi ước lượng; dùng compa để dựng đúng trung điểm O.',{type:'point',p:C,name:'C',dx:20,dy:8,smoothTouch:true},'pencil',700,null,'','Em ghi tên đỉnh C ở đầu bên phải.'),
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'O',pName:'P',qName:'Q',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đặt ê-ke dựng đường vuông góc tại O','Áp cạnh góc vuông ê-ke trùng AC, đỉnh góc vuông đặt đúng tại O.','Không dùng cạnh huyền ê-ke.',{type:'setSquarePlace',at:O,along:[220,0],side:-1,focusPoints:[O]},'setsquare',1200,{kind:'setsquare',at:O,along:[220,0],side:-1},'','Em đặt đỉnh góc vuông của ê ke đúng tại điểm O.'),
   step('Kẻ đường thẳng vuông góc với AC tại O','Kẻ đường thẳng đứng đi qua O về cả hai phía trên và dưới AC.','Đường chéo BD nằm trên đường vuông góc này.',{type:'line',a:vBot,b:vTop,rulerSpan:[vBot,vTop],aux:true,focusPoints:[O]},'ruler',1200,null,'','Em kẻ đường thẳng vuông góc với A C đi qua điểm O.'),
   step('Đánh dấu góc vuông tại O','Vẽ ký hiệu góc vuông 90° tại giao điểm O.','Hai đường chéo hình thoi vuông góc với nhau.',{type:'rightAngle',vertex:O,u:[1,0],v:[0,-1],size:16,focusPoints:[O]},'pencil',950,null,'','Em đánh dấu góc vuông tại giao điểm O.'),
   step(`Mở compa bán kính nửa BD (${fmtCm(bdCm/2)} cm) tại O`,`Đặt mũi kim tại O, mở bán kính ${fmtCm(bdCm/2)} cm rồi quay cung cắt đường vuông góc phía trên tại D và phía dưới tại B.`,'OB và OD phải bằng nhau.',{type:'arc',center:O,radius:ob,start:-Math.PI/2-.25,end:-Math.PI/2+.25,aux:true,focusPoints:[D]},'compass',1200,{kind:'compass',center:O,radius:ob,angle:-Math.PI/2+.25},'',`Đặt mũi kim tại O, mở bán kính ${fmtCm(bdCm/2)} xăng-ti-mét và quay cung phía trên xác định đỉnh D.`),
   step('Quay cung phía dưới xác định đỉnh B','Giữ nguyên khẩu độ tại O, quay cung cắt tia phía dưới tại B.','OB = OD.',{type:'arc',center:O,radius:ob,start:Math.PI/2-.25,end:Math.PI/2+.25,aux:true,focusPoints:[B]},'compass',1200,null,'','Giữ nguyên khẩu độ tại O, quay cung phía dưới xác định đỉnh B.'),
   step('Chấm D, B và tô rõ đường chéo BD','Chấm hai đỉnh D và B rồi tô rõ đoạn thẳng BD.','Hai đường chéo vuông góc và cắt nhau tại trung điểm O.',{type:'point',p:D,name:'D',dx:0,dy:-16,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh D ở phía trên.'),
   step('Chấm đỉnh B và tô đường chéo BD','Chấm đỉnh B ở phía dưới.','Tô rõ đoạn BD.',{type:'point',p:B,name:'B',dx:0,dy:26,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh B ở phía dưới.'),
   step('Tô rõ đường chéo BD','Tô rõ đoạn thẳng BD.','BD = 4,5 cm.',{type:'line',a:B,b:D,rulerSpan:[B,D]},'ruler',950,null,'','Em tô rõ đường chéo B D.'),
   step('Nối bốn cạnh AB, BC, CD, DA','Lần lượt đặt thước nối bốn đỉnh A, B, C, D.','Nối đúng vòng A – B – C – D.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1000,null,'','Em nối cạnh A B.'),
   step('Nối cạnh BC','Nối B với C.','BC = AB.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1000,null,'','Em nối cạnh B C.'),
   step('Nối cạnh CD','Nối C với D.','CD = AB.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1000,null,'','Em nối cạnh C D.'),
   step('Nối cạnh DA khép kín hình thoi','Nối D về A hoàn thiện hình thoi ABCD.','Bốn cạnh bằng nhau.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',1000,null,'','Em nối cạnh D A khép kín hình thoi A B C D.'),
   step('Đánh dấu bốn cạnh bằng nhau','Gạch cùng một ký hiệu trên bốn cạnh AB, BC, CD, DA.','Bốn cạnh hình thoi luôn bằng nhau.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:B,b:C,count:1},{a:C,b:D,count:1},{a:D,b:A,count:1}],count:1,focusPoints:[O]},'pencil',1200,null,'','Em đánh dấu bốn cạnh bằng nhau.'),
   step('Kiểm tra và kết luận',`AC ⊥ BD tại trung điểm chung O nên ABCD là hình thoi với bốn cạnh bằng nhau (≈ ${proof.sideCm.toFixed(2)} cm).`,'Hình bình hành có hai đường chéo vuông góc là hình thoi.',{type:'finishSummary',vertex:O,highlightRightAngle:{vertex:O,u:[1,0],v:[0,-1],size:16},conclusion:`Hình thoi ABCD (AC=${fmtCm(acCm)} cm ⊥ BD=${fmtCm(bdCm)} cm)`,items:['AC ⊥ BD tại O','OA = OC, OB = OD',`4 cạnh ≈ ${proof.sideCm.toFixed(2)} cm`]},'none',1300,null,'Đạt nếu AC ⊥ BD, OA = OC, OB = OD và 4 cạnh bằng nhau.',`Hai đường chéo vuông góc tại trung điểm chung O nên A B C D là hình thoi.`)
  ]
 };
}

/** H8-10 – Dựng hình vuông biết độ dài cạnh. */
export function createH810SquareSideLesson({sideCm=4.5}={}){
 if(!(sideCm>0))throw new Error('H8-10: Độ dài cạnh hình vuông phải dương.');
 const s=sideCm*SVG_UNITS_PER_CM;
 const A=[365,425],B=[A[0]+s,A[1]],D=[A[0],A[1]-s],C=[B[0],B[1]-s];
 const rayA=[A[0],D[1]-50],rayB=[B[0],C[1]-50];
 const sidesEqual=[dist(A,B),dist(B,C),dist(C,D),dist(D,A)].every(x=>Math.abs(x-s)<1e-6);
 const allRight=[
  Math.abs(dot2(unitVector(A,B),unitVector(A,D))),
  Math.abs(dot2(unitVector(B,A),unitVector(B,C))),
  Math.abs(dot2(unitVector(C,B),unitVector(C,D))),
  Math.abs(dot2(unitVector(D,A),unitVector(D,C)))
 ].every(d=>d<1e-8);
 const proof={sideCm,sidesEqual,allRight,verified:sidesEqual&&allRight};
 const checkItems=[`Bốn cạnh bằng nhau: AB = BC = CD = DA = ${fmtCm(sideCm)} cm.`,'Bốn góc đều bằng 90° (tích vô hướng bằng 0).','Tứ giác có bốn góc vuông và bốn cạnh bằng nhau là hình vuông.'];
 return {
  id:'H8-10',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình vuông biết độ dài cạnh',sidebarTitle:'Dựng hình vuông biết cạnh',
  subtitle:`Vẽ AB = ${fmtCm(sideCm)} cm, dựng hai tia vuông góc cùng phía tại A, B, lấy AD = BC = AB rồi nối CD`,
  problem:`Dựng hình vuông ABCD biết độ dài cạnh bằng ${fmtCm(sideCm)} cm.`,
  parameters:{sideCm},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B14,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,s},proof,validation:proof,measure:{side:sideCm},
  steps:[
   step('Chấm A và kẻ cạnh AB',`Em chấm A rồi đo vẽ đoạn thẳng AB = ${fmtCm(sideCm)} cm.`,'Căn đúng vạch số 0 tại A.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh A ở góc dưới bên trái.'),
   step('Kẻ đoạn thẳng AB',`Kẻ cạnh đáy AB = ${fmtCm(sideCm)} cm.`,'Dừng đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1150,null,'',`Em kẻ cạnh A B dài ${fmtCm(sideCm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B','Đặt tên đỉnh B ở đầu mút bên phải.','Chuẩn bị dựng góc vuông tại A và B.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh B.'),
   step('Đặt ê-ke dựng tia vuông góc tại A','Áp cạnh góc vuông ê-ke trùng AB, đỉnh vuông tại A rồi kẻ tia vuông góc lên trên.','Không dùng cạnh huyền ê-ke.',{type:'line',a:A,b:rayA,rulerSpan:[A,rayA],aux:true,focusPoints:[A]},'setsquare',1250,{kind:'setsquare',at:A,along:[220,0],side:-1},'','Em đặt ê ke vuông góc tại A và kẻ tia thẳng đứng lên trên.'),
   step('Trượt ê-ke sang B dựng tia vuông góc cùng phía','Trượt ê-ke dọc AB đến B rồi kẻ tia vuông góc lên trên về cùng một phía với tia tại A.','Hai tia vuông góc phải nằm cùng phía đối với AB.',{type:'setSquareSlide',from:A,to:B,along:[220,0],guide:[A,B],side:-1,focusPoints:[B]},'setsquare',1350,{kind:'setsquare',at:B,along:[220,0],side:-1},'','Em trượt ê ke sang B để dựng tia vuông góc cùng phía.'),
   step('Kẻ tia vuông góc tại B','Kẻ tia thẳng đứng lên trên từ B.','Hai tia tại A và B song song với nhau.',{type:'line',a:B,b:rayB,rulerSpan:[B,rayB],aux:true},'setsquare',1150,null,'','Em kẻ tia vuông góc tại B.'),
   step('Dùng compa lấy AD = AB trên tia thứ nhất','Đặt kim compa tại A, mở đúng bằng AB rồi quay cung cắt tia vuông góc tại D.','AD bằng chính xác AB.',{type:'arc',center:A,radius:s,start:-Math.PI/2-.25,end:-Math.PI/2+.25,aux:true,focusPoints:[D]},'compass',1250,{kind:'compass',center:A,radius:s,angle:-Math.PI/2+.25},'','Em dùng com pa mở đúng bằng A B, quay cung từ A cắt tia vuông góc tại D.'),
   step('Dời compa sang B giữ nguyên độ mở lấy BC = AB','Chuyển kim compa sang B giữ nguyên khẩu độ AB, quay cung cắt tia tại B ở điểm C.','BC = AD = AB.',{type:'arc',center:B,radius:s,start:-Math.PI/2-.25,end:-Math.PI/2+.25,aux:true,focusPoints:[C]},'compass',1250,null,'','Giữ nguyên khẩu độ tại B, em quay cung xác định điểm C.'),
   step('Chấm D, C và hoàn thiện ba cạnh AD, BC, CD','Em chấm hai giao điểm D và C rồi đặt thước nối hoàn thiện hình vuông.','Kiểm tra CD song song và bằng AB.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh D.'),
   step('Chấm đỉnh C và tô cạnh AD','Chấm đỉnh C bên phải rồi tô rõ cạnh AD.','Từng cạnh thẳng gọn.',{type:'point',p:C,name:'C',dx:20,dy:-8,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh C.'),
   step('Tô rõ cạnh AD và BC','Tô rõ đoạn thẳng AD.','Tiếp tục BC và CD.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true},'ruler',950,null,'','Em tô rõ cạnh A D.'),
   step('Tô rõ cạnh BC','Tô rõ đoạn thẳng BC.','Sắp hoàn thành hình vuông.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',950,null,'','Em tô rõ cạnh B C.'),
   step('Nối cạnh CD khép kín hình vuông','Đặt thước qua D, C rồi nối đoạn CD.','CD tự động bằng AB và vuông góc với AD, BC.',{type:'line',a:D,b:C,rulerSpan:[D,C],result:true},'ruler',1050,null,'','Em nối cạnh C D khép kín hình vuông A B C D.'),
   step('Đánh dấu bốn góc vuông và bốn cạnh bằng nhau','Vẽ ký hiệu góc vuông và gạch bằng nhau trên cả bốn cạnh.','Đủ hai điều kiện: 4 góc vuông và 4 cạnh bằng nhau.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:16},'pencil',900,null,'','Em đánh dấu bốn góc vuông.'),
   step('Đánh dấu góc vuông tại B và bốn cạnh bằng nhau','Đánh dấu góc vuông tại B và ký hiệu bốn cạnh bằng nhau.','Hoàn tất ký hiệu hình vuông.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:B,b:C,count:1},{a:C,b:D,count:1},{a:D,b:A,count:1}],count:1,focusPoints:[A,B,C,D]},'pencil',1200,null,'','Em đánh dấu bốn cạnh bằng nhau.'),
   step('Kiểm tra và kết luận',`ABCD có bốn cạnh bằng nhau (${fmtCm(sideCm)} cm) và bốn góc 90° nên là hình vuông.`,'Hình chữ nhật có hai cạnh kề bằng nhau là hình vuông.',{type:'finishSummary',vertex:C,conclusion:`Hình vuông ABCD (4 cạnh = ${fmtCm(sideCm)} cm, 4 góc 90°)`,items:[`AB=BC=CD=DA=${fmtCm(sideCm)} cm`,'4 góc đều bằng 90°','AC = BD và AC ⊥ BD']},'none',1300,null,'Đạt nếu bốn cạnh bằng nhau và bốn góc bằng 90°.',`Tứ giác A B C D có bốn cạnh bằng nhau cùng bằng ${fmtCm(sideCm)} xăng-ti-mét và bốn góc vuông nên là hình vuông.`)
  ]
 };
}

/** H8-11 – Dựng hình vuông biết độ dài đường chéo. */
export function createH811SquareDiagonalLesson({diagCm=6.5}={}){
 if(!(diagCm>0))throw new Error('H8-11: Độ dài đường chéo hình vuông phải dương.');
 const R=(diagCm/2)*SVG_UNITS_PER_CM;
 const O=[480,305];
 const A=[O[0]-R,O[1]],C=[O[0]+R,O[1]];
 const D=[O[0],O[1]-R],B=[O[0],O[1]+R];
 const vTop=[O[0],O[1]-R-40],vBot=[O[0],O[1]+R+40];
 const s=dist(A,B);
 const sidesEqual=[dist(B,C),dist(C,D),dist(D,A)].every(x=>Math.abs(x-s)<1e-6);
 const perpDiags=Math.abs(dot2(unitVector(A,C),unitVector(B,D)))<1e-8;
 const allRight=Math.abs(dot2(unitVector(A,B),unitVector(A,D)))<1e-8;
 const proof={diagCm,sideCm:s/SVG_UNITS_PER_CM,sidesEqual,perpDiags,allRight,equalDiags:Math.abs(dist(A,C)-dist(B,D))<1e-6,verified:sidesEqual&&perpDiags&&allRight};
 const checkItems=[`Hai đường chéo bằng nhau: AC = BD = ${fmtCm(diagCm)} cm.`,'AC ⊥ BD và cắt nhau tại trung điểm chung O (OA = OB = OC = OD).',`Bốn cạnh bằng nhau (≈ ${proof.sideCm.toFixed(2)} cm) và bốn góc 90° ⇒ ABCD là hình vuông.`];
 return {
  id:'H8-11',grade:8,chapter:CH3,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng hình vuông biết độ dài đường chéo',sidebarTitle:'Dựng hình vuông biết đường chéo',
  subtitle:`Vẽ AC = ${fmtCm(diagCm)} cm, dựng đường vuông góc tại trung điểm O và mở compa bán kính OA lấy B, D`,
  problem:`Dựng hình vuông ABCD biết độ dài đường chéo AC = ${fmtCm(diagCm)} cm.`,
  parameters:{diagCm},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B14,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,measure:{diag:diagCm,side:proof.sideCm},
  steps:[
   step('Kẻ đường chéo AC',`Em kẻ đường chéo nằm ngang AC dài ${fmtCm(diagCm)} cm.`,'Đặt AC ở chính giữa bảng vẽ.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',1150,null,'',`Em kẻ đường chéo A C dài ${fmtCm(diagCm)} xăng-ti-mét.`),
   step('Ghi tên A, C và chuẩn bị dựng trung điểm O','Ghi tên hai đầu mút A, C rồi dùng compa dựng trung điểm O của AC.','OA = OC.',{type:'point',p:A,name:'A',dx:-22,dy:8,smoothTouch:true},'pencil',750,null,'','Em ghi tên đỉnh A và đỉnh C.'),
   step('Ghi tên C','Ghi tên đỉnh C.','Chuẩn bị dùng compa dựng trung điểm O của đường chéo AC.',{type:'point',p:C,name:'C',dx:22,dy:8,smoothTouch:true},'pencil',650,null,'','Ghi tên đỉnh C.'),
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'O',pName:'P',qName:'Q',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đặt ê-ke dựng đường vuông góc tại O','Đặt đỉnh góc vuông ê-ke tại O, một cạnh trùng AC rồi kẻ đường vuông góc đi qua O.','Hai đường chéo hình vuông vuông góc với nhau tại trung điểm O.',{type:'line',a:vBot,b:vTop,rulerSpan:[vBot,vTop],aux:true,focusPoints:[O]},'setsquare',1250,{kind:'setsquare',at:O,along:[220,0],side:-1},'','Em dùng ê ke kẻ đường thẳng vuông góc với A C tại trung điểm O.'),
   step('Đánh dấu góc vuông tại O','Vẽ ký hiệu góc vuông tại O.','AC ⊥ BD tại O.',{type:'rightAngle',vertex:O,u:[1,0],v:[0,-1],size:16,focusPoints:[O]},'pencil',950,null,'','Em đánh dấu góc vuông tại O.'),
   step('Mở compa bán kính OA tại tâm O','Đặt mũi kim tại O và mở đầu chì chạm đúng điểm A (bán kính OA).','Vì hai đường chéo hình vuông bằng nhau nên OB = OD = OA.',{type:'compassOpen',center:O,fromRadius:65,radius:R,angle:Math.PI,badge:`r = OA = ${fmtCm(diagCm/2)} cm`,focusPoints:[O,A]},'compass',1200,{kind:'compass',center:O,radius:R,angle:Math.PI},'','Đặt mũi kim tại O, em mở com pa chạm đúng điểm A.'),
   step('Quay cung cắt đường vuông góc tại D và B','Giữ kim tại O và bán kính OA, quay đường tròn/cung cắt đường vuông góc ở hai phía O tại D và B.','Ta có OA = OB = OC = OD.',{type:'circle',center:O,radius:R,aux:true,focusPoints:[D,B]},'compass',1500,null,'','Giữ kim tại O, quay đường tròn bán kính O A cắt đường vuông góc tại D và B.'),
   step('Chấm hai đỉnh D, B và tô rõ đường chéo BD','Chấm đỉnh D phía trên và đỉnh B phía dưới rồi tô rõ đoạn BD.','BD = AC.',{type:'point',p:D,name:'D',dx:0,dy:-16,smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh D ở phía trên.'),
   step('Chấm đỉnh B và tô đoạn BD','Chấm đỉnh B phía dưới.','Tô rõ BD.',{type:'point',p:B,name:'B',dx:0,dy:26,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh B ở phía dưới.'),
   step('Tô rõ đường chéo BD','Tô rõ đoạn thẳng BD qua O.','Hai đường chéo bằng nhau và vuông góc.',{type:'line',a:B,b:D,rulerSpan:[B,D]},'ruler',950,null,'','Em tô rõ đường chéo B D.'),
   step('Nối bốn đỉnh A, B, C, D','Đặt thước nối lần lượt AB, BC, CD, DA.','Nối đúng vòng A – B – C – D.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1000,null,'','Em nối cạnh A B.'),
   step('Nối cạnh BC','Nối B với C.','Tiếp tục CD.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',950,null,'','Em nối cạnh B C.'),
   step('Nối cạnh CD','Nối C với D.','Tiếp tục DA.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',950,null,'','Em nối cạnh C D.'),
   step('Nối cạnh DA khép kín hình vuông','Nối D về A hoàn thiện hình vuông ABCD.','Bốn cạnh bằng nhau và bốn góc đều vuông.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',950,null,'','Em nối cạnh D A khép kín hình vuông A B C D.'),
   step('Đánh dấu OA = OB = OC = OD','Gạch cùng một ký hiệu trên bốn nửa đường chéo OA, OB, OC, OD.','Hình thoi có hai đường chéo bằng nhau là hình vuông.',{type:'ticks',pairs:[{a:O,b:A,count:1},{a:O,b:B,count:1},{a:O,b:C,count:1},{a:O,b:D,count:1}],count:1,focusPoints:[O]},'pencil',1150,null,'','Em đánh dấu bốn nửa đường chéo bằng nhau.'),
   step('Kiểm tra và kết luận',`AC = BD = ${fmtCm(diagCm)} cm, vuông góc và cắt nhau tại trung điểm O nên ABCD là hình vuông.`,'Kết hợp tính chất đường chéo của cả hình chữ nhật lẫn hình thoi.',{type:'finishSummary',vertex:O,highlightRightAngle:{vertex:O,u:[1,0],v:[0,-1],size:16},conclusion:`Hình vuông ABCD (AC = BD = ${fmtCm(diagCm)} cm, AC ⊥ BD)`,items:[`AC = BD = ${fmtCm(diagCm)} cm`,'AC ⊥ BD tại O','OA = OB = OC = OD']},'none',1300,null,'Đạt nếu AC = BD, AC ⊥ BD và cắt nhau tại trung điểm O.',`Vì hai đường chéo bằng nhau, vuông góc và cắt nhau tại trung điểm O nên tứ giác A B C D là hình vuông.`)
  ]
 };
}

export function createBatch3Lessons(){
 return [
  createH809RhombusDiagonalsLesson(),
  createH810SquareSideLesson(),
  createH811SquareDiagonalLesson()
 ];
}
