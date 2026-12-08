import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 cross2,
 projectToLine,
 lineIntersection,
 pointSegmentDistance,
 segmentEndpoint,
 isCollinear,
 verifySegmentLength
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='')=>({
 title,teacher,warning,action,instrument,duration,afterTool,check
});

const SOURCE_B32='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 32: Điểm và đường thẳng';
const SOURCE_B33='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 33: Điểm nằm giữa hai điểm. Tia';
const SOURCE_B34='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 34: Đoạn thẳng. Độ dài đoạn thẳng';
const SOURCE_B35='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 35: Trung điểm của đoạn thẳng';
const NOTE_V4='Kịch bản chia nhỏ từng thao tác là đề xuất sư phạm bổ trợ, không phải phần trích nguyên văn SGK.';

export function createH601(){
 const d0=[190,340],d1=[770,340],A=[360,340],B=[590,340],C=[480,200];
 const rLen=580,rEnd=polar(d0,rLen,0);
 const distA=pointSegmentDistance(A,d0,d1),distB=pointSegmentDistance(B,d0,d1),distC=pointSegmentDistance(C,d0,d1);
 const checkItems=['A ∈ d và B ∈ d (cùng nằm trên đường thẳng d).','C ∉ d (nằm ngoài đường thẳng d).','Tên điểm viết chữ in hoa, tên đường thẳng viết chữ in thường.'];
 return {
  id:'H6-01',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Chấm điểm, đặt tên và biểu diễn điểm thuộc, không thuộc đường thẳng',
  sidebarTitle:'Chấm điểm, đặt tên và biểu diễn điểm thuộc/không thuộc đường thẳng',
  subtitle:'Đề bài mẫu: Vẽ đường thẳng d, lấy A, B ∈ d và C ∉ d',
  problem:'Vẽ đường thẳng d, chấm hai điểm A, B thuộc đường thẳng d và điểm C không thuộc đường thẳng d.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B32,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{d0,d1,A,B,C},
  proof:{onLineA:distA<1e-6,onLineB:distB<1e-6,offLineC:distC>20,verified:distA<1e-6&&distB<1e-6&&distC>20},
  measure:{distA,distB,distC},
  steps:[
   step('Đưa thước vào bảng vẽ','Em đặt thước thẳng nằm ngang ở giữa trang vở.','Đặt thước ngay ngắn, để đủ khoảng trống phía trên và dưới.',{type:'rulerPlace',fromOrigin:[150,535],fromAngle:.12,a:d0,b:rEnd,length:rLen,focusPoints:[d0]},'ruler',1200,{kind:'ruler',a:d0,b:rEnd}),
   step('Kẻ đường thẳng d','Em giữ thước cố định rồi kéo bút chì vẽ đường thẳng d.','Đường thẳng không bị giới hạn hai đầu, đặt tên bằng chữ thường d.',{type:'line',a:d0,b:d1,rulerSpan:[d0,rEnd],lineLabel:{p:d1,text:'d',dx:20,dy:6}},'ruler',1450,{kind:'ruler',a:d0,b:rEnd}),
   step('Nhấc bút chì','Em nhấc đầu bút chì khỏi mặt giấy.','Không kéo thêm nét thừa khi nhấc bút.',{type:'pencilLift',from:d1,to:[d1[0]+35,d1[1]-45],restingTool:{kind:'ruler',a:d0,b:rEnd},focusPoints:[]},'pencil',850,{kind:'ruler',a:d0,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi đường thẳng d để chuẩn bị chấm điểm.','Không làm lem nét đường thẳng d.',{type:'rulerLift',a:d0,b:rEnd,toOrigin:[150,555],toAngle:.14,focusPoints:[]},'ruler',1100,null),
   step('Chấm điểm A trên d','Em chấm một chấm nhỏ nằm ngay trên đường thẳng d và đặt tên là A.','Tên điểm dùng chữ in hoa A, chấm phải nằm đúng trên nét d.',{type:'point',p:A,name:'A',dx:0,dy:-8,smoothTouch:true},'pencil',1000),
   step('Chấm điểm B trên d','Em chấm thêm điểm B khác A ngay trên đường thẳng d.','B phải nằm trên đường thẳng d và tách biệt rõ với A.',{type:'point',p:B,name:'B',dx:0,dy:-8,smoothTouch:true},'pencil',1000),
   step('Xác định vị trí ngoài d','Em chọn một vị trí nằm phía trên, cách hẳn đường thẳng d.','Không chọn vị trí quá sát d dễ gây hiểu nhầm là thuộc d.',{type:'highlight',p:C,label:'Ngoài đường thẳng d',focusPoints:[C]},'pencil',1000),
   step('Chấm điểm C ngoài d','Em chấm điểm C tại vị trí ngoài đường thẳng d.','Điểm C không được chạm vào đường thẳng d.',{type:'point',p:C,name:'C',dx:0,dy:-8,smoothTouch:true},'pencil',1000),
   step('Kiểm tra A ∈ d và B ∈ d','Em quan sát thấy A và B đều nằm trên nét thẳng d, ta viết A ∈ d, B ∈ d.','Không viết nhầm ký hiệu ∈ thành ∉.',{type:'highlight',p:A,label:'A ∈ d, B ∈ d',focusPoints:[A,B]},'none',1100),
   step('Kiểm tra C ∉ d','Điểm C nằm ngoài đường thẳng d nên ta viết C ∉ d.','Phân biệt rõ vị trí thuộc và không thuộc đường thẳng.',{type:'highlight',p:C,label:'C ∉ d',focusPoints:[C]},'none',1050),
   step('Hoàn thành','Em đã biểu diễn đúng đường thẳng d cùng A ∈ d, B ∈ d và C ∉ d.','Kiểm tra chữ in hoa cho điểm và chữ in thường cho đường thẳng.',{type:'finishSummary',vertex:A,items:['A ∈ d, B ∈ d','C ∉ d','Chữ hoa: điểm; chữ thường: đường','Biểu diễn điểm thuộc và không thuộc đường thẳng d']},'none',1200)
  ]
 };
}

export function createH602(){
 const A=[290,360],B=[640,250];
 const theta=angle(A,B);
 const d0=lerp(A,B,-0.25),d1=lerp(A,B,1.25);
 const rLen=dist(d0,d1)+20,rEnd=polar(d0,rLen,theta);
 const nearO=[220,455],nearA=0.05;
 const checkItems=['Đường thẳng d đi qua chính xác cả hai điểm A và B.','Đường thẳng kéo dài về cả hai phía vượt qua A và B.','Có duy nhất một đường thẳng đi qua hai điểm phân biệt A và B.'];
 return {
  id:'H6-02',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Dùng thước thẳng vẽ đường thẳng đi qua hai điểm',
  sidebarTitle:'Dùng thước thẳng vẽ đường thẳng đi qua hai điểm',
  subtitle:'Đề bài mẫu: Cho hai điểm phân biệt A, B. Vẽ đường thẳng d đi qua A và B',
  problem:'Cho hai điểm phân biệt A và B. Dùng thước thẳng vẽ đường thẳng d đi qua hai điểm A và B.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B32,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,d0,d1},
  proof:{distinct:dist(A,B)>10,collinearStart:isCollinear(d0,A,B),collinearEnd:isCollinear(A,B,d1),verified:dist(A,B)>10&&isCollinear(d0,A,B)&&isCollinear(A,B,d1)},
  measure:{AB:dist(A,B)/SVG_UNITS_PER_CM,lineLen:dist(d0,d1)},
  steps:[
   step('Chấm điểm A','Em chấm điểm A ở phía dưới bên trái trang giấy.','Chấm nhỏ gọn, rõ nét.',{type:'point',p:A,name:'A',dx:-14,dy:-8,smoothTouch:true},'pencil',950),
   step('Chấm điểm B','Em chấm điểm B phân biệt với A ở phía trên bên phải.','Hai điểm A và B phải phân biệt rõ ràng.',{type:'point',p:B,name:'B',dx:10,dy:-10,smoothTouch:true},'pencil',950),
   step('Đưa thước vào bảng vẽ','Em đưa thước thẳng vào gần hai điểm A và B.','Không để thân thước che khuất điểm A hoặc B.',{type:'rulerPlace',fromOrigin:[140,545],fromAngle:.18,a:nearO,b:polar(nearO,rLen,nearA),length:rLen,focusPoints:[A,B]},'ruler',1200,{kind:'ruler',a:nearO,b:polar(nearO,rLen,nearA)}),
   step('Áp mép thước qua A','Em dịch thước để mép kẻ đi qua điểm A trước.','Căn đúng mép thẳng dùng để kẻ.',{type:'rulerPlace',fromOrigin:nearO,fromAngle:nearA,a:d0,b:polar(d0,rLen,nearA),length:rLen,lowLift:true,focusPoints:[A]},'ruler',1200,{kind:'ruler',a:d0,b:polar(d0,rLen,nearA)}),
   step('Xoay thước qua đúng A và B','Em xoay nhẹ thước để cùng một mép thẳng đi qua cả A lẫn B.','Mép thước phải đi qua đúng tâm hai chấm A và B.',{type:'rulerRotate',pivot:d0,length:rLen,fromAngle:nearA,toAngle:theta,focusPoints:[A,B]},'ruler',1350,{kind:'ruler',a:d0,b:rEnd}),
   step('Kẻ đường thẳng qua A và B','Em giữ chặt thước rồi kẻ một nét liền kéo dài vượt qua cả A và B.','Đây là đường thẳng nên không dừng cụt tại A và B.',{type:'line',a:d0,b:d1,rulerSpan:[d0,rEnd],result:true,lineLabel:{p:d1,text:'d',dx:16,dy:-2}},'ruler',1600,{kind:'rulerWithPencil',a:d0,b:rEnd,pencilAt:d1}),
   step('Nhấc bút chì','Em nhấc đầu bút chì lên khỏi mặt giấy.','Không để bút vạch thêm nét phụ.',{type:'pencilLift',from:d1,to:[d1[0]+35,d1[1]-40],restingTool:{kind:'ruler',a:d0,b:rEnd},focusPoints:[]},'pencil',850,{kind:'ruler',a:d0,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi hình để quan sát đường thẳng d.','Giữ nguyên nét đã vẽ và nhãn hai điểm A, B.',{type:'rulerLift',a:d0,b:rEnd,toOrigin:[160,555],toAngle:.1,focusPoints:[]},'ruler',1100,null),
   step('Kiểm tra đường thẳng d','Em kiểm tra đường thẳng d đi đúng qua cả A và B, kéo dài về hai phía.','Qua hai điểm phân biệt chỉ có đúng một đường thẳng.',{type:'highlight',p:lerp(A,B,.5),label:'d đi qua A và B',focusPoints:[A,B]},'none',1100),
   step('Hoàn thành','Em đã vẽ xong đường thẳng d đi qua hai điểm phân biệt A và B.','Phân biệt đường thẳng kéo dài hai phía với đoạn thẳng AB.',{type:'finishSummary',vertex:A,items:['A ∈ d và B ∈ d','Kéo dài về hai phía','Duy nhất 1 đường thẳng','Đường thẳng d đi qua hai điểm A và B']},'none',1200)
  ]
 };
}

export function createH603(){
 const d0=[190,360],d1=[770,360],A=[280,360],B=[470,360],C=[670,360],D=[490,210];
 const rLen=580,rEnd=polar(d0,rLen,0);
 const checkItems=['A, B, C cùng nằm trên đường thẳng d nên ba điểm A, B, C thẳng hàng.','D không nằm trên d nên ba điểm A, B, D không thẳng hàng.','Điểm B nằm giữa hai điểm A và C.'];
 return {
  id:'H6-03',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ ba điểm thẳng hàng và không thẳng hàng',
  sidebarTitle:'Vẽ ba điểm thẳng hàng, không thẳng hàng',
  subtitle:'Đề bài mẫu: Vẽ A, B, C thẳng hàng trên đường thẳng d và điểm D sao cho A, B, D không thẳng hàng',
  problem:'Vẽ đường thẳng d, lấy ba điểm A, B, C thẳng hàng trên d và lấy thêm điểm D để ba điểm A, B, D không thẳng hàng.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B32,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{d0,d1,A,B,C,D},
  proof:{collinearABC:isCollinear(A,B,C),nonCollinearABD:!isCollinear(A,B,D),verified:isCollinear(A,B,C)&&!isCollinear(A,B,D)},
  measure:{distAB:dist(A,B),distBC:dist(B,C),distDToLine:pointSegmentDistance(D,d0,d1)},
  steps:[
   step('Đặt thước nằm ngang','Em đặt thước thẳng nằm ngang trên trang giấy để kẻ đường thẳng chuẩn.','Giữ mép thước thật phẳng để ba điểm nằm đúng trên một đường.',{type:'rulerPlace',fromOrigin:[150,545],fromAngle:.12,a:d0,b:rEnd,length:rLen,focusPoints:[d0]},'ruler',1200,{kind:'ruler',a:d0,b:rEnd}),
   step('Kẻ đường thẳng d','Em kẻ đường thẳng d dọc theo mép thước.','Đường thẳng d giúp xác định chính xác ba điểm thẳng hàng.',{type:'line',a:d0,b:d1,rulerSpan:[d0,rEnd],lineLabel:{p:d1,text:'d',dx:20,dy:6}},'ruler',1450,{kind:'ruler',a:d0,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi đường thẳng d.','Không làm mờ nét đường thẳng d.',{type:'rulerLift',a:d0,b:rEnd,toOrigin:[150,555],toAngle:.12,focusPoints:[]},'ruler',1050,null),
   step('Chấm điểm A trên d','Em chấm điểm thứ nhất A nằm trên đường thẳng d.','Điểm A phải nằm đúng trên nét thẳng d.',{type:'point',p:A,name:'A',dx:0,dy:-8,smoothTouch:true},'pencil',950),
   step('Chấm điểm B trên d','Em chấm điểm thứ hai B nằm trên đường thẳng d ở giữa.','B không được lệch lên trên hay xuống dưới đường thẳng d.',{type:'point',p:B,name:'B',dx:0,dy:-8,smoothTouch:true},'pencil',950),
   step('Chấm điểm C trên d','Em chấm điểm thứ ba C cũng nằm trên đường thẳng d.','Cả ba điểm A, B, C cùng thuộc d nên thẳng hàng.',{type:'point',p:C,name:'C',dx:0,dy:-8,smoothTouch:true},'pencil',950),
   step('Nhận xét ba điểm thẳng hàng','Cả A, B, C cùng thuộc đường thẳng d nên A, B, C là ba điểm thẳng hàng.','Điểm B nằm giữa A và C.',{type:'highlight',p:B,label:'A, B, C thẳng hàng',focusPoints:[A,B,C]},'none',1100),
   step('Chấm điểm D nằm ngoài d','Em chấm thêm điểm D ở phía trên, nằm hẳn ngoài đường thẳng d.','D phải cách rõ đường thẳng d để không thẳng hàng với A, B.',{type:'point',p:D,name:'D',dx:0,dy:-8,smoothTouch:true},'pencil',1000),
   step('Kẻ nét phụ kiểm tra AD, BD','Em quan sát: không có đường thẳng nào đi qua đồng thời cả ba điểm A, B, D.','Nét phụ chỉ dùng để kiểm tra trực quan, có thể ẩn khi kết thúc.',{type:'line',a:A,b:D,aux:true,rulerSpan:[A,D]},'ruler',1200,null),
   step('Nhận xét ba điểm không thẳng hàng','Vì D ∉ d nên ba điểm A, B, D không thẳng hàng.','Dùng thước áp qua A, B sẽ thấy mép thước không đi qua D.',{type:'highlight',p:D,label:'A, B, D không thẳng hàng',focusPoints:[A,B,D]},'none',1100),
   step('Hoàn thành','Em đã phân biệt và vẽ đúng bộ ba điểm thẳng hàng (A, B, C) và không thẳng hàng (A, B, D).','Muốn kiểm tra 3 điểm thẳng hàng, hãy đặt mép thước thẳng đi qua 2 điểm rồi xem điểm thứ 3 có nằm trên mép thước không.',{type:'finishSummary',vertex:B,items:['A, B, C thẳng hàng (∈ d)','A, B, D không thẳng hàng','B nằm giữa A và C','Phân biệt ba điểm thẳng hàng và không thẳng hàng']},'none',1200)
  ]
 };
}

export function createH604(){
 const a0=[200,380],a1=[760,380];
 const b0=[200,250],b1=[760,250];
 const vec=[a1[0]-a0[0],a1[1]-a0[1]];
 const foot=projectToLine(b0,a0,a1);
 const c0=[330,450],c1=[600,150];
 const I=lineIntersection(a0,a1,c0,c1);
 const J=lineIntersection(b0,b1,c0,c1);
 const rLen=560;
 const parallelCross=cross2([a1[0]-a0[0],a1[1]-a0[1]],[b1[0]-b0[0],b1[1]-b0[1]]);
 const checkItems=['Đường thẳng a và b song song nhau (a ∥ b, không có điểm chung).','Đường thẳng c cắt a tại I và cắt b tại J.','Nếu hai đường thẳng có từ hai điểm chung phân biệt trở lên thì chúng trùng nhau.'];
 return {
  id:'H6-04',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hai đường thẳng cắt nhau, song song hoặc trùng nhau',
  sidebarTitle:'Vẽ hai đường thẳng cắt nhau, song song hoặc trùng nhau',
  subtitle:'Đề bài mẫu: Vẽ hai đường thẳng song song a ∥ b bằng ê-ke trượt và đường thẳng c cắt chúng tại I, J',
  problem:'Vẽ đường thẳng a, dùng ê-ke và thước thẳng vẽ đường thẳng b song song với a, sau đó vẽ đường thẳng c cắt a tại I và cắt b tại J.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SOURCE_B32,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{a0,a1,b0,b1,c0,c1,I,J},
  proof:{parallel:Math.abs(parallelCross)<1e-6,hasI:Boolean(I),hasJ:Boolean(J),verified:Math.abs(parallelCross)<1e-6&&Boolean(I)&&Boolean(J)},
  measure:{parallelCross,distAB:Math.abs(a0[1]-b0[1])},
  steps:[
   step('Đặt thước vẽ đường thẳng a','Em đặt thước thẳng nằm ngang ở phía dưới bảng vẽ.','Giữ thước cố định để đường thẳng a thật thẳng.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.1,a:a0,b:a1,length:rLen,focusPoints:[a0]},'ruler',1150,{kind:'ruler',a:a0,b:a1}),
   step('Kẻ đường thẳng a','Em kẻ đường thẳng a theo mép thước.','Ghi tên đường thẳng bằng chữ thường a.',{type:'line',a:a0,b:a1,rulerSpan:[a0,a1],lineLabel:{p:a1,text:'a',dx:18,dy:6}},'ruler',1400,{kind:'ruler',a:a0,b:a1}),
   step('Cất thước thẳng','Em nhấc thước ra để chuẩn bị đặt ê-ke lên đường thẳng a.','Giữ nguyên nét đường thẳng a vừa vẽ.',{type:'rulerLift',a:a0,b:a1,toOrigin:[160,555],toAngle:.1,focusPoints:[]},'ruler',1000,null),
   step('Áp cạnh góc vuông ê-ke lên a','Em đặt một cạnh góc vuông của ê-ke trùng khít với đường thẳng a.','Không đặt cạnh huyền của ê-ke lên đường thẳng a.',{type:'setSquarePlace',at:foot,along:vec,side:-1,focusPoints:[foot]},'setsquare',1300,{kind:'setsquare',at:foot,along:vec,side:-1,size:260}),
   step('Đặt thước dẫn sát ê-ke','Em áp thước thẳng sát vào cạnh góc vuông còn lại của ê-ke làm đường ray dẫn hướng.','Giữ chặt thước dẫn, không để thước trượt khi đẩy ê-ke.',{type:'guideRuler',a:[foot[0],foot[1]+20],b:[b0[0],b0[1]-30],along:vec,focusPoints:[foot]},'ruler',1200,{kind:'setsquare',at:foot,along:vec,side:-1,size:260}),
   step('Trượt ê-ke lên vị trí đường b','Em giữ thước dẫn rồi trượt ê-ke thẳng lên trên đến vị trí vẽ đường thẳng b.','Không làm xoay ê-ke trong khi trượt.',{type:'setSquareSlide',from:foot,to:b0,along:vec,side:-1,focusPoints:[b0]},'setsquare',1550,{kind:'setsquare',at:b0,along:vec,side:-1,size:260}),
   step('Kẻ đường thẳng b song song a','Giữ ê-ke cố định rồi kẻ đường thẳng b theo cạnh góc vuông vừa trượt lên.','Hai đường thẳng a và b không có điểm chung nên song song với nhau.',{type:'line',a:b0,b:b1,withSetSquare:true,along:vec,result:true,lineLabel:{p:b1,text:'b',dx:18,dy:6}},'setsquare',1450,{kind:'setsquare',at:b0,along:vec,side:-1,size:260}),
   step('Nhấc ê-ke ra','Em nhấc ê-ke và thước dẫn khỏi bảng vẽ.','Quan sát hai đường thẳng song song a ∥ b.',{type:'setSquareLift',at:b0,along:vec,side:-1,size:260,toAt:[140,120],focusPoints:[]},'setsquare',1050,null),
   step('Đặt thước xiên cắt a và b','Em đặt thước nghiêng sao cho mép thước cắt cả hai đường thẳng a và b.','Hướng thước không được song song với a.',{type:'rulerPlace',fromOrigin:[240,540],fromAngle:-.2,a:c0,b:c1,length:dist(c0,c1),focusPoints:[I,J]},'ruler',1250,{kind:'ruler',a:c0,b:c1}),
   step('Kẻ đường thẳng c','Em kẻ đường thẳng c cắt cả hai đường thẳng a và b.','Kéo nét vượt qua cả hai đường a và b.',{type:'line',a:c0,b:c1,rulerSpan:[c0,c1],lineLabel:{p:c1,text:'c',dx:16,dy:-6}},'ruler',1450,{kind:'ruler',a:c0,b:c1}),
   step('Cất thước thẳng','Em nhấc thước ra để đánh dấu các giao điểm.','Không làm mờ các giao điểm.',{type:'rulerLift',a:c0,b:c1,toOrigin:[170,545],toAngle:0,focusPoints:[]},'ruler',1000,null),
   step('Đánh dấu giao điểm I và J','Em chấm giao điểm I của c với a và giao điểm J của c với b.','Hai đường thẳng cắt nhau có đúng một điểm chung là giao điểm.',{type:'point',p:I,name:'I',dx:18,dy:4,smoothTouch:true},'pencil',950),
   step('Đánh dấu giao điểm J','Em tiếp tục chấm giao điểm J của c với b.','Hai đường thẳng trùng nhau nếu mọi điểm của đường này đều thuộc đường kia.',{type:'point',p:J,name:'J',dx:18,dy:4,smoothTouch:true},'pencil',950),
   step('Hoàn thành','Em đã vẽ được a ∥ b (song song) và c cắt a, b tại I, J.','Ghi nhớ 3 vị trí tương đối: song song (0 điểm chung), cắt nhau (1 điểm chung), trùng nhau (vô số điểm chung).',{type:'finishSummary',vertex:I,items:['a ∥ b (song song)','c ∩ a = {I}, c ∩ b = {J}','Trùng nhau: chung mọi điểm','Hai đường thẳng song song và đường cắt nhau']},'none',1250)
  ]
 };
}

export function createH605(){
 const O=[240,360],theta=-Math.PI/9; // -20° hướng lên phải
 const xEnd=polar(O,450,theta),A=polar(O,275,theta);
 const rLen=470,rEnd=polar(O,rLen,theta);
 const checkItems=['Tia Ox có gốc là điểm O và kéo dài mãi về phía x.','Không vẽ vượt ngược ra phía sau gốc O.','Điểm A nằm trên tia Ox nên tia OA trùng với tia Ox.'];
 return {
  id:'H6-05',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ tia có gốc và hướng cho trước',
  sidebarTitle:'Vẽ tia có gốc và hướng cho trước',
  subtitle:'Đề bài mẫu: Vẽ tia Ox gốc O hướng sang phải chếch lên trên, lấy điểm A thuộc tia Ox',
  problem:'Chấm điểm O làm gốc, vẽ tia Ox hướng sang phải chếch lên trên và đánh dấu một điểm A trên tia Ox.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B33,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,A,theta},
  proof:{onRay:isCollinear(O,A,xEnd)&&dist(O,A)>0&&dist(O,A)<dist(O,xEnd),verified:isCollinear(O,A,xEnd)},
  measure:{OA:dist(O,A)/SVG_UNITS_PER_CM,rayLen:dist(O,xEnd)},
  steps:[
   step('Chấm gốc O','Em chấm điểm O làm gốc của tia.','Mỗi tia chỉ có duy nhất một điểm gốc.',{type:'point',p:O,name:'O',dx:-18,dy:8,smoothTouch:true},'pencil',950),
   step('Đưa thước lại gần O','Em đưa thước thẳng vào bảng vẽ gần điểm O.','Không để thước che mất gốc O.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.15,a:[O[0]-10,O[1]+65],b:polar([O[0]-10,O[1]+65],rLen,0),length:rLen,focusPoints:[O]},'ruler',1150,{kind:'ruler',a:[O[0]-10,O[1]+65],b:polar([O[0]-10,O[1]+65],rLen,0)}),
   step('Đặt mép thước đi qua O','Em dịch mép kẻ của thước đi qua chính xác gốc O.','Đảm bảo gốc O nằm đúng trên cạnh kẻ.',{type:'rulerPlace',fromOrigin:[O[0]-10,O[1]+65],fromAngle:0,a:O,b:polar(O,rLen,0),length:rLen,lowLift:true,focusPoints:[O]},'ruler',1150,{kind:'ruler',a:O,b:polar(O,rLen,0)}),
   step('Xoay thước theo hướng tia','Em xoay thước quanh gốc O theo hướng chếch lên trên sang phải.','Giữ cố định vị trí gốc O khi xoay thước.',{type:'rulerRotate',pivot:O,length:rLen,fromAngle:0,toAngle:theta,focusPoints:[O]},'ruler',1250,{kind:'ruler',a:O,b:rEnd}),
   step('Kẻ tia Ox từ gốc O','Em đặt bút tại đúng gốc O rồi kéo một nét thẳng theo hướng đã chọn.','Tuyệt đối không kéo ngược bút ra phía sau gốc O.',{type:'line',a:O,b:xEnd,rulerSpan:[O,rEnd],result:true,lineLabel:{p:xEnd,text:'x',dx:18,dy:-4}},'ruler',1550,{kind:'rulerWithPencil',a:O,b:rEnd,pencilAt:xEnd}),
   step('Nhấc bút chì','Em nhấc đầu bút chì khỏi đầu tia.','Không gạch thêm mũi tên trục tọa độ hay nét thừa.',{type:'pencilLift',from:xEnd,to:[xEnd[0]+35,xEnd[1]-45],restingTool:{kind:'ruler',a:O,b:rEnd},focusPoints:[]},'pencil',850,{kind:'ruler',a:O,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi hình vẽ.','Quan sát tia Ox xuất phát từ O và kéo dài về phía x.',{type:'rulerLift',a:O,b:rEnd,toOrigin:[160,550],toAngle:.1,focusPoints:[]},'ruler',1050,null),
   step('Đánh dấu điểm A trên tia Ox','Em chấm một điểm A bất kì nằm trên tia Ox (khác gốc O).','Khi đọc tên tia, luôn đọc chữ gốc O trước: tia Ox hoặc tia OA.',{type:'point',p:A,name:'A',dx:-4,dy:-10,smoothTouch:true},'pencil',950),
   step('Kiểm tra tia Ox','Em kiểm tra tia bị giới hạn tại gốc O và mở rộng về phía x.','Không nhầm tia Ox với đường thẳng xy.',{type:'highlight',p:O,label:'Gốc O của tia Ox',focusPoints:[O,A]},'none',1100),
   step('Hoàn thành','Em đã vẽ được tia Ox có gốc O và điểm A thuộc tia Ox.','Ghi nhớ: tia Ox bị chặn ở O và kéo dài vô tận về phía x.',{type:'finishSummary',vertex:O,items:['Gốc của tia là O','Điểm A ∈ tia Ox','Đọc gốc O trước: tia Ox','Tia Ox có gốc O và hướng cho trước']},'none',1200)
  ]
 };
}

export function createH606(){
 const O=[480,340],xEnd=[770,340],yEnd=[190,340],A=[640,340],B=[320,340];
 const rLen=580;
 const checkItems=['Tia Ox và tia Oy chung gốc O và tạo thành đường thẳng xy → hai tia đối nhau.','Điểm A thuộc tia Ox → tia Ox và tia OA là hai tia trùng nhau.','Điểm B thuộc tia Oy → tia Oy và tia OB là hai tia trùng nhau.'];
 return {
  id:'H6-06',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hai tia đối nhau và hai tia trùng nhau',
  sidebarTitle:'Vẽ hai tia đối nhau, hai tia trùng nhau',
  subtitle:'Đề bài mẫu: Vẽ hai tia đối nhau Ox, Oy; lấy A ∈ Ox, B ∈ Oy để nhận biết hai tia trùng nhau',
  problem:'Vẽ đường thẳng xy, lấy điểm O trên đường thẳng xy để tạo hai tia đối nhau Ox và Oy; lấy điểm A thuộc tia Ox để minh họa hai tia trùng nhau.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B33,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,yEnd,A,B},
  proof:{collinear:isCollinear(yEnd,O,xEnd),opposite:(xEnd[0]-O[0])*(yEnd[0]-O[0])<0,sameRay:(A[0]-O[0])*(xEnd[0]-O[0])>0,verified:isCollinear(yEnd,O,xEnd)&&(xEnd[0]-O[0])*(yEnd[0]-O[0])<0},
  measure:{OA:dist(O,A)/SVG_UNITS_PER_CM,OB:dist(O,B)/SVG_UNITS_PER_CM},
  steps:[
   step('Chấm gốc chung O','Em chấm điểm O ở giữa trang giấy làm gốc chung.','Hai tia đối nhau bắt buộc phải chung một gốc.',{type:'point',p:O,name:'O',dx:0,dy:-10,smoothTouch:true},'pencil',950),
   step('Đặt thước đi qua O','Em đặt mép thước nằm ngang đi qua đúng điểm O.','Đặt thước đủ dài về cả hai phía trái và phải của O.',{type:'rulerPlace',fromOrigin:[160,540],fromAngle:.1,a:yEnd,b:xEnd,length:rLen,focusPoints:[O]},'ruler',1200,{kind:'ruler',a:yEnd,b:xEnd}),
   step('Kẻ tia Ox sang phải','Từ gốc O, em kẻ tia Ox sang bên phải dọc theo mép thước.','Bắt đầu đúng tại O.',{type:'line',a:O,b:xEnd,rulerSpan:[yEnd,xEnd],result:true,lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1400,{kind:'ruler',a:yEnd,b:xEnd}),
   step('Kẻ tia Oy sang trái','Giữ nguyên thước không dịch chuyển, từ gốc O em kẻ tia Oy sang bên trái.','Hai tia Ox, Oy chung gốc O và nằm trên cùng một đường thẳng.',{type:'line',a:O,b:yEnd,rulerSpan:[yEnd,xEnd],lineLabel:{p:yEnd,text:'y',dx:-18,dy:6}},'ruler',1400,{kind:'ruler',a:yEnd,b:xEnd}),
   step('Nhấc bút chì','Em nhấc đầu bút chì khỏi mặt giấy.','Không kéo nét thừa.',{type:'pencilLift',from:yEnd,to:[yEnd[0]-25,yEnd[1]-45],restingTool:{kind:'ruler',a:yEnd,b:xEnd},focusPoints:[]},'pencil',850,{kind:'ruler',a:yEnd,b:xEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi hình vẽ.','Quan sát đường thẳng xy gồm hai tia đối nhau Ox và Oy.',{type:'rulerLift',a:yEnd,b:xEnd,toOrigin:[160,550],toAngle:.1,focusPoints:[]},'ruler',1050,null),
   step('Nhận biết hai tia đối nhau','Tia Ox và tia Oy chung gốc O, cùng tạo thành đường thẳng xy nên là hai tia đối nhau.','Hai tia chung gốc nhưng tạo góc nhọn/tù không phải là hai tia đối nhau.',{type:'highlight',p:O,label:'Ox và Oy đối nhau',focusPoints:[O]},'none',1100),
   step('Chấm điểm A trên tia Ox','Em chấm một điểm A nằm trên tia Ox (khác gốc O).','Điểm A nằm về cùng phía với x tính từ O.',{type:'point',p:A,name:'A',dx:0,dy:-10,smoothTouch:true},'pencil',950),
   step('Chấm điểm B trên tia Oy','Em chấm một điểm B nằm trên tia Oy (khác gốc O).','A và B nằm về hai phía khác nhau của điểm O.',{type:'point',p:B,name:'B',dx:0,dy:-10,smoothTouch:true},'pencil',950),
   step('Nhận biết hai tia trùng nhau','Vì A thuộc tia Ox nên tia OA và tia Ox là hai tia trùng nhau.','Tương tự, tia OB và tia Oy cũng trùng nhau.',{type:'highlight',p:A,label:'Tia OA trùng tia Ox',focusPoints:[O,A]},'none',1150),
   step('Hoàn thành','Em đã dựng và phân biệt rõ hai tia đối nhau (Ox, Oy) và hai tia trùng nhau (Ox, OA).','Luôn kiểm tra hai điều kiện: chung gốc và cùng phương/ngược chiều.',{type:'finishSummary',vertex:O,items:['Ox và Oy đối nhau','OA và Ox trùng nhau','OB và Oy trùng nhau','Hai tia đối nhau và hai tia trùng nhau']},'none',1200)
  ]
 };
}

export function createH607(){
 const O=[210,340],M=segmentEndpoint(O,4,0),N=segmentEndpoint(O,8,0),xEnd=polar(O,520,0);
 const rLen=530,rEnd=polar(O,rLen,0);
 const checkItems=['M và N cùng thuộc tia Ox.','OM = 4 cm < ON = 8 cm nên điểm M nằm giữa hai điểm O và N.','Ba điểm O, M, N thẳng hàng theo thứ tự O – M – N.'];
 return {
  id:'H6-07',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Biểu diễn điểm nằm giữa hai điểm và điểm trên tia',
  sidebarTitle:'Biểu diễn điểm nằm giữa hai điểm, điểm trên tia',
  subtitle:'Đề bài mẫu: Trên tia Ox lấy M (OM = 4 cm) và N (ON = 8 cm), xác định điểm nằm giữa',
  problem:'Vẽ tia Ox. Trên tia Ox lấy điểm M sao cho OM = 4 cm và điểm N sao cho ON = 8 cm. Xác định điểm nằm giữa hai điểm còn lại.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B33,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,M,N,xEnd},
  proof:{collinear:isCollinear(O,M,N),between:dist(O,M)+dist(M,N)===dist(O,N)&&dist(O,M)<dist(O,N),verified:isCollinear(O,M,N)&&Math.abs(dist(O,M)+dist(M,N)-dist(O,N))<1e-6},
  measure:{OM:4,ON:8,MN:4},
  steps:[
   step('Chấm gốc O','Em chấm điểm O ở bên trái trang giấy làm gốc tia Ox.','Để đủ khoảng trống tối thiểu 9–10 cm về bên phải.',{type:'point',p:O,name:'O',dx:-16,dy:-8,smoothTouch:true},'pencil',950),
   step('Đặt vạch 0 của thước tại O','Em đặt thước nằm ngang, vạch số 0 trùng đúng gốc O.','Căn đúng vạch số 0, không dùng mép ngoài của thước.',{type:'rulerPlace',fromOrigin:[160,535],fromAngle:.12,a:O,b:rEnd,length:rLen,markHighlights:[{cm:0,label:'0'}],badge:'Vạch 0 trùng O',focusPoints:[O]},'ruler',1250,{kind:'ruler',a:O,b:rEnd}),
   step('Kẻ tia Ox','Em giữ thước và kẻ tia Ox hướng sang bên phải dài hơn 8 cm.','Bắt đầu đúng tại O.',{type:'line',a:O,b:xEnd,rulerSpan:[O,rEnd],lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1450,{kind:'ruler',a:O,b:rEnd}),
   step('Xác định vạch 4 cm','Giữ vạch 0 tại O, em tìm vạch số 4 cm trên thước.','Không nhầm 4 cm với 4 mm.',{type:'rulerMarkFocus',a:O,b:rEnd,sweepFromCm:0,sweepToCm:4,marks:[{cm:0,label:'0'},{cm:4,label:'4 cm'}],guidePoint:M,badge:'OM = 4 cm',focusPoints:[M]},'ruler',1300,{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:4,label:'4 cm'}]}),
   step('Chấm điểm M trên tia Ox','Em chấm điểm M đúng tại vạch 4 cm trên tia Ox.','Không làm xê dịch thước khi chấm M.',{type:'point',p:M,name:'M',dx:0,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:O,b:rEnd}},'pencil',950,{kind:'ruler',a:O,b:rEnd}),
   step('Xác định vạch 8 cm','Tiếp tục giữ vạch 0 tại O, em tìm vạch số 8 cm trên thước.','Phải đo từ gốc O (vạch 0), không đo từ M.',{type:'rulerMarkFocus',a:O,b:rEnd,sweepFromCm:0,sweepToCm:8,marks:[{cm:0,label:'0'},{cm:8,label:'8 cm'}],guidePoint:N,badge:'ON = 8 cm',focusPoints:[N]},'ruler',1350,{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:8,label:'8 cm'}]}),
   step('Chấm điểm N trên tia Ox','Em chấm điểm N đúng tại vạch 8 cm trên tia Ox.','N nằm xa gốc O hơn M.',{type:'point',p:N,name:'N',dx:0,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:O,b:rEnd}},'pencil',950,{kind:'ruler',a:O,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra để quan sát vị trí ba điểm O, M, N trên tia Ox.','Giữ nguyên nét tia Ox và ba điểm đã chấm.',{type:'rulerLift',a:O,b:rEnd,toOrigin:[160,550],toAngle:.1,focusPoints:[]},'ruler',1050,null),
   step('So sánh OM và ON','Trên tia Ox ta có OM = 4 cm và ON = 8 cm (4 cm < 8 cm).','Điều kiện cần: M và N phải cùng nằm trên một tia gốc O.',{type:'highlight',p:M,label:'OM < ON (4 cm < 8 cm)',focusPoints:[O,M,N]},'none',1150),
   step('Kết luận điểm nằm giữa','Vì M, N cùng thuộc tia Ox và OM < ON nên điểm M nằm giữa hai điểm O và N.','Không kết luận điểm nằm giữa nếu hai điểm thuộc hai tia khác nhau.',{type:'highlight',p:M,label:'M nằm giữa O và N',focusPoints:[M]},'none',1100),
   step('Hoàn thành','Em đã biểu diễn chính xác các điểm M, N trên tia Ox và xác định M nằm giữa O và N.','Kiểm tra lại thứ tự từ trái sang phải: O – M – N.',{type:'finishSummary',vertex:O,dimensionCallouts:[{a:O,b:M,text:'OM = 4 cm',offsetY:-44},{a:O,b:N,text:'ON = 8 cm',offsetY:-86}],items:['OM = 4 cm','ON = 8 cm','M nằm giữa O và N','Điểm M nằm giữa hai điểm O và N trên tia Ox']},'none',1250)
  ]
 };
}

export function createH608(){
 const A=[290,370],B=[650,250];
 const theta=angle(A,B),len=dist(A,B),rLen=Math.max(400,len+40),rEnd=polar(A,rLen,theta);
 const nearO=[250,455],nearA=0.05;
 const checkItems=['Đoạn thẳng AB gồm hai đầu mút A, B và tất cả các điểm nằm giữa A và B.','Nét vẽ bắt đầu đúng tại A và dừng chính xác tại B, không kéo vượt quá hai đầu mút.','Hai đầu mút được đặt tên rõ ràng bằng chữ in hoa A, B.'];
 return {
  id:'H6-08',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ đoạn thẳng nối hai điểm, đặt tên hai đầu mút',
  sidebarTitle:'Vẽ đoạn thẳng nối hai điểm, đặt tên hai đầu mút',
  subtitle:'Đề bài mẫu: Cho hai điểm A, B. Dùng thước thẳng vẽ đoạn thẳng AB',
  problem:'Cho hai điểm phân biệt A và B. Dùng thước thẳng vẽ đoạn thẳng AB nối hai đầu mút A và B.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B34,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B},
  proof:{distinct:len>10,verified:len>10},
  measure:{AB:len/SVG_UNITS_PER_CM},
  steps:[
   step('Chấm đầu mút A','Em chấm một điểm nhỏ làm đầu mút thứ nhất và đặt tên là A.','Chấm vừa phải, không vẽ hình tròn lớn.',{type:'point',p:A,name:'A',dx:-16,dy:-8,smoothTouch:true},'pencil',950),
   step('Chấm đầu mút B','Em chấm điểm thứ hai phân biệt với A và đặt tên là B.','Hai đầu mút phải tách biệt rõ ràng.',{type:'point',p:B,name:'B',dx:14,dy:-8,smoothTouch:true},'pencil',950),
   step('Đưa thước lại gần A và B','Em đặt thước thẳng gần hai điểm A và B.','Không để thước che khuất hai chấm A, B.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.15,a:nearO,b:polar(nearO,rLen,nearA),length:rLen,focusPoints:[A,B]},'ruler',1150,{kind:'ruler',a:nearO,b:polar(nearO,rLen,nearA)}),
   step('Đặt mép thước qua A','Em đưa cạnh kẻ của thước đi qua chính xác điểm A.','Dùng mép thẳng của thước.',{type:'rulerPlace',fromOrigin:nearO,fromAngle:nearA,a:A,b:polar(A,rLen,nearA),length:rLen,lowLift:true,focusPoints:[A]},'ruler',1150,{kind:'ruler',a:A,b:polar(A,rLen,nearA)}),
   step('Xoay thước qua đúng B','Em xoay thước quanh A sao cho mép thước đi qua đúng cả A và B.','Kiểm tra mép thước chạm đúng cả hai đầu mút A và B.',{type:'rulerRotate',pivot:A,length:rLen,fromAngle:nearA,toAngle:theta,focusPoints:[A,B]},'ruler',1300,{kind:'ruler',a:A,b:rEnd}),
   step('Kẻ đoạn thẳng AB','Em giữ cố định thước, đặt bút tại A rồi kéo thẳng đến đúng B thì dừng.','Không kéo nét vượt quá A hoặc vượt quá B.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1600,{kind:'rulerWithPencil',a:A,b:rEnd,pencilAt:B}),
   step('Nhấc bút chì khỏi B','Em nhấc đầu bút chì lên khỏi đầu mút B.','Không vạch thêm nét thừa ra ngoài B.',{type:'pencilLift',from:B,to:[B[0]+38,B[1]-46],restingTool:{kind:'ruler',a:A,b:rEnd},focusPoints:[]},'pencil',850,{kind:'ruler',a:A,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi hình vẽ.','Quan sát đoạn thẳng AB giới hạn bởi hai đầu mút A và B.',{type:'rulerLift',a:A,b:rEnd,toOrigin:[160,550],toAngle:.1,focusPoints:[]},'ruler',1050,null),
   step('Kiểm tra hai đầu mút','Em kiểm tra nét vẽ bắt đầu đúng tại A và kết thúc đúng tại B.','Đoạn thẳng AB bị giới hạn hai đầu, khác với đường thẳng AB.',{type:'highlight',p:lerp(A,B,.5),label:'Hai đầu mút A và B',focusPoints:[A,B]},'none',1100),
   step('Hoàn thành','Em đã vẽ hoàn chỉnh đoạn thẳng AB với hai đầu mút A và B.','Ghi nhớ: đoạn thẳng AB cũng là đoạn thẳng BA.',{type:'finishSummary',vertex:A,items:['Đầu mút A và B','Dừng đúng tại A, B','Không kéo vượt đầu mút','Đoạn thẳng AB nối hai đầu mút A và B']},'none',1200)
  ]
 };
}

export function createH609(){
 const A=[280,320],B=segmentEndpoint(A,7,0);
 const rLen=450,rEnd=polar(A,rLen,0);
 const nearO=[245,425],nearA=0.1;
 const proof=verifySegmentLength({A,B,lengthCm:7,angleRad:0});
 const checkItems=['Vạch số 0 của thước đặt trùng chính xác đầu mút A.','Mép thước nằm dọc theo đoạn thẳng AB, không bị lệch.','Đầu mút B trùng vạch số 7 nên độ dài đoạn AB = 7 cm.'];
 return {
  id:'H6-09',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Dùng thước đo độ dài đoạn thẳng',
  sidebarTitle:'Dùng thước đo độ dài đoạn thẳng',
  subtitle:'Đề bài mẫu: Dùng thước chia vạch cm đo độ dài đoạn thẳng AB cho trước (AB = 7 cm)',
  problem:'Cho trước đoạn thẳng AB. Hãy đặt thước thẳng có vạch chia cm để đo chính xác độ dài đoạn thẳng AB.',
  tools:['Thước thẳng'],source:SOURCE_B34,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,lengthCm:7},
  proof,
  measure:{AB:proof.actualCm,units:proof.actualUnits},
  steps:[
   step('Quan sát đầu mút A','Đề bài cho đoạn thẳng AB có đầu mút A ở bên trái.','Xác định rõ hai đầu mút trước khi đặt thước.',{type:'point',p:A,name:'A',dx:-14,dy:-6},'none',750),
   step('Quan sát đầu mút B','Đầu mút thứ hai của đoạn thẳng là điểm B ở bên phải.','Hai điểm A và B đã cố định trên giấy.',{type:'point',p:B,name:'B',dx:14,dy:-6},'none',750),
   step('Quan sát đoạn thẳng AB cần đo','Đoạn thẳng AB nằm ngang nối từ A đến B.','Không vẽ thêm làm thay đổi đoạn thẳng cần đo.',{type:'line',a:A,b:B,result:true},'none',900),
   step('Đưa thước vào gần AB','Em cầm thước thẳng có chia vạch cm/mm đưa lại gần đoạn thẳng AB.','Chọn cạnh có vạch chia cm hướng về phía đoạn thẳng.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.16,a:nearO,b:polar(nearO,rLen,nearA),length:rLen,focusPoints:[A]},'ruler',1200,{kind:'ruler',a:nearO,b:polar(nearO,rLen,nearA)}),
   step('Đặt vạch 0 trùng điểm A','Em dịch thước sao cho vạch số 0 của thước trùng đúng đầu mút A.','Tuyệt đối không đặt mép ngoài của thước tại A.',{type:'rulerPlace',fromOrigin:nearO,fromAngle:nearA,a:A,b:polar(A,rLen,nearA),length:rLen,lowLift:true,markHighlights:[{cm:0,label:'0'}],badge:'Vạch 0 trùng A',focusPoints:[A]},'ruler',1250,{kind:'ruler',a:A,b:polar(A,rLen,nearA),markHighlights:[{cm:0,label:'0'}]}),
   step('Căn mép thước trùng đoạn AB','Em xoay nhẹ thước quanh A để mép chia vạch nằm dọc theo đoạn AB.','Mép thước không được hở hay lệch góc khỏi đoạn AB.',{type:'rulerRotate',pivot:A,length:rLen,fromAngle:nearA,toAngle:0,markHighlights:[{cm:0,label:'0'}],focusPoints:[A,B]},'ruler',1300,{kind:'ruler',a:A,b:rEnd,markHighlights:[{cm:0,label:'0'}]}),
   step('Đọc số đo tại đầu mút B','Em nhìn thẳng vuông góc vào đầu mút B: điểm B nằm đúng vạch số 7 cm.','Đặt mắt nhìn vuông góc với thước để tránh sai số thị sai.',{type:'rulerMarkFocus',a:A,b:rEnd,sweepFromCm:0,sweepToCm:7,marks:[{cm:0,label:'0'},{cm:7,label:'7 cm'}],guidePoint:B,badge:'Đọc kết quả: 7 cm',focusPoints:[B]},'ruler',1550,{kind:'ruler',a:A,b:rEnd,markHighlights:[{cm:0,label:'0'},{cm:7,label:'7 cm'}],sweepToCm:7}),
   step('Đối chiếu lại vạch 0 và vạch 7','Em kiểm tra lại một lần nữa: A ở vạch 0 và B ở vạch 7 cm.','Nếu vạch 0 bị trượt khỏi A thì phải đo lại từ đầu.',{type:'rulerMarkFocus',a:A,b:rEnd,marks:[{cm:0,label:'0'},{cm:7,label:'7 cm'}],badge:'AB = 7 cm',focusPoints:[A,B]},'ruler',1250,{kind:'ruler',a:A,b:rEnd,markHighlights:[{cm:0,label:'0'},{cm:7,label:'7 cm'}]}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi đoạn thẳng AB.','Ghi kết quả đo kèm đơn vị cm.',{type:'rulerLift',a:A,b:rEnd,toOrigin:[160,555],toAngle:.14,focusPoints:[]},'ruler',1050,null),
   step('Hoàn thành','Kết quả đo: đoạn thẳng AB có độ dài bằng 7 cm (AB = 7 cm).','Luôn viết rõ đơn vị đo độ dài (cm).',{type:'finishSummary',vertex:A,dimensionCallout:{a:A,b:B,text:'AB = 7 cm',offsetY:-44},items:['A trùng vạch 0','B trùng vạch 7 cm','AB = 7 cm','Kết quả đo độ dài đoạn thẳng AB = 7 cm']},'none',1200)
  ]
 };
}

export function createH611(){
 const O=[240,330],M=segmentEndpoint(O,5,0),xEnd=polar(O,460,0);
 const rLen=480,rEnd=polar(O,rLen,0);
 const proof=verifySegmentLength({A:O,B:M,lengthCm:5,angleRad:0});
 const checkItems=['Điểm M nằm trên tia Ox.','Đoạn thẳng OM có độ dài đúng bằng 5 cm (250 đơn vị SVG quy ước).','Trên tia Ox chỉ có duy nhất một điểm M cách O đúng 5 cm.'];
 return {
  id:'H6-11',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Lấy điểm trên tia cách gốc một khoảng cho trước',
  sidebarTitle:'Lấy điểm trên tia cách gốc một khoảng cho trước',
  subtitle:'Đề bài mẫu: Trên tia Ox, lấy điểm M sao cho OM = 5 cm',
  problem:'Vẽ tia Ox. Dùng thước thẳng lấy điểm M trên tia Ox sao cho OM = 5 cm.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B34,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,M,xEnd,lengthCm:5},
  proof,
  measure:{OM:proof.actualCm,units:proof.actualUnits},
  steps:[
   step('Chấm gốc O','Em chấm điểm O làm gốc của tia Ox.','Chấm nhỏ gọn để dễ đặt vạch 0.',{type:'point',p:O,name:'O',dx:-16,dy:-6,smoothTouch:true},'pencil',950),
   step('Đặt thước đi qua O','Em đặt thước thẳng nằm ngang đi qua điểm O.','Hướng thước sang bên phải để vẽ tia Ox.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.14,a:O,b:rEnd,length:rLen,focusPoints:[O]},'ruler',1200,{kind:'ruler',a:O,b:rEnd}),
   step('Kẻ tia Ox','Em giữ thước và kẻ tia Ox từ O sang phải dài hơn 5 cm.','Tia phải bắt đầu đúng từ O và đủ dài để lấy điểm cách O 5 cm.',{type:'line',a:O,b:xEnd,rulerSpan:[O,rEnd],lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1450,{kind:'ruler',a:O,b:rEnd}),
   step('Căn vạch 0 tại O','Em kiểm tra vạch số 0 của thước trùng chính xác gốc O và mép thước trùng tia Ox.','Không đo từ mép ngoài thước.',{type:'rulerMarkFocus',a:O,b:rEnd,marks:[{cm:0,label:'0'}],badge:'Vạch 0 trùng O',focusPoints:[O]},'ruler',1200,{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:0,label:'0'}]}),
   step('Xác định vạch 5 cm','Em tìm vạch số 5 cm trên thước thẳng dọc theo tia Ox.','Chú ý đọc đúng vạch 5 cm, không nhầm 5 mm.',{type:'rulerMarkFocus',a:O,b:rEnd,sweepFromCm:0,sweepToCm:5,marks:[{cm:0,label:'0'},{cm:5,label:'5 cm'}],guidePoint:M,badge:'Vạch 5 cm trên Ox',focusPoints:[M]},'ruler',1400,{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:0,label:'0'},{cm:5,label:'5 cm'}],guidePoint:M}),
   step('Đánh dấu điểm M','Em chấm điểm M trên tia Ox ngay tại vạch 5 cm.','Không làm dịch thước khi chấm M.',{type:'point',p:M,name:'M',dx:0,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:5,label:'5 cm'}]}},'pencil',1000,{kind:'ruler',a:O,b:rEnd}),
   step('Tô rõ đoạn OM','Quan sát đoạn OM trên tia Ox từ gốc O đến điểm M.','M nằm đúng trên tia Ox, không lệch khỏi tia.',{type:'line',a:O,b:M,rulerSpan:[O,rEnd],result:true},'ruler',1250,{kind:'ruler',a:O,b:rEnd}),
   step('Nhấc thước ra','Em nhấc thước ra để quan sát tia Ox và điểm M.','Giữ nguyên nét vẽ tia Ox và điểm M.',{type:'rulerLift',a:O,b:rEnd,toOrigin:[160,555],toAngle:.14,focusPoints:[]},'ruler',1050,null),
   step('Kiểm tra lại độ dài OM','Đặt lại thước kiểm tra: vạch 0 tại O và điểm M trùng đúng vạch 5 cm.','Độ dài OM phải chính xác 5 cm.',{type:'rulerMarkFocus',a:O,b:rEnd,enterFrom:{origin:[190,520],angle:.12},sweepFromCm:0,sweepToCm:5,marks:[{cm:0,label:'0'},{cm:5,label:'5 cm'}],badge:'OM = 5 cm',focusPoints:[O,M]},'ruler',1550,{kind:'ruler',a:O,b:rEnd,markHighlights:[{cm:0,label:'0'},{cm:5,label:'5 cm'}]}),
   step('Hoàn thành','Em đã lấy được điểm M trên tia Ox cách gốc O đúng 5 cm.','Trên một tia, ứng với mỗi độ dài dương chỉ có duy nhất một điểm.',{type:'finishSummary',vertex:O,fadeFromTool:{kind:'ruler',a:O,b:rEnd},dimensionCallout:{a:O,b:M,text:'OM = 5 cm',offsetY:-44},items:['M ∈ tia Ox','OM = 5 cm','Duy nhất 1 điểm','Điểm M trên tia Ox với OM = 5 cm']},'none',1250)
  ]
 };
}

export function createH612(){
 const A=[230,330],B=segmentEndpoint(A,3,0),C=segmentEndpoint(B,5,0);
 const xEnd=polar(A,460,0),rLen=480,rEndA=polar(A,rLen,0),rEndB=polar(B,350,0);
 const proofAB=verifySegmentLength({A,B,lengthCm:3}),proofBC=verifySegmentLength({A:B,B:C,lengthCm:5}),proofAC=verifySegmentLength({A,B:C,lengthCm:8});
 const checkItems=['B nằm giữa A và C trên tia Ax.','Cộng độ dài: AC = AB + BC = 3 + 5 = 8 cm.','Trừ độ dài: BC = AC − AB = 8 − 3 = 5 cm.'];
 return {
  id:'H6-12',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ hai đoạn thẳng liên tiếp minh họa cộng, trừ độ dài',
  sidebarTitle:'Vẽ hai đoạn thẳng liên tiếp để minh họa cộng, trừ độ dài',
  subtitle:'Đề bài mẫu: Vẽ AB = 3 cm và BC = 5 cm liên tiếp trên tia Ax ⇒ AC = 8 cm',
  problem:'Trên tia Ax, vẽ liên tiếp đoạn thẳng AB = 3 cm và đoạn thẳng BC = 5 cm để minh họa phép cộng độ dài AC = AB + BC = 8 cm.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B34,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,xEnd},
  proof:{AB:proofAB.actualCm,BC:proofBC.actualCm,AC:proofAC.actualCm,collinear:isCollinear(A,B,C),verified:proofAB.verified&&proofBC.verified&&proofAC.verified},
  measure:{AB:3,BC:5,AC:8},
  steps:[
   step('Chấm gốc A','Em chấm điểm A làm gốc của tia Ax.','Chừa đủ không gian tối thiểu 9 cm sang phải.',{type:'point',p:A,name:'A',dx:-16,dy:-6,smoothTouch:true},'pencil',900),
   step('Đặt vạch 0 tại A','Em đặt thước nằm ngang, vạch 0 trùng điểm A.','Không dùng mép ngoài của thước.',{type:'rulerPlace',fromOrigin:[150,545],fromAngle:.12,a:A,b:rEndA,length:rLen,markHighlights:[{cm:0,label:'0'}],badge:'Vạch 0 trùng A',focusPoints:[A]},'ruler',1200,{kind:'ruler',a:A,b:rEndA}),
   step('Kẻ tia Ax','Em kẻ tia Ax dài hơn 8 cm hướng sang phải.','Tia Ax làm đường chuẩn để vẽ hai đoạn thẳng liên tiếp.',{type:'line',a:A,b:xEnd,rulerSpan:[A,rEndA],aux:true,lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1350,{kind:'ruler',a:A,b:rEndA}),
   step('Xác định vạch 3 cm','Giữ vạch 0 tại A, em xác định vạch 3 cm trên thước.','Đọc đúng vạch 3 cm.',{type:'rulerMarkFocus',a:A,b:rEndA,sweepFromCm:0,sweepToCm:3,marks:[{cm:0,label:'0'},{cm:3,label:'3 cm'}],guidePoint:B,badge:'AB = 3 cm',focusPoints:[B]},'ruler',1250,{kind:'ruler',a:A,b:rEndA,markHighlights:[{cm:3,label:'3 cm'}]}),
   step('Chấm điểm B','Em chấm điểm B trên tia Ax ngay tại vạch 3 cm.','B phải nằm trên tia Ax.',{type:'point',p:B,name:'B',dx:0,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rEndA}},'pencil',950,{kind:'ruler',a:A,b:rEndA}),
   step('Kẻ đoạn AB dài 3 cm','Em kẻ đậm đoạn thẳng AB từ A đến B.','Dừng đúng tại điểm B.',{type:'line',a:A,b:B,rulerSpan:[A,rEndA],result:true},'ruler',1350,{kind:'ruler',a:A,b:rEndA}),
   step('Dời vạch 0 của thước sang B','Em trượt thước sang phải sao cho vạch 0 trùng đúng điểm B.','Để đo tiếp đoạn BC = 5 cm, vạch 0 mới phải đặt tại B.',{type:'rulerPlace',fromOrigin:A,fromAngle:0,a:B,b:rEndB,length:350,lowLift:true,markHighlights:[{cm:0,label:'0'}],badge:'Dời vạch 0 tới B',focusPoints:[B]},'ruler',1250,{kind:'ruler',a:B,b:rEndB}),
   step('Xác định vạch 5 cm tính từ B','Từ vạch 0 tại B, em tìm vạch số 5 cm trên thước.','Không cộng nhầm vạch số 5 từ gốc A.',{type:'rulerMarkFocus',a:B,b:rEndB,sweepFromCm:0,sweepToCm:5,marks:[{cm:0,label:'0'},{cm:5,label:'5 cm'}],guidePoint:C,badge:'BC = 5 cm',focusPoints:[C]},'ruler',1300,{kind:'ruler',a:B,b:rEndB,markHighlights:[{cm:5,label:'5 cm'}]}),
   step('Chấm điểm C','Em chấm điểm C trên tia Ax đúng tại vạch 5 cm (tính từ B).','C nằm tiếp nối về bên phải của B.',{type:'point',p:C,name:'C',dx:12,dy:-8,smoothTouch:true,restingTool:{kind:'ruler',a:B,b:rEndB}},'pencil',950,{kind:'ruler',a:B,b:rEndB}),
   step('Kẻ đoạn BC dài 5 cm','Em kẻ nối tiếp đoạn thẳng BC từ B đến C.','Hai đoạn AB và BC nối tiếp nhau trên cùng một tia.',{type:'line',a:B,b:C,rulerSpan:[B,rEndB],result:true},'ruler',1400,{kind:'ruler',a:B,b:rEndB}),
   step('Đo kiểm tra tổng độ dài AC','Em đặt lại vạch 0 về điểm A và kiểm tra đầu mút C: C trùng đúng vạch 8 cm.','AC = AB + BC = 3 + 5 = 8 cm; suy ra BC = AC − AB = 5 cm.',{type:'rulerMarkFocus',a:A,b:rEndA,enterFrom:{origin:B,angle:0},sweepFromCm:0,sweepToCm:8,marks:[{cm:0,label:'0'},{cm:3,label:'3'},{cm:8,label:'8 cm'}],badge:'AC = 3 + 5 = 8 cm',focusPoints:[A,C]},'ruler',1600,{kind:'ruler',a:A,b:rEndA,markHighlights:[{cm:0,label:'0'},{cm:8,label:'8 cm'}]}),
   step('Hoàn thành','Em đã dựng hai đoạn thẳng liên tiếp AB = 3 cm, BC = 5 cm và thấy AC = 8 cm.','Khi điểm B nằm giữa A và C thì AB + BC = AC.',{type:'finishSummary',vertex:A,fadeFromTool:{kind:'ruler',a:A,b:rEndA},dimensionCallouts:[{a:A,b:B,text:'AB = 3 cm',offsetY:-40},{a:B,b:C,text:'BC = 5 cm',offsetY:-40},{a:A,b:C,text:'AC = 8 cm',offsetY:-84}],items:['AB = 3 cm','BC = 5 cm','AC = 3 + 5 = 8 cm','Minh họa cộng, trừ độ dài: AB + BC = AC']},'none',1250)
  ]
 };
}

export function createH613(){
 const A=[250,320],B=segmentEndpoint(A,8,0);
 const rLen=450,rEnd=polar(A,rLen,0);
 const segProof=verifySegmentLength({A,B,lengthCm:8});
 const mid=constructMidpointWithCompass({
  A,B,nameA:'A',nameB:'B',midName:'M',pName:'P',qName:'Q',
  radiusFactor:0.62,mode:'full',keepBisectorLine:false,
  markTicks:true,tickCount:1,markRightAngle:true,includeConclusion:false
 });
 const {M,P,Q,r}=mid;
 const checkItems=[
  'Hai cung tâm A và B cùng bán kính r > AB/2 cắt nhau tại hai điểm phân biệt P và Q.',
  'Đường trung trực PQ đi qua P, Q, vuông góc với AB và cắt AB tại trung điểm M.',
  'A, M, B thẳng hàng và AM = MB = 4 cm (= AB / 2).'
 ];
 return {
  id:'H6-13',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Dựng và đánh dấu trung điểm của đoạn thẳng bằng thước thẳng và compa',
  sidebarTitle:'Dựng và đánh dấu trung điểm đoạn thẳng bằng thước và compa',
  subtitle:'Đề bài mẫu: Vẽ đoạn thẳng AB dài 8 cm rồi dựng trung điểm M bằng compa và thước thẳng',
  problem:'Vẽ đoạn thẳng AB dài 8 cm. Dùng thước thẳng và compa dựng đường trung trực cắt AB tại trung điểm M.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SOURCE_B35,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{A,B,M,P,Q,r,lengthCm:8},
  proof:{...segProof,...mid.validation,AM:dist(A,M)/SVG_UNITS_PER_CM,MB:dist(M,B)/SVG_UNITS_PER_CM,midpoint:mid.validation.verified,verified:segProof.verified&&mid.validation.verified},
  measure:{AB:dist(A,B)/SVG_UNITS_PER_CM,AM:dist(A,M)/SVG_UNITS_PER_CM,MB:dist(M,B)/SVG_UNITS_PER_CM,r},
  steps:[
   step('Chấm điểm A','Em chấm điểm A nhỏ gọn tại giao điểm ô vở bên trái.','Chấm nhỏ, rõ ràng để dựng chính xác.',{type:'point',p:A,name:'A',dx:-14,dy:-6,smoothTouch:true},'pencil',900),
   step('Đặt vạch 0 tại A','Em đặt thước nằm ngang, vạch số 0 trùng đúng điểm A.','Không dùng mép ngoài thước thay cho vạch 0.',{type:'rulerPlace',fromOrigin:[160,545],fromAngle:.12,a:A,b:rEnd,length:rLen,markHighlights:[{cm:0,label:'0'}],badge:'Vạch 0 trùng A',focusPoints:[A]},'ruler',1100,{kind:'ruler',a:A,b:rEnd}),
   step('Xác định vạch 8 cm và chấm B','Em tìm vạch số 8 cm trên thước rồi chấm điểm B.','Giữ thước đứng yên khi đánh dấu B.',{type:'point',p:B,name:'B',dx:14,dy:-6,smoothTouch:true,restingTool:{kind:'ruler',a:A,b:rEnd,markHighlights:[{cm:0,label:'0'},{cm:8,label:'8 cm'}]}},'pencil',950,{kind:'ruler',a:A,b:rEnd}),
   step('Kẻ đoạn thẳng AB','Em giữ thước và kéo đầu chì từ A đến đúng B.','Dừng bút đúng tại B, không kéo vượt quá đầu mút.',{type:'line',a:A,b:B,rulerSpan:[A,rEnd],result:true},'ruler',1400,{kind:'ruler',a:A,b:rEnd}),
   step('Cất thước thẳng','Em nhấc thước ra để chuẩn bị dựng trung điểm M bằng compa.','Không đo chia đôi bằng thước vạch; ta sẽ dựng bằng compa.',{type:'rulerLift',a:A,b:rEnd,toOrigin:[160,555],toAngle:.14,focusPoints:[]},'ruler',950,null),
   ...mid.steps,
   step('Hoàn thành','Vì M nằm trên AB và AM = MB = 4 cm nên M là trung điểm của đoạn thẳng AB.','Bật nút Nét phụ nếu muốn quan sát lại các cung compa và đường trung trực PQ.',{type:'finishSummary',vertex:M,dimensionCallouts:[{a:A,b:M,text:'AM = 4 cm',offsetY:-42},{a:M,b:B,text:'MB = 4 cm',offsetY:-42}],items:['M ∈ AB, PQ ⊥ AB','AM = MB = 4 cm','Dựng bằng compa & thước','M là trung điểm của đoạn thẳng AB']},'none',1250)
  ]
 };
}

export function createH614(){
 const P=[300,320],Q=segmentEndpoint(P,6,0),I=lerp(P,Q,.5);
 const rLen=400,rEndP=polar(P,rLen,0),rEndI=polar(I,250,0);
 const checkItems=['Đo trực tiếp cho PI = 3 cm và IQ = 3 cm.','Điểm I nằm giữa P và Q, cách đều hai đầu mút (PI = IQ).','Hai nửa đoạn thẳng bằng nhau được đánh dấu bằng hai gạch ký hiệu giống nhau.'];
 return {
  id:'H6-14',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Kiểm tra và đánh dấu hai nửa đoạn thẳng bằng nhau',
  sidebarTitle:'Kiểm tra và đánh dấu hai nửa đoạn thẳng bằng nhau',
  subtitle:'Đề bài mẫu: Đo kiểm tra PI = IQ = 3 cm trên đoạn PQ = 6 cm và đánh dấu ký hiệu bằng nhau',
  problem:'Cho đoạn thẳng PQ dài 6 cm và điểm I nằm trên PQ. Dùng thước đo kiểm tra xem PI có bằng IQ không rồi đánh dấu hai nửa đoạn thẳng bằng nhau.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B35,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{P,Q,I},
  proof:{PI:dist(P,I)/SVG_UNITS_PER_CM,IQ:dist(I,Q)/SVG_UNITS_PER_CM,equal:Math.abs(dist(P,I)-dist(I,Q))<1e-6,verified:Math.abs(dist(P,I)-dist(I,Q))<1e-6},
  measure:{PQ:6,PI:3,IQ:3},
  steps:[
   step('Quan sát đoạn thẳng PQ','Đề bài cho đoạn thẳng PQ có hai đầu mút P và Q.','Không thay đổi vị trí các điểm đã cho.',{type:'line',a:P,b:Q,result:true},'none',850),
   step('Quan sát đầu mút P','Đầu mút bên trái là điểm P.','Chuẩn bị đặt vạch 0 tại P.',{type:'point',p:P,name:'P',dx:-14,dy:-6},'none',700),
   step('Quan sát đầu mút Q','Đầu mút bên phải là điểm Q.','Hai đầu mút cách nhau 6 cm.',{type:'point',p:Q,name:'Q',dx:14,dy:-6},'none',700),
   step('Quan sát điểm I trên PQ','Điểm I nằm giữa hai điểm P và Q trên đoạn PQ.','Không ước lượng bằng mắt mà phải đo cụ thể.',{type:'point',p:I,name:'I',dx:0,dy:-8},'none',750),
   step('Đặt vạch 0 tại P','Em đặt vạch số 0 của thước trùng đúng điểm P, mép thước dọc theo PQ.','Không đặt lệch mép ngoài thước tại P.',{type:'rulerPlace',fromOrigin:[200,535],fromAngle:.12,a:P,b:rEndP,length:rLen,markHighlights:[{cm:0,label:'0'}],badge:'Đo PI từ P',focusPoints:[P]},'ruler',1250,{kind:'ruler',a:P,b:rEndP}),
   step('Đo độ dài nửa thứ nhất PI','Em đọc vạch thước tại I: PI = 3 cm.','Ghi nhớ số đo PI = 3 cm.',{type:'rulerMarkFocus',a:P,b:rEndP,sweepFromCm:0,sweepToCm:3,marks:[{cm:0,label:'0'},{cm:3,label:'3 cm'}],guidePoint:I,badge:'PI = 3 cm',focusPoints:[I]},'ruler',1350,{kind:'ruler',a:P,b:rEndP,markHighlights:[{cm:0,label:'0'},{cm:3,label:'3 cm'}]}),
   step('Dời vạch 0 sang I','Em trượt thước sang phải sao cho vạch số 0 trùng chính xác điểm I.','Phải đặt lại vạch 0 tại I để đo trực tiếp đoạn IQ.',{type:'rulerPlace',fromOrigin:P,fromAngle:0,a:I,b:rEndI,length:250,lowLift:true,markHighlights:[{cm:0,label:'0'}],badge:'Dời vạch 0 sang I',focusPoints:[I]},'ruler',1250,{kind:'ruler',a:I,b:rEndI}),
   step('Đo độ dài nửa thứ hai IQ','Em nhìn vạch thước tại Q: điểm Q trùng đúng vạch 3 cm nên IQ = 3 cm.','Đối chiếu thấy PI = IQ = 3 cm.',{type:'rulerMarkFocus',a:I,b:rEndI,sweepFromCm:0,sweepToCm:3,marks:[{cm:0,label:'0'},{cm:3,label:'3 cm'}],guidePoint:Q,badge:'IQ = 3 cm',focusPoints:[Q]},'ruler',1350,{kind:'ruler',a:I,b:rEndI,markHighlights:[{cm:0,label:'0'},{cm:3,label:'3 cm'}]}),
   step('Cất thước thẳng','Em nhấc thước ra để đánh dấu ký hiệu hai nửa đoạn thẳng bằng nhau.','Giữ sạch hình trước khi ký hiệu.',{type:'rulerLift',a:I,b:rEndI,toOrigin:[210,550],toAngle:.14,focusPoints:[]},'ruler',1050,null),
   step('Đánh dấu nửa PI','Em vẽ ký hiệu hai gạch song song nhỏ ở giữa đoạn PI.','Đặt ký hiệu cân đối trên đoạn PI.',{type:'ticks',a:P,b:I,count:2},'pencil',950),
   step('Đánh dấu nửa IQ','Em vẽ ký hiệu hai gạch giống hệt ở giữa đoạn IQ.','Hai nửa bằng nhau bắt buộc dùng cùng số gạch ký hiệu.',{type:'ticks',a:I,b:Q,count:2},'pencil',950),
   step('Hoàn thành','Hai nửa đoạn thẳng có độ dài bằng nhau (PI = IQ = 3 cm), suy ra I là trung điểm của PQ.','Luôn kiểm tra bằng phép đo thay vì chỉ quan sát cảm tính.',{type:'finishSummary',vertex:I,dimensionCallouts:[{a:P,b:I,text:'PI = 3 cm',offsetY:-42},{a:I,b:Q,text:'IQ = 3 cm',offsetY:-42}],items:['PI = 3 cm','IQ = 3 cm','PI = IQ ⇒ I là trung điểm PQ','Hai nửa đoạn thẳng bằng nhau (PI = IQ = 3 cm)']},'none',1250)
  ]
 };
}

export const groupALessons=[
 createH601,createH602,createH603,createH604,createH605,createH606,
 createH607,createH608,createH609,createH611,createH612,createH613,createH614
];
