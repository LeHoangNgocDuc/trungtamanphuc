import {
 EPS,
 dist,
 angle,
 polar,
 cross2,
 unitVector,
 circleIntersections,
 lineIntersection,
 verifyPerpendicularBisector
} from '../../core/geometry.js';

const step=(title,teacher,warning,action,instrument='none',duration=1350,afterTool=null,check='',speechText='')=>({
 title,
 teacher,
 speechText:speechText||undefined,
 warning,
 action,
 instrument,
 duration,
 afterTool,
 check
});

/**
 * H7-21 – Dựng đường trung trực của đoạn thẳng bằng thước và compa.
 * SGK Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 16: Tam giác cân. Đường trung trực của đoạn thẳng.
 * Lưu ý: Kịch bản mô phỏng 24 thao tác là đề xuất thực hành dựng hình bằng thước và compa,
 * không phải phần trích nguyên văn SGK.
 */
export function createH721PerpendicularBisectorLesson({
 A=[290,340],
 B=[650,340],
 compassRadius=225
}={}){
 if(!Array.isArray(A)||A.length!==2||!A.every(Number.isFinite)||!Array.isArray(B)||B.length!==2||!B.every(Number.isFinite)){
  throw new Error('H7-21: Tọa độ hai đầu mút A và B không hợp lệ.');
 }
 const AB=dist(A,B);
 if(!(AB>EPS)){
  throw new Error('H7-21: Hai điểm A và B phải phân biệt.');
 }
 const r=Number(compassRadius);
 if(!Number.isFinite(r)||!(r>AB/2+EPS)){
  throw new Error(`H7-21: Bán kính compa r (${r}) phải lớn hơn một nửa đoạn AB (${(AB/2).toFixed(3)}) để hai cung cắt nhau tại hai điểm phân biệt.`);
 }

 // 1. Tính hai giao điểm M, N bằng phép giao hai đường tròn tâm A, B cùng bán kính r
 const intersections=circleIntersections(A,r,B,r);
 if(intersections.length!==2){
  throw new Error('H7-21: Hai đường tròn tâm A và B cùng bán kính r không có đủ hai giao điểm phân biệt.');
 }

 // Chọn M phía trên AB (cross2(uAB, AM) < 0 trong hệ trục SVG +Y hướng xuống) và N phía dưới AB
 const uAB=unitVector(A,B);
 const [p0,p1]=intersections;
 const c0=cross2(uAB,[p0[0]-A[0],p0[1]-A[1]]);
 const M=c0<0?p0:p1;
 const N=c0<0?p1:p0;

 // 2. Tính giao điểm H của đường thẳng MN và đoạn thẳng AB bằng giao hai đường thẳng
 const H=lineIntersection(A,B,M,N);
 if(!H){
  throw new Error('H7-21: Không tính được giao điểm H của MN và AB.');
 }

 // 3. Kiểm chứng hình học bằng phép tính số (không ước lượng bằng mắt)
 const proof=verifyPerpendicularBisector({A,B,M,N,H,r});
 if(!proof.verified){
  throw new Error('H7-21: Kiểm chứng hình học đường trung trực MN không đạt yêu cầu.');
 }

 const angAB=angle(A,B);
 const uMN=unitVector(M,N);
 const angMN=angle(M,N);
 const vUp=[-uMN[0],-uMN[1]];

 // Độ dài thước vật lý ổn định trên bảng vẽ
 const rulerABLen=Math.max(AB+40,390);
 const rulerABEnd=polar(A,rulerABLen,angAB);

 // Kéo dài nhẹ đường thẳng MN qua M và N (vẫn nằm gọn phía trên khung tổng kết y = 514)
 const MExt=[M[0]-uMN[0]*78,M[1]-uMN[1]*78];
 const NExt=[N[0]+uMN[0]*30,N[1]+uMN[1]*30];
 const rulerMNSpan=[MExt,NExt];
 const rulerMNLen=dist(MExt,NExt);

 // Góc quét các cung tròn tâm A và tâm B đi qua đúng M và N
 const arcHalf=0.28;
 const angAM=angle(A,M);
 const angAN=angle(A,N);
 const angBM=angle(B,M);
 const angBN=angle(B,N);

 const arcAMStart=angAM+arcHalf;
 const arcAMEnd=angAM-arcHalf;
 const arcANStart=angAN-arcHalf;
 const arcANEnd=angAN+arcHalf;

 const arcBMStart=angBM-arcHalf;
 const arcBMEnd=angBM+arcHalf;
 const arcBNStart=angBN+arcHalf;
 const arcBNEnd=angBN-arcHalf;

 const initCompassR=74;
 const dotVal=Math.abs(proof.dotUV)<1e-12?0:Number(proof.dotUV.toExponential(1));
 const checkItems=[
  `MA = MB = ${Math.round(proof.MA)} và NA = NB = ${Math.round(proof.NA)} (cùng bán kính r = ${Math.round(r)}).`,
  `H thuộc đoạn AB với AH = HB = ${Math.round(proof.AH)} (AB = ${Math.round(proof.AB)}).`,
  `MN ⊥ AB tại H (tích vô hướng u · v = ${dotVal}).`,
  'Kết luận: MN là đường trung trực của đoạn thẳng AB.'
 ];

 return {
  id:'H7-21',
  grade:7,
  chapter:'Chương IV · Tam giác bằng nhau',
  template:'v4',
  status:'approved',
  reviewStatus:'Đã nghiệm thu',
  title:'Dựng đường trung trực của đoạn thẳng bằng thước và compa',
  sidebarTitle:'Dựng đường trung trực bằng thước và compa',
  subtitle:'Đề bài mẫu: Cho đoạn thẳng AB. Dùng thước thẳng và compa dựng đường trung trực MN của AB',
  problem:'Cho đoạn thẳng AB. Dùng thước thẳng và compa dựng đường trung trực của đoạn thẳng AB.',
  tools:['Thước thẳng','Compa','Bút chì'],
  source:'Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 16: Tam giác cân. Đường trung trực của đoạn thẳng',
  sourceNote:'Mô phỏng thực hành dựng bằng thước và compa (24 thao tác); cần đối chiếu SGK trước khi công bố, không gắn nhãn trích nguyên văn SGK.',
  check:checkItems.join(' '),
  checkItems,
  geometry:{
   A,B,M,N,H,MExt,NExt,
   AB:proof.AB,
   compassRadius:r,
   intersections
  },
  proof,
  measure:{
   AB:proof.AB,
   r,
   MA:proof.MA,
   MB:proof.MB,
   NA:proof.NA,
   NB:proof.NB,
   AH:proof.AH,
   HB:proof.HB,
   dotUV:proof.dotUV
  },
  steps:[
   // Bước 01
   step(
    'Chấm điểm A',
    'Em chấm một điểm nhỏ và đặt tên là A.',
    'Chấm nhỏ để dễ đặt thước chính xác.',
    {type:'point',p:A,name:'A',aux:false,dx:-20,dy:8,smoothTouch:true},
    'pencil',
    950,
    null,
    '',
    'Em chấm một điểm nhỏ và đặt tên là A.'
   ),
   // Bước 02
   step(
    'Chấm điểm B',
    'Em chấm thêm điểm B, cách A một khoảng vừa đủ.',
    'Không đặt B trùng A.',
    {type:'point',p:B,name:'B',aux:false,dx:20,dy:8,smoothTouch:true},
    'pencil',
    950,
    null,
    '',
    'Em chấm thêm điểm B, cách A một khoảng vừa đủ.'
   ),
   // Bước 03
   step(
    'Đặt thước',
    'Em đặt mép thước đi qua hai điểm A và B.',
    'Mép thước phải qua đúng cả hai điểm.',
    {type:'rulerPlace',fromOrigin:[A[0]-20,A[1]+125],fromAngle:angAB+0.12,a:A,b:rulerABEnd,length:rulerABLen,focusPoints:[A,B]},
    'ruler',
    1300,
    {kind:'ruler',a:A,b:rulerABEnd},
    '',
    'Em đặt mép thước đi qua hai điểm A và B.'
   ),
   // Bước 04
   step(
    'Kẻ đoạn AB',
    'Em dùng bút chì nối A với B.',
    'Chỉ kẻ đoạn AB, không kéo dài quá B.',
    {type:'line',a:A,b:B,rulerSpan:[A,rulerABEnd],aux:false},
    'ruler',
    1550,
    {kind:'ruler',a:A,b:rulerABEnd},
    '',
    'Em dùng bút chì nối A với B.'
   ),
   // Bước 05
   step(
    'Nhấc thước',
    'Em nhấc thước ra khỏi đoạn AB.',
    'Không làm mất các điểm vừa đánh dấu.',
    {type:'rulerLift',a:A,b:rulerABEnd,length:rulerABLen,toOrigin:[A[0]-40,A[1]+140],toAngle:angAB+0.08,liftPx:26,endOpacity:.08,focusPoints:[A,B]},
    'ruler',
    1150,
    null,
    '',
    'Em nhấc thước ra khỏi đoạn A B.'
   ),
   // Bước 06
   step(
    'Đặt compa tại A',
    'Em đưa mũi nhọn compa đặt đúng vào A.',
    'Mũi kim phải trùng với điểm A.',
    {type:'compassPlace',from:[A[0]-115,A[1]-110],to:A,radius:initCompassR,fromAngle:arcAMStart-0.2,angle:arcAMStart,focusPoints:[A]},
    'compass',
    1250,
    {kind:'compass',center:A,radius:initCompassR,angle:arcAMStart},
    '',
    'Em đưa mũi nhọn com pa đặt đúng vào điểm A.'
   ),
   // Bước 07
   step(
    'Mở compa',
    'Em mở compa rộng hơn một nửa đoạn AB.',
    'Nếu mở quá hẹp, hai cung sẽ không cắt nhau tại hai điểm.',
    {type:'compassOpen',center:A,fromRadius:initCompassR,radius:r,angle:arcAMStart,badge:'r = {r} (> AB/2)',focusPoints:[A]},
    'compass',
    1350,
    {kind:'compass',center:A,radius:r,angle:arcAMStart},
    '',
    'Em mở com pa rộng hơn một nửa đoạn A B.'
   ),
   // Bước 08
   step(
    'Vẽ cung phía trên từ A',
    'Em giữ mũi kim ở A rồi quay một cung phía trên đoạn AB.',
    'Không làm mũi kim trượt khỏi A.',
    {type:'arc',center:A,radius:r,start:arcAMStart,end:arcAMEnd,aux:true,focusPoints:[A]},
    'compass',
    1450,
    {kind:'compass',center:A,radius:r,angle:arcAMEnd},
    '',
    'Em giữ mũi kim ở A rồi quay một cung phía trên đoạn A B.'
   ),
   // Bước 09
   step(
    'Vẽ cung phía dưới từ A',
    'Em quay thêm một cung phía dưới đoạn AB.',
    'Giữ nguyên độ mở của compa.',
    {type:'arc',center:A,radius:r,start:arcANStart,end:arcANEnd,aux:true,focusPoints:[A]},
    'compass',
    1450,
    {kind:'compass',center:A,radius:r,angle:arcANEnd},
    '',
    'Em quay thêm một cung phía dưới đoạn A B.'
   ),
   // Bước 10
   step(
    'Nhấc compa',
    'Em nhẹ nhàng nhấc compa khỏi A.',
    'Không khép hai chân compa.',
    {type:'compassLift',center:A,radius:r,angle:arcANEnd,liftPx:28,badge:`Giữ nguyên r = ${Math.round(r)}`,focusPoints:[A]},
    'compass',
    1100,
    {kind:'compass',center:A,radius:r,angle:arcANEnd,lift:28},
    '',
    'Em nhẹ nhàng nhấc com pa khỏi A, không khép hai chân com pa.'
   ),
   // Bước 11
   step(
    'Dời compa sang B',
    'Em chuyển mũi kim đến B, vẫn giữ nguyên độ mở.',
    'Độ mở ở B phải bằng độ mở đã dùng tại A.',
    {type:'compassTransfer',from:A,to:B,radius:r,fromAngle:arcANEnd,angle:arcBMStart,startLift:28,badge:`Giữ nguyên r = ${Math.round(r)}`,focusPoints:[B]},
    'compass',
    1450,
    {kind:'compass',center:B,radius:r,angle:arcBMStart},
    '',
    'Em chuyển mũi kim đến B, vẫn giữ nguyên độ mở của com pa.'
   ),
   // Bước 12
   step(
    'Vẽ cung phía trên từ B',
    'Em quay một cung phía trên để cắt cung đã vẽ từ A.',
    'Hai cung phải dùng cùng bán kính.',
    {type:'arc',center:B,radius:r,start:arcBMStart,end:arcBMEnd,aux:true,focusPoints:[B,M]},
    'compass',
    1450,
    {kind:'compass',center:B,radius:r,angle:arcBMEnd},
    '',
    'Em quay một cung phía trên để cắt cung đã vẽ từ A.'
   ),
   // Bước 13
   step(
    'Vẽ cung phía dưới từ B',
    'Em quay tiếp một cung phía dưới để tạo giao điểm thứ hai.',
    'Không đổi độ mở compa giữa hai cung.',
    {type:'arc',center:B,radius:r,start:arcBNStart,end:arcBNEnd,aux:true,focusPoints:[B,N]},
    'compass',
    1450,
    {kind:'compass',center:B,radius:r,angle:arcBNEnd},
    '',
    'Em quay tiếp một cung phía dưới để tạo giao điểm thứ hai.'
   ),
   // Bước 14
   step(
    'Cất compa',
    'Em nhấc compa ra để quan sát các giao điểm.',
    'Không xóa các cung trước khi xác định giao điểm.',
    {type:'compassRemove',from:B,to:[B[0]+150,B[1]-95],radius:r,angle:arcBNEnd,focusPoints:[M,N]},
    'compass',
    1150,
    null,
    '',
    'Em nhấc com pa ra để quan sát các giao điểm.'
   ),
   // Bước 15
   step(
    'Đánh dấu M',
    'Em chấm giao điểm phía trên và gọi là M.',
    'M phải nằm trên cả hai cung vừa dựng.',
    {type:'point',p:M,name:'M',aux:false,dx:22,dy:-6,smoothTouch:true,focusPoints:[M]},
    'pencil',
    1050,
    null,
    '',
    'Em chấm giao điểm phía trên và gọi là M.'
   ),
   // Bước 16
   step(
    'Đánh dấu N',
    'Em chấm giao điểm phía dưới và gọi là N.',
    'Không chọn điểm chỉ nằm trên một cung.',
    {type:'point',p:N,name:'N',aux:false,dx:22,dy:6,smoothTouch:true,focusPoints:[N]},
    'pencil',
    1050,
    null,
    '',
    'Em chấm giao điểm phía dưới và gọi là N.'
   ),
   // Bước 17
   step(
    'Đặt thước qua M và N',
    'Em đặt mép thước đi qua hai điểm M và N.',
    'Không đặt thước qua A hoặc B thay cho hai giao điểm.',
    {type:'rulerPlace',fromOrigin:[MExt[0]-135,MExt[1]+35],fromAngle:angMN-0.25,a:MExt,b:NExt,length:rulerMNLen,focusPoints:[M,N]},
    'ruler',
    1350,
    {kind:'ruler',a:MExt,b:NExt},
    '',
    'Em đặt mép thước đi qua hai điểm M và N.'
   ),
   // Bước 18
   step(
    'Kẻ đường thẳng MN',
    'Em giữ thước rồi kẻ đường thẳng qua M và N.',
    'Đường thẳng phải qua đúng cả M và N.',
    {type:'line',a:MExt,b:NExt,rulerSpan:rulerMNSpan,aux:false,result:true,focusPoints:[M,N]},
    'ruler',
    1650,
    {kind:'ruler',a:MExt,b:NExt},
    '',
    'Em giữ thước rồi kẻ đường thẳng qua M và N.'
   ),
   // Bước 19
   step(
    'Nhấc thước',
    'Em nhấc thước để nhìn rõ đường vừa dựng.',
    'Không làm thay đổi đường thẳng MN.',
    {type:'rulerLift',a:MExt,b:NExt,length:rulerMNLen,toOrigin:[MExt[0]-145,MExt[1]+25],toAngle:angMN-0.12,liftPx:28,endOpacity:.08,focusPoints:[M,N]},
    'ruler',
    1150,
    null,
    '',
    'Em nhấc thước để nhìn rõ đường vừa dựng.'
   ),
   // Bước 20
   step(
    'Đánh dấu H',
    'Em đánh dấu giao điểm H của MN với AB.',
    'H phải nằm trên cả hai đường.',
    {type:'point',p:H,name:'H',aux:false,dx:-22,dy:28,smoothTouch:true,focusPoints:[H]},
    'pencil',
    1050,
    null,
    '',
    'Em đánh dấu giao điểm H của đường M N với đoạn A B.'
   ),
   // Bước 21
   step(
    'Đánh dấu góc vuông',
    'Em đánh dấu góc vuông tại H.',
    'Ký hiệu phải đặt đúng tại H.',
    {type:'rightAngle',vertex:H,u:uAB,v:vUp,size:18,focusPoints:[H]},
    'pencil',
    1150,
    null,
    '',
    'Em đánh dấu góc vuông tại điểm H.'
   ),
   // Bước 22
   step(
    'Đánh dấu hai đoạn bằng nhau',
    'Em đánh dấu AH và HB bằng hai ký hiệu giống nhau.',
    'Không dùng hai kiểu dấu khác nhau cho hai đoạn bằng nhau.',
    {type:'ticks',pairs:[{a:A,b:H,count:1},{a:H,b:B,count:1}],count:1,focusPoints:[H]},
    'pencil',
    1300,
    null,
    '',
    'Em đánh dấu đoạn A H và đoạn H B bằng hai ký hiệu giống nhau.'
   ),
   // Bước 23
   step(
    'Ẩn nét phụ',
    'Em quan sát đường trung trực vừa hoàn thành.',
    'Nét phụ có thể bật lại khi cần xem cách dựng.',
    {type:'fadeAux',focusPoints:[H]},
    'none',
    1150,
    null,
    '',
    'Em quan sát đường trung trực vừa hoàn thành. Nét phụ có thể bật lại khi cần xem cách dựng.'
   ),
   // Bước 24
   step(
    'Kiểm tra kết quả',
    'Đường MN vuông góc với AB tại trung điểm H. Vậy MN là đường trung trực của AB.',
    'Luôn kiểm tra đồng thời hai điều kiện: vuông góc tại H và AH bằng HB.',
    {
     type:'finishSummary',
     conclusion:'MN là đường trung trực của AB',
     highlightSegments:[{a:A,b:H},{a:H,b:B}],
     highlightRightAngle:{vertex:H,u:uAB,v:vUp,size:18},
     items:[
      `MA = MB = ${Math.round(proof.MA)}`,
      `AH = HB = ${Math.round(proof.AH)}`,
      `MN ⊥ AB (u·v = ${dotVal})`
     ]
    },
    'none',
    1400,
    null,
    'Đạt nếu MA = MB = NA = NB = r, AH = HB = AB/2 và MN vuông góc với AB tại H.',
    'Đường M N vuông góc với A B tại trung điểm H. Vậy M N là đường trung trực của A B.'
   )
  ]
 };
}
