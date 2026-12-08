import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 unitVector,
 projectToLine,
 perpendicularFrame,
 angleBetweenRaysDeg,
 checkTriangleInequality,
 triangleFromSSS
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

const CH9='Chương IX · Quan hệ giữa các yếu tố trong tam giác';
const SRC_B31='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 31: Quan hệ giữa góc và cạnh đối diện trong một tam giác';
const SRC_B32='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 32: Quan hệ giữa đường vuông góc và đường xiên';
const SRC_B33='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 33: Quan hệ giữa ba cạnh của một tam giác';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 7 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):String(v).replace('.',',');

/** H7-22 – Xác định góc và cạnh đối diện trong tam giác. */
export function createH722AngleOppositeSideLesson(){
 const A=[280,430],B=[680,430],C=[410,175];
 const ab=dist(A,B)/SVG_UNITS_PER_CM,bc=dist(B,C)/SVG_UNITS_PER_CM,ac=dist(A,C)/SVG_UNITS_PER_CM;
 const angA=angleBetweenRaysDeg(A,B,C),angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,A,B);
 // Kiểm tra quan hệ: góc lớn hơn đối diện cạnh lớn hơn
 const pairs=[
  {angle:angA,side:bc,name:'A',opp:'BC'},
  {angle:angB,side:ac,name:'B',opp:'AC'},
  {angle:angC,side:ab,name:'C',opp:'AB'}
 ];
 const byAngle=[...pairs].sort((p,q)=>p.angle-q.angle).map(p=>p.name);
 const bySide=[...pairs].sort((p,q)=>p.side-q.side).map(p=>p.name);
 const orderMatches=byAngle.join(',')===bySide.join(',');
 const proof={ab,bc,ac,angA,angB,angC,orderMatches,verified:orderMatches&&Math.abs(angA+angB+angC-180)<1e-4};
 const checkItems=[
  `Đối diện góc A (≈ ${angA.toFixed(0)}°) là cạnh BC (≈ ${bc.toFixed(1)} cm).`,
  `Đối diện góc B (≈ ${angB.toFixed(0)}°) là cạnh AC (≈ ${ac.toFixed(1)} cm).`,
  `Đối diện góc C (≈ ${angC.toFixed(0)}°) là cạnh AB (= ${ab.toFixed(1)} cm) — góc lớn nhất đối diện cạnh lớn nhất.`
 ];
 return {
  id:'H7-22',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác và xác định góc – cạnh đối diện',sidebarTitle:'Góc và cạnh đối diện trong tam giác',
  subtitle:'Lần lượt làm nổi bật từng góc và cạnh đối diện tương ứng để so sánh số đo và độ dài',
  problem:'Vẽ tam giác ABC (AB = 8 cm, AC ≈ 5,7 cm, BC ≈ 7,4 cm). Xác định từng cặp góc – cạnh đối diện và đối chiếu thứ tự lớn nhỏ.',
  tools:['Thước thẳng','Bút chì'],source:SRC_B31,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,ab,bc,ac,angA,angB,angC},proof,measure:{ab,bc,ac,angA,angB,angC},
  steps:[
   step('Chấm ba đỉnh A, B, C','Em chấm ba điểm không thẳng hàng A, B và C.','Đỉnh C không nằm trên đường thẳng AB.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A ở góc trái dưới.'),
   step('Chấm đỉnh B và đỉnh C','Em chấm tiếp đỉnh B ở bên phải.','Đoạn AB dài 8 xăng-ti-mét.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh B ở bên phải.'),
   step('Chấm đỉnh C phía trên','Em chấm đỉnh C lệch về bên trái phía trên để ba cạnh có độ dài khác nhau rõ rệt.','Ba cạnh khác nhau giúp so sánh rõ quan hệ góc và cạnh đối diện.',{type:'point',p:C,name:'C',dx:-4,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh C ở phía trên.'),
   step('Kẻ ba cạnh AB, BC, CA','Em dùng thước nối A với B tạo cạnh AB.','Cạnh AB đối diện với góc C.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1100,null,'','Em dùng thước nối A với B.'),
   step('Kẻ cạnh BC','Em nối B với C tạo cạnh BC.','Cạnh BC đối diện với góc A.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',1100,null,'','Em nối B với C.'),
   step('Kẻ cạnh CA','Em nối C với A để khép kín tam giác ABC.','Cạnh AC đối diện với góc B.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',1100,null,'','Em nối C với A để khép kín tam giác A B C.'),
   step('Nhận diện góc B và cạnh đối diện AC',`Góc nhỏ nhất là ∠B ≈ ${angB.toFixed(0)}°, nằm đối diện với cạnh ngắn nhất AC ≈ ${ac.toFixed(1)} cm.`,'Không nhầm cạnh kề BA, BC với cạnh đối diện AC.',{type:'angleMark',vertex:B,radius:46,start:Math.PI,end:Math.PI+angleBetweenRaysDeg(B,A,C)*Math.PI/180,tickCount:1,focusPoints:[B,lerp(A,C,.5)]},'pencil',1250,null,'',`Góc nhỏ nhất là góc B khoảng ${angB.toFixed(0)} độ, đối diện với cạnh ngắn nhất A C.`),
   step('Nhận diện góc A và cạnh đối diện BC',`Góc trung bình là ∠A ≈ ${angA.toFixed(0)}°, nằm đối diện với cạnh BC ≈ ${bc.toFixed(1)} cm.`,'Cạnh đối diện với đỉnh A là cạnh nối hai đỉnh còn lại B và C.',{type:'angleMark',vertex:A,radius:46,start:angle(A,C),end:0,tickCount:2,focusPoints:[A,lerp(B,C,.5)]},'pencil',1250,null,'',`Góc A khoảng ${angA.toFixed(0)} độ, đối diện với cạnh B C.`),
   step('Nhận diện góc lớn nhất C và cạnh đối diện AB',`Góc lớn nhất là ∠C ≈ ${angC.toFixed(0)}°, nằm đối diện với cạnh dài nhất AB = ${ab.toFixed(1)} cm.`,'Trong một tam giác, góc đối diện với cạnh lớn hơn thì lớn hơn.',{type:'angleMark',vertex:C,radius:44,start:angle(C,B),end:angle(C,A),tickCount:3,focusPoints:[C,lerp(A,B,.5)]},'pencil',1250,null,'',`Góc lớn nhất là góc C khoảng ${angC.toFixed(0)} độ, đối diện với cạnh dài nhất A B.`),
   step('Kiểm tra và kết luận',`Vì AC < BC < AB nên ∠B < ∠A < ∠C. Góc lớn hơn đối diện với cạnh lớn hơn.`,'Luôn xác định đúng cạnh đối diện của mỗi đỉnh trước khi so sánh.',{type:'finishSummary',vertex:C,conclusion:'Góc lớn hơn đối diện với cạnh lớn hơn (∠B < ∠A < ∠C)',dimensionCallouts:[{a:A,b:B,text:`AB = ${ab.toFixed(1)} cm`,offsetY:38}],items:[`AC ≈ ${ac.toFixed(1)} ↔ ∠B ≈ ${angB.toFixed(0)}°`,`BC ≈ ${bc.toFixed(1)} ↔ ∠A ≈ ${angA.toFixed(0)}°`,`AB = ${ab.toFixed(1)} ↔ ∠C ≈ ${angC.toFixed(0)}°`]},'none',1350,null,'Đạt nếu thứ tự ba cạnh khớp thứ tự ba góc đối diện.',`Vì A C nhỏ hơn B C nhỏ hơn A B nên góc B nhỏ hơn góc A nhỏ hơn góc C. Trong một tam giác, góc lớn hơn đối diện với cạnh lớn hơn.`)
  ]
 };
}

/** H7-23 – Dựng đường vuông góc qua điểm H thuộc đường thẳng d bằng ê-ke. */
export function createH723PerpendicularOnLineLesson({dA=[180,410],dB=[780,410],tH=.5}={}){
 const H=lerp(dA,dB,tH);
 const u=unitVector(dA,dB);
 const n=[-u[1],u[0]]; // downward if horizontal, so -n goes up
 const up=[-n[0],-n[1]];
 const top=[H[0]+up[0]*250,H[1]+up[1]*250],bot=[H[0]-up[0]*75,H[1]-up[1]*75];
 const startAt=lerp(dA,dB,.25);
 const along=[u[0]*240,u[1]*240];
 const dotP=dot2(u,unitVector(bot,top));
 const proof={dotP,perpendicular:Math.abs(dotP)<1e-8,hOnLine:dist(H,projectToLine(H,dA,dB))<1e-6,verified:Math.abs(dotP)<1e-8};
 const checkItems=['Điểm H thuộc đường thẳng d.','Đỉnh góc vuông của ê-ke đặt đúng tại H, một cạnh góc vuông trùng d.','Đường thẳng vừa kẻ vuông góc với d tại H (tích vô hướng = 0, góc 90°).'];
 return {
  id:'H7-23',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường vuông góc đi qua điểm thuộc đường thẳng',sidebarTitle:'Vẽ đường vuông góc qua điểm thuộc đường thẳng',
  subtitle:'Áp cạnh góc vuông ê-ke trùng d, trượt đến H và kẻ theo cạnh góc vuông còn lại',
  problem:'Cho đường thẳng d và điểm H thuộc d. Dùng thước thẳng và ê-ke dựng đường thẳng vuông góc với d tại H.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B32,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{dA,dB,H,top,bot},proof,measure:{dotP},
  steps:[
   step('Đặt thước vẽ đường thẳng d','Em đặt thước thẳng nằm ngang trên trang giấy để kẻ đường thẳng d.','Đặt thước đủ dài về cả hai phía.',{type:'rulerPlace',fromOrigin:[dA[0],dA[1]+90],fromAngle:.08,a:dA,b:dB,length:dist(dA,dB),focusPoints:[dA,dB]},'ruler',1050,{kind:'ruler',a:dA,b:dB},'','Em đặt thước thẳng nằm ngang để kẻ đường thẳng d.'),
   step('Kẻ đường thẳng d','Em dùng thước thẳng kẻ đường thẳng d nằm ngang trên giấy.','Đặt thước thật thẳng và chắc tay.',{type:'line',a:dA,b:dB,rulerSpan:[dA,dB],lineLabel:{p:dB,text:'d',dx:16,dy:6}},'ruler',1250,null,'','Em dùng thước thẳng kẻ đường thẳng d nằm ngang.'),
   step('Chấm điểm H thuộc đường thẳng d','Em chấm một điểm H nằm đúng trên đường thẳng d.','Điểm H phải nằm ngay trên đường thẳng d.',{type:'point',p:H,name:'H',dx:-20,dy:26,smoothTouch:true,focusPoints:[H]},'pencil',900,null,'','Em chấm một điểm H nằm trên đường thẳng d.'),
   step('Áp cạnh góc vuông ê-ke trùng d','Em đặt một cạnh góc vuông của ê-ke áp sát vào đường thẳng d.','Tuyệt đối không dùng cạnh huyền ê-ke để dựng đường vuông góc.',{type:'setSquarePlace',at:startAt,along,side:-1,focusPoints:[startAt]},'setsquare',1250,{kind:'setsquare',at:startAt,along,side:-1},'','Em đặt một cạnh góc vuông của ê ke áp sát vào đường thẳng d.'),
   step('Trượt ê-ke đến đúng điểm H','Giữ cạnh góc vuông sát đường thẳng d, em trượt ê-ke cho đỉnh góc vuông trùng đúng điểm H.','Không làm cạnh ê-ke bị kênh lệch khỏi d khi trượt.',{type:'setSquareSlide',from:startAt,to:H,along,guide:[dA,dB],side:-1,focusPoints:[H]},'setsquare',1450,{kind:'setsquare',at:H,along,side:-1},'','Em trượt ê ke dọc đường thẳng d cho đỉnh góc vuông trùng đúng điểm H.'),
   step('Kẻ tia vuông góc theo cạnh góc vuông ê-ke','Giữ chặt ê-ke tại H, em kẻ đường thẳng lên trên dọc theo cạnh góc vuông còn lại.','Kẻ sát cạnh góc vuông của ê-ke, đi đúng qua H.',{type:'line',a:H,b:top,rulerSpan:[H,top],result:true},'setsquare',1350,{kind:'setsquare',at:H,along,side:-1},'','Giữ chặt ê ke tại H, em kẻ đường vuông góc lên trên dọc theo cạnh góc vuông còn lại.'),
   step('Nhấc ê-ke ra khỏi bảng vẽ','Em nhấc ê-ke ra để kéo dài đường vuông góc qua H xuống phía dưới.','Giữ nguyên nét đã kẻ.',{type:'setSquareLift',at:H,toAt:[H[0]+105,H[1]-85],along,side:-1,focusPoints:[H]},'setsquare',950,null,'','Em nhấc ê ke ra khỏi bảng vẽ.'),
   step('Kéo dài đường vuông góc xuống dưới H','Đặt thước thẳng trùng nét vừa kẻ rồi kéo dài xuống phía dưới H để được đường thẳng hoàn chỉnh.','Đường thẳng phải thẳng liên tục qua H.',{type:'line',a:H,b:bot,rulerSpan:[top,bot],result:true,lineLabel:{p:top,text:'a',dx:16,dy:10}},'ruler',1200,null,'','Em dùng thước thẳng kéo dài đường vuông góc qua H xuống phía dưới.'),
   step('Đánh dấu góc vuông 90° tại H','Em vẽ ký hiệu góc vuông tại giao điểm H.','Ký hiệu góc vuông đặt sát tại H.',{type:'rightAngle',vertex:H,u,v:up,size:18,focusPoints:[H]},'pencil',1050,null,'','Em vẽ ký hiệu góc vuông chín mươi độ tại giao điểm H.'),
   step('Kiểm tra và kết luận','Đường thẳng a đi qua H và vuông góc với đường thẳng d (tích vô hướng bằng 0, góc 90°).','Kiểm tra lại bằng cách áp góc vuông ê-ke vào tại H.',{type:'finishSummary',vertex:H,highlightRightAngle:{vertex:H,u,v:up,size:18},conclusion:'Đường thẳng a ⊥ d tại điểm H (90°)',items:['H thuộc d','a ⊥ d tại H','Tích vô hướng u·v = 0']},'none',1300,null,'Đạt nếu a đi qua H và vuông góc với d.','Đường thẳng a đi qua H và vuông góc với đường thẳng d tại H.')
  ]
 };
}

/** H7-24 – Hạ đường vuông góc từ điểm A ngoài đường thẳng d (tính chân H bằng phép chiếu). */
export function createH724DropPerpendicularLesson({dA=[180,425],dB=[780,425],A=[495,185]}={}){
 const f=perpendicularFrame(A,dA,dB);
 if(f.altitude<=12)throw new Error('H7-24: Điểm A phải nằm ngoài đường thẳng d.');
 const H=f.foot;
 const startAt=lerp(dA,dB,.22);
 const along=[f.unit[0]*240,f.unit[1]*240];
 const dotP=dot2(f.unit,unitVector(H,A));
 const proof={altitude:f.altitude,dotP,perpendicular:Math.abs(dotP)<1e-8,verified:Math.abs(dotP)<1e-8&&f.altitude>12};
 const checkItems=['Điểm A nằm ngoài đường thẳng d.','Chân đường vuông góc H là hình chiếu vuông góc của A lên d.','Đoạn AH vuông góc với d tại H (∠AHd = 90°, tích vô hướng = 0).'];
 return {
  id:'H7-24',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Hạ đường vuông góc từ điểm ngoài đường thẳng',sidebarTitle:'Hạ đường vuông góc từ điểm ngoài đường thẳng',
  subtitle:'Trượt ê-ke dọc d đến khi cạnh góc vuông còn lại đi qua A, kẻ AH và đánh dấu chân H',
  problem:'Cho đường thẳng d và điểm A nằm ngoài d. Dùng ê-ke hạ đường vuông góc AH từ A xuống d và đánh dấu chân đường vuông góc H.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B32,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{dA,dB,A,H,altitude:f.altitude},proof,measure:{altitude:f.altitude,dotP},
  steps:[
   step('Đặt thước vẽ đường thẳng d','Em đặt thước thẳng nằm ngang để kẻ đường thẳng d.','Giữ thước chắc tay trên mặt giấy.',{type:'rulerPlace',fromOrigin:[dA[0],dA[1]+90],fromAngle:.08,a:dA,b:dB,length:dist(dA,dB),focusPoints:[dA,dB]},'ruler',1050,{kind:'ruler',a:dA,b:dB},'','Em đặt thước thẳng nằm ngang để kẻ đường thẳng d.'),
   step('Kẻ đường thẳng d','Em dùng thước thẳng kẻ đường thẳng d nằm ngang.','Giữ thước cố định khi kẻ.',{type:'line',a:dA,b:dB,rulerSpan:[dA,dB],lineLabel:{p:dB,text:'d',dx:16,dy:6}},'ruler',1200,null,'','Em dùng thước thẳng kẻ đường thẳng d nằm ngang.'),
   step('Chấm điểm A nằm ngoài d','Em chấm điểm A phía trên, không nằm trên đường thẳng d.','A cách đường thẳng d một khoảng rõ ràng.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true,focusPoints:[A]},'pencil',900,null,'','Em chấm điểm A nằm ngoài đường thẳng d.'),
   step('Áp cạnh góc vuông ê-ke trùng d','Em đặt một cạnh góc vuông của ê-ke trùng khít đường thẳng d.','Không dùng cạnh huyền ê-ke.',{type:'setSquarePlace',at:startAt,along,side:f.side,focusPoints:[startAt]},'setsquare',1250,{kind:'setsquare',at:startAt,along,side:f.side},'','Em đặt một cạnh góc vuông của ê ke trùng khít đường thẳng d.'),
   step('Trượt ê-ke đến khi cạnh vuông góc đi qua A','Giữ cạnh dưới sát đường d, em trượt ê-ke đến khi cạnh góc vuông kia đi qua đúng điểm A.','Đỉnh góc vuông của ê-ke lúc này dừng tại chính chân đường vuông góc H.',{type:'setSquareSlide',from:startAt,to:H,along,guide:[dA,dB],side:f.side,focusPoints:[A,H]},'setsquare',1550,{kind:'setsquare',at:H,along,side:f.side},'','Em trượt ê ke dọc đường thẳng d cho đến khi cạnh góc vuông còn lại đi qua đúng điểm A.'),
   step('Kẻ đoạn vuông góc AH','Giữ chặt ê-ke, em dùng bút chì kẻ từ A xuống đến đường thẳng d dọc theo cạnh góc vuông.','Dừng nét đúng tại đường thẳng d.',{type:'line',a:A,b:H,rulerSpan:[A,H],result:true},'setsquare',1350,{kind:'setsquare',at:H,along,side:f.side},'','Giữ chặt ê ke, em kẻ đoạn thẳng vuông góc từ A xuống đường thẳng d.'),
   step('Nhấc ê-ke ra khỏi bảng vẽ','Em nhấc ê-ke ra để đánh dấu chân đường vuông góc H.','Quan sát rõ giao điểm trên d.',{type:'setSquareLift',at:H,toAt:[H[0]+105,H[1]-85],along,side:f.side,focusPoints:[H]},'setsquare',950,null,'','Em nhấc ê ke ra khỏi bảng vẽ.'),
   step('Đánh dấu chân đường vuông góc H','Em chấm giao điểm trên đường thẳng d và gọi là H.','H gọi là chân đường vuông góc (hay hình chiếu vuông góc) của A trên d.',{type:'point',p:H,name:'H',dx:0,dy:28,smoothTouch:true,focusPoints:[H]},'pencil',900,null,'','Em chấm chân đường vuông góc trên đường thẳng d và gọi là H.'),
   step('Đánh dấu góc vuông tại H','Em vẽ ký hiệu góc vuông 90° tại chân H.','Ký hiệu góc vuông đặt đúng giữa AH và d.',{type:'rightAngle',vertex:H,u:f.unit,v:f.normal,size:18,focusPoints:[H]},'pencil',1050,null,'','Em vẽ ký hiệu góc vuông tại chân H.'),
   step('Kiểm tra và kết luận','Đoạn thẳng AH vuông góc với đường thẳng d tại H (tích vô hướng bằng 0).','AH là khoảng cách ngắn nhất từ điểm A đến đường thẳng d.',{type:'finishSummary',vertex:H,highlightRightAngle:{vertex:H,u:f.unit,v:f.normal,size:18},conclusion:'AH ⊥ d tại chân đường vuông góc H',items:['A ngoài d, H ∈ d','AH ⊥ d (u·v = 0)',`AH = ${(f.altitude/SVG_UNITS_PER_CM).toFixed(1)} cm`]},'none',1300,null,'Đạt nếu H là hình chiếu vuông góc của A trên d và AH ⊥ d.','Đoạn thẳng A H vuông góc với đường thẳng d tại chân đường vuông góc H.')
  ]
 };
}

/** H7-25 – Vẽ đường xiên và hình chiếu vuông góc trên một đường thẳng. */
export function createH725ObliqueProjectionLesson(){
 const dA=[180,425],dB=[780,425],A=[390,195];
 const f=perpendicularFrame(A,dA,dB);
 const H=f.foot,B=[630,425];
 const ah=dist(A,H),ab=dist(A,B),bh=dist(B,H);
 const dotP=dot2(f.unit,unitVector(H,A));
 const proof={
  ah:ah/SVG_UNITS_PER_CM,ab:ab/SVG_UNITS_PER_CM,bh:bh/SVG_UNITS_PER_CM,
  shorterPerp:ah<ab,perpendicular:Math.abs(dotP)<1e-8,
  verified:ah<ab&&Math.abs(dotP)<1e-8&&Math.abs(ah*ah+bh*bh-ab*ab)<1e-4
 };
 const checkItems=[
  `Đường vuông góc AH = ${(ah/SVG_UNITS_PER_CM).toFixed(1)} cm vuông góc với d tại H.`,
  `Đường xiên AB ≈ ${(ab/SVG_UNITS_PER_CM).toFixed(1)} cm (luôn dài hơn đường vuông góc: AH < AB).`,
  `Đoạn BH = ${(bh/SVG_UNITS_PER_CM).toFixed(1)} cm nằm trên d là hình chiếu của đường xiên AB lên d.`
 ];
 return {
  id:'H7-25',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường xiên và hình chiếu vuông góc trên một đường thẳng',sidebarTitle:'Đường xiên và hình chiếu vuông góc',
  subtitle:'Hạ đường vuông góc AH, chọn điểm B khác H trên d, kẻ đường xiên AB và làm nổi bật hình chiếu BH',
  problem:'Cho đường thẳng d và điểm A ngoài d. Hạ đường vuông góc AH, lấy điểm B ≠ H trên d, kẻ đường xiên AB và xác định hình chiếu BH.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B32,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{dA,dB,A,H,B},proof,measure:{ah:proof.ah,ab:proof.ab,bh:proof.bh},
  steps:[
   step('Kẻ đường thẳng d và chấm A ngoài d','Em kẻ đường thẳng d nằm ngang rồi chấm điểm A phía trên ngoài d.','A không nằm trên đường thẳng d.',{type:'line',a:dA,b:dB,rulerSpan:[dA,dB],lineLabel:{p:dB,text:'d',dx:16,dy:6}},'ruler',1100,null,'','Em kẻ đường thẳng d nằm ngang.'),
   step('Chấm điểm A ngoài đường thẳng d','Em chấm điểm A phía trên đường thẳng d.','Giữ đủ khoảng trống bên phải để vẽ đường xiên AB.',{type:'point',p:A,name:'A',dx:-16,dy:-12,smoothTouch:true},'pencil',850,null,'','Em chấm điểm A nằm ngoài đường thẳng d.'),
   step('Trượt ê-ke đến chân vuông góc H','Em áp cạnh góc vuông ê-ke trùng d và trượt cho cạnh vuông góc kia đi qua A.','Không dùng cạnh huyền ê-ke.',{type:'setSquareSlide',from:[230,425],to:H,along:[240,0],guide:[dA,dB],side:-1,focusPoints:[A,H]},'setsquare',1400,{kind:'setsquare',at:H,along:[240,0],side:-1},'','Em trượt ê ke dọc đường thẳng d đến khi cạnh góc vuông còn lại đi qua điểm A.'),
   step('Kẻ đường vuông góc AH','Em kẻ đoạn vuông góc AH từ A xuống d theo cạnh ê-ke.','AH là đường vuông góc kẻ từ A đến d.',{type:'line',a:A,b:H,rulerSpan:[A,H],result:true},'setsquare',1250,null,'','Em kẻ đoạn vuông góc A H từ A xuống đường thẳng d.'),
   step('Đánh dấu chân H và góc vuông','Em chấm giao điểm H trên d và đánh dấu góc vuông tại H.','H là hình chiếu của điểm A trên d.',{type:'point',p:H,name:'H',dx:-16,dy:26,smoothTouch:true},'pencil',850,null,'','Em chấm chân đường vuông góc H trên đường thẳng d.'),
   step('Đánh dấu góc vuông tại H','Em vẽ ký hiệu góc vuông tại H.','Góc AHB bằng 90 độ.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,-1],size:18,focusPoints:[H]},'pencil',950,null,'','Em vẽ ký hiệu góc vuông tại H.'),
   step('Chọn điểm B khác H trên d','Em chấm một điểm B nằm trên đường thẳng d và khác H (về bên phải H).','B phải khác H thì AB mới là đường xiên.',{type:'point',p:B,name:'B',dx:16,dy:26,smoothTouch:true,focusPoints:[B]},'pencil',900,null,'','Em chấm một điểm B khác H nằm trên đường thẳng d.'),
   step('Kẻ đường xiên AB','Em đặt thước nối A với B tạo thành đường xiên AB.','Đoạn nối A với B (B ≠ H) gọi là đường xiên.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1300,null,'','Em đặt thước nối A với B tạo thành đường xiên A B.'),
   step('Làm nổi bật hình chiếu BH','Đoạn thẳng HB nằm trên d chính là hình chiếu của đường xiên AB lên đường thẳng d.','Không nhầm đường vuông góc AH với hình chiếu BH.',{type:'highlight',p:lerp(H,B,.5),label:'Hình chiếu BH',focusPoints:[H,B]},'none',1200,null,'','Đoạn thẳng B H nằm trên đường thẳng d chính là hình chiếu của đường xiên A B.'),
   step('Kiểm tra và kết luận',`Đường vuông góc AH (${proof.ah.toFixed(1)} cm) luôn ngắn hơn đường xiên AB (≈ ${proof.ab.toFixed(1)} cm); BH là hình chiếu của AB lên d.`,'Đường vuông góc luôn là đường ngắn nhất trong các đường nối từ A đến d.',{type:'finishSummary',vertex:H,highlightSegments:[{a:H,b:B}],highlightRightAngle:{vertex:H,u:[1,0],v:[0,-1],size:18},conclusion:'AH ⊥ d, AB là đường xiên, BH là hình chiếu (AH < AB)',items:[`AH = ${proof.ah.toFixed(1)} cm`,`AB ≈ ${proof.ab.toFixed(1)} cm (AH < AB)`,`Hình chiếu BH = ${proof.bh.toFixed(1)} cm`]},'none',1350,null,'Đạt nếu AH ⊥ d, B ≠ H trên d và AH < AB.',`Đoạn A H là đường vuông góc, A B là đường xiên và B H là hình chiếu. Ta luôn có đường vuông góc A H ngắn hơn đường xiên A B.`)
  ]
 };
}

/** H7-26 – Vẽ tam giác thỏa mãn bất đẳng thức tam giác (và chặn dữ kiện sai). */
export function createH726TriangleInequalityLesson({abCm=6.5,acCm=5,bcCm=4}={}){
 const ineq=checkTriangleInequality(abCm,acCm,bcCm);
 if(!ineq.valid){
  throw new Error(`H7-26: Ba độ dài (${abCm}, ${acCm}, ${bcCm}) cm không thỏa bất đẳng thức tam giác (tổng hai cạnh phải lớn hơn cạnh còn lại). Không dựng hình giả.`);
 }
 const ab=abCm*SVG_UNITS_PER_CM,ac=acCm*SVG_UNITS_PER_CM,bc=bcCm*SVG_UNITS_PER_CM;
 const A=[305,430],B=[A[0]+ab,A[1]];
 const C=triangleFromSSS(A,B,ac,bc,-1);
 const angAC=angle(A,C),angBC=angle(B,C);
 const proof={
  ab:abCm,ac:acCm,bc:bcCm,
  sum1:acCm+bcCm>abCm,sum2:abCm+bcCm>acCm,sum3:abCm+acCm>bcCm,
  verified:Math.abs(dist(A,B)-ab)<1e-5&&Math.abs(dist(A,C)-ac)<1e-5&&Math.abs(dist(B,C)-bc)<1e-5&&ineq.valid
 };
 const checkItems=[
  `Kiểm tra bất đẳng thức tam giác: ${fmtCm(acCm)} + ${fmtCm(bcCm)} = ${fmtCm(acCm+bcCm)} > ${fmtCm(abCm)} (và |${fmtCm(acCm)} - ${fmtCm(bcCm)}| < ${fmtCm(abCm)}).`,
  'Vì thỏa bất đẳng thức tam giác nên hai cung tròn tâm A và tâm B cắt nhau tại hai điểm phân biệt.',
  `Tam giác ABC dựng được có AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm.`
 ];
 return {
  id:'H7-26',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác thỏa điều kiện bất đẳng thức tam giác',sidebarTitle:'Tam giác thỏa bất đẳng thức tam giác',
  subtitle:`Kiểm tra ${fmtCm(acCm)} + ${fmtCm(bcCm)} > ${fmtCm(abCm)} rồi dựng bằng giao hai cung tròn`,
  problem:`Cho ba đoạn thẳng có độ dài ${fmtCm(abCm)} cm, ${fmtCm(acCm)} cm và ${fmtCm(bcCm)} cm. Kiểm tra điều kiện bất đẳng thức tam giác rồi dựng tam giác ABC.`,
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B33,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,ab,ac,bc},proof,measure:{ab:abCm,ac:acCm,bc:bcCm},
  steps:[
   step('Kiểm tra bất đẳng thức tam giác',`Trước khi vẽ, ta kiểm tra: ${fmtCm(acCm)} + ${fmtCm(bcCm)} = ${fmtCm(acCm+bcCm)} > ${fmtCm(abCm)}. Bộ ba độ dài hợp lệ!`,'Nếu tổng hai cạnh nhỏ hơn hoặc bằng cạnh còn lại thì tuyệt đối không thể dựng được tam giác.',{type:'point',p:A,name:'A',dx:-20,dy:14,smoothTouch:true},'pencil',1100,null,'',`Trước khi vẽ, ta kiểm tra ${fmtCm(acCm)} cộng ${fmtCm(bcCm)} lớn hơn ${fmtCm(abCm)}, nên bộ ba cạnh thỏa mãn bất đẳng thức tam giác.`),
   step(`Vẽ cạnh dài nhất AB = ${fmtCm(abCm)} cm`,`Em chấm B và kẻ cạnh dài nhất AB = ${fmtCm(abCm)} cm.`,'Chọn cạnh dài nhất làm đáy giúp quan sát giao cung dễ nhất.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1300,null,'',`Em kẻ cạnh dài nhất A B dài ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu B','Em đặt tên đầu mút bên phải là B.','Hai cung sẽ có tổng bán kính lớn hơn AB.',{type:'point',p:B,name:'B',dx:20,dy:14,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đầu mút B.'),
   step(`Mở compa bán kính AC = ${fmtCm(acCm)} cm`,`Em đặt mũi kim tại A và mở compa rộng ${fmtCm(acCm)} cm.`,'Đo đúng độ dài cạnh thứ hai.',{type:'compassOpen',center:A,fromRadius:70,radius:ac,angle:angAC+.35,badge:`AC = ${fmtCm(acCm)} cm`,focusPoints:[A]},'compass',1250,{kind:'compass',center:A,radius:ac,angle:angAC+.35},'',`Em đặt mũi kim tại A và mở com pa rộng ${fmtCm(acCm)} xăng-ti-mét.`),
   step('Quay cung tròn tâm A','Giữ kim tại A, quay cung tròn phía trên cạnh AB.','Không để mũi kim trượt khỏi A.',{type:'arc',center:A,radius:ac,start:angAC+.35,end:angAC-.35,aux:true,focusPoints:[A]},'compass',1350,null,'','Giữ kim tại A, em quay cung tròn phía trên cạnh A B.'),
   step(`Đặt compa tại B mở bán kính BC = ${fmtCm(bcCm)} cm`,`Chuyển mũi kim sang B và mở bán kính BC = ${fmtCm(bcCm)} cm.`,'Nhờ AC + BC > AB nên cung này chắc chắn cắt cung tâm A.',{type:'compassOpen',center:B,fromRadius:ac,radius:bc,angle:angBC-.35,badge:`BC = ${fmtCm(bcCm)} cm`,focusPoints:[B]},'compass',1250,{kind:'compass',center:B,radius:bc,angle:angBC-.35},'',`Chuyển mũi kim sang B và mở bán kính B C bằng ${fmtCm(bcCm)} xăng-ti-mét.`),
   step('Quay cung tròn tâm B cắt cung A','Giữ kim tại B, quay cung tròn cắt cung đã vẽ từ A tại C.','Nếu không thỏa bất đẳng thức tam giác, hai cung sẽ rời nhau không cắt.',{type:'arc',center:B,radius:bc,start:angBC-.35,end:angBC+.35,aux:true,focusPoints:[C]},'compass',1350,null,'','Giữ kim tại B, quay cung tròn cắt cung đã vẽ từ A tại C.'),
   step('Chấm đỉnh C','Em chấm giao điểm của hai cung tròn và gọi là C.','Đỉnh C cách A đúng 5 cm và cách B đúng 4 cm.',{type:'point',p:C,name:'C',dx:0,dy:-16,smoothTouch:true,focusPoints:[C]},'pencil',900,null,'','Em chấm giao điểm C của hai cung tròn.'),
   step('Nối cạnh AC và BC','Em dùng thước nối A với C.','Mép thước qua đúng A và C.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1150,null,'','Em nối cạnh A C.'),
   step('Nối cạnh BC','Em nối B với C để hoàn chỉnh tam giác ABC.','Khép kín tam giác.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1150,null,'','Em nối cạnh B C để hoàn chỉnh tam giác A B C.'),
   step('Kiểm tra và kết luận',`Bộ ba độ dài (${fmtCm(abCm)}, ${fmtCm(acCm)}, ${fmtCm(bcCm)}) cm thỏa bất đẳng thức tam giác nên dựng được duy nhất ΔABC.`,'Luôn kiểm tra tổng hai cạnh bất kì lớn hơn cạnh còn lại trước khi vẽ.',{type:'finishSummary',vertex:C,conclusion:`Thỏa BĐT tam giác: ${fmtCm(acCm)} + ${fmtCm(bcCm)} > ${fmtCm(abCm)}`,items:[`AB = ${fmtCm(abCm)} cm`,`AC = ${fmtCm(acCm)} cm`,`BC = ${fmtCm(bcCm)} cm`]},'none',1300,null,'Đạt nếu ba cạnh thỏa bất đẳng thức tam giác và khớp sau khi dựng.',`Bộ ba độ dài thỏa mãn bất đẳng thức tam giác nên dựng được tam giác A B C chính xác.`)
  ]
 };
}

export function createGroupD1Lessons(){
 return [
  createH722AngleOppositeSideLesson(),
  createH723PerpendicularOnLineLesson(),
  createH724DropPerpendicularLesson(),
  createH725ObliqueProjectionLesson(),
  createH726TriangleInequalityLesson()
 ];
}
