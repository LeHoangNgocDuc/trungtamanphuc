import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 polar,
 angle,
 cross2,
 lineIntersection,
 segmentEndpoint,
 angleBetweenRaysDeg,
 regularPolygonVertices
} from '../../core/geometry.js';

const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='')=>({
 title,teacher,warning,action,instrument,duration,afterTool,check
});

const SOURCE_B18='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 18: Hình tam giác đều. Hình vuông. Hình lục giác đều';
const SOURCE_B19='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 19: Hình chữ nhật. Hình thoi. Hình bình hành. Hình thang cân';
const NOTE_V4='Kịch bản chia nhỏ từng thao tác là đề xuất sư phạm bổ trợ theo hướng dẫn thực hành SGK, không phải phần trích nguyên văn.';

export function createH620(){
 const A=[350,420],sideCm=5,B=segmentEndpoint(A,sideCm,0);
 const rayA=polar(A,320,-Math.PI/3),rayB=polar(B,320,-2*Math.PI/3);
 const C=lineIntersection(A,rayA,B,rayB);
 const rLen=350,rAB=polar(A,rLen,0);
 const markA=polar(A,215,-Math.PI/3),markB=polar(B,215,-2*Math.PI/3);
 const dAB=dist(A,B),dBC=dist(B,C),dCA=dist(C,A);
 const angA=angleBetweenRaysDeg(A,B,C),angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,A,B);
 const ok=Math.abs(dAB-dBC)<1e-5&&Math.abs(dAB-dCA)<1e-5&&Math.abs(angA-60)<1e-5&&Math.abs(angB-60)<1e-5;
 const checkItems=['Ba cạnh bằng nhau: AB = BC = CA = 5 cm.','Ba góc bằng nhau và đều bằng 60°.','Tam giác ABC là tam giác đều cạnh 5 cm.'];
 return {
  id:'H6-20',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ tam giác đều biết độ dài cạnh bằng thước và thước đo góc',
  sidebarTitle:'Vẽ tam giác đều biết độ dài cạnh bằng thước và ê-ke/thước đo góc',
  subtitle:'Đề bài mẫu: Vẽ tam giác đều ABC có độ dài cạnh bằng 5 cm',
  problem:'Dùng thước thẳng và thước đo góc vẽ tam giác đều ABC có độ dài cạnh bằng 5 cm.',
  tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SOURCE_B18,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,sideCm},
  proof:{AB:dAB/SVG_UNITS_PER_CM,BC:dBC/SVG_UNITS_PER_CM,CA:dCA/SVG_UNITS_PER_CM,angA,angB,angC,verified:ok},
  measure:{AB:dAB/SVG_UNITS_PER_CM,BC:dBC/SVG_UNITS_PER_CM,CA:dCA/SVG_UNITS_PER_CM,angle:60},
  steps:[
   step('Chấm điểm A','Em chấm điểm A làm đỉnh thứ nhất của tam giác đều.','Chừa đủ không gian phía trên khoảng 5 cm để vẽ đỉnh C.',{type:'point',p:A,name:'A',dx:-20,dy:24,smoothTouch:true},'pencil',900),
   step('Đặt thước vạch 0 tại A','Em đặt thước nằm ngang, vạch số 0 trùng đúng điểm A.','Không đặt mép ngoài thước tại A.',{type:'rulerPlace',fromOrigin:[260,545],fromAngle:.12,a:A,b:rAB,length:rLen,markHighlights:[{cm:0,label:'0'}],focusPoints:[A]},'ruler',1150,{kind:'ruler',a:A,b:rAB}),
   step('Chấm điểm B tại vạch 5 cm','Em tìm vạch 5 cm trên thước và chấm điểm B.','Giữ thước cố định khi đánh dấu B.',{type:'point',p:B,name:'B',dx:20,dy:24,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rAB,markHighlights:[{cm:5,label:'5 cm'}]}},'pencil',950,{kind:'ruler',a:A,b:rAB}),
   step('Kẻ cạnh đáy AB = 5 cm','Em kẻ đoạn thẳng AB dài 5 cm làm cạnh đáy.','Dừng bút đúng tại B.',{type:'line',a:A,b:B,rulerSpan:[A,rAB],result:true},'ruler',1350,{kind:'ruler',a:A,b:rAB}),
   step('Cất thước thẳng','Em nhấc thước thẳng ra để dùng thước đo góc tạo góc 60° tại A.','Giữ rõ hai đầu mút A và B.',{type:'rulerLift',a:A,b:rAB,toOrigin:[220,555],toAngle:.1,focusPoints:[]},'ruler',950,null),
   step('Đặt thước đo góc tại đỉnh A','Em đặt tâm thước đo góc trùng đỉnh A và vạch 0° trùng cạnh AB.','Đảm bảo tâm thước đúng tại A, vạch 0° dọc theo AB.',{type:'protractorPlace',from:[450,310],center:A,fromRotation:-12,rotation:0,face:1,focusPoints:[A]},'protractor',1250,{kind:'protractor',center:A,rotation:0,face:1,opacity:.92}),
   step('Đánh dấu góc 60° tại A','Em đánh dấu vạch 60° trên vành thước (tính từ tia AB).','Đọc đúng thang số bắt đầu từ 0° trên tia AB.',{type:'protractorMark',center:A,rotation:0,face:1,degrees:60,markPoint:markA,aux:true,focusPoints:[markA]},'protractor',1300,{kind:'protractor',center:A,rotation:0,face:1,mark:60,opacity:.9}),
   step('Kẻ tia thứ nhất từ A tạo góc 60°','Em nhấc thước đo góc, đặt thước thẳng qua A và chấm 60° rồi kẻ tia hướng lên trên.','Tia phải xuất phát đúng tại đỉnh A.',{type:'line',a:A,b:polar(A,295,-Math.PI/3),aux:true,rulerSpan:[A,polar(A,310,-Math.PI/3)]},'ruler',1350,null),
   step('Đặt thước đo góc tại đỉnh B và đánh dấu 60°','Em chuyển tâm thước đo góc sang đỉnh B, căn vạch 0° bên trái trùng tia BA rồi đánh dấu góc 60° hướng vào trong.','Cẩn thận đọc thang bắt đầu từ 0° ở phía tia BA (vạch 120° của thang phải).',{type:'protractorMark',center:B,rotation:0,face:1,degrees:120,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1450,{kind:'protractor',center:B,rotation:0,face:1,mark:120,opacity:.9}),
   step('Kẻ tia từ B cắt tia thứ nhất tại C','Em đặt thước thẳng qua B và chấm vừa đánh dấu rồi kẻ tia cắt tia xuất phát từ A.','Hai tia cắt nhau tạo đúng đỉnh thứ ba C.',{type:'line',a:B,b:polar(B,295,-2*Math.PI/3),aux:true,rulerSpan:[B,polar(B,310,-2*Math.PI/3)]},'ruler',1350,null),
   step('Chấm đỉnh C và tô đậm hai cạnh AC, BC','Em chấm giao điểm C rồi kẻ đậm hai cạnh AC và BC.','Kiểm tra cả ba cạnh đều dài 5 cm.',{type:'point',p:C,name:'C',dx:0,dy:-10,smoothTouch:true},'pencil',950),
   step('Hoàn thiện cạnh AC và BC','Em tô rõ cạnh AC và BC để khép kín tam giác đều ABC.','Ba cạnh có độ dài bằng nhau.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1150),
   step('Kẻ cạnh BC và ký hiệu ba cạnh bằng nhau','Em tô rõ cạnh BC khép kín tam giác đều ABC.','Ba góc của tam giác đều đều bằng 60°.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1150),
   step('Tô nền và ký hiệu đều','Em ký hiệu ba cạnh bằng nhau trên AB, BC, CA.','Tô nhẹ miền tam giác đều để dễ quan sát.',{type:'polygonFill',points:[A,B,C],fill:'#10a683',opacity:.11,focusPoints:[]},'none',750),
   step('Hoàn thành','Em đã vẽ xong tam giác đều ABC cạnh 5 cm với ba cạnh bằng nhau và ba góc 60°.','Bật "Nét phụ" nếu muốn xem lại hai tia dựng giao điểm C.',{type:'finishSummary',vertex:A,dimensionCallout:{a:A,b:B,text:'AB = BC = CA = 5 cm',offsetY:38},items:['AB = BC = CA = 5 cm','∠A = ∠B = ∠C = 60°','Dựng bằng thước + đo góc','Tam giác đều ABC cạnh 5 cm']},'none',1250)
  ]
 };
}

