import {
 dist,
 lerp,
 lineIntersection,
 reflectPointAcrossLine,
 reflectPointAcrossPoint
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const step=(title,teacher,warning,action,instrument='none',duration=1200,afterTool=null,check='')=>({
 title,teacher,warning,action,instrument,duration,afterTool,check
});

const SOURCE_B21='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 21: Hình có trục đối xứng';
const SOURCE_B22='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 22: Hình có tâm đối xứng';
const NOTE_V4='Kịch bản chia nhỏ từng thao tác là đề xuất sư phạm bổ trợ trên lưới ô vuông, không phải phần trích nguyên văn SGK.';

export function createH627(){
 // Hình chữ nhật ABCD có 2 trục đối xứng đi qua trung điểm các cặp cạnh đối
 const A=[330,400],B=[630,400],C=[630,200],D=[330,200];
 const M=lerp(A,B,.5),N=lerp(D,C,.5),P=lerp(A,D,.5),Q=lerp(B,C,.5);
 const d1a=[480,145],d1b=[480,455],d2a=[270,300],d2b=[690,300];
 const rA1=reflectPointAcrossLine(A,d1a,d1b),rA2=reflectPointAcrossLine(A,d2a,d2b);
 const ok=dist(rA1,B)<1e-6&&dist(rA2,D)<1e-6;
 const checkItems=['Trục đối xứng d₁ đi qua trung điểm hai cạnh AB và CD.','Trục đối xứng d₂ đi qua trung điểm hai cạnh AD và BC.','Hình chữ nhật có đúng 2 trục đối xứng (đường chéo không phải trục đối xứng).'];
 return {
  id:'H6-27',grade:6,chapter:'Chương V · Tính đối xứng của hình phẳng',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Xác định và vẽ trục đối xứng của hình phẳng',
  sidebarTitle:'Xác định, vẽ trục đối xứng của hình phẳng',
  subtitle:'Đề bài mẫu: Xác định và vẽ hai trục đối xứng d₁, d₂ của hình chữ nhật ABCD',
  problem:'Cho hình chữ nhật ABCD (6 cm × 4 cm). Dùng compa dựng trung điểm các cặp cạnh đối và vẽ hai trục đối xứng của hình chữ nhật.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SOURCE_B21,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,M,N,P,Q,d1a,d1b,d2a,d2b},
  proof:{reflectsAB:dist(rA1,B)<1e-6,reflectsAD:dist(rA2,D)<1e-6,verified:ok},
  measure:{axesCount:2},
  steps:[
   step('Quan sát hình chữ nhật ABCD','Ta có hình chữ nhật ABCD dài 6 cm, rộng 4 cm trên lưới ô vuông.','Hình có trục đối xứng khi gấp đôi theo trục thì hai nửa chồng khít lên nhau.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.1,focusPoints:[]},'none',750),
   step('Vẽ khung hình chữ nhật ABCD','Quan sát cạnh đáy AB và cạnh trên DC cùng dài 6 cm.','Cạnh AB song song và bằng DC.',{type:'line',a:A,b:B},'none',700),
   step('Hoàn thiện khung chữ nhật ABCD','Hai cạnh bên BC và DA dài 4 cm vuông góc với AB.','Chuẩn bị dùng compa dựng trung điểm các cặp cạnh đối.',{type:'line',a:B,b:C},'none',650),
   step('Hoàn thiện cạnh trên CD và cạnh trái DA','Đóng kín 4 cạnh hình chữ nhật ABCD.','Ghi nhớ 4 đỉnh A, B, C, D.',{type:'line',a:C,b:D},'none',650),
   step('Hoàn thiện cạnh DA','Khung hình chữ nhật ABCD đã rõ ràng trên lưới ô vuông.','Kiểm tra kích thước 6 ô × 4 ô.',{type:'line',a:D,b:A},'none',650),
   ...constructMidpointWithCompass({A,B,nameA:'A',nameB:'B',midName:'M',pName:'P1',qName:'Q1',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:D,B:C,nameA:'D',nameB:'C',midName:'N',pName:'P2',qName:'Q2',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ trục đối xứng đứng d₁ qua M và N','Em đặt thước qua M và N rồi kẻ đường gạch chấm kéo dài vượt qua hình tạo trục đối xứng thứ nhất d₁.','Khi gấp theo d₁, nửa trái AD chồng khít nửa phải BC.',{type:'line',a:d1a,b:d1b,axis:true,rulerSpan:[d1a,d1b],lineLabel:{p:d1a,text:'d₁',dx:18,dy:8}},'ruler',1400),
   ...constructMidpointWithCompass({A,B:D,nameA:'A',nameB:'D',midName:'P',pName:'U1',qName:'V1',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'Q',pName:'U2',qName:'V2',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ trục đối xứng ngang d₂ qua P và Q','Em đặt thước qua P và Q rồi kẻ trục đối xứng thứ hai d₂ bằng nét gạch chấm.','Lưu ý: đường chéo AC, BD không phải là trục đối xứng của hình chữ nhật (khi dài ≠ rộng).',{type:'line',a:d2a,b:d2b,axis:true,rulerSpan:[d2a,d2b],lineLabel:{p:d2b,text:'d₂',dx:20,dy:6}},'ruler',1400),
   step('Hoàn thành','Hình chữ nhật ABCD có đúng hai trục đối xứng d₁ và d₂ đi qua trung điểm các cặp cạnh đối.','Đừng nhầm đường chéo hình chữ nhật là trục đối xứng.',{type:'finishSummary',vertex:M,items:['Trục đứng d₁ qua M, N','Trục ngang d₂ qua P, Q','Hình chữ nhật có 2 trục','Hai trục đối xứng d₁, d₂ của hình chữ nhật']},'none',1250)
  ]
 };
}

export function createH628(){
 // Hoàn thiện hình đối xứng qua trục đứng d (x = 480) trên lưới ô vuông
 const d0=[480,120],d1=[480,450];
 const A=[480,150],B=[330,200],C=[380,300],D=[480,400];
 const B1=reflectPointAcrossLine(B,d0,d1); // [630, 200]
 const C1=reflectPointAcrossLine(C,d0,d1); // [580, 300]
 const ok=Math.abs((B[0]+B1[0])/2-480)<1e-6&&Math.abs((C[0]+C1[0])/2-480)<1e-6&&B[1]===B1[1]&&C[1]===C1[1];
 const checkItems=['B và B′ cách đều trục d đúng 3 ô vuông và BB′ ⊥ d.','C và C′ cách đều trục d đúng 2 ô vuông và CC′ ⊥ d.','Hai nửa trái và phải đối xứng hoàn toàn qua trục d.'];
 return {
  id:'H6-28',grade:6,chapter:'Chương V · Tính đối xứng của hình phẳng',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ và hoàn thiện hình đối xứng qua một đường thẳng trên lưới',
  sidebarTitle:'Vẽ/hoàn thiện hình đối xứng qua một đường thẳng trên lưới',
  subtitle:'Đề bài mẫu: Cho nửa hình ABCD bên trái trục d trên lưới ô vuông; vẽ nửa đối xứng A–B′–C′–D',
  problem:'Cho trục đối xứng thẳng đứng d và nửa hình A–B–C–D bên trái d trên lưới ô vuông. Hãy lấy các điểm đối xứng B′, C′ rồi hoàn thiện cả hình.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B21,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{d0,d1,A,B,C,D,B1,C1},
  proof:{distB:Math.abs(480-B[0]),distB1:Math.abs(B1[0]-480),distC:Math.abs(480-C[0]),distC1:Math.abs(C1[0]-480),verified:ok},
  measure:{offsetB:3,offsetC:2},
  steps:[
   step('Quan sát trục đối xứng d','Đường gạch chấm thẳng đứng d là trục đối xứng nằm trên đường lưới.','Mọi cặp điểm đối xứng phải vuông góc và cách đều trục d.',{type:'line',a:d0,b:d1,axis:true,lineLabel:{p:d0,text:'d',dx:18,dy:8}},'none',850),
   step('Quan sát nửa hình gốc A–B–C–D bên trái','Đỉnh A và D nằm ngay trên trục d; B cách d đúng 3 ô, C cách d đúng 2 ô về bên trái.','Những điểm nằm trên trục d có ảnh đối xứng là chính nó.',{type:'line',a:A,b:B},'none',800),
   step('Quan sát đoạn BC và CD của nửa gốc','Đường gấp khúc A–B–C–D khép nửa bên trái của hình.','Đếm số ô vuông ngang từ mỗi đỉnh tới trục d.',{type:'line',a:B,b:C},'none',750),
   step('Hoàn thiện nét gốc CD và tên các đỉnh gốc','Quan sát đủ 4 đỉnh A, B, C, D của nửa hình cho trước.','B ở hàng trên cách d 3 ô; C ở hàng giữa cách d 2 ô.',{type:'line',a:C,b:D},'none',750),
   step('Đánh dấu các đỉnh gốc A, B, C, D','Đánh dấu B để chuẩn bị gióng ngang qua trục d tìm ảnh B′.','Không đếm lệch hàng lưới.',{type:'point',p:B,name:'B',dx:-20,dy:-6},'none',700),
   step('Đánh dấu đỉnh gốc C','Đánh dấu đỉnh C cách trục d đúng 2 ô về bên trái.','Chuẩn bị gióng vuông góc qua d.',{type:'point',p:C,name:'C',dx:-20,dy:6},'none',700),
   step('Gióng vuông góc từ B sang phải 3 ô lấy B′','Từ B đi ngang qua trục d đúng 3 ô sang phải (vuông góc với d), em chấm điểm B′.','Khoảng cách từ B đến d phải bằng khoảng cách từ B′ đến d (đều 3 ô).',{type:'line',a:B,b:B1,aux:true,rulerSpan:[B,B1]},'ruler',1250),
   step('Chấm điểm đối xứng B′','Em chấm điểm B′ trên đúng giao điểm lưới cách d 3 ô về bên phải.','B và B′ nằm trên cùng một đường lưới ngang.',{type:'point',p:B1,name:"B'",dx:20,dy:-6,smoothTouch:true},'pencil',950),
   step('Gióng vuông góc từ C sang phải 2 ô lấy C′','Từ C đi ngang qua trục d đúng 2 ô sang phải để xác định vị trí C′.','Không đếm nhầm thành 3 ô như điểm B′.',{type:'line',a:C,b:C1,aux:true,rulerSpan:[C,C1]},'ruler',1250),
   step('Chấm điểm đối xứng C′','Em chấm điểm C′ trên giao điểm lưới cách d 2 ô về bên phải.','C và C′ cùng nằm trên một đường ngang vuông góc trục d.',{type:'point',p:C1,name:"C'",dx:20,dy:6,smoothTouch:true},'pencil',950),
   step('Nối A với B′','Em dùng thước nối đỉnh A trên trục d với điểm đối xứng B′.','Đoạn AB′ đối xứng với đoạn AB qua d.',{type:'line',a:A,b:B1,rulerSpan:[A,B1],result:true},'ruler',1100),
   step('Nối B′ với C′','Em nối tiếp B′ với C′.','Đoạn B′C′ có độ dài bằng đúng đoạn BC.',{type:'line',a:B1,b:C1,rulerSpan:[B1,C1],result:true},'ruler',1100),
   step('Nối C′ về D khép kín hình đối xứng','Em nối C′ với đỉnh D trên trục d để hoàn thiện nửa bên phải.','Hai nửa trái phải đối xứng tuyệt đối qua trục d.',{type:'line',a:C1,b:D,rulerSpan:[C1,D],result:true},'ruler',1100),
   step('Tô nền kiểm tra đối xứng','Em tô nhẹ toàn bộ hình hoàn thiện để quan sát tính cân đối hai bên trục d.','Bật "Nét phụ" để xem lại các đường gióng vuông góc BB′ và CC′.',{type:'polygonFill',points:[A,B,C,D,C1,B1],fill:'#10a683',opacity:.12,focusPoints:[]},'none',800),
   step('Hoàn thành','Em đã hoàn thiện chính xác hình đối xứng qua trục thẳng đứng d trên lưới ô vuông.','Kiểm tra lại khoảng cách từng cặp đỉnh tới trục d.',{type:'finishSummary',vertex:A,items:['B, B′ cách d đều 3 ô','C, C′ cách d đều 2 ô','BB′ ⊥ d và CC′ ⊥ d','Hoàn thiện hình đối xứng qua đường thẳng d']},'none',1250)
  ]
 };
}

export function createH629(){
 // Xác định tâm đối xứng O của hình bình hành ABCD bằng giao điểm hai đường chéo
 const A=[300,400],B=[560,400],C=[660,220],D=[400,220];
 const O=lineIntersection(A,C,B,D); // [480, 310]
 const rA=reflectPointAcrossPoint(A,O),rB=reflectPointAcrossPoint(B,O);
 const ok=dist(rA,C)<1e-6&&dist(rB,D)<1e-6&&Math.abs(dist(O,A)-dist(O,C))<1e-6&&Math.abs(dist(O,B)-dist(O,D))<1e-6;
 const checkItems=['O là giao điểm của hai đường chéo AC và BD.','OA = OC và OB = OD (O là trung điểm mỗi đường chéo).','Khi quay hình bình hành 180° quanh O, hình trùng khít với chính nó.'];
 return {
  id:'H6-29',grade:6,chapter:'Chương V · Tính đối xứng của hình phẳng',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Xác định tâm đối xứng của hình phẳng',
  sidebarTitle:'Xác định tâm đối xứng của hình phẳng',
  subtitle:'Đề bài mẫu: Xác định tâm đối xứng O của hình bình hành ABCD bằng giao hai đường chéo',
  problem:'Cho hình bình hành ABCD. Kẻ hai đường chéo AC và BD để xác định tâm đối xứng O và kiểm tra tính đối xứng qua tâm O.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B22,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,O},
  proof:{OA:dist(O,A),OC:dist(O,C),OB:dist(O,B),OD:dist(O,D),verified:ok},
  measure:{OA:dist(O,A)/50,OC:dist(O,C)/50,OB:dist(O,B)/50,OD:dist(O,D)/50},
  steps:[
   step('Quan sát hình bình hành ABCD','Ta có hình bình hành ABCD với các cặp cạnh đối song song và bằng nhau.','Hình bình hành có tâm đối xứng nhưng tổng quát không có trục đối xứng.',{type:'polygonFill',points:[A,B,C,D],fill:'#10a683',opacity:.1,focusPoints:[]},'none',750),
   step('Quan sát các cạnh AB, BC, CD, DA','Cạnh đáy AB = 5 cm và cạnh trên DC = 5 cm song song nhau.','Xác định hai cặp đỉnh đối nhau: (A, C) và (B, D).',{type:'line',a:A,b:B},'none',650),
   step('Quan sát cạnh BC','Hai đỉnh đối diện thứ nhất là A và C.','Không nối nhầm hai đỉnh kề nhau thành đường chéo.',{type:'line',a:B,b:C},'none',650),
   step('Quan sát cạnh CD','Hai đỉnh đối diện thứ hai là B và D.','Hai cặp cạnh đối của hình bình hành song song và bằng nhau.',{type:'line',a:C,b:D},'none',650),
   step('Hoàn thiện khung hình bình hành','Đóng kín cạnh DA để quan sát trọn vẹn hình bình hành ABCD.','Giữ nguyên vị trí bốn đỉnh A, B, C, D.',{type:'line',a:D,b:A},'none',650),
   step('Đặt thước qua hai đỉnh đối A và C','Em đặt mép thước đi qua chính xác hai đỉnh đối diện A và C.','Đường chéo nối hai đỉnh đối nhau, không nối hai đỉnh kề.',{type:'rulerPlace',fromOrigin:[240,520],fromAngle:0,a:A,b:C,length:dist(A,C),focusPoints:[A,C]},'ruler',1200,{kind:'ruler',a:A,b:C}),
   step('Kẻ đường chéo thứ nhất AC','Em kẻ đường chéo AC bằng nét đứt mảnh.','Giữ thước cố định để nét đi qua đúng A và C.',{type:'line',a:A,b:C,aux:true,rulerSpan:[A,C]},'ruler',1350,null),
   step('Đặt thước qua hai đỉnh đối B và D','Em đặt mép thước qua cặp đỉnh đối diện còn lại là B và D.','Căn chính xác qua cả hai đỉnh B và D.',{type:'rulerPlace',fromOrigin:[280,520],fromAngle:0,a:D,b:B,length:dist(D,B),focusPoints:[B,D]},'ruler',1200,{kind:'ruler',a:D,b:B}),
   step('Kẻ đường chéo thứ hai BD','Em kẻ đường chéo BD cắt đường chéo AC tại một điểm duy nhất.','Hai đường chéo cắt nhau ở bên trong hình bình hành.',{type:'line',a:D,b:B,aux:true,rulerSpan:[D,B]},'ruler',1350,null),
   step('Đánh dấu tâm đối xứng O','Em chấm giao điểm O của hai đường chéo AC và BD.','Điểm O cách đều A, C (OA = OC) và cách đều B, D (OB = OD).',{type:'point',p:O,name:'O',dx:0,dy:-12,smoothTouch:true},'pencil',1050),
   step('Đánh dấu OA = OC và OB = OD','Ký hiệu chứng tỏ O là trung điểm của cả hai đường chéo — chính là tâm đối xứng của hình bình hành.','Quay hình 180° quanh O thì A trùng C và B trùng D.',{type:'ticks',a:O,b:A,count:1},'pencil',900),
   step('Ký hiệu đoạn đối xứng OC','Đánh dấu OC bằng OA để thấy rõ tính đối xứng tâm tại O.','Hai nửa của đường chéo phải dùng cùng một kiểu gạch ký hiệu.',{type:'ticks',a:O,b:C,count:1},'pencil',900),
   step('Hoàn thành','Giao điểm O của hai đường chéo chính là tâm đối xứng của hình bình hành ABCD.','Mọi hình bình hành, hình chữ nhật, hình thoi, hình vuông đều có tâm đối xứng là giao hai đường chéo.',{type:'finishSummary',vertex:O,items:['O = AC ∩ BD','OA = OC và OB = OD','Quay 180° trùng chính nó','Tâm đối xứng O của hình bình hành ABCD']},'none',1250)
  ]
 };
}

export function createH630(){
 // Hoàn thiện hình đối xứng qua tâm O trên lưới ô vuông
 const O=[480,300];
 const A=[330,200],B=[430,150],C=[380,250];
 const A1=reflectPointAcrossPoint(A,O); // [630, 400]
 const B1=reflectPointAcrossPoint(B,O); // [530, 450]
 const C1=reflectPointAcrossPoint(C,O); // [580, 350]
 const ok=dist(O,A)===dist(O,A1)&&dist(O,B)===dist(O,B1)&&dist(O,C)===dist(O,C1);
 const checkItems=['A′ đối xứng với A qua O (O là trung điểm AA′).','B′ đối xứng với B qua O (O là trung điểm BB′).','C′ đối xứng với C qua O (O là trung điểm CC′); ΔA′B′C′ đối xứng với ΔABC qua tâm O.'];
 return {
  id:'H6-30',grade:6,chapter:'Chương V · Tính đối xứng của hình phẳng',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ và hoàn thiện hình đối xứng qua một điểm trên lưới',
  sidebarTitle:'Vẽ/hoàn thiện hình đối xứng qua một điểm trên lưới',
  subtitle:'Đề bài mẫu: Vẽ tam giác A′B′C′ đối xứng với tam giác ABC qua tâm O trên lưới ô vuông',
  problem:'Trên lưới ô vuông, cho tâm đối xứng O và tam giác ABC. Hãy dựng ba điểm đối xứng A′, B′, C′ qua tâm O rồi nối thành tam giác A′B′C′.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B22,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,A,B,C,A1,B1,C1},
  proof:{eqA:Math.abs(dist(O,A)-dist(O,A1))<1e-6,eqB:Math.abs(dist(O,B)-dist(O,B1))<1e-6,eqC:Math.abs(dist(O,C)-dist(O,C1))<1e-6,verified:ok},
  measure:{OA:dist(O,A)/50,OB:dist(O,B)/50,OC:dist(O,C)/50},
  steps:[
   step('Quan sát tâm đối xứng O','Điểm O ở chính giữa lưới ô vuông là tâm đối xứng.','Mỗi điểm và ảnh của nó phải nằm thẳng hàng với O và cách đều O.',{type:'point',p:O,name:'O',dx:18,dy:-4},'none',850),
   step('Quan sát tam giác gốc ABC','Tam giác ABC nằm ở phía trên bên trái tâm O trên các giao điểm lưới.','Đếm tọa độ ô ngang và ô dọc từ mỗi đỉnh tới O.',{type:'polygonFill',points:[A,B,C],fill:'#3b82f6',opacity:.12,focusPoints:[]},'none',800),
   step('Quan sát cạnh AB của tam giác gốc','Cạnh AB nối hai đỉnh trên lưới ô vuông.','Đọc rõ số ô ngang và dọc từ từng đỉnh đến tâm O.',{type:'line',a:A,b:B},'none',700),
   step('Quan sát cạnh BC của hình gốc','Đỉnh A cách O sang trái 3 ô, lên trên 2 ô; B sang trái 1 ô, lên trên 3 ô; C sang trái 2 ô, lên trên 1 ô.','Không đếm nhầm khoảng cách ô lưới.',{type:'line',a:B,b:C},'none',700),
   step('Quan sát cạnh CA của hình gốc','Khép kín tam giác gốc ABC, chuẩn bị dựng lần lượt ba đỉnh đối xứng qua tâm O.','Mọi tia nối đỉnh gốc với đỉnh ảnh đều phải đi qua tâm O.',{type:'line',a:C,b:A},'none',700),
   step('Kẻ tia phụ từ A qua O lấy A′','Đặt thước qua A và O kẻ tia phụ; từ O đi sang phải 3 ô, xuống dưới 2 ô được A′ (OA′ = OA).','Phải đảo ngược cả chiều ngang lẫn chiều dọc qua tâm O.',{type:'line',a:A,b:A1,aux:true,rulerSpan:[A,A1]},'ruler',1300),
   step('Chấm điểm đối xứng A′','Em chấm điểm A′ cách O sang phải 3 ô và xuống dưới 2 ô.','O là trung điểm của đoạn thẳng AA′.',{type:'point',p:A1,name:"A'",dx:18,dy:22,smoothTouch:true},'pencil',950),
   step('Kẻ tia phụ từ B qua O lấy B′','Từ B qua O, em đi sang phải 1 ô và xuống dưới 3 ô để xác định điểm B′ (OB′ = OB).','Không lấy nhầm đối xứng trục thay cho đối xứng tâm.',{type:'line',a:B,b:B1,aux:true,rulerSpan:[B,B1]},'ruler',1300),
   step('Chấm điểm đối xứng B′','Em chấm điểm B′ trên giao điểm lưới đối diện B qua O.','Kiểm tra B, O, B′ thẳng hàng.',{type:'point',p:B1,name:"B'",dx:-14,dy:36,smoothTouch:true},'pencil',950),
   step('Kẻ tia phụ từ C qua O lấy C′','Từ C qua O, em đi sang phải 2 ô và xuống dưới 1 ô để xác định điểm C′ (OC′ = OC).','O là trung điểm của đoạn CC′.',{type:'line',a:C,b:C1,aux:true,rulerSpan:[C,C1]},'ruler',1300),
   step('Chấm điểm đối xứng C′','Em chấm điểm C′ trên đúng giao điểm lưới cách O sang phải 2 ô, xuống dưới 1 ô.','Kiểm tra C, O, C′ thẳng hàng và OC = OC′.',{type:'point',p:C1,name:"C'",dx:18,dy:-4,smoothTouch:true},'pencil',950),
   step('Nối cạnh A′B′','Em đặt thước nối A′ với B′ tạo cạnh thứ nhất của tam giác ảnh.','Tam giác A′B′C′ bằng tam giác ABC nhưng quay ngược 180° qua O.',{type:'line',a:A1,b:B1,rulerSpan:[A1,B1],result:true},'ruler',1050),
   step('Nối cạnh B′C′','Em nối tiếp cạnh B′C′.','Độ dài B′C′ bằng đúng độ dài BC.',{type:'line',a:B1,b:C1,rulerSpan:[B1,C1],result:true},'ruler',1000),
   step('Khép kín tam giác ảnh A′B′C′','Em nối C′ với A′ để khép kín tam giác ảnh A′B′C′.','Bật "Nét phụ" để thấy cả ba đường nối AA′, BB′, CC′ đều đi qua tâm O.',{type:'line',a:C1,b:A1,rulerSpan:[C1,A1],result:true},'ruler',1050),
   step('Tô nền hình ảnh đối xứng','Tô nhẹ tam giác A′B′C′ để đối chiếu với tam giác gốc ABC qua tâm O.','Hai tam giác đối xứng tâm luôn có kích thước bằng nhau.',{type:'polygonFill',points:[A1,B1,C1],fill:'#10a683',opacity:.15,focusPoints:[]},'none',750),
   step('Hoàn thành','Em đã hoàn thiện chính xác tam giác A′B′C′ đối xứng với tam giác ABC qua tâm O trên lưới ô vuông.','Kiểm tra O là trung điểm của AA′, BB′ và CC′.',{type:'finishSummary',vertex:O,items:['OA = OA′','OB = OB′','OC = OC′','Tam giác A′B′C′ đối xứng tam giác ABC qua tâm O']},'none',1250)
  ]
 };
}

export function createH631(){
 // Vẽ mẫu trang trí hình học đối xứng trên lưới ô vuông: hình vuông ngoài 4x4 lồng hình thoi/vuông xoay 45°
 const O=[480,300];
 const P1=[380,200],P2=[580,200],P3=[580,400],P4=[380,400];
 const M1=[480,200],M2=[580,300],M3=[480,400],M4=[380,300];
 const dOuter=dist(P1,P2),dInner=dist(M1,M2);
 const ok=Math.abs(dOuter-200)<1e-6&&Math.abs(dInner-Math.hypot(100,100))<1e-6;
 const checkItems=['Khung ngoài là hình vuông cạnh 4 ô (4 cm) cân đối quanh tâm O.','Hình bên trong nối 4 trung điểm cạnh tạo hình vuông xoay 45° cân xứng.','Mẫu họa tiết vừa có 4 trục đối xứng vừa có tâm đối xứng O.'];
 return {
  id:'H6-31',grade:6,chapter:'Chương V · Tính đối xứng của hình phẳng',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ lại mẫu hình học trang trí có lưới ô vuông',
  sidebarTitle:'Vẽ lại mẫu hình học hoặc trang trí có lưới ô vuông',
  subtitle:'Đề bài mẫu: Vẽ họa tiết gạch bông hình vuông lồng nhau cân đối trên lưới ô vuông 4 × 4',
  problem:'Dựa vào lưới ô vuông (mỗi ô 1 cm), vẽ mẫu họa tiết hình vuông ngoài cạnh 4 ô, dùng compa dựng trung điểm bốn cạnh rồi nối thành hình vuông bên trong.',
  tools:['Thước thẳng','Compa','Bút chì'],source:'SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 21–22: Tính đối xứng của hình phẳng',sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,P1,P2,P3,P4,M1,M2,M3,M4},
  proof:{outerCm:dOuter/50,innerCm:dInner/50,verified:ok},
  measure:{outerGrid:4,innerSideUnits:dInner},
  steps:[
   step('Chấm tâm O của mẫu họa tiết','Em chọn một giao điểm lưới O ở giữa bảng làm tâm đối xứng của họa tiết.','Từ tâm O đếm đều 2 ô ra mỗi hướng.',{type:'point',p:O,name:'O',dx:14,dy:-4,aux:true,smoothTouch:true},'pencil',850),
   step('Chấm 4 đỉnh khung vuông 4 × 4 quanh O','Em chấm góc trên-trái A và góc trên-phải B, mỗi đỉnh cách O đúng 2 ô ngang và 2 ô dọc.','Đếm chính xác trên đường lưới để khung không bị méo.',{type:'point',p:P1,name:'A',dx:-18,dy:-6,smoothTouch:true},'pencil',800),
   step('Chấm các đỉnh B, C, D của khung ngoài','Em chấm đỉnh B cách A sang phải đúng 4 ô lưới.','Cạnh AB nằm trùng đường lưới ngang.',{type:'point',p:P2,name:'B',dx:18,dy:-6,smoothTouch:true},'pencil',800),
   step('Chấm đỉnh C và D phía dưới','Em chấm đỉnh C phía dưới B đúng 4 ô và đỉnh D phía dưới A đúng 4 ô.','Kiểm tra ABCD tạo hình vuông 4 × 4 ô.',{type:'point',p:P3,name:'C',dx:18,dy:24,smoothTouch:true},'pencil',800),
   step('Chấm đỉnh D','Em chấm đỉnh thứ tư D khép khung lưới 4 × 4.','Kiểm tra D nằm thẳng hàng dọc với A và thẳng hàng ngang với C.',{type:'point',p:P4,name:'D',dx:-18,dy:24,smoothTouch:true},'pencil',800),
   step('Kẻ cạnh AB của khung vuông','Em dùng thước nối A với B dọc theo đường lưới ngang.','Kẻ gọn nét, dừng đúng ở hai đỉnh lưới.',{type:'line',a:P1,b:P2,rulerSpan:[P1,P2]},'ruler',950),
   step('Kẻ cạnh BC của khung vuông','Em kẻ tiếp cạnh đứng BC dọc theo đường lưới.','Chiều dài cạnh BC đúng bằng 4 ô.',{type:'line',a:P2,b:P3,rulerSpan:[P2,P3]},'ruler',950),
   step('Kẻ cạnh CD của khung vuông','Em kẻ tiếp cạnh dưới CD dọc theo đường lưới ngang.','Cạnh CD song song và bằng cạnh AB.',{type:'line',a:P3,b:P4,rulerSpan:[P3,P4]},'ruler',950),
   step('Khép khung cạnh DA','Em nối D về A hoàn tất khung hình vuông ABCD cạnh 4 ô.','Chuẩn bị dùng compa dựng trung điểm bốn cạnh.',{type:'line',a:P4,b:P1,rulerSpan:[P4,P1]},'ruler',950),
   ...constructMidpointWithCompass({A:P1,B:P2,nameA:'A',nameB:'B',midName:'M',pName:'U1',qName:'V1',radiusFactor:0.64,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:P2,B:P3,nameA:'B',nameB:'C',midName:'N',pName:'U2',qName:'V2',radiusFactor:0.64,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:P3,B:P4,nameA:'C',nameB:'D',midName:'P',pName:'U3',qName:'V3',radiusFactor:0.64,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:P4,B:P1,nameA:'D',nameB:'A',midName:'Q',pName:'U4',qName:'V4',radiusFactor:0.64,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Nối cạnh chéo MN','Em đặt thước nối trung điểm M với trung điểm N.','Bốn đoạn thẳng chéo bằng nhau tạo họa tiết cân xứng.',{type:'line',a:M1,b:M2,rulerSpan:[M1,M2],result:true},'ruler',950),
   step('Nối cạnh chéo NP','Em nối tiếp N với P.','Giữ mép thước đi qua đúng hai điểm N và P.',{type:'line',a:M2,b:M3,rulerSpan:[M2,M3],result:true},'ruler',900),
   step('Nối cạnh chéo PQ','Em nối tiếp P với Q.','Độ dài PQ bằng đúng MN và NP.',{type:'line',a:M3,b:M4,rulerSpan:[M3,M4],result:true},'ruler',900),
   step('Nối cạnh chéo QM','Em nối Q về M khép kín họa tiết trung tâm MNPQ.','Bốn cạnh MNPQ tạo thành hình vuông xoay 45°.',{type:'line',a:M4,b:M1,rulerSpan:[M4,M1],result:true},'ruler',950),
   step('Tô màu hoàn thiện họa tiết','Tô nhẹ miền họa tiết để thấy rõ tính đối xứng trục và đối xứng tâm của gạch bông trang trí.','Mỗi họa tiết hình học đối xứng đều dựa trên tọa độ lưới chính xác.',{type:'polygonFill',points:[M1,M2,M3,M4],fill:'#0c7866',opacity:.18,focusPoints:[]},'none',850),
   step('Hoàn thành','Em đã vẽ lại hoàn chỉnh mẫu trang trí hình học cân đối trên lưới ô vuông 4 × 4.','Mẫu họa tiết có cả 4 trục đối xứng lẫn tâm đối xứng O.',{type:'finishSummary',vertex:O,items:['Khung vuông 4 × 4 ô','Nối 4 trung điểm M, N, P, Q','Có trục & tâm đối xứng','Mẫu trang trí hình học trên lưới ô vuông']},'none',1250)
  ]
 };
}

export const groupCSymmetryLessons=[
 createH627,createH628,createH629,createH630,createH631
];
