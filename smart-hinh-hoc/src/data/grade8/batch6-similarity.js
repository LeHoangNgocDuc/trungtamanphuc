import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 cross2,
 projectToLine,
 lineIntersection,
 triangleFromSSS,
 checkTriangleInequality,
 angleBetweenRaysDeg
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

const sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const CH9='Chương IX · Tam giác đồng dạng';
const SRC_B33='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 33 (trang 78–83): Hai tam giác đồng dạng';
const SRC_B34='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 34 (trang 84–88): Ba trường hợp đồng dạng của hai tam giác';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):Number(v.toFixed(2)).toString().replace('.',',');

/** H8-21 – Hai tam giác đồng dạng theo trường hợp góc–góc (g.g). */
export function createH821SimilarAALesson({abCm=3.5,angA=55,angB=60,scaleK=1.4}={}){
 if(!(abCm>0&&angA>0&&angB>0&&angA+angB<175&&scaleK>0)){
  throw new Error('H8-21: Dữ kiện góc–góc hoặc tỉ số đồng dạng k không hợp lệ.');
 }
 const ab=abCm*SVG_UNITS_PER_CM,ab2=ab*scaleK;
 const A=[105,430],B=[A[0]+ab,430];
 const radA=-(angA*Math.PI)/180,radB=-((180-angB)*Math.PI)/180;
 const C=lineIntersection(A,polar(A,240,radA),B,polar(B,240,radB));
 const Ap=[455,445],Bp=[Ap[0]+ab2,445];
 const rayAp=polar(Ap,290,radA),rayBp=polar(Bp,290,radB);
 const Cp=lineIntersection(Ap,rayAp,Bp,rayBp);
 const markAp=polar(Ap,215,radA),markBp=polar(Bp,215,radB);
 const r1=dist(Ap,Bp)/dist(A,B),r2=dist(Ap,Cp)/dist(A,C),r3=dist(Bp,Cp)/dist(B,C);
 const aOk=Math.abs(angleBetweenRaysDeg(A,B,C)-angleBetweenRaysDeg(Ap,Bp,Cp))<1e-5;
 const bOk=Math.abs(angleBetweenRaysDeg(B,A,C)-angleBetweenRaysDeg(Bp,Ap,Cp))<1e-5;
 const kOk=[r1,r2,r3].every(r=>Math.abs(r-scaleK)<1e-5);
 const proof={angA,angB,scaleK,ratios:[r1,r2,r3],aOk,bOk,kOk,verified:aOk&&bOk&&kOk};
 const checkItems=[
  `Hai cặp góc tương ứng bằng nhau: ∠A' = ∠A = ${angA}°, ∠B' = ∠B = ${angB}°.`,
  `Ba cặp cạnh tương ứng tỉ lệ: A'B'/AB = A'C'/AC = B'C'/BC = ${fmtCm(scaleK)}.`,
  'Kết luận: ΔA\'B\'C\' ∽ ΔABC theo trường hợp góc–góc (g.g).'
 ];
 return {
  id:'H8-21',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai tam giác đồng dạng theo trường hợp góc–góc (g.g)',sidebarTitle:'Đồng dạng trường hợp góc–góc',
  subtitle:`Tam giác mẫu ABC (∠A = ${angA}°, ∠B = ${angB}°) và dựng ΔA'B'C' có hai góc tương ứng bằng nhau với tỉ số k = ${fmtCm(scaleK)}`,
  problem:`Cho tam giác mẫu ABC có AB = ${fmtCm(abCm)} cm, ∠A = ${angA}°, ∠B = ${angB}°. Dựng tam giác A'B'C' đồng dạng với ABC theo tỉ số đồng dạng k = ${fmtCm(scaleK)} bằng trường hợp góc–góc.`,
  parameters:{abCm,angA,angB,scaleK},tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SRC_B34,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,Ap,Bp,Cp,rayAp,rayBp},proof,validation:proof,measure:{ratios:[r1,r2,r3],angA,angB},
  steps:[
   step('Dựng cạnh đáy AB của tam giác mẫu bên trái',`Em kẻ đoạn thẳng AB = ${fmtCm(abCm)} cm ở phía bên trái bảng vẽ làm cạnh đáy tam giác mẫu.`,'Chừa khoảng trống bên phải để dựng tam giác đồng dạng A\'B\'C\'.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'',`Em dựng cạnh đáy A B dài ${fmtCm(abCm)} xăng-ti-mét của tam giác mẫu ở bên trái.`),
   step('Ghi tên A, B, C và hoàn thiện tam giác mẫu ABC','Chấm ba đỉnh A, B, C và nối hai cạnh AC, BC của tam giác mẫu.','Quan sát hình dáng tam giác mẫu ABC.',{type:'point',p:A,name:'A',dx:-18,dy:14,smoothTouch:true},'pencil',650,null,'','Em đánh dấu các đỉnh của tam giác mẫu A B C.'),
   step('Ghi tên B, C và nối AC, BC','Đánh dấu đỉnh B của tam giác mẫu.','Tiếp tục hoàn thiện tam giác mẫu.',{type:'point',p:B,name:'B',dx:18,dy:14,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh B.'),
   step('Đánh dấu đỉnh C và nối hai cạnh bên mẫu','Chấm đỉnh C rồi nối AC, BC.','Chuẩn bị dùng thước đo góc kiểm tra ∠A và ∠B.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh C của tam giác mẫu.'),
   step('Nối hai cạnh AC và BC của tam giác mẫu','Nối cạnh AC của tam giác mẫu.','Nét gọn rõ.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',800,null,'','Nối cạnh A C.'),
   step('Hoàn tất cạnh BC của tam giác mẫu','Nối cạnh BC của tam giác mẫu.','Bây giờ ta đo hai góc ở đáy của tam giác mẫu.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',800,null,'','Nối cạnh B C hoàn thành tam giác mẫu.'),
   step(`Đặt thước đo góc tại A đọc số đo ∠A = ${angA}°`,`Đặt tâm thước đo góc tại đỉnh A, vạch 0° trùng tia AB, đọc được ∠A = ${angA}°.`,'Đọc đúng thang độ xuất phát từ 0° trên tia AB.',{type:'protractorMeasure',center:A,fromDeg:0,toDeg:angA,rotation:0,face:1,label:`∠A = ${angA}°`,focusPoints:[A]},'protractor',1200,null,'',`Đặt thước đo góc tại đỉnh A, ta đo được góc A bằng ${angA} độ.`),
   step(`Đặt thước đo góc tại B đọc số đo ∠B = ${angB}°`,`Dời thước đo góc sang đỉnh B, vạch 0° trùng tia BA, đọc được ∠B = ${angB}°.`,'Tại đỉnh B bên phải, vạch 0° nằm bên trái hướng về A.',{type:'protractorMeasure',center:B,fromDeg:0,toDeg:angB,rotation:180,face:-1,label:`∠B = ${angB}°`,focusPoints:[B]},'protractor',1200,null,'',`Dời thước đo góc sang B, ta đo được góc B bằng ${angB} độ.`),
   step(`Kẻ cạnh đáy mới A'B' = k · AB = ${fmtCm(abCm*scaleK)} cm`,`Ở bên phải, chọn tỉ số k = ${fmtCm(scaleK)} rồi dùng thước kẻ đoạn thẳng A'B' = ${fmtCm(abCm*scaleK)} cm.`,'Chỉ cần chọn trước một cạnh theo tỉ số k, hai cạnh kia sẽ tự động tỉ lệ nhờ hai góc bằng nhau.',{type:'line',a:Ap,b:Bp,rulerSpan:[Ap,Bp],result:true},'ruler',1200,null,'',`Ở bên phải, em kẻ cạnh đáy A phẩy B phẩy dài ${fmtCm(abCm*scaleK)} xăng-ti-mét ứng với tỉ số đồng dạng k bằng ${fmtCm(scaleK)}.`),
   step('Đánh dấu hai đỉnh A\' và B\'','Ghi nhãn hai đầu mút A\' và B\'.','Chuẩn bị dựng hai góc bằng hai góc mẫu.',{type:'point',p:Ap,name:"A'",dx:-20,dy:16,smoothTouch:true},'pencil',680,null,'','Em đánh dấu hai đầu mút A phẩy và B phẩy.'),
   step('Ghi nhãn đỉnh B\'','Đánh dấu đầu mút B\' bên phải.','Tiếp tục đặt thước đo góc tại A\'.',{type:'point',p:Bp,name:"B'",dx:22,dy:16,smoothTouch:true},'pencil',650,null,'','Đánh dấu đỉnh B phẩy.'),
   step(`Dời thước đo góc sang A' đánh dấu góc ∠A' = ${angA}°`,`Đặt tâm thước đo góc tại A', vạch 0° trùng A'B', chấm vạch ${angA}°.`,'Giữ nguyên số đo góc ∠A của tam giác mẫu.',{type:'protractorMark',center:Ap,degrees:angA,rotation:0,face:1,markPoint:markAp,focusPoints:[Ap,markAp]},'protractor',1200,null,'',`Đặt thước đo góc tại A phẩy, em chấm dấu tại vạch ${angA} độ bằng đúng góc A.`),
   step('Kẻ tia thứ nhất từ A\' qua điểm đánh dấu','Đặt thước thẳng qua A\' và dấu góc vừa chấm, kẻ tia phụ hướng lên trên.','Kẻ tia đủ dài để cắt tia từ B\'.',{type:'line',a:Ap,b:rayAp,rulerSpan:[Ap,rayAp],aux:true},'ruler',1050,null,'','Em kẻ tia thứ nhất đi qua A phẩy và điểm vừa đánh dấu.'),
   step(`Dời thước đo góc sang B' đánh dấu góc ∠B' = ${angB}°`,`Đặt tâm thước đo góc tại B', vạch 0° trùng tia B'A', chấm vạch ${angB}°.`,'Đọc thang độ từ vạch 0° phía A\'.',{type:'protractorMark',center:Bp,degrees:angB,rotation:180,face:-1,markPoint:markBp,focusPoints:[Bp,markBp]},'protractor',1200,null,'',`Dời thước đo góc sang B phẩy, em chấm dấu tại vạch ${angB} độ bằng đúng góc B.`),
   step('Kẻ tia thứ hai từ B\' cắt tia thứ nhất tại C\'','Đặt thước qua B\' và vạch góc vừa chấm, kẻ tia cắt tia từ A\' tại đỉnh C\'.','Giao điểm C\' xác định duy nhất tam giác A\'B\'C\'.',{type:'line',a:Bp,b:rayBp,rulerSpan:[Bp,rayBp],aux:true,focusPoints:[Cp]},'ruler',1100,null,'','Em kẻ tia thứ hai từ B phẩy cắt tia trước tại giao điểm C phẩy.'),
   step('Chấm đỉnh C\' và tô rõ hai cạnh A\'C\', B\'C\'','Chấm giao điểm C\' rồi tô đậm hai cạnh A\'C\' và B\'C\'.','Hoàn thiện tam giác đồng dạng A\'B\'C\'.',{type:'point',p:Cp,name:"C'",dx:0,dy:-16,smoothTouch:true,focusPoints:[Cp]},'pencil',750,null,'','Em chấm giao điểm C phẩy.'),
   step('Tô rõ cạnh A\'C\'','Tô đậm đoạn thẳng A\'C\'.','Tiếp tục tô B\'C\'.',{type:'line',a:Ap,b:Cp,rulerSpan:[Ap,Cp],result:true},'ruler',900,null,'','Em tô rõ cạnh A phẩy C phẩy.'),
   step('Tô rõ cạnh B\'C\'','Tô đậm đoạn thẳng B\'C\'.','Đánh dấu các cặp góc bằng nhau.',{type:'line',a:Bp,b:Cp,rulerSpan:[Bp,Cp],result:true},'ruler',900,null,'','Em tô rõ cạnh B phẩy C phẩy.'),
   step('Đánh dấu hai cặp góc tương ứng bằng nhau','Đánh dấu ∠A = ∠A\' (1 gạch) và ∠B = ∠B\' (2 gạch).','Hai góc tương ứng bằng nhau là đủ kết luận hai tam giác đồng dạng.',{type:'angleMark',vertex:Ap,start:angle(Ap,Cp),end:0,radius:34,tickCount:1},'pencil',950,null,'','Em đánh dấu cặp góc A bằng góc A phẩy và góc B bằng góc B phẩy.'),
   step('Đánh dấu góc A mẫu, góc B mẫu và góc B\' tương ứng','Đánh dấu góc A (1 gạch), góc B và B\' (2 gạch).','Đồng bộ ký hiệu góc trên cả hai tam giác.',{type:'angleMark',vertex:A,start:angle(A,C),end:0,radius:30,tickCount:1},'pencil',800,null,'','Đồng bộ ký hiệu trên hai tam giác.'),
   step('Kiểm tra tỉ số cạnh và kết luận',`∠A' = ∠A = ${angA}°, ∠B' = ∠B = ${angB}° ⇒ ΔA'B'C' ∽ ΔABC (g.g) với tỉ số ba cạnh cùng bằng k = ${fmtCm(scaleK)}.`,'Nếu hai góc của tam giác này lần lượt bằng hai góc của tam giác kia thì hai tam giác đó đồng dạng.',{type:'finishSummary',conclusion:`ΔA'B'C' ∽ ΔABC (g.g) · Tỉ số k = ${fmtCm(scaleK)}`,items:[`∠A' = ∠A = ${angA}°`,`∠B' = ∠B = ${angB}°`,`3 tỉ số cạnh = ${fmtCm(scaleK)}`]},'none',1300,null,'Đạt nếu ∠A\'=∠A, ∠B\'=∠B và 3 cặp cạnh tương ứng cùng tỉ số k.',`Hai tam giác A phẩy B phẩy C phẩy và A B C đồng dạng theo trường hợp góc góc với tỉ số đồng dạng bằng ${fmtCm(scaleK)}.`)
  ]
 };
}

/** H8-22 – Hai tam giác đồng dạng theo trường hợp cạnh–cạnh–cạnh (c.c.c). */
export function createH822SimilarSSSLesson({abCm=3.5,acCm=3,bcCm=2.8,scaleK=1.4}={}){
 if(!(scaleK>0)||!checkTriangleInequality(abCm,acCm,bcCm).valid){
  throw new Error('H8-22: Ba cạnh mẫu phải thỏa bất đẳng thức tam giác và hệ số đồng dạng k > 0.');
 }
 const c1=abCm*SVG_UNITS_PER_CM,b1=acCm*SVG_UNITS_PER_CM,a1=bcCm*SVG_UNITS_PER_CM;
 const A=[105,430],B=[A[0]+c1,430],C=triangleFromSSS(A,B,b1,a1,-1);
 const ab2Cm=abCm*scaleK,ac2Cm=acCm*scaleK,bc2Cm=bcCm*scaleK;
 const c2=c1*scaleK,b2=b1*scaleK,a2=a1*scaleK;
 const Ap=[455,445],Bp=[Ap[0]+c2,445],Cp=triangleFromSSS(Ap,Bp,b2,a2,-1);
 const r1=dist(Ap,Bp)/dist(A,B),r2=dist(Ap,Cp)/dist(A,C),r3=dist(Bp,Cp)/dist(B,C);
 const ratiosOk=[r1,r2,r3].every(r=>Math.abs(r-scaleK)<1e-6);
 const anglesEqual=Math.abs(angleBetweenRaysDeg(A,B,C)-angleBetweenRaysDeg(Ap,Bp,Cp))<1e-5&&Math.abs(angleBetweenRaysDeg(B,A,C)-angleBetweenRaysDeg(Bp,Ap,Cp))<1e-5;
 const proof={abCm,acCm,bcCm,scaleK,ab2Cm,ac2Cm,bc2Cm,ratios:[r1,r2,r3],ratiosOk,anglesEqual,verified:ratiosOk&&anglesEqual};
 const checkItems=[
  `Ba cạnh mới được nhân đúng hệ số k = ${fmtCm(scaleK)}: A'B' = ${fmtCm(ab2Cm)} cm, A'C' = ${fmtCm(ac2Cm)} cm, B'C' = ${fmtCm(bc2Cm)} cm.`,
  `A'B'/AB = A'C'/AC = B'C'/BC = ${fmtCm(scaleK)}.`,
  'Ba góc tương ứng tự động bằng nhau ⇒ ΔA\'B\'C\' ∽ ΔABC (c.c.c).'
 ];
 return {
  id:'H8-22',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai tam giác đồng dạng theo trường hợp cạnh–cạnh–cạnh (c.c.c)',sidebarTitle:'Đồng dạng cạnh–cạnh–cạnh',
  subtitle:`Nhân cả ba cạnh tam giác mẫu với k = ${fmtCm(scaleK)} rồi dựng ΔA'B'C' bằng thước thẳng và compa`,
  problem:`Cho tam giác ABC có AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm. Dựng tam giác A'B'C' đồng dạng với ABC theo tỉ số k = ${fmtCm(scaleK)} (trường hợp c.c.c).`,
  parameters:{abCm,acCm,bcCm,scaleK},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,Ap,Bp,Cp,c2,b2,a2},proof,validation:proof,measure:{ratios:[r1,r2,r3],scaleK},
  steps:[
   step('Dựng cạnh đáy AB của tam giác mẫu ABC',`Em dựng tam giác mẫu ABC bên trái với AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm.`,'Ba cạnh thỏa mãn bất đẳng thức tam giác.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',900,null,'',`Em dựng cạnh A B bằng ${fmtCm(abCm)} xăng-ti-mét của tam giác mẫu.`),
   step('Ghi tên A, B, C và hoàn thành tam giác mẫu','Chấm A, B, C và nối hai cạnh AC, BC của tam giác mẫu.','Chuẩn bị nhân ba độ dài với tỉ số đồng dạng k.',{type:'point',p:A,name:'A',dx:-18,dy:14,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh A.'),
   step('Đánh dấu đỉnh B và đỉnh C','Ghi tên đỉnh B.','Tiếp tục chấm C.',{type:'point',p:B,name:'B',dx:18,dy:14,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh B.'),
   step('Chấm đỉnh C của tam giác mẫu','Ghi tên đỉnh C phía trên.','Nối AC và BC.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh C.'),
   step('Nối cạnh AC của tam giác mẫu','Nối A với C.','AC = 3 cm.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',750,null,'','Nối cạnh A C.'),
   step('Nối cạnh BC của tam giác mẫu','Nối B với C.','BC = 2,8 cm.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',750,null,'','Nối cạnh B C.'),
   step(`Tính độ dài ba cạnh mới theo tỉ số k = ${fmtCm(scaleK)}`,`Nhân ba cạnh mẫu với k = ${fmtCm(scaleK)}: A'B' = ${fmtCm(ab2Cm)} cm, A'C' = ${fmtCm(ac2Cm)} cm, B'C' = ${fmtCm(bc2Cm)} cm.`,'Phải nhân CẢ BA cạnh với cùng một hệ số k > 0.',{type:'point',p:Ap,name:"A'",dx:-20,dy:16,smoothTouch:true},'pencil',950,null,'',`Nhân ba cạnh mẫu với k bằng ${fmtCm(scaleK)}, ta được A phẩy B phẩy bằng ${fmtCm(ab2Cm)}, A phẩy C phẩy bằng ${fmtCm(ac2Cm)} và B phẩy C phẩy bằng ${fmtCm(bc2Cm)} xăng-ti-mét.`),
   step(`Kẻ cạnh đáy A'B' = ${fmtCm(ab2Cm)} cm`,`Đặt thước tại A', kẻ đoạn thẳng A'B' dài đúng ${fmtCm(ab2Cm)} cm.`,'Căn đúng vạch 0 tại A\'.',{type:'line',a:Ap,b:Bp,rulerSpan:[Ap,Bp],result:true},'ruler',1150,null,'',`Em kẻ cạnh đáy A phẩy B phẩy dài ${fmtCm(ab2Cm)} xăng-ti-mét.`),
   step('Đánh dấu đỉnh B\'','Chấm và ghi tên đỉnh B\' ở đầu mút bên phải.','Chuẩn bị dùng compa dựng đỉnh C\'.',{type:'point',p:Bp,name:"B'",dx:20,dy:16,smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh B phẩy.'),
   step(`Mở compa bán kính A'C' = ${fmtCm(ac2Cm)} cm tại tâm A'`,`Đặt mũi kim tại A', mở compa bán kính ${fmtCm(ac2Cm)} cm rồi quay cung tròn thứ nhất phía trên A'B'.`,'Bán kính cung thứ nhất bằng đúng k · AC.',{type:'arc',center:Ap,radius:b2,start:angle(Ap,Cp)-.38,end:angle(Ap,Cp)+.38,aux:true,focusPoints:[Cp]},'compass',1300,{kind:'compass',center:Ap,radius:b2,angle:angle(Ap,Cp)+.38},'',`Đặt kim tại A phẩy, mở bán kính ${fmtCm(ac2Cm)} xăng-ti-mét và quay cung tròn thứ nhất.`),
   step(`Mở compa bán kính B'C' = ${fmtCm(bc2Cm)} cm tại tâm B'`,`Đặt mũi kim sang B', điều chỉnh khẩu độ đúng bằng ${fmtCm(bc2Cm)} cm rồi quay cung thứ hai cắt cung trước tại C'.`,'Ở đây A\'C\' khác B\'C\' nên phải đo lại bán kính mới cho tâm B\'.',{type:'arc',center:Bp,radius:a2,start:angle(Bp,Cp)-.38,end:angle(Bp,Cp)+.38,aux:true,focusPoints:[Cp]},'compass',1300,null,'',`Đặt kim sang B phẩy, mở bán kính ${fmtCm(bc2Cm)} xăng-ti-mét và quay cung thứ hai cắt cung trước tại C phẩy.`),
   step('Chấm giao điểm C\'','Em chấm điểm C\' tại giao điểm của hai cung tròn.','C\' cách A\' một khoảng k·AC và cách B\' một khoảng k·BC.',{type:'point',p:Cp,name:"C'",dx:0,dy:-16,smoothTouch:true,focusPoints:[Cp]},'pencil',850,null,'','Em chấm giao điểm C phẩy.'),
   step('Nối cạnh A\'C\'','Đặt thước nối A\' với C\'.','A\'C\' = k · AC.',{type:'line',a:Ap,b:Cp,rulerSpan:[Ap,Cp],result:true},'ruler',1000,null,'','Em nối cạnh A phẩy C phẩy.'),
   step('Nối cạnh B\'C\' hoàn thành tam giác A\'B\'C\'','Đặt thước nối B\' với C\'.','B\'C\' = k · BC.',{type:'line',a:Bp,b:Cp,rulerSpan:[Bp,Cp],result:true},'ruler',1000,null,'','Em nối cạnh B phẩy C phẩy khép kín tam giác.'),
   step('Kiểm tra tỉ số ba cạnh và kết luận',`A'B'/AB = A'C'/AC = B'C'/BC = ${fmtCm(scaleK)} ⇒ ΔA'B'C' ∽ ΔABC theo trường hợp cạnh–cạnh–cạnh (c.c.c).`,'Ba cạnh của tam giác này tỉ lệ với ba cạnh của tam giác kia thì hai tam giác đồng dạng.',{type:'finishSummary',conclusion:`ΔA'B'C' ∽ ΔABC (c.c.c) · k = ${fmtCm(scaleK)}`,items:[`A'B'/AB = ${fmtCm(scaleK)}`,`A'C'/AC = ${fmtCm(scaleK)}`,`B'C'/BC = ${fmtCm(scaleK)}`]},'none',1300,null,'Đạt nếu cả 3 tỉ số cạnh tương ứng bằng nhau và bằng k.',`Ba cặp cạnh tương ứng cùng có tỉ số ${fmtCm(scaleK)}, vậy hai tam giác đồng dạng theo trường hợp cạnh cạnh cạnh.`)
  ]
 };
}

/** H8-23 – Hai tam giác đồng dạng theo trường hợp cạnh–góc–cạnh (c.g.c). */
export function createH823SimilarSASLesson({abCm=3.5,acCm=2.8,angA=60,scaleK=1.4}={}){
 if(!(abCm>0&&acCm>0&&angA>0&&angA<175&&scaleK>0)){
  throw new Error('H8-23: Dữ kiện hai cạnh, góc xen giữa hoặc tỉ số k không hợp lệ.');
 }
 const c1=abCm*SVG_UNITS_PER_CM,b1=acCm*SVG_UNITS_PER_CM;
 const radA=-(angA*Math.PI)/180;
 const A=[105,430],B=[A[0]+c1,430],C=polar(A,b1,radA);
 const ab2Cm=abCm*scaleK,ac2Cm=acCm*scaleK;
 const c2=c1*scaleK,b2=b1*scaleK;
 const Ap=[455,445],Bp=[Ap[0]+c2,445],Cp=polar(Ap,b2,radA);
 const rayAp=polar(Ap,b2+65,radA),markAp=polar(Ap,215,radA);
 const r1=dist(Ap,Bp)/dist(A,B),r2=dist(Ap,Cp)/dist(A,C),r3=dist(Bp,Cp)/dist(B,C);
 const angleEqual=Math.abs(angleBetweenRaysDeg(A,B,C)-angleBetweenRaysDeg(Ap,Bp,Cp))<1e-6;
 const ratiosOk=[r1,r2,r3].every(r=>Math.abs(r-scaleK)<1e-6);
 const proof={abCm,acCm,angA,scaleK,ratios:[r1,r2,r3],angleEqual,ratiosOk,verified:angleEqual&&ratiosOk};
 const checkItems=[
  `Hai cặp cạnh tỉ lệ: A'B'/AB = A'C'/AC = ${fmtCm(scaleK)}.`,
  `Góc xen giữa bằng nhau: ∠B'A'C' = ∠BAC = ${angA}°.`,
  `Cạnh thứ ba cũng tự động tỉ lệ B'C'/BC = ${fmtCm(scaleK)} ⇒ ΔA'B'C' ∽ ΔABC (c.g.c).`
 ];
 return {
  id:'H8-23',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai tam giác đồng dạng theo trường hợp cạnh–góc–cạnh (c.g.c)',sidebarTitle:'Đồng dạng cạnh–góc–cạnh',
  subtitle:`Nhân hai cạnh AB, AC với k = ${fmtCm(scaleK)} và giữ nguyên góc xen giữa ∠A' = ∠A = ${angA}°`,
  problem:`Cho tam giác ABC có AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm và góc xen giữa ∠A = ${angA}°. Dựng tam giác A'B'C' đồng dạng với ABC theo tỉ số k = ${fmtCm(scaleK)} (trường hợp c.g.c).`,
  parameters:{abCm,acCm,angA,scaleK},tools:['Thước thẳng','Thước đo góc','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,Ap,Bp,Cp},proof,validation:proof,measure:{ratios:[r1,r2,r3],angA},
  steps:[
   step('Dựng tam giác mẫu ABC ở bên trái',`Em kẻ cạnh AB = ${fmtCm(abCm)} cm của tam giác mẫu ở phía trái bảng vẽ.`,'Góc A xen giữa hai cạnh AB và AC.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',900,null,'',`Em dựng cạnh A B bằng ${fmtCm(abCm)} xăng-ti-mét của tam giác mẫu.`),
   step('Chấm các đỉnh A, B, C của tam giác mẫu','Đánh dấu các đỉnh A, B, C của tam giác mẫu.','AC = 2,8 cm và góc A = 60°.',{type:'point',p:A,name:'A',dx:-18,dy:14,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh A.'),
   step('Đánh dấu B và C mẫu','Ghi tên đỉnh B.','Tiếp tục chấm C.',{type:'point',p:B,name:'B',dx:18,dy:14,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh B.'),
   step('Chấm đỉnh C mẫu và nối AC, BC','Ghi tên đỉnh C.','Nối hai cạnh AC và BC.',{type:'point',p:C,name:'C',dx:-10,dy:-16,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh C.'),
   step('Nối cạnh AC mẫu','Nối A với C.','AC = 2,8 cm.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',750,null,'','Nối cạnh A C.'),
   step('Nối cạnh BC mẫu','Nối B với C hoàn thành tam giác mẫu ABC.','Chuẩn bị đo góc xen giữa A.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',750,null,'','Nối cạnh B C.'),
   step(`Đo góc xen giữa ∠A = ${angA}° trên tam giác mẫu`,`Đặt thước đo góc tại A, đọc được góc xen giữa hai cạnh AB và AC bằng ${angA}°.`,'Góc bằng nhau bắt buộc phải là góc XEN GIỮA hai cạnh tỉ lệ!',{type:'protractorMeasure',center:A,fromDeg:0,toDeg:angA,rotation:0,face:1,label:`∠A = ${angA}°`,focusPoints:[A]},'protractor',1200,null,'',`Đặt thước đo góc tại A, ta đo được góc xen giữa A bằng ${angA} độ.`),
   step(`Kẻ cạnh thứ nhất A'B' = k · AB = ${fmtCm(ab2Cm)} cm`,`Ở bên phải, tính A'B' = ${fmtCm(scaleK)} · ${fmtCm(abCm)} = ${fmtCm(ab2Cm)} cm rồi dùng thước kẻ đoạn thẳng A'B'.`,'Tính đúng độ dài cạnh mới trước khi vẽ.',{type:'line',a:Ap,b:Bp,rulerSpan:[Ap,Bp],result:true},'ruler',1150,null,'',`Ở bên phải, em kẻ cạnh A phẩy B phẩy dài ${fmtCm(ab2Cm)} xăng-ti-mét.`),
   step('Ghi tên hai đầu mút A\' và B\'','Đánh dấu đỉnh A\' bên trái và B\' bên phải.','Chuẩn bị dựng góc xen giữa tại A\'.',{type:'point',p:Ap,name:"A'",dx:-20,dy:16,smoothTouch:true},'pencil',680,null,'','Em đánh dấu đỉnh A phẩy và B phẩy.'),
   step('Đánh dấu đỉnh B\'','Ghi nhãn đỉnh B\'.','Dời thước đo góc sang A\'.',{type:'point',p:Bp,name:"B'",dx:20,dy:16,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh B phẩy.'),
   step(`Dời thước đo góc sang A' dựng góc xen giữa ∠A' = ${angA}°`,`Đặt tâm thước đo góc tại A', vạch 0° trùng A'B', chấm dấu tại vạch ${angA}°.`,'Góc đồng dạng giữ nguyên số đo chứ KHÔNG nhân với k!',{type:'protractorMark',center:Ap,degrees:angA,rotation:0,face:1,markPoint:markAp,focusPoints:[Ap,markAp]},'protractor',1200,null,'',`Đặt thước đo góc tại A phẩy, em chấm dấu tại vạch ${angA} độ. Lưu ý số đo góc giữ nguyên chứ không nhân với k.`),
   step('Kẻ tia A\'x tạo góc 60° với A\'B\'','Đặt thước qua A\' và dấu góc vừa chấm, kẻ tia phụ A\'x.','Tia A\'x chứa cạnh thứ hai A\'C\'.',{type:'line',a:Ap,b:rayAp,rulerSpan:[Ap,rayAp],aux:true},'ruler',1050,null,'','Em kẻ tia A phẩy x đi qua điểm đánh dấu góc.'),
   step(`Dùng compa lấy độ dài A'C' = k · AC = ${fmtCm(ac2Cm)} cm`,`Mở compa bán kính ${fmtCm(ac2Cm)} cm, đặt kim tại A' quay cung cắt tia A'x tại đỉnh C'.`,'Cạnh thứ hai cũng nhân đúng hệ số k.',{type:'arc',center:Ap,radius:b2,start:radA-.25,end:radA+.25,aux:true,focusPoints:[Cp]},'compass',1200,null,'',`Mở com pa bán kính ${fmtCm(ac2Cm)} xăng-ti-mét, đặt kim tại A phẩy quay cung cắt tia A phẩy x tại C phẩy.`),
   step('Chấm đỉnh C\' và tô rõ hai cạnh A\'C\', B\'C\'','Chấm điểm C\', tô đậm đoạn A\'C\' và nối C\' với B\'.','Khép kín tam giác A\'B\'C\'.',{type:'point',p:Cp,name:"C'",dx:-10,dy:-16,smoothTouch:true,focusPoints:[Cp]},'pencil',750,null,'','Em chấm đỉnh C phẩy.'),
   step('Tô rõ cạnh A\'C\'','Tô đậm đoạn thẳng A\'C\'.','Tiếp tục nối B\'C\'.',{type:'line',a:Ap,b:Cp,rulerSpan:[Ap,Cp],result:true},'ruler',900,null,'','Em tô rõ cạnh A phẩy C phẩy.'),
   step('Nối cạnh B\'C\' khép kín tam giác','Đặt thước nối B\' với C\'.','Kiểm tra tỉ số B\'C\'/BC.',{type:'line',a:Bp,b:Cp,rulerSpan:[Bp,Cp],result:true},'ruler',950,null,'','Em nối cạnh B phẩy C phẩy hoàn thiện tam giác.'),
   step('Đánh dấu góc xen giữa ∠A = ∠A\'','Đánh dấu cung góc bằng nhau tại hai đỉnh A và A\'.','Góc xen giữa bằng nhau kết hợp hai cạnh kề tỉ lệ.',{type:'angleMark',vertex:Ap,start:radA,end:0,radius:34,tickCount:1},'pencil',900,null,'','Em đánh dấu góc xen giữa A phẩy bằng góc A.'),
   step('Kiểm tra và kết luận',`A'B'/AB = A'C'/AC = ${fmtCm(scaleK)} và ∠A' = ∠A = ${angA}° ⇒ ΔA'B'C' ∽ ΔABC (c.g.c).`,'Nhớ kiểm tra góc bằng nhau phải nằm xen giữa đúng hai cạnh tỉ lệ.',{type:'finishSummary',conclusion:`ΔA'B'C' ∽ ΔABC (c.g.c) · ∠A' = ∠A = ${angA}°, k = ${fmtCm(scaleK)}`,items:[`A'B'/AB = ${fmtCm(scaleK)}`,`A'C'/AC = ${fmtCm(scaleK)}`,`∠A' = ∠A = ${angA}°`]},'none',1300,null,'Đạt nếu A\'B\'/AB = A\'C\'/AC = k và góc xen giữa ∠A\' = ∠A.',`Hai cạnh kề tỉ lệ theo hệ số ${fmtCm(scaleK)} và góc xen giữa cùng bằng ${angA} độ, vậy hai tam giác đồng dạng theo trường hợp cạnh góc cạnh.`)
  ]
 };
}

/** H8-24 – Dựng tam giác đồng dạng bằng đường thẳng song song một cạnh (ΔADE ∽ ΔABC). */
export function createH824ParallelSimilarTriangleLesson({ratio=0.6,ratioLabel='3/5'}={}){
 if(!(ratio>0&&ratio<1))throw new Error('H8-24: Tỉ số AD/AB phải thuộc (0; 1).');
 const A=[465,130],B=[230,455],C=[735,455];
 const D=lerp(A,B,ratio),E=lerp(A,C,ratio);
 const vector=sub2(C,B),foot=projectToLine(D,B,C);
 const parallelOk=Math.abs(cross2(sub2(E,D),vector))<1e-6;
 const r1=dist(A,D)/dist(A,B),r2=dist(A,E)/dist(A,C),r3=dist(D,E)/dist(B,C);
 const ratiosOk=[r1,r2,r3].every(r=>Math.abs(r-ratio)<1e-6);
 const proof={ratio,ratios:[r1,r2,r3],parallelOk,ratiosOk,verified:parallelOk&&ratiosOk};
 const checkItems=[
  `DE ∥ BC cắt hai cạnh AB, AC tại D và E.`,
  `Các cặp góc đồng vị bằng nhau: ∠ADE = ∠ABC, ∠AED = ∠ACB và góc A chung.`,
  `Ba cặp cạnh tương ứng tỉ lệ: AD/AB = AE/AC = DE/BC = ${ratioLabel} ⇒ ΔADE ∽ ΔABC.`
 ];
 return {
  id:'H8-24',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác đồng dạng bằng đường thẳng song song một cạnh',sidebarTitle:'Tam giác đồng dạng nhờ đường song song',
  subtitle:`Trên cạnh AB lấy D (AD/AB = ${ratioLabel}), trượt ê-ke kẻ DE ∥ BC cắt AC tại E tạo ΔADE ∽ ΔABC`,
  problem:`Cho tam giác ABC và điểm D trên cạnh AB sao cho AD / AB = ${ratioLabel}. Kẻ đường thẳng qua D song song với BC cắt AC tại E để được tam giác ADE đồng dạng với tam giác ABC.`,
  parameters:{ratio,ratioLabel},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B33,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,E,foot,vector},proof,validation:proof,measure:{ratios:[r1,r2,r3]},
  steps:[
   step('Chấm ba đỉnh A, B, C của tam giác gốc','Em chấm đỉnh A ở trên và hai đỉnh B, C ở dưới.','Tam giác ABC là tam giác gốc.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A của tam giác gốc.'),
   step('Chấm đỉnh B và đỉnh C','Chấm đỉnh B bên trái và chuẩn bị chấm C bên phải.','Đặt đáy BC nằm ngang thoáng.',{type:'point',p:B,name:'B',dx:-20,dy:16,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C bên phải.','Hoàn tất ba đỉnh tam giác ABC.',{type:'point',p:C,name:'C',dx:20,dy:16,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh C.'),
   step('Kẻ ba cạnh AB, BC, CA của tam giác gốc','Dùng thước nối AB, BC, CA.','Nét vẽ rõ ràng.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'','Em nối cạnh A B.'),
   step('Kẻ cạnh đáy BC','Đặt thước nối B với C.','BC là cạnh chuẩn để trượt song song.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',950,null,'','Em nối cạnh đáy B C.'),
   step('Kẻ cạnh CA','Đặt thước nối C về A hoàn thành tam giác ABC.','Chuẩn bị lấy điểm D trên cạnh AB.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',950,null,'','Em nối cạnh C A.'),
   step(`Chấm điểm D trên cạnh AB (AD/AB = ${ratioLabel})`,`Trên cạnh AB, em đo và chấm điểm D sao cho AD / AB = ${ratioLabel}.`,'D nằm trên cạnh AB.',{type:'point',p:D,name:'D',dx:-22,dy:-4,smoothTouch:true,focusPoints:[D]},'pencil',900,null,'',`Trên cạnh A B, em chấm điểm D sao cho tỉ số A D trên A B bằng ${ratioLabel.replace('/',' phần ')}.`),
   step('Đặt ê-ke áp sát cạnh đáy BC','Áp một cạnh góc vuông của ê-ke trùng khít với cạnh BC.','Không dùng cạnh huyền ê-ke.',{type:'setSquarePlace',at:foot,along:vector,side:-1,focusPoints:[B,C]},'setsquare',1200,{kind:'setsquare',at:foot,along:vector,side:-1},'','Em áp một cạnh góc vuông của ê ke trùng với cạnh B C.'),
   step('Đặt thước thẳng làm thanh dẫn cố định','Áp thước thẳng sát cạnh góc vuông còn lại của ê-ke để làm ray trượt.','Giữ chặt thước dẫn.',{type:'guideRuler',a:foot,b:D,along:vector},'ruler',1100,null,'','Em đặt thước thẳng sát cạnh vuông góc còn lại làm thanh dẫn.'),
   step('Trượt ê-ke dọc thước dẫn đến điểm D','Giữ thước dẫn cố định, trượt ê-ke lên cho tới khi mép vẽ đi đúng qua điểm D.','Hướng ê-ke vẫn song song hoàn toàn với BC.',{type:'setSquareSlide',from:foot,to:D,along:vector,guide:[foot,D],side:-1,focusPoints:[D]},'setsquare',1500,{kind:'setsquare',at:D,along:vector,side:-1},'','Em trượt ê ke dọc thước dẫn đến đúng điểm D.'),
   step('Kẻ đoạn thẳng DE song song với BC','Giữ ê-ke tại D, kẻ đoạn thẳng song song với BC cắt cạnh AC tại E.','DE cắt hai cạnh AB, AC tạo thành tam giác mới ADE.',{type:'line',a:D,b:E,result:true,withSetSquare:true,along:vector,focusPoints:[D,E]},'setsquare',1300,null,'','Em kẻ đoạn thẳng D E song song với B C cắt cạnh A C tại E.'),
   step('Chấm giao điểm E và đánh dấu DE ∥ BC','Chấm điểm E trên AC và vẽ ký hiệu song song trên DE và BC.','Định lí: Đường thẳng song song với một cạnh của tam giác tạo ra tam giác mới đồng dạng với tam giác đã cho.',{type:'point',p:E,name:'E',dx:22,dy:-4,smoothTouch:true,focusPoints:[E]},'pencil',850,null,'','Em chấm giao điểm E trên cạnh A C.'),
   step('Đánh dấu DE ∥ BC và làm nổi bật tam giác ADE','Đánh dấu mũi tên song song trên DE, BC và tô màu nhẹ miền tam giác ADE.','Tam giác ADE có góc A chung và hai góc đáy đồng vị bằng góc B, góc C.',{type:'parallelMarks',pairs:[{a:D,b:E,count:1},{a:B,b:C,count:1}],count:1},'pencil',950,null,'','Em đánh dấu D E song song với B C.'),
   step('Tô màu nhẹ làm nổi bật tam giác mới ADE','Làm nổi bật tam giác ADE nằm lồng bên trong tam giác ABC.','So sánh trực quan hình dạng đồng dạng giữa ΔADE và ΔABC.',{type:'polygonFill',points:[A,D,E],fill:'#10a683',opacity:.15},'none',900,null,'','Làm nổi bật tam giác mới A D E đồng dạng với tam giác A B C.'),
   step('Kiểm tra tỉ số đồng dạng và kết luận',`Vì DE ∥ BC nên ΔADE ∽ ΔABC với tỉ số đồng dạng AD/AB = AE/AC = DE/BC = ${ratioLabel}.`,'Chú ý cả DE / BC (cạnh đáy trên cạnh đáy) cũng bằng đúng AD / AB!',{type:'finishSummary',highlightSegments:[{a:D,b:E},{a:B,b:C}],conclusion:`DE ∥ BC ⇒ ΔADE ∽ ΔABC (k = ${ratioLabel})`,items:['DE ∥ BC',`AD/AB = AE/AC = ${ratioLabel}`,`DE/BC = ${ratioLabel}`]},'none',1300,null,'Đạt nếu DE ∥ BC và AD/AB = AE/AC = DE/BC.',`Vì D E song song với B C nên tam giác A D E đồng dạng với tam giác A B C theo tỉ số ${ratioLabel.replace('/',' phần ')}.`)
  ]
 };
}

export function createBatch6Lessons(){
 return [
  createH821SimilarAALesson(),
  createH822SimilarSSSLesson(),
  createH823SimilarSASLesson(),
  createH824ParallelSimilarTriangleLesson()
 ];
}