export function createH621(){
 const A=[380,410],sideCm=4,B=segmentEndpoint(A,sideCm,0);
 const C=[B[0],B[1]-sideCm*SVG_UNITS_PER_CM],D=[A[0],A[1]-sideCm*SVG_UNITS_PER_CM];
 const rAB=polar(A,300,0),rAD=polar(A,260,-Math.PI/2),rBC=polar(B,260,-Math.PI/2),rDC=polar(D,280,0);
 const ok=Math.abs(dist(A,B)-200)<1e-6&&Math.abs(dist(B,C)-200)<1e-6&&Math.abs(dist(C,D)-200)<1e-6&&Math.abs(dist(D,A)-200)<1e-6;
 const checkItems=['Bốn cạnh bằng nhau: AB = BC = CD = DA = 4 cm.','Bốn góc tại A, B, C, D đều là góc vuông 90°.','Hai cạnh đối song song nhau (AB ∥ CD, AD ∥ BC).'];
 return {
  id:'H6-21',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hình vuông biết độ dài cạnh bằng thước và ê-ke',
  sidebarTitle:'Vẽ hình vuông biết độ dài cạnh bằng thước và ê-ke',
  subtitle:'Đề bài mẫu: Vẽ hình vuông ABCD có cạnh bằng 4 cm bằng thước thẳng và ê-ke',
  problem:'Dùng thước thẳng và ê-ke vẽ hình vuông ABCD có độ dài cạnh bằng 4 cm.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B18,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,sideCm},
  proof:{AB:4,BC:4,CD:4,DA:4,angles:90,verified:ok},
  measure:{sideCm:4,AB:4,BC:4,CD:4,DA:4},
  steps:[
   step('Chấm đỉnh A','Em chấm đỉnh A ở góc dưới bên trái.','Chừa khoảng trống 4 cm sang phải và 4 cm lên trên.',{type:'point',p:A,name:'A',dx:-20,dy:24,smoothTouch:true},'pencil',900),
   step('Đặt thước vạch 0 tại A và chấm B','Em đặt vạch 0 của thước trùng A, đo 4 cm rồi chấm điểm B.','Dùng đúng vạch số 0.',{type:'point',p:B,name:'B',dx:20,dy:24,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rAB,markHighlights:[{cm:0,label:'0'},{cm:4,label:'4 cm'}]}},'ruler',1150,{kind:'ruler',a:A,b:rAB}),
   step('Kẻ cạnh đáy AB = 4 cm','Em giữ thước và kẻ đoạn thẳng AB dài 4 cm.','Dừng đúng tại điểm B.',{type:'line',a:A,b:B,rulerSpan:[A,rAB],result:true},'ruler',1350,{kind:'ruler',a:A,b:rAB}),
   step('Đặt góc vuông ê-ke tại A','Em đặt đỉnh góc vuông của ê-ke trùng A, một cạnh góc vuông áp sát AB.','Không dùng góc nhọn 45° của ê-ke.',{type:'setSquarePlace',at:A,along:[200,0],side:-1,focusPoints:[A]},'setsquare',1250,{kind:'setsquare',at:A,along:[200,0],side:-1,size:240}),
   step('Kẻ đường vuông góc từ A và lấy AD = 4 cm','Dọc theo cạnh góc vuông thẳng đứng của ê-ke, em kẻ đoạn AD dài đúng 4 cm.','Đảm bảo AD vuông góc AB và dài 4 cm.',{type:'line',a:A,b:D,withSetSquare:true,along:[200,0],result:true},'setsquare',1400,{kind:'setsquare',at:A,along:[200,0],side:-1,size:240}),
   step('Đánh dấu đỉnh D và góc vuông tại A','Em chấm điểm D ở đầu đoạn dài 4 cm và ký hiệu góc vuông tại A.','Độ dài AD = AB = 4 cm.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true},'pencil',950),
   step('Ký hiệu góc vuông tại A','Em vẽ dấu góc vuông ngay tại đỉnh A.','Mọi góc của hình vuông đều là 90°.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:16,focusPoints:[A]},'pencil',850),
   step('Đặt ê-ke vuông góc tại B','Em đưa ê-ke sang đỉnh B, áp cạnh góc vuông dọc theo BA (hướng sang trái).','Cạnh đứng phải hướng lên cùng phía với đỉnh D.',{type:'setSquarePlace',at:B,along:[-200,0],side:1,focusPoints:[B]},'setsquare',1250,{kind:'setsquare',at:B,along:[-200,0],side:1,size:240}),
   step('Kẻ cạnh BC = 4 cm vuông góc AB','Em kẻ đoạn thẳng BC thẳng đứng dài đúng 4 cm.','Độ dài BC phải bằng đúng 4 cm.',{type:'line',a:B,b:C,withSetSquare:true,along:[-200,0],result:true},'setsquare',1400,{kind:'setsquare',at:B,along:[-200,0],side:1,size:240}),
   step('Đánh dấu đỉnh C và góc vuông tại B','Em chấm đỉnh C ở vị trí cách B đúng 4 cm.','Kiểm tra C ngang bằng với D.',{type:'point',p:C,name:'C',dx:20,dy:-8,smoothTouch:true},'pencil',950),
   step('Ký hiệu góc vuông tại B','Em vẽ ký hiệu góc vuông tại đỉnh B.','Hai cạnh AD và BC cùng vuông góc với AB nên song song nhau.',{type:'rightAngle',vertex:B,u:[-1,0],v:[0,-1],size:16,focusPoints:[B]},'pencil',850),
   step('Đặt thước nối D với C','Em đặt thước thẳng qua D và C rồi kẻ cạnh cuối cùng DC.','Kiểm tra lại bằng thước xem DC có đúng bằng 4 cm không.',{type:'line',a:D,b:C,rulerSpan:[D,rDC],result:true},'ruler',1350,null),
   step('Tô nền và ký hiệu 4 góc vuông','Em tô nhẹ miền hình vuông và kiểm tra hai góc vuông trên tại C, D.','Cả 4 góc đều 90° và 4 cạnh đều 4 cm.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.11,focusPoints:[]},'none',800),
   step('Hoàn thành','Em đã vẽ xong hình vuông ABCD có độ dài cạnh 4 cm.','Kiểm tra: AB = BC = CD = DA = 4 cm và bốn góc vuông 90°.',{type:'finishSummary',vertex:A,dimensionCallouts:[{a:A,b:B,text:'4 cm',offsetY:36},{a:A,b:D,text:'4 cm',offsetY:-40}],items:['4 cạnh bằng nhau = 4 cm','4 góc vuông 90°','Dùng thước thẳng + ê-ke','Hình vuông ABCD cạnh 4 cm']},'none',1250)
  ]
 };
}

export function createH622(){
 const O=[480,300],sideCm=3,r=sideCm*SVG_UNITS_PER_CM;
 const verts=regularPolygonVertices(O,r,6,0);
 const [A,B,C,D,E,F]=verts;
 const names=['A','B','C','D','E','F'];
 const dxs=[22,14,-14,-22,-14,14],dys=[6,34,34,6,-12,-12];
 const sides=verts.map((v,i)=>dist(v,verts[(i+1)%6]));
 const ok=sides.every(s=>Math.abs(s-r)<1e-6);
 const checkItems=['Lục giác đều ABCDEF ghép từ 6 tam giác đều chung đỉnh O cạnh 3 cm.','Sáu cạnh bằng nhau: AB = BC = CD = DE = EF = FA = 3 cm.','Sáu góc ở các đỉnh đều bằng 120°, các đường chéo chính cắt nhau tại O.'];
 return {
  id:'H6-22',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Tạo và vẽ hình lục giác đều từ 6 tam giác đều',
  sidebarTitle:'Tạo/vẽ hình lục giác đều từ các tam giác đều',
  subtitle:'Đề bài mẫu: Ghép 6 tam giác đều cạnh 3 cm chung đỉnh O để tạo hình lục giác đều ABCDEF',
  problem:'Từ tâm O và bán kính 3 cm, dựng 6 tam giác đều chung đỉnh O để tạo hình lục giác đều ABCDEF cạnh 3 cm.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SOURCE_B18,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,verts,sideCm},
  proof:{sidesCm:sides.map(s=>s/SVG_UNITS_PER_CM),equalSides:ok,verified:ok},
  measure:{sideCm:3,radius:r},
  steps:[
   step('Chấm tâm O','Em chấm điểm O ở chính giữa bảng vẽ làm đỉnh chung của 6 tam giác đều.','Chừa đều tối thiểu 3,5 cm xung quanh O.',{type:'point',p:O,name:'O',dx:0,dy:-8,smoothTouch:true},'pencil',900),
   step('Đặt compa tại O mở bán kính 3 cm','Em đặt mũi kim compa tại O và mở khẩu độ đúng bằng 3 cm (150 đơn vị).','Không đổi khẩu độ trong lúc quay vòng tròn dẫn.',{type:'compassOpen',center:O,fromRadius:55,radius:r,angle:0,badge:'Mở bán kính R = 3 cm',focusPoints:[O]},'compass',1250,{kind:'compass',center:O,radius:r,angle:0}),
   step('Quay đường tròn phụ tâm O bán kính 3 cm','Em quay nhẹ một đường tròn nét đứt tâm O bán kính 3 cm chứa 6 đỉnh của lục giác đều.','Nét tròn này là đường dẫn phụ nên vẽ thật mảnh.',{type:'circle',center:O,radius:r,aux:true},'compass',1550,{kind:'compass',center:O,radius:r,angle:0}),
   step('Đánh dấu đỉnh A và kẻ đường chéo AD','Em chọn đỉnh A trên đường tròn phụ rồi kẻ đường kính AD qua O (tạo hai đỉnh đối diện A, D).','Đường chéo chính AD dài gấp đôi cạnh = 6 cm.',{type:'line',a:D,b:A,aux:true,rulerSpan:[D,A]},'ruler',1200),
   step('Chấm hai đỉnh A và D','Em đánh dấu A bên phải và D bên trái đường tròn phụ.','OA = OD = 3 cm.',{type:'point',p:A,name:'A',dx:dxs[0],dy:dys[0],smoothTouch:true},'pencil',850),
   step('Đánh dấu đỉnh D đối diện A','Em chấm đỉnh D đối xứng với A qua tâm O.','A, O, D thẳng hàng.',{type:'point',p:D,name:'D',dx:dxs[3],dy:dys[3],smoothTouch:true},'pencil',850),
   step('Kẻ đường chéo chính BE và CF chia góc 60°','Qua tâm O, em kẻ thêm đường kính BE nghiêng 60° và CF nghiêng 120° chia thành 6 tam giác đều chung đỉnh O.','Mỗi góc ở tâm O đều bằng 360° : 6 = 60°.',{type:'line',a:E,b:B,aux:true,rulerSpan:[E,B]},'ruler',1150),
   step('Kẻ đường chéo chính CF','Em kẻ tiếp đường chéo chính CF qua tâm O.','Ba đường chéo chính cắt nhau tại tâm O.',{type:'line',a:F,b:C,aux:true,rulerSpan:[F,C]},'ruler',1150),
   step('Chấm bốn đỉnh còn lại B, C, E, F','Em đánh dấu lần lượt đỉnh B và C ở nửa dưới đường tròn.','Khoảng cách hai đỉnh liên tiếp đúng bằng bán kính 3 cm.',{type:'point',p:B,name:'B',dx:dxs[1],dy:dys[1],smoothTouch:true},'pencil',800),
   step('Chấm đỉnh C','Em chấm đỉnh C kế tiếp B trên đường tròn phụ.','Các đỉnh liên tiếp cách đều nhau đúng 3 cm.',{type:'point',p:C,name:'C',dx:dxs[2],dy:dys[2],smoothTouch:true},'pencil',800),
   step('Chấm đỉnh E','Em chấm đỉnh E đối diện với đỉnh B qua tâm O.','Kiểm tra B, O, E thẳng hàng.',{type:'point',p:E,name:'E',dx:dxs[4],dy:dys[4],smoothTouch:true},'pencil',800),
   step('Chấm đỉnh F','Em hoàn tất chấm đỉnh thứ sáu F đối diện với đỉnh C qua tâm O.','Kiểm tra C, O, F thẳng hàng.',{type:'point',p:F,name:'F',dx:dxs[5],dy:dys[5],smoothTouch:true},'pencil',800),
   step('Kẻ cạnh AB','Em dùng thước nối A với B tạo cạnh thứ nhất của lục giác đều.','Mỗi cạnh có độ dài đúng 3 cm.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',950),
   step('Kẻ cạnh BC','Em đặt thước nối tiếp cạnh BC.','Dừng bút đúng hai đỉnh B và C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',900),
   step('Kẻ cạnh CD','Em nối tiếp cạnh CD.','Kiểm tra độ dài CD = 3 cm.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',900),
   step('Kẻ cạnh DE','Em nối tiếp cạnh DE.','Đảm bảo đường kẻ đi qua chính xác hai đỉnh D và E.',{type:'line',a:D,b:E,rulerSpan:[D,E],result:true},'ruler',900),
   step('Kẻ cạnh EF','Em nối tiếp cạnh EF ở phía trên.','Cạnh EF song song và bằng cạnh BC.',{type:'line',a:E,b:F,rulerSpan:[E,F],result:true},'ruler',900),
   step('Kẻ cạnh FA khép kín lục giác đều','Em nối F về A để khép kín hình lục giác đều ABCDEF.','Tất cả 6 cạnh đều bằng 3 cm.',{type:'line',a:F,b:A,rulerSpan:[F,A],result:true},'ruler',950),
   step('Tô nền lục giác đều','Em tô nhẹ miền trong lục giác đều ABCDEF.','Bật "Nét phụ" để nhìn rõ 6 tam giác đều ghép thành lục giác đều.',{type:'polygonFill',points:verts,fill:'#10a683',opacity:.12,focusPoints:[]},'none',800),
   step('Hoàn thành','Em đã dựng xong hình lục giác đều ABCDEF cạnh 3 cm từ 6 tam giác đều.','Sáu cạnh bằng nhau (3 cm) và sáu góc đều bằng 120°.',{type:'finishSummary',vertex:O,dimensionCallout:{a:C,b:B,text:'Cạnh = 3 cm',offsetY:36},items:['6 cạnh bằng nhau = 3 cm','6 góc đều = 120°','Ghép từ 6 tam giác đều','Hình lục giác đều ABCDEF cạnh 3 cm']},'none',1250)
  ]
 };
}

export function createH623(){
 const A=[330,410],lenCm=6,widCm=4;
 const B=segmentEndpoint(A,lenCm,0),C=[B[0],B[1]-widCm*SVG_UNITS_PER_CM],D=[A[0],A[1]-widCm*SVG_UNITS_PER_CM];
 const rAB=polar(A,360,0),rDC=polar(D,360,0);
 const ok=Math.abs(dist(A,B)-300)<1e-6&&Math.abs(dist(A,D)-200)<1e-6&&Math.abs(dist(C,D)-300)<1e-6&&Math.abs(dist(B,C)-200)<1e-6;
 const checkItems=['Hai chiều dài bằng nhau: AB = CD = 6 cm.','Hai chiều rộng bằng nhau: AD = BC = 4 cm.','Bốn góc tại A, B, C, D đều là góc vuông 90°.'];
 return {
  id:'H6-23',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hình chữ nhật biết chiều dài và chiều rộng',
  sidebarTitle:'Vẽ hình chữ nhật biết chiều dài và chiều rộng',
  subtitle:'Đề bài mẫu: Vẽ hình chữ nhật ABCD có chiều dài AB = 6 cm, chiều rộng AD = 4 cm',
  problem:'Dùng thước thẳng và ê-ke vẽ hình chữ nhật ABCD biết chiều dài AB = 6 cm và chiều rộng AD = 4 cm.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B19,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,lenCm,widCm},
  proof:{AB:6,CD:6,AD:4,BC:4,angles:90,verified:ok},
  measure:{lengthCm:6,widthCm:4},
  steps:[
   step('Chấm đỉnh A','Em chấm điểm A làm góc dưới bên trái hình chữ nhật.','Chừa 6 cm sang phải và 4 cm lên trên.',{type:'point',p:A,name:'A',dx:-20,dy:24,smoothTouch:true},'pencil',900),
   step('Đo và chấm B cách A đúng 6 cm','Em đặt vạch 0 tại A, đo đúng 6 cm rồi chấm đỉnh B.','Nhớ đo từ vạch số 0.',{type:'point',p:B,name:'B',dx:20,dy:24,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rAB,markHighlights:[{cm:0,label:'0'},{cm:6,label:'6 cm'}]}},'ruler',1150,{kind:'ruler',a:A,b:rAB}),
   step('Kẻ chiều dài AB = 6 cm','Em kẻ đoạn thẳng AB dài 6 cm làm cạnh đáy.','Dừng chính xác tại B.',{type:'line',a:A,b:B,rulerSpan:[A,rAB],result:true},'ruler',1350,{kind:'ruler',a:A,b:rAB}),
   step('Đặt ê-ke vuông góc tại A','Em đặt đỉnh góc vuông ê-ke tại A, một cạnh áp sát AB.','Không để lệch cạnh góc vuông khỏi AB.',{type:'setSquarePlace',at:A,along:[300,0],side:-1,focusPoints:[A]},'setsquare',1200,{kind:'setsquare',at:A,along:[300,0],side:-1,size:240}),
   step('Kẻ chiều rộng AD = 4 cm','Dọc theo cạnh đứng ê-ke, em kẻ đoạn AD dài đúng 4 cm.','Chiều rộng 4 cm ngắn hơn chiều dài 6 cm.',{type:'line',a:A,b:D,withSetSquare:true,along:[300,0],result:true},'setsquare',1350,{kind:'setsquare',at:A,along:[300,0],side:-1,size:240}),
   step('Đánh dấu đỉnh D và góc vuông A','Em chấm đỉnh D ở độ cao 4 cm.','AD vuông góc với AB.',{type:'point',p:D,name:'D',dx:-20,dy:-8,smoothTouch:true},'pencil',900),
   step('Ký hiệu góc vuông tại A','Em vẽ dấu góc vuông tại A.','Hình chữ nhật có bốn góc đều vuông.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:16,focusPoints:[A]},'pencil',850),
   step('Đặt ê-ke vuông góc tại B','Em đưa ê-ke sang B dựng đường vuông góc thứ hai lên trên.','Hướng dựng cùng phía với đỉnh D.',{type:'setSquarePlace',at:B,along:[-300,0],side:1,focusPoints:[B]},'setsquare',1200,{kind:'setsquare',at:B,along:[-300,0],side:1,size:240}),
   step('Kẻ chiều rộng BC = 4 cm','Em kẻ đoạn thẳng BC dài đúng 4 cm vuông góc với AB.','BC phải bằng đúng AD = 4 cm.',{type:'line',a:B,b:C,withSetSquare:true,along:[-300,0],result:true},'setsquare',1350,{kind:'setsquare',at:B,along:[-300,0],side:1,size:240}),
   step('Đánh dấu đỉnh C và góc vuông B','Em chấm đỉnh C tại độ cao 4 cm phía trên B.','C phải thẳng hàng ngang với D.',{type:'point',p:C,name:'C',dx:20,dy:-8,smoothTouch:true},'pencil',900),
   step('Ký hiệu góc vuông tại B','Em vẽ dấu góc vuông tại đỉnh B.','Hai chiều rộng AD và BC song song và bằng nhau.',{type:'rightAngle',vertex:B,u:[-1,0],v:[0,-1],size:16,focusPoints:[B]},'pencil',850),
   step('Nối cạnh trên DC = 6 cm','Em đặt thước qua D và C rồi nối đoạn thẳng DC để hoàn thành hình chữ nhật.','Kiểm tra thước thấy DC = 6 cm.',{type:'line',a:D,b:C,rulerSpan:[D,rDC],result:true},'ruler',1350,null),
   step('Tô nền hình chữ nhật','Em tô nhẹ miền trong hình chữ nhật ABCD.','Các cặp cạnh đối bằng nhau và song song.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.11,focusPoints:[]},'none',750),
   step('Hoàn thành','Em đã vẽ xong hình chữ nhật ABCD có chiều dài 6 cm và chiều rộng 4 cm.','Kiểm tra lại: AB = CD = 6 cm, AD = BC = 4 cm và bốn góc vuông.',{type:'finishSummary',vertex:A,dimensionCallouts:[{a:A,b:B,text:'6 cm',offsetY:36},{a:A,b:D,text:'4 cm',offsetY:-40}],items:['AB = CD = 6 cm','AD = BC = 4 cm','4 góc vuông 90°','Hình chữ nhật ABCD (6 cm × 4 cm)']},'none',1250)
  ]
 };
}

export function createH624(){
 // Hình thoi qua hai đường chéo vuông góc cắt nhau tại trung điểm O (nếp gấp vuông góc SGK)
 const O=[480,300];
 const A=[330,300],C=[630,300]; // AC = 6 cm
 const B=[480,200],D=[480,400]; // BD = 4 cm
 const s1=dist(A,B),s2=dist(B,C),s3=dist(C,D),s4=dist(D,A);
 const ok=Math.abs(s1-s2)<1e-6&&Math.abs(s2-s3)<1e-6&&Math.abs(s3-s4)<1e-6;
 const checkItems=['Hai đường chéo AC (6 cm) và BD (4 cm) vuông góc nhau tại trung điểm O.','Bốn cạnh hình thoi bằng nhau: AB = BC = CD = DA.','Hai đường chéo đồng thời là hai trục đối xứng (nếp gấp) của hình thoi.'];
 return {
  id:'H6-24',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hình thoi qua hai nếp gấp vuông góc, đo và nối đỉnh',
  sidebarTitle:'Vẽ hình thoi qua thao tác gấp giấy, đo và nối đỉnh',
  subtitle:'Đề bài mẫu: Vẽ hai nếp gấp vuông góc cắt nhau tại O, đo OA = OC = 3 cm, OB = OD = 2 cm rồi nối đỉnh',
  problem:'Vẽ hai đường chéo vuông góc AC = 6 cm và BD = 4 cm cắt nhau tại trung điểm O (mô phỏng hai nếp gấp vuông góc) rồi nối bốn đỉnh thành hình thoi ABCD.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B19,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,A,B,C,D},
  proof:{sideUnits:s1,equalSides:ok,perp:true,verified:ok},
  measure:{AC:6,BD:4,sideCm:s1/SVG_UNITS_PER_CM},
  steps:[
   step('Chấm tâm giao điểm O','Em chấm điểm O ở giữa bảng vẽ làm giao điểm hai nếp gấp vuông góc.','Tâm O là trung điểm của cả hai đường chéo.',{type:'point',p:O,name:'O',dx:16,dy:36,smoothTouch:true},'pencil',900),
   step('Kẻ nếp gấp ngang qua O','Em đặt thước nằm ngang qua O và kẻ đường phụ biểu diễn nếp gấp thứ nhất.','Đường chéo ngang AC dài 6 cm (mỗi bên 3 cm).',{type:'line',a:[290,300],b:[670,300],aux:true,rulerSpan:[A,C]},'ruler',1200),
   step('Đo và chấm A, C cách O đúng 3 cm','Từ O đo sang trái 3 cm chấm A và sang phải 3 cm chấm C.','Đảm bảo OA = OC = 3 cm.',{type:'point',p:A,name:'A',dx:-20,dy:6,smoothTouch:true},'pencil',900),
   step('Đánh dấu đỉnh C','Em chấm đỉnh C cách O đúng 3 cm về bên phải.','Khi gấp đôi theo đường dọc, C trùng khít với A.',{type:'point',p:C,name:'C',dx:20,dy:6,smoothTouch:true},'pencil',900),
   step('Dùng ê-ke kẻ nếp gấp thẳng đứng vuông góc tại O','Em đặt ê-ke vuông góc tại O và kẻ đường phụ biểu diễn nếp gấp thứ hai.','Hai nếp gấp bắt buộc vuông góc với nhau tại O.',{type:'line',a:[480,170],b:[480,440],aux:true,withSetSquare:true,along:[150,0]},'setsquare',1300),
   step('Ký hiệu góc vuông giữa hai đường chéo','Em vẽ dấu góc vuông tại giao điểm O.','Hai đường chéo hình thoi vuông góc nhau.',{type:'rightAngle',vertex:O,u:[1,0],v:[0,-1],size:15,focusPoints:[O]},'pencil',850),
   step('Đo và chấm B, D cách O đúng 2 cm','Từ O đo lên trên 2 cm chấm đỉnh B và xuống dưới 2 cm chấm đỉnh D.','Đảm bảo OB = OD = 2 cm.',{type:'point',p:B,name:'B',dx:0,dy:-10,smoothTouch:true},'pencil',900),
   step('Đánh dấu đỉnh D','Em chấm đỉnh D phía dưới O đúng 2 cm.','Bốn đỉnh A, B, C, D đối xứng qua O.',{type:'point',p:D,name:'D',dx:0,dy:44,smoothTouch:true},'pencil',900),
   step('Nối cạnh AB','Em đặt thước qua A và B rồi kẻ cạnh thứ nhất AB.','Dừng đúng hai đầu mút A và B.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1100),
   step('Nối cạnh BC','Em tiếp tục đặt thước nối B với C.','Cạnh BC có độ dài bằng đúng cạnh AB.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1100),
   step('Nối cạnh CD','Em nối C với D.','Các cạnh đối song song nhau.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1100),
   step('Nối cạnh DA khép kín hình thoi','Em nối D trở về A để khép kín hình thoi ABCD.','Bốn cạnh hình thoi đều bằng nhau.',{type:'line',a:D,b:A,rulerSpan:[D,A],result:true},'ruler',1100),
   step('Tô nền và ký hiệu 4 cạnh bằng nhau','Em tô nhẹ miền trong hình thoi ABCD.','Bật "Nét phụ" nếu muốn xem lại hai đường chéo vuông góc AC và BD.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.12,focusPoints:[]},'none',800),
   step('Hoàn thành','Em đã vẽ xong hình thoi ABCD có hai đường chéo AC = 6 cm, BD = 4 cm vuông góc tại trung điểm O.','Bốn cạnh hình thoi bằng nhau và các cạnh đối song song.',{type:'finishSummary',vertex:O,items:['AC = 6 cm, BD = 4 cm','AC ⊥ BD tại trung điểm O','AB = BC = CD = DA','Hình thoi ABCD dựng từ hai đường chéo vuông góc']},'none',1250)
  ]
 };
}

export function createH625(){
 const A=[300,410],lenCm=5,sideCm=3,B=segmentEndpoint(A,lenCm,0);
 const D=segmentEndpoint(A,sideCm,-Math.PI/3); // nghiêng 60°
 const C=[B[0]+(D[0]-A[0]),B[1]+(D[1]-A[1])];
 const vecAB=[B[0]-A[0],B[1]-A[1]];
 const rAB=polar(A,320,0),rAD=polar(A,220,-Math.PI/3),rDC=polar(D,300,0);
 const par1=cross2(vecAB,[C[0]-D[0],C[1]-D[1]]);
 const par2=cross2([D[0]-A[0],D[1]-A[1]],[C[0]-B[0],C[1]-B[1]]);
 const ok=Math.abs(par1)<1e-5&&Math.abs(par2)<1e-5&&Math.abs(dist(A,B)-dist(D,C))<1e-6&&Math.abs(dist(A,D)-dist(B,C))<1e-6;
 const checkItems=['Hai cặp cạnh đối song song: AB ∥ DC và AD ∥ BC.','Hai cặp cạnh đối bằng nhau: AB = DC = 5 cm, AD = BC = 3 cm.','Hình bình hành ABCD có các góc đối bằng nhau.'];
 return {
  id:'H6-25',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hình bình hành theo hai cạnh và hướng các cạnh song song',
  sidebarTitle:'Vẽ hình bình hành theo hai cạnh và hướng các cạnh song song',
  subtitle:'Đề bài mẫu: Vẽ hình bình hành ABCD biết AB = 5 cm, AD = 3 cm và góc A = 60°',
  problem:'Vẽ hình bình hành ABCD có cạnh đáy AB = 5 cm, cạnh bên AD = 3 cm nghiêng 60° bằng thước thẳng và ê-ke trượt song song.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B19,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,lenCm,sideCm},
  proof:{par1,par2,AB:5,DC:5,AD:3,BC:3,verified:ok},
  measure:{AB:5,AD:3,DC:5,BC:3},
  steps:[
   step('Chấm đỉnh A','Em chấm đỉnh A ở góc dưới bên trái.','Chừa khoảng 7 cm sang phải và 3,5 cm lên trên.',{type:'point',p:A,name:'A',dx:-20,dy:24,smoothTouch:true},'pencil',900),
   step('Đo và chấm B cách A đúng 5 cm','Em đặt vạch 0 tại A, đo đúng 5 cm rồi chấm đỉnh B.','Căn chính xác vạch số 0.',{type:'point',p:B,name:'B',dx:20,dy:24,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rAB,markHighlights:[{cm:0,label:'0'},{cm:5,label:'5 cm'}]}},'ruler',1100,{kind:'ruler',a:A,b:rAB}),
   step('Kẻ cạnh đáy AB = 5 cm','Em giữ thước và kẻ đoạn thẳng AB dài 5 cm.','AB là cạnh đáy của hình bình hành.',{type:'line',a:A,b:B,rulerSpan:[A,rAB],result:true},'ruler',1300,{kind:'ruler',a:A,b:rAB}),
   step('Xoay thước nghiêng 60° tại A','Em đặt thước qua A nghiêng lên trên góc 60° để vẽ cạnh bên AD.','Giữ vạch 0 cố định tại A.',{type:'rulerRotate',pivot:A,length:220,fromAngle:0,toAngle:-Math.PI/3,focusPoints:[A]},'ruler',1200,{kind:'ruler',a:A,b:rAD}),
   step('Chấm D tại vạch 3 cm và kẻ cạnh AD','Em chấm điểm D tại vạch 3 cm rồi kẻ đoạn thẳng AD = 3 cm.','Độ dài AD phải chính xác 3 cm.',{type:'line',a:A,b:D,rulerSpan:[A,rAD],result:true},'ruler',1300),
   step('Đánh dấu đỉnh D','Em ghi tên đỉnh D trên đầu đoạn AD.','Bây giờ ta cần dựng cạnh DC song song và bằng AB.',{type:'point',p:D,name:'D',dx:-18,dy:-10,smoothTouch:true},'pencil',850),
   step('Áp ê-ke lên cạnh đáy AB','Em đặt một cạnh góc vuông của ê-ke trùng với AB.','Chuẩn bị trượt ê-ke lên đỉnh D để kẻ đường song song với AB.',{type:'setSquarePlace',at:A,along:vecAB,side:-1,focusPoints:[A]},'setsquare',1200,{kind:'setsquare',at:A,along:vecAB,side:-1,size:260}),
   step('Trượt ê-ke song song lên đi qua D','Em giữ thước dẫn rồi trượt ê-ke từ AB lên tới khi cạnh dựng đi qua đỉnh D.','Giữ nguyên hướng song song với AB trong lúc trượt.',{type:'setSquareSlide',from:A,to:D,along:vecAB,side:-1,focusPoints:[D]},'setsquare',1450,{kind:'setsquare',at:D,along:vecAB,side:-1,size:260}),
   step('Kẻ cạnh trên DC = 5 cm song song AB','Từ D, em kẻ đoạn thẳng DC dài đúng 5 cm song song với AB.','Đo đủ 5 cm bằng với cạnh đáy AB.',{type:'line',a:D,b:C,withSetSquare:true,along:vecAB,result:true},'setsquare',1400,{kind:'setsquare',at:D,along:vecAB,side:-1,size:260}),
   step('Đánh dấu đỉnh C','Em nhấc ê-ke và chấm đỉnh thứ tư C tại đầu mút vừa kẻ.','Kiểm tra DC = AB = 5 cm.',{type:'point',p:C,name:'C',dx:18,dy:-10,smoothTouch:true},'pencil',950),
   step('Nối cạnh bên BC','Em đặt thước qua B và C rồi kẻ đoạn thẳng BC khép kín hình bình hành.','Cạnh BC tự động song song và bằng AD = 3 cm.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1300,null),
   step('Tô nền hình bình hành','Em tô nhẹ miền trong hình bình hành ABCD.','Hai cặp cạnh đối vừa song song vừa bằng nhau.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.11,focusPoints:[]},'none',750),
   step('Hoàn thành','Em đã vẽ xong hình bình hành ABCD có AB = DC = 5 cm và AD = BC = 3 cm.','Kiểm tra bằng thước: hai cạnh đối bằng nhau và song song.',{type:'finishSummary',vertex:A,dimensionCallouts:[{a:A,b:B,text:'AB = 5 cm',offsetY:36},{a:D,b:C,text:'DC = 5 cm',offsetY:-36}],items:['AB ∥ DC và AB = DC = 5 cm','AD ∥ BC và AD = BC = 3 cm','Dùng ê-ke trượt song song','Hình bình hành ABCD']},'none',1250)
  ]
 };
}

export function createH626(){
 // Hình thang cân từ hình chữ nhật PQRS (6 cm x 3 cm), thu đều 1 cm ở hai đầu đáy trên -> đáy nhỏ 4 cm
 const A=[330,400],B=[630,400]; // đáy lớn 6 cm (trùng cạnh dưới hình chữ nhật)
 const S=[330,250],R=[630,250]; // hai đỉnh trên của hình chữ nhật khung
 const D=[380,250],C=[580,250]; // đáy nhỏ 4 cm (thu vào 1 cm mỗi bên)
 const leg1=dist(A,D),leg2=dist(B,C);
 const angA=angleBetweenRaysDeg(A,B,D),angB=angleBetweenRaysDeg(B,A,C);
 const ok=Math.abs(leg1-leg2)<1e-6&&Math.abs(angA-angB)<1e-5&&Math.abs(A[1]-B[1])<1e-6&&Math.abs(D[1]-C[1])<1e-6;
 const checkItems=['Hai đáy song song: AB ∥ DC (đáy lớn AB = 6 cm, đáy nhỏ DC = 4 cm).','Hai cạnh bên bằng nhau: AD = BC.','Hai góc kề đáy bằng nhau: ∠DAB = ∠CBA.'];
 return {
  id:'H6-26',grade:6,chapter:'Chương IV · Một số hình phẳng trong thực tiễn',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hình thang cân từ hình chữ nhật theo hướng dẫn thực hành',
  sidebarTitle:'Vẽ hình thang cân từ hình chữ nhật theo hướng dẫn thực hành',
  subtitle:'Đề bài mẫu: Từ khung hình chữ nhật 6 cm × 3 cm, thu đều 1 cm hai góc trên để tạo hình thang cân ABCD',
  problem:'Vẽ khung hình chữ nhật 6 cm × 3 cm (nét phụ), lấy hai điểm D, C cách đều hai góc trên 1 cm rồi nối thành hình thang cân ABCD.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B19,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,S,R},
  proof:{AD:leg1/SVG_UNITS_PER_CM,BC:leg2/SVG_UNITS_PER_CM,angA,angB,verified:ok},
  measure:{baseLong:6,baseShort:4,height:3,legCm:leg1/SVG_UNITS_PER_CM},
  steps:[
   step('Chấm hai đỉnh đáy lớn A và B','Em chấm A và B cách nhau 6 cm làm đáy lớn của hình thang cân.','Đáy lớn AB trùng với chiều dài của khung hình chữ nhật.',{type:'point',p:A,name:'A',dx:-20,dy:24,smoothTouch:true},'pencil',850),
   step('Chấm đỉnh B','Em chấm đỉnh B cách A đúng 6 cm về bên phải.','Kiểm tra khoảng cách AB = 6 cm.',{type:'point',p:B,name:'B',dx:20,dy:24,smoothTouch:true},'pencil',850),
   step('Kẻ đáy lớn AB = 6 cm','Em kẻ đoạn thẳng AB = 6 cm.','AB nằm ngang làm đáy lớn.',{type:'line',a:A,b:B,rulerSpan:[A,polar(A,350,0)],result:true},'ruler',1250),
   step('Dựng khung hình chữ nhật nét phụ (cao 3 cm)','Dùng ê-ke dựng hai cạnh đứng nét phụ AS = 3 cm và BR = 3 cm vuông góc với AB.','Nét khung hình chữ nhật vẽ mảnh nét đứt để làm đường dẫn.',{type:'line',a:A,b:S,aux:true,withSetSquare:true,along:[300,0]},'setsquare',1200),
   step('Kẻ cạnh đứng phụ BR và cạnh trên SR','Em dựng tiếp cạnh đứng phụ BR = 3 cm và nối cạnh trên SR = 6 cm song song AB.','Hai cạnh đứng bằng nhau đảm bảo SR ∥ AB.',{type:'line',a:B,b:R,aux:true,withSetSquare:true,along:[-300,0]},'setsquare',1150),
   step('Nối cạnh trên phụ SR','Em nối S với R tạo xong khung hình chữ nhật phụ ABRS (6 cm × 3 cm).','Tất cả đường khung vẽ bằng nét đứt mảnh.',{type:'line',a:S,b:R,aux:true,rulerSpan:[S,R]},'ruler',1150),
   step('Đo từ S vào 1 cm chấm đỉnh D','Trên cạnh trên SR, em đặt vạch 0 tại S, đo vào bên trong 1 cm rồi chấm đỉnh D.','Thu vào đúng 1 cm.',{type:'point',p:D,name:'D',dx:-12,dy:-10,smoothTouch:true,restingTool:{kind:'ruler',a:S,b:R,markHighlights:[{cm:0,label:'0'},{cm:1,label:'1 cm'}]}},'ruler',1150),
   step('Đo từ R vào 1 cm chấm đỉnh C','Tương tự, từ góc phải R em đo vào bên trong đúng 1 cm rồi chấm đỉnh C.','Phải đo hai đầu vào bằng nhau (đều 1 cm) thì hình thang mới cân!',{type:'point',p:C,name:'C',dx:12,dy:-10,smoothTouch:true,restingTool:{kind:'ruler',a:S,b:R,markHighlights:[{cm:5,label:'5 cm'},{cm:6,label:'6'}]}},'ruler',1150),
   step('Kẻ đáy nhỏ DC = 4 cm','Em kẻ đậm đoạn thẳng DC trên cạnh trên.','Đáy nhỏ DC = 6 − 1 − 1 = 4 cm và song song với AB.',{type:'line',a:D,b:C,rulerSpan:[S,R],result:true},'ruler',1200),
   step('Nối cạnh bên AD','Em đặt thước qua A và D rồi kẻ cạnh bên thứ nhất AD.','Nối đúng đầu mút A và D.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true},'ruler',1200),
   step('Nối cạnh bên BC','Em đặt thước qua B và C rồi kẻ cạnh bên thứ hai BC.','Vì thu đều hai bên 1 cm nên AD = BC.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1200),
   step('Tô nền và đánh dấu hai cạnh bên bằng nhau','Em tô nhẹ miền trong hình thang cân ABCD.','Hai góc kề đáy A và B cũng bằng nhau.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.12,focusPoints:[]},'none',800),
   step('Hoàn thành','Em đã dựng xong hình thang cân ABCD (đáy lớn 6 cm, đáy nhỏ 4 cm, cao 3 cm) từ khung hình chữ nhật.','Bật "Nét phụ" để xem lại khung hình chữ nhật và hai phần cắt đều 1 cm ở hai góc.',{type:'finishSummary',vertex:A,dimensionCallouts:[{a:A,b:B,text:'AB = 6 cm',offsetY:36},{a:D,b:C,text:'DC = 4 cm',offsetY:-38}],items:['AB ∥ DC (6 cm & 4 cm)','AD = BC (cân đối)','∠A = ∠B','Hình thang cân ABCD từ hình chữ nhật']},'none',1250)
  ]
 };
}

export const groupCPolygonLessons=[
 createH620,createH621,createH622,createH623,createH624,createH625,createH626
];
