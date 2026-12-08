import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 cross2,
 lerp,
 unitVector,
 projectToLine,
 pointSegmentDistance,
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

const CH9='Chương IX · Tam giác đồng dạng';
const SRC_B35='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 35 (trang 89–95): Định lí Pythagore và ứng dụng';
const SRC_B36='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 36 (trang 96–101): Các trường hợp đồng dạng của hai tam giác vuông';
const SRC_B37='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 37 (trang 102–107): Hình đồng dạng';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';

/** H8-25 – Phóng to, thu nhỏ hình theo tỉ số đồng dạng (hình đồng dạng phối cảnh tâm O). */
export function createH825HomothetyScaleLesson({mode='enlarge',includeVariants=true}={}){
 const cfg=mode==='reduce'
  ?{k:0.5,kLabel:'1/2',titleTag:'Thu nhỏ hình (k = 1/2)',O:[140,315],A:[585,135],B:[525,435],C:[735,355]}
  :{k:2,kLabel:'2',titleTag:'Phóng to hình (k = 2)',O:[140,315],A:[315,220],B:[295,365],C:[385,335]};
 const {k,kLabel,O,A,B,C}=cfg;
 if(!(k>0))throw new Error('H8-25: Tỉ số đồng dạng k phải dương.');
 const homothety=P=>[O[0]+k*(P[0]-O[0]),O[1]+k*(P[1]-O[1])];
 const Ap=homothety(A),Bp=homothety(B),Cp=homothety(C);
 const rayEnd=(P,Pp)=>{
  const far=dist(O,Pp)>dist(O,P)?Pp:P;
  const u=unitVector(O,far);
  return [far[0]+u[0]*42,far[1]+u[1]*42];
 };
 const rA=rayEnd(A,Ap),rB=rayEnd(B,Bp),rC=rayEnd(C,Cp);
 const rayRatios=[dist(O,Ap)/dist(O,A),dist(O,Bp)/dist(O,B),dist(O,Cp)/dist(O,C)];
 const edgeRatios=[dist(Ap,Bp)/dist(A,B),dist(Bp,Cp)/dist(B,C),dist(Cp,Ap)/dist(C,A)];
 const collinearOk=[cross2([A[0]-O[0],A[1]-O[1]],[Ap[0]-O[0],Ap[1]-O[1]]),cross2([B[0]-O[0],B[1]-O[1]],[Bp[0]-O[0],Bp[1]-O[1]]),cross2([C[0]-O[0],C[1]-O[1]],[Cp[0]-O[0],Cp[1]-O[1]])].every(x=>Math.abs(x)<1e-6);
 const kOk=[...rayRatios,...edgeRatios].every(r=>Math.abs(r-k)<1e-6);
 const proof={mode,k,rayRatios,edgeRatios,collinearOk,kOk,verified:collinearOk&&kOk};
 const checkItems=[
  `Ba tia từ tâm O đi thẳng hàng qua từng cặp đỉnh tương ứng (O, A, A'), (O, B, B'), (O, C, C').`,
  `Tỉ số khoảng cách tới tâm: OA'/OA = OB'/OB = OC'/OC = ${kLabel}.`,
  `Tỉ số ba cạnh tương ứng: A'B'/AB = B'C'/BC = C'A'/CA = ${kLabel} ⇒ ΔA'B'C' đồng dạng phối cảnh với ΔABC.`
 ];
 const base={
  id:'H8-25',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Phóng to, thu nhỏ hình theo tỉ số đồng dạng · ${cfg.titleTag}`,sidebarTitle:'Phóng to, thu nhỏ hình theo tỉ số',
  subtitle:`Từ tâm phối cảnh O kẻ các tia qua A, B, C và lấy OA' = ${kLabel}·OA, OB' = ${kLabel}·OB, OC' = ${kLabel}·OC`,
  problem:`Cho tam giác ABC và tâm O. Hãy dựng tam giác A'B'C' là hình đồng dạng phối cảnh của tam giác ABC tâm O theo tỉ số k = ${kLabel}.`,
  parameters:{mode,k},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B37,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,Ap,Bp,Cp,rA,rB,rC},proof,validation:proof,measure:{k,rayRatios,edgeRatios},
  steps:[
   step('Dựng tam giác gốc ABC','Em dựng tam giác gốc ABC cần phóng to hoặc thu nhỏ trên mặt phẳng.','Các đỉnh A, B, C đặt rõ ràng để các tia từ tâm O không trùng nhau.',{type:'polygonFill',points:[A,B,C],fill:'#2b6cb0',opacity:.11,stroke:'#1e384d',strokeWidth:2.6},'ruler',950,null,'','Em dựng tam giác gốc A B C trên mặt phẳng.'),
   step('Ghi tên ba đỉnh A, B, C của hình gốc','Đánh dấu tên các đỉnh A, B, C của tam giác ban đầu.','Chuẩn bị chọn tâm phối cảnh O.',{type:'point',p:A,name:'A',dx:0,dy:-14,smoothTouch:true},'pencil',650,null,'','Em ghi tên ba đỉnh A, B, C của tam giác gốc.'),
   step('Đánh dấu đỉnh B và C','Ghi tên đỉnh B và C.','Tiếp tục chấm tâm O.',{type:'point',p:B,name:'B',dx:-16,dy:20,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh B.'),
   step('Đánh dấu đỉnh C','Ghi tên đỉnh C.','Bây giờ chấm tâm phóng hình O.',{type:'point',p:C,name:'C',dx:18,dy:16,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh C.'),
   step('Chấm tâm đồng dạng phối cảnh O','Em chấm điểm O ở bên trái làm tâm phóng hình (tâm đồng dạng phối cảnh).','Mọi tia phóng hình đều xuất phát từ tâm O.',{type:'point',p:O,name:'O',dx:-20,dy:6,smoothTouch:true,focusPoints:[O]},'pencil',850,null,'','Em chấm điểm O làm tâm đồng dạng phối cảnh.'),
   step('Kẻ tia thứ nhất từ tâm O đi qua đỉnh A','Đặt thước thẳng qua O và A, kẻ tia phụ OA kéo dài.','Giữ mép thước đi chính xác qua cả O và A.',{type:'line',a:O,b:rA,rulerSpan:[O,rA],aux:true,focusPoints:[O,A]},'ruler',1050,null,'','Đặt thước đi qua O và A, em kẻ tia thứ nhất O A.'),
   step(`Xác định đỉnh A' trên tia OA sao cho OA' = ${kLabel} · OA`,`Đo độ dài OA rồi xác định điểm A' trên tia OA sao cho OA' = ${kLabel} · OA.`,'Điểm A\' phải nằm đúng trên tia OA.',{type:'point',p:Ap,name:"A'",dx:0,dy:-16,smoothTouch:true,focusPoints:[Ap]},'ruler',1000,{kind:'ruler',a:O,b:rA,badge:`OA' = ${kLabel} · OA`},'',`Trên tia O A, em lấy điểm A phẩy sao cho O A phẩy bằng ${kLabel.replace('/',' phần ')} lần O A.`),
   step('Kẻ tia thứ hai từ tâm O đi qua đỉnh B','Đặt thước thẳng qua O và B, kẻ tia phụ OB.','Không nhầm sang tia OA hoặc OC.',{type:'line',a:O,b:rB,rulerSpan:[O,rB],aux:true,focusPoints:[O,B]},'ruler',1050,null,'','Đặt thước qua O và B, em kẻ tia thứ hai O B.'),
   step(`Xác định đỉnh B' trên tia OB sao cho OB' = ${kLabel} · OB`,`Đo OB rồi chấm điểm B' trên tia OB sao cho OB' = ${kLabel} · OB.`,'Giữ đúng cùng một tỉ số k như ở tia OA.',{type:'point',p:Bp,name:"B'",dx:0,dy:24,smoothTouch:true,focusPoints:[Bp]},'ruler',1000,{kind:'ruler',a:O,b:rB,badge:`OB' = ${kLabel} · OB`},'',`Trên tia O B, em lấy điểm B phẩy sao cho O B phẩy bằng ${kLabel.replace('/',' phần ')} lần O B.`),
   step('Kẻ tia thứ ba từ tâm O đi qua đỉnh C','Đặt thước thẳng qua O và C, kẻ tia phụ OC.','Tia thứ ba đi qua đỉnh C còn lại.',{type:'line',a:O,b:rC,rulerSpan:[O,rC],aux:true,focusPoints:[O,C]},'ruler',1050,null,'','Đặt thước qua O và C, em kẻ tia thứ ba O C.'),
   step(`Xác định đỉnh C' trên tia OC sao cho OC' = ${kLabel} · OC`,`Trên tia OC, chấm điểm C' sao cho OC' = ${kLabel} · OC.`,'Cả ba tia đều dùng chung hệ số k.',{type:'point',p:Cp,name:"C'",dx:20,dy:10,smoothTouch:true,focusPoints:[Cp]},'ruler',1000,{kind:'ruler',a:O,b:rC,badge:`OC' = ${kLabel} · OC`},'',`Trên tia O C, em lấy điểm C phẩy sao cho O C phẩy bằng ${kLabel.replace('/',' phần ')} lần O C.`),
   step('Nối cạnh A\'B\' của hình mới','Đặt thước nối A\' với B\'.','A\'B\' song song với AB và A\'B\' = k · AB.',{type:'line',a:Ap,b:Bp,rulerSpan:[Ap,Bp],result:true},'ruler',950,null,'','Em đặt thước nối cạnh A phẩy B phẩy.'),
   step('Nối cạnh B\'C\' của hình mới','Đặt thước nối B\' với C\'.','B\'C\' song song với BC.',{type:'line',a:Bp,b:Cp,rulerSpan:[Bp,Cp],result:true},'ruler',950,null,'','Em nối cạnh B phẩy C phẩy.'),
   step('Nối cạnh C\'A\' và tô nhẹ hình mới A\'B\'C\'','Đặt thước nối C\' về A\' hoàn thành tam giác đồng dạng phối cảnh A\'B\'C\'.','Hình mới giữ nguyên hình dạng của tam giác ABC.',{type:'line',a:Cp,b:Ap,rulerSpan:[Cp,Ap],result:true},'ruler',950,null,'','Em nối cạnh C phẩy A phẩy hoàn thành tam giác mới.'),
   step('Tô nhẹ miền tam giác A\'B\'C\' để đối chiếu','Làm nổi bật tam giác A\'B\'C\' để so sánh trực quan kích thước với tam giác gốc ABC.','Khi k > 1 hình phóng to; khi 0 < k < 1 hình thu nhỏ.',{type:'polygonFill',points:[Ap,Bp,Cp],fill:'#10a683',opacity:.15},'none',850,null,'','Làm nổi bật tam giác A phẩy B phẩy C phẩy vừa dựng.'),
   step('Kiểm tra tỉ số đồng dạng và kết luận',`OA'/OA = OB'/OB = OC'/OC = ${kLabel} ⇒ A'B'/AB = B'C'/BC = C'A'/CA = ${kLabel}; ΔA'B'C' đồng dạng phối cảnh với ΔABC.`,'Hình đồng dạng phối cảnh tỉ số k luôn là hình đồng dạng tỉ số k.',{type:'finishSummary',conclusion:`ΔA'B'C' đồng dạng phối cảnh tâm O với ΔABC (k = ${kLabel})`,items:[`OA'/OA = OB'/OB = OC'/OC = ${kLabel}`,`A'B'/AB = B'C'/BC = C'A'/CA = ${kLabel}`,k>1?'Phóng to (k > 1)':'Thu nhỏ (0 < k < 1)']},'none',1300,null,`Đạt nếu O, P, P' thẳng hàng và mọi tỉ số cạnh bằng ${kLabel}.`,`Hoàn thành phép dựng hình đồng dạng phối cảnh tâm O tỉ số k bằng ${kLabel.replace('/',' phần ')}.`)
  ]
 };
 if(includeVariants){
  base.variants=[
   {id:'enlarge',label:'Phóng to (k = 2)',lesson:{...base,variants:undefined}},
   {id:'reduce',label:'Thu nhỏ (k = 1/2)',lesson:createH825HomothetyScaleLesson({mode:'reduce',includeVariants:false})}
  ];
 }
 return base;
}

/** H8-26 – Vẽ tam giác vuông 3–4–5 và dựng ba hình vuông trên ba cạnh minh họa Định lí Pythagore. */
export function createH826PythagorasSquaresLesson(){
 const u=28; // 1 đơn vị = 28 px để cả 3 hình vuông ngoài nằm trọn trong khung 960×650
 const a=3,b=4,c=5;
 const A=[395,335]; // đỉnh góc vuông
 const B=[A[0],A[1]-a*u]; // [395, 251] cạnh góc vuông đứng = 3
 const C=[A[0]+b*u,A[1]]; // [507, 335] cạnh góc vuông ngang = 4
 // Hình vuông dựng ra ngoài trên AB (sang trái 84px)
 const B1=[B[0]-a*u,B[1]],A1=[A[0]-a*u,A[1]];
 // Hình vuông dựng ra ngoài trên AC (xuống dưới 112px -> y = 447 < 514)
 const A2=[A[0],A[1]+b*u],C2=[C[0],C[1]+b*u];
 // Hình vuông dựng ra ngoài trên cạnh huyền BC (pháp tuyến ngoài [84, -112])
 const nOut=[a*u,-b*u];
 const B3=[B[0]+nOut[0],B[1]+nOut[1]],C3=[C[0]+nOut[0],C[1]+nOut[1]];
 const rightA=Math.abs(dot2(unitVector(A,B),unitVector(A,C)))<1e-8;
 const sq1Ok=Math.abs(dist(A,B)-dist(B,B1))<1e-6&&Math.abs(dot2(unitVector(A,B),unitVector(B,B1)))<1e-8;
 const sq2Ok=Math.abs(dist(A,C)-dist(C,C2))<1e-6&&Math.abs(dot2(unitVector(A,C),unitVector(C,C2)))<1e-8;
 const sq3Ok=Math.abs(dist(B,C)-dist(B,B3))<1e-6&&Math.abs(dot2(unitVector(B,C),unitVector(B,B3)))<1e-8;
 const pythOk=a*a+b*b===c*c&&Math.abs(dist(A,B)**2+dist(A,C)**2-dist(B,C)**2)<1e-6;
 const proof={a,b,c,area1:a*a,area2:b*b,area3:c*c,rightA,sq1Ok,sq2Ok,sq3Ok,pythOk,verified:rightA&&sq1Ok&&sq2Ok&&sq3Ok&&pythOk};
 const checkItems=[
  'Tam giác ABC vuông tại A có hai cạnh góc vuông AB = 3 đv, AC = 4 đv và cạnh huyền BC = 5 đv.',
  'Diện tích hai hình vuông trên hai cạnh góc vuông: S₁ = 3² = 9 và S₂ = 4² = 16.',
  'Diện tích hình vuông trên cạnh huyền: S₃ = 5² = 25 = 9 + 16 ⇒ AB² + AC² = BC².'
 ];
 return {
  id:'H8-26',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác vuông và ba hình vuông minh họa Định lí Pythagore',sidebarTitle:'Minh họa Định lí Pythagore',
  subtitle:'Tam giác vuông ABC (3 – 4 – 5) cùng ba hình vuông dựng trên hai cạnh góc vuông và cạnh huyền: 3² + 4² = 5²',
  problem:'Vẽ tam giác vuông ABC vuông tại A có AB = 3 đơn vị, AC = 4 đơn vị, cạnh huyền BC = 5 đơn vị; lần lượt dựng ba hình vuông ra phía ngoài trên ba cạnh để minh họa hệ thức AB² + AC² = BC².',
  parameters:{a,b,c},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B35,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,A1,B1,A2,C2,B3,C3,u},proof,validation:proof,measure:{a,b,c,areas:[9,16,25]},
  steps:[
   step('Chấm đỉnh góc vuông A và kẻ cạnh góc vuông AC = 4 đơn vị','Em chấm đỉnh A ở trung tâm rồi kẻ cạnh góc vuông nằm ngang AC dài 4 đơn vị.','Chừa khoảng trống phía trái, phía dưới và phía trên bên phải cho ba hình vuông.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1000,null,'','Em chấm đỉnh A và kẻ cạnh góc vuông nằm ngang A C dài 4 đơn vị.'),
   step('Ghi tên A, C và dùng ê-ke dựng cạnh góc vuông AB = 3 đơn vị','Đặt ê-ke vuông góc tại A rồi kẻ cạnh góc vuông thẳng đứng AB dài 3 đơn vị.','AB vuông góc với AC tại đỉnh A.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true,focusPoints:[A,B]},'setsquare',1150,{kind:'setsquare',at:A,along:[160,0],side:-1},'','Đặt ê ke tại A, em dựng cạnh góc vuông A B dài 3 đơn vị.'),
   step('Ghi nhãn ba đỉnh A, B, C','Ghi nhãn các đỉnh A, B, C của tam giác vuông.','Chuẩn bị nối cạnh huyền BC.',{type:'point',p:A,name:'A',dx:-16,dy:18,smoothTouch:true},'pencil',650,null,'','Em ghi tên các đỉnh A, B và C.'),
   step('Đánh dấu đỉnh B và đỉnh C','Ghi nhãn đỉnh B phía trên và C bên phải.','Tiếp tục nối cạnh huyền BC.',{type:'point',p:B,name:'B',dx:-14,dy:-12,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh B.'),
   step('Đánh dấu đỉnh C','Ghi nhãn đỉnh C.','Nối cạnh huyền BC.',{type:'point',p:C,name:'C',dx:18,dy:14,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh C.'),
   step('Kẻ cạnh huyền BC = 5 đơn vị và đánh dấu góc vuông tại A','Đặt thước nối B với C được cạnh huyền BC = 5 đơn vị, đồng thời ký hiệu góc vuông tại A.','Cạnh huyền đối diện với góc vuông A.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em nối cạnh huyền B C dài 5 đơn vị.'),
   step('Đánh dấu góc vuông tại đỉnh A','Vẽ ký hiệu góc vuông 90° tại A.','Bắt đầu dựng hình vuông thứ nhất trên cạnh AB.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:14,focusPoints:[A]},'pencil',850,null,'','Em đánh dấu góc vuông tại đỉnh A.'),
   step('Dựng hai cạnh vuông góc ra ngoài của hình vuông trên cạnh AB','Từ A và B, dùng ê-ke kẻ hai đoạn vuông góc với AB ra phía trái cùng có độ dài bằng AB (3 đơn vị).','Dựng từng cạnh rõ ràng ra phía ngoài tam giác.',{type:'line',a:B,b:B1,rulerSpan:[B,B1]},'setsquare',1000,null,'','Em dựng các cạnh vuông góc ra phía ngoài trên cạnh góc vuông A B.'),
   step('Kẻ cạnh dưới và cạnh khép kín hình vuông trên AB','Kẻ tiếp đoạn từ A sang trái và nối khép kín hình vuông cạnh 3 đơn vị trên AB.','Hình vuông thứ nhất có diện tích S₁ = 3² = 9 ô vuông đơn vị.',{type:'line',a:A,b:A1,rulerSpan:[A,A1]},'ruler',850,null,'','Em kẻ tiếp các cạnh còn lại để khép kín hình vuông thứ nhất trên cạnh A B.'),
   step('Khép kín và tô màu hình vuông S₁ = 3² = 9 trên cạnh AB','Nối cạnh ngoài cùng và tô màu nhẹ hình vuông cạnh 3 trên AB (diện tích 9).','S₁ = AB² = 9.',{type:'polygonFill',points:[A,B,B1,A1],fill:'#f59e0b',opacity:.16,stroke:'#b45309',strokeWidth:2.2},'ruler',950,null,'','Hình vuông thứ nhất trên cạnh A B có diện tích 3 bình phương bằng 9.'),
   step('Dựng các cạnh của hình vuông thứ hai trên cạnh góc vuông AC','Từ A và C, dùng ê-ke kẻ hai đoạn vuông góc xuống phía dưới cùng dài bằng AC (4 đơn vị).','Hình vuông thứ hai dựng trên cạnh góc vuông AC = 4.',{type:'line',a:A,b:A2,rulerSpan:[A,A2]},'setsquare',1000,null,'','Tiếp theo, từ A và C em dựng hai đoạn vuông góc xuống dưới dài 4 đơn vị.'),
   step('Kẻ cạnh bên phải và khép kín hình vuông S₂ = 4² = 16 trên AC','Kẻ đoạn thẳng từ C xuống và khép kín hình vuông cạnh 4 đơn vị trên AC (diện tích 16).','S₂ = AC² = 16.',{type:'polygonFill',points:[A,C,C2,A2],fill:'#3b82f6',opacity:.15,stroke:'#1d4ed8',strokeWidth:2.2},'ruler',1000,null,'','Khép kín hình vuông thứ hai trên cạnh A C, diện tích bằng 4 bình phương là 16.'),
   step('Đặt ê-ke vuông góc với cạnh huyền BC tại B','Áp cạnh góc vuông ê-ke trùng cạnh huyền BC, kẻ đoạn vuông góc ra phía ngoài tại B có độ dài đúng bằng BC (5 đơn vị).','Cạnh của hình vuông thứ ba phải vuông góc với chính cạnh huyền BC.',{type:'line',a:B,b:B3,rulerSpan:[B,B3],focusPoints:[B,B3]},'setsquare',1150,{kind:'setsquare',at:B,along:[C[0]-B[0],C[1]-B[1]],side:-1},'','Đặt ê ke vuông góc với cạnh huyền B C tại B, em kẻ cạnh dài 5 đơn vị ra phía ngoài.'),
   step('Dựng cạnh vuông góc tại C với cạnh huyền BC','Trượt ê-ke đến C, kẻ đoạn vuông góc với BC ra phía ngoài có cùng độ dài 5 đơn vị.','Hai đoạn vuông góc tại B và C song song và bằng BC.',{type:'line',a:C,b:C3,rulerSpan:[C,C3],focusPoints:[C,C3]},'setsquare',1100,{kind:'setsquare',at:C,along:[B[0]-C[0],B[1]-C[1]],side:1},'','Tại đỉnh C, em kẻ tiếp đoạn vuông góc với B C dài 5 đơn vị.'),
   step('Nối cạnh ngoài và tô màu hình vuông S₃ = 5² = 25 trên cạnh huyền','Đặt thước nối hai đỉnh ngoài khép kín hình vuông lớn trên cạnh huyền BC (diện tích 25).','S₃ = BC² = 5² = 25.',{type:'polygonFill',points:[B,C,C3,B3],fill:'#10a683',opacity:.16,stroke:'#0c7866',strokeWidth:2.4},'ruler',1100,null,'','Em nối cạnh ngoài khép kín hình vuông trên cạnh huyền B C, diện tích bằng 5 bình phương là 25.'),
   step('So sánh diện tích và kết luận Định lí Pythagore','Ta thấy S₁ + S₂ = 9 + 16 = 25 = S₃, nghĩa là AB² + AC² = BC² (3² + 4² = 5²).','Trong một tam giác vuông, bình phương cạnh huyền bằng tổng các bình phương của hai cạnh góc vuông.',{type:'finishSummary',angleLabels:[{p:[350,295],text:'S₁=9'},{p:[451,392],text:'S₂=16'},{p:[490,242],text:'S₃=25'}],conclusion:'Định lí Pythagore: AB² + AC² = BC² (3² + 4² = 5²)',items:['S₁ = 3² = 9','S₂ = 4² = 16','S₃ = 5² = 25 = 9 + 16']},'none',1350,null,'Đạt nếu góc A = 90°, ba hình vuông chuẩn xác và AB² + AC² = BC².','Tổng diện tích hai hình vuông trên hai cạnh góc vuông bằng 9 cộng 16 bằng 25, đúng bằng diện tích hình vuông trên cạnh huyền.')
  ]
 };
}

/** H8-27 – Vẽ đường cao từ đỉnh góc vuông xuống cạnh huyền. */
export function createH827RightTriangleAltitudeLesson(){
 // Tam giác vuông 6 – 8 – 10 cm chuẩn xác: AB = 10 cm nằm ngang, C ở trên sao cho AC = 6 cm, BC = 8 cm => AH = 3,6 cm, HB = 6,4 cm, CH = 4,8 cm
 const A=[230,430],B=[730,430],C=[410,190];
 const H=projectToLine(C,A,B); // [410, 430]
 const vector=[B[0]-A[0],B[1]-A[1]];
 const rightC=Math.abs(dot2(unitVector(C,A),unitVector(C,B)))<1e-8;
 const perpCH=Math.abs(dot2(unitVector(C,H),unitVector(A,B)))<1e-8;
 const hOnAB=pointSegmentDistance(H,A,B)<1e-6;
 const chCm=dist(C,H)/SVG_UNITS_PER_CM;
 const proof={acCm:dist(A,C)/SVG_UNITS_PER_CM,bcCm:dist(B,C)/SVG_UNITS_PER_CM,abCm:dist(A,B)/SVG_UNITS_PER_CM,chCm,rightC,perpCH,hOnAB,verified:rightC&&perpCH&&hOnAB};
 const checkItems=[
  'Tam giác ABC vuông tại đỉnh C (AC = 6 cm, BC = 8 cm, cạnh huyền AB = 10 cm).',
  'Đường cao CH vuông góc với cạnh huyền AB tại H (∠CHA = ∠CHB = 90°).',
  `Chân đường cao H nằm trên cạnh huyền AB và CH = ${chCm.toFixed(1).replace('.',',')} cm.`
 ];
 return {
  id:'H8-27',grade:8,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường cao từ đỉnh góc vuông tới cạnh huyền',sidebarTitle:'Đường cao ứng với cạnh huyền',
  subtitle:'Tam giác ABC vuông tại C, đặt ê-ke trượt trên cạnh huyền AB để hạ đường cao CH ⊥ AB',
  problem:'Cho tam giác ABC vuông tại C (AC = 6 cm, BC = 8 cm, cạnh huyền AB = 10 cm). Hãy dùng ê-ke hạ đường cao CH từ đỉnh góc vuông C xuống cạnh huyền AB.',
  parameters:{acCm:6,bcCm:8,abCm:10},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B36,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,H},proof,validation:proof,measure:{ac:6,bc:8,ab:10,ch:chCm},
  steps:[
   step('Kẻ cạnh huyền AB = 10 cm nằm ngang','Em kẻ đoạn thẳng AB = 10 cm ở phía dưới làm cạnh huyền của tam giác vuông ABC.','Đặt cạnh huyền nằm ngang giúp học sinh quan sát rõ thao tác hạ đường cao CH.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1050,null,'','Em kẻ cạnh huyền A B dài 10 xăng-ti-mét nằm ngang.'),
   step('Đánh dấu hai đầu mút A và B','Ghi tên hai đỉnh nhọn A bên trái và B bên phải.','Chuẩn bị dựng đỉnh góc vuông C ở phía trên.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',700,null,'','Em đánh dấu hai đỉnh A và B.'),
   step('Đánh dấu đỉnh B','Ghi tên đỉnh B bên phải.','Tiếp tục xác định đỉnh góc vuông C.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',650,null,'','Đánh dấu đỉnh B.'),
   step('Xác định đỉnh góc vuông C và kẻ hai cạnh góc vuông CA, CB','Chấm đỉnh C phía trên (sao cho AC = 6 cm, BC = 8 cm, ∠ACB = 90°) rồi nối CA và CB.','6² + 8² = 10² nên góc ACB vuông đúng 90°.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',800,null,'','Em xác định đỉnh góc vuông C ở phía trên.'),
   step('Kẻ cạnh góc vuông CA = 6 cm','Đặt thước nối C với A.','AC = 6 cm.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',950,null,'','Em nối cạnh góc vuông C A dài 6 xăng-ti-mét.'),
   step('Kẻ cạnh góc vuông CB = 8 cm','Đặt thước nối C với B hoàn thành tam giác vuông ABC.','BC = 8 cm.',{type:'line',a:C,b:B,rulerSpan:[C,B]},'ruler',950,null,'','Em nối cạnh góc vuông C B dài 8 xăng-ti-mét.'),
   step('Kiểm tra và ký hiệu góc vuông tại đỉnh C','Đặt ê-ke kiểm tra ∠ACB = 90° và vẽ ký hiệu góc vuông tại C.','Đỉnh C là đỉnh góc vuông, đối diện với cạnh huyền AB.',{type:'rightAngle',vertex:C,u:unitVector(C,A),v:unitVector(C,B),size:16,focusPoints:[C]},'setsquare',1000,{kind:'setsquare',at:C,along:[A[0]-C[0],A[1]-C[1]],side:-1},'','Em đánh dấu ký hiệu góc vuông tại đỉnh C.'),
   step('Áp một cạnh góc vuông của ê-ke trùng cạnh huyền AB','Đặt một cạnh góc vuông của ê-ke nằm sát trên cạnh huyền AB ở bên trái.','Tuyệt đối không áp cạnh huyền của ê-ke lên AB.',{type:'setSquarePlace',at:[A[0]+75,A[1]],along:vector,side:-1,focusPoints:[A,B]},'setsquare',1200,{kind:'setsquare',at:[A[0]+75,A[1]],along:vector,side:-1},'','Em áp một cạnh góc vuông của ê ke trùng khít lên cạnh huyền A B.'),
   step('Trượt ê-ke dọc theo AB tới khi cạnh vuông góc đi qua đỉnh C','Trượt nhẹ ê-ke dọc cạnh huyền AB cho đến khi cạnh góc vuông thẳng đứng chạm đúng đỉnh C.','Cạnh đáy của ê-ke vẫn phải ép sát AB trong suốt lúc trượt.',{type:'setSquareSlide',from:[A[0]+75,A[1]],to:H,along:vector,guide:[[A[0]+75,A[1]],H],side:-1,focusPoints:[C,H]},'setsquare',1450,{kind:'setsquare',at:H,along:vector,side:-1},'','Em trượt ê ke dọc theo A B cho đến khi cạnh góc vuông còn lại đi đúng qua đỉnh C.'),
   step('Kẻ đường cao CH từ đỉnh C xuống cạnh huyền AB','Giữ chắc ê-ke, kéo bút chì từ đỉnh C xuống gặp cạnh huyền AB tại H.','Dừng nét bút đúng trên cạnh huyền AB.',{type:'line',a:C,b:H,result:true,withSetSquare:true,along:[0,-180],focusPoints:[C,H]},'setsquare',1300,{kind:'setsquare',at:H,along:vector,side:-1},'','Giữ chắc ê ke, em kẻ đường cao C H vuông góc xuống cạnh huyền A B.'),
   step('Chấm chân đường cao H và ký hiệu góc vuông tại H','Chấm điểm H trên AB và vẽ ký hiệu góc vuông tại H.','CH tạo thành hai tam giác vuông nhỏ ACH và CBH cùng đồng dạng với tam giác ABC.',{type:'point',p:H,name:'H',dx:0,dy:26,smoothTouch:true,focusPoints:[H]},'pencil',850,null,'','Em chấm chân đường cao H trên cạnh huyền A B.'),
   step('Đánh dấu góc vuông tại chân đường cao H','Vẽ ký hiệu góc vuông cho ∠CHB = 90°.','CH ⊥ AB tại H.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,-1],size:16,focusPoints:[H]},'pencil',900,null,'','Em vẽ ký hiệu góc vuông tại chân đường cao H.'),
   step('Kiểm tra và kết luận',`CH ⊥ AB tại H ∈ AB (CH = ${chCm.toFixed(1).replace('.',',')} cm); đường cao ứng với cạnh huyền chia ΔABC thành hai tam giác vuông đồng dạng với ΔABC.`,'Trong Toán 8: ΔACH ∽ ΔABC và ΔCBH ∽ ΔABC (cùng có một góc nhọn chung).',{type:'finishSummary',highlightSegments:[{a:C,b:H}],highlightRightAngle:{vertex:H,u:[1,0],v:[0,-1],size:16},conclusion:`CH ⊥ AB tại H (CH = ${chCm.toFixed(1).replace('.',',')} cm)`,items:['∠ACB = 90°','CH ⊥ AB tại H ∈ AB','ΔACH ∽ ΔABC ∽ ΔCBH']},'none',1300,null,'Đạt nếu ∠ACB = 90°, CH ⊥ AB và H nằm trên đoạn AB.','Hoàn thành dựng đường cao C H từ đỉnh góc vuông C xuống cạnh huyền A B.')
  ]
 };
}

/**
 * H8-28 – Minh họa hai hình chiếu trên cạnh huyền (Dạng bổ trợ Web – Mở rộng cho Toán 8).
 * Lưu ý phạm vi chương trình: Chỉ dừng ở khái niệm hình chiếu AH, HB, đo độ dài và quan hệ đồng dạng Toán 8;
 * KHÔNG tự ý đưa các công thức hệ thức lượng thuộc chương trình lớp cao hơn khi chưa được giáo viên duyệt.
 */
export function createH828HypotenuseProjectionsLesson(){
 const A=[230,425],B=[730,425],C=[410,185];
 const H=projectToLine(C,A,B); // [410, 425]
 const vector=[B[0]-A[0],B[1]-A[1]];
 const ahCm=dist(A,H)/SVG_UNITS_PER_CM; // 3.6 cm
 const hbCm=dist(H,B)/SVG_UNITS_PER_CM; // 6.4 cm
 const abCm=dist(A,B)/SVG_UNITS_PER_CM; // 10 cm
 const chCm=dist(C,H)/SVG_UNITS_PER_CM; // 4.8 cm
 const rightC=Math.abs(dot2(unitVector(C,A),unitVector(C,B)))<1e-8;
 const perpCH=Math.abs(dot2(unitVector(C,H),unitVector(A,B)))<1e-8;
 const sumProjections=Math.abs((ahCm+hbCm)-abCm)<1e-8;
 const simACH=Math.abs(angleBetweenRaysDeg(A,C,H)-angleBetweenRaysDeg(A,C,B))<1e-6;
 const proof={ahCm,hbCm,abCm,chCm,rightC,perpCH,sumProjections,simACH,verified:rightC&&perpCH&&sumProjections&&simACH};
 const checkItems=[
  'CH ⊥ AB tại H nên H là hình chiếu vuông góc của đỉnh C trên cạnh huyền AB.',
  `Đoạn AH = ${ahCm.toFixed(1).replace('.',',')} cm là hình chiếu của cạnh góc vuông AC (6 cm) trên AB.`,
  `Đoạn HB = ${hbCm.toFixed(1).replace('.',',')} cm là hình chiếu của cạnh góc vuông BC (8 cm) trên AB; AH + HB = ${abCm} cm = AB.`
 ];
 return {
  id:'H8-28',grade:8,chapter:CH9,template:'v4',sourceType:'Web – Mở rộng',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ và đo hai đoạn hình chiếu trên cạnh huyền của tam giác vuông',sidebarTitle:'Hai đoạn hình chiếu trên cạnh huyền',
  subtitle:'Hạ đường cao CH ⊥ AB, xác định hình chiếu AH của AC và hình chiếu HB của BC trên cạnh huyền AB (bổ trợ Toán 8)',
  problem:'Cho tam giác ABC vuông tại C (AC = 6 cm, BC = 8 cm, AB = 10 cm). Hạ đường cao CH xuống cạnh huyền AB, đánh dấu và đo hai đoạn hình chiếu AH, HB trên cạnh huyền để quan sát mối liên hệ đồng dạng.',
  parameters:{acCm:6,bcCm:8,abCm:10,ahCm,hbCm},tools:['Thước thẳng','Ê-ke','Bút chì'],
  source:'Bổ trợ trực quan cho Chương IX – Bài 36 (trang 96–101, Toán 8 Tập 2 KNTT): Các trường hợp đồng dạng của hai tam giác vuông',
  sourceNote:'Dạng bổ trợ Web – Mở rộng: Chỉ giới thiệu hình chiếu AH, HB, đo đạc thực nghiệm và tam giác vuông đồng dạng thuộc Toán 8; KHÔNG đưa các công thức hệ thức lượng của lớp trên khi chưa có phê duyệt của giáo viên.',
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,H},proof,validation:proof,measure:{ah:ahCm,hb:hbCm,ab:abCm,ch:chCm},
  steps:[
   step('Dựng cạnh huyền AB = 10 cm','Em kẻ cạnh huyền AB = 10 cm nằm ngang ở phía dưới.','Cạnh huyền AB là đường thẳng nhận hình chiếu của hai cạnh góc vuông.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'','Em kẻ cạnh huyền A B dài 10 xăng-ti-mét.'),
   step('Ghi tên A, B, C và hoàn thành tam giác vuông ABC (vuông tại C)','Chấm A, B, C và nối hai cạnh góc vuông AC = 6 cm, BC = 8 cm.','Cạnh góc vuông AC nhỏ hơn cạnh góc vuông BC.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',650,null,'','Em đánh dấu các đỉnh A, B và đỉnh góc vuông C.'),
   step('Đánh dấu đỉnh B và đỉnh C','Ghi nhãn đỉnh B bên phải.','Tiếp tục chấm đỉnh C.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh B.'),
   step('Chấm đỉnh C phía trên','Ghi nhãn đỉnh C.','Nối AC và BC.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true},'pencil',550,null,'','Đánh dấu đỉnh C.'),
   step('Kẻ cạnh góc vuông AC = 6 cm','Nối A với C.','AC = 6 cm.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',850,null,'','Em nối cạnh góc vuông A C dài 6 xăng-ti-mét.'),
   step('Kẻ cạnh góc vuông BC = 8 cm và ký hiệu góc vuông C','Nối B với C hoàn thành tam giác vuông ABC.','BC = 8 cm.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',850,null,'','Em nối cạnh góc vuông B C dài 8 xăng-ti-mét.'),
   step('Đánh dấu góc vuông tại C','Vẽ ký hiệu góc vuông tại đỉnh C.','Chuẩn bị hạ đường cao CH.',{type:'rightAngle',vertex:C,u:unitVector(C,A),v:unitVector(C,B),size:16},'pencil',750,null,'','Đánh dấu góc vuông tại C.'),
   step('Dùng ê-ke hạ đường cao CH vuông góc xuống cạnh huyền AB','Đặt ê-ke vuông góc với AB đi qua C và kẻ đường cao CH cắt AB tại H.','Điểm H là chân đường vuông góc hạ từ C xuống AB.',{type:'line',a:C,b:H,rulerSpan:[C,H],aux:false,color:'#0c7866',width:3.2,focusPoints:[C,H]},'setsquare',1200,{kind:'setsquare',at:H,along:vector,side:-1},'','Đặt ê ke vuông góc với A B, em hạ đường cao C H xuống cạnh huyền tại điểm H.'),
   step('Chấm điểm H và đánh dấu góc vuông tại H','Ghi tên chân đường cao H và ký hiệu góc vuông tại H.','Vì A ∈ AB và CH ⊥ AB tại H nên đoạn AH là hình chiếu của AC trên AB.',{type:'point',p:H,name:'H',dx:0,dy:24,smoothTouch:true,focusPoints:[H]},'pencil',800,null,'','Em chấm chân đường cao H trên cạnh huyền A B.'),
   step('Ký hiệu góc vuông tại H','Vẽ ký hiệu góc vuông tại H.','Bây giờ ta làm nổi bật từng đoạn hình chiếu trên AB.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,-1],size:15},'pencil',750,null,'','Vẽ ký hiệu góc vuông tại H.'),
   step('Tô nổi bật đoạn hình chiếu thứ nhất AH của cạnh AC','Tô màu cam đậm cho đoạn thẳng AH: đây là hình chiếu của cạnh góc vuông AC (6 cm) trên cạnh huyền AB.','Điểm A nằm sẵn trên AB, điểm C chiếu vuông góc xuống H ⇒ hình chiếu của AC là AH.',{type:'line',a:A,b:H,rulerSpan:[A,H],color:'#d97706',width:5,focusPoints:[A,H]},'ruler',1150,null,'','Đoạn thẳng A H màu cam chính là hình chiếu của cạnh góc vuông A C trên cạnh huyền A B.'),
   step('Tô nổi bật đoạn hình chiếu thứ hai HB của cạnh BC','Tô màu xanh ngọc cho đoạn thẳng HB: đây là hình chiếu của cạnh góc vuông BC (8 cm) trên cạnh huyền AB.','Cạnh góc vuông lớn hơn (BC > AC) có hình chiếu lớn hơn (HB > AH).',{type:'line',a:H,b:B,rulerSpan:[H,B],result:true,focusPoints:[H,B]},'ruler',1150,null,'','Đoạn thẳng H B màu xanh ngọc là hình chiếu của cạnh góc vuông B C trên cạnh huyền A B.'),
   step('Đo độ dài AH và HB bằng thước thẳng','Đặt thước dọc theo cạnh huyền AB, đọc được AH = 3,6 cm và HB = 6,4 cm (tổng 3,6 + 6,4 = 10 cm = AB).','Quan sát thêm trong Toán 8: ΔACH ∽ ΔABC và ΔCBH ∽ ΔABC nên các tỉ số cạnh tương ứng bằng nhau.',{type:'rulerMarkFocus',a:A,b:B,marks:[{cm:0,label:'A (0)'},{cm:ahCm,label:'H (3,6 cm)'},{cm:abCm,label:'B (10 cm)'}],sweepToCm:ahCm,focusPoints:[A,H,B]},'ruler',1300,null,'','Đặt thước đo trên cạnh huyền A B, ta đọc được A H bằng 3 phẩy 6 xăng-ti-mét và H B bằng 6 phẩy 4 xăng-ti-mét.'),
   step('Nhận xét trực quan và kết luận (trong phạm vi Toán 8)',`AH = 3,6 cm (hình chiếu của AC = 6 cm), HB = 6,4 cm (hình chiếu của BC = 8 cm), AH + HB = 10 cm = AB; đồng thời ΔACH ∽ ΔABC ∽ ΔCBH.`,'Ở Toán 8 ta nắm vững cách xác định hai hình chiếu AH, HB và các cặp tam giác vuông đồng dạng.',{type:'finishSummary',dimensionCallouts:[{a:A,b:H,text:'AH = 3,6 cm',offsetY:38},{a:H,b:B,text:'HB = 6,4 cm',offsetY:38}],conclusion:'Hai hình chiếu trên cạnh huyền: AH = 3,6 cm, HB = 6,4 cm (AH + HB = AB)',items:['AH: hình chiếu của AC','HB: hình chiếu của BC','ΔACH ∽ ΔABC ∽ ΔCBH']},'none',1350,null,'Đạt nếu CH ⊥ AB, phân biệt rõ hai hình chiếu AH, HB và AH + HB = AB.','Hoàn thành xác định và đo hai đoạn hình chiếu A H và H B trên cạnh huyền của tam giác vuông.')
  ]
 };
}

export function createBatch7Lessons(){
 return [
  createH825HomothetyScaleLesson(),
  createH826PythagorasSquaresLesson(),
  createH827RightTriangleAltitudeLesson(),
  createH828HypotenuseProjectionsLesson()
 ];
}
