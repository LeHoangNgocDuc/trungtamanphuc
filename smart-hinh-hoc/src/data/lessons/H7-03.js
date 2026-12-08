import {
 dist,
 angle,
 polar,
 circleIntersections,
 selectBisectorIntersection,
 verifyAngleBisector,
 EPS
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
 * H7-03 – Dựng tia phân giác của một góc bằng thước và compa.
 * Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 8: Góc ở vị trí đặc biệt. Tia phân giác của một góc.
 * Lưu ý: Quy trình dựng bằng thước và compa là kịch bản thực hành bổ trợ dựa trên kiến thức tia phân giác,
 * không phải phần trích nguyên văn SGK.
 */
export function createH703BisectorLesson(){
 // 1. Dữ kiện hình học trên hệ tọa độ SVG nhất quán (viewBox 960x650)
 const O=[310,405];
 const angleOx=0;
 const angleOy=-Math.PI/3; // 60° phía trên tia Ox
 const RULER_LEN=410;

 const OxEnd=polar(O,395,angleOx);
 const X=polar(O,340,angleOx);
 const OyEnd=polar(O,375,angleOy);
 const Y=polar(O,325,angleOy);

 // 2. Cung đầu tiên tâm O bán kính r = 160 cắt Ox tại M và Oy tại N
 const r=160;
 const M=polar(O,r,angleOx);
 const N=polar(O,r,angleOy);

 // 3. Hai cung tiếp theo tâm M và N có cùng bán kính s = 157
 const s=157;
 const mnDist=dist(M,N);
 if(!(s>mnDist/2+EPS)){
  throw new Error(`H7-03: Bán kính s (${s}) phải lớn hơn MN/2 (${(mnDist/2).toFixed(3)}) để hai đường tròn tâm M, N cắt nhau tại hai giao điểm phân biệt.`);
 }

 const intersections=circleIntersections(M,s,N,s);
 if(intersections.length!==2){
  throw new Error('H7-03: Hai cung tâm M và N không có đủ hai giao điểm phân biệt.');
 }

 // Chọn giao điểm P bằng hình học vectơ (không dựa trên ngưỡng tọa độ màn hình)
 const P=selectBisectorIntersection(intersections,O,X,Y);
 if(!P){
  throw new Error('H7-03: Không tìm được giao điểm P nằm trong miền trong góc xOy và khác O.');
 }

 // Chứng minh bằng phép tính hình học
 const proof=verifyAngleBisector({O,X,Y,M,N,P,r,s});
 if(!proof.verified){
  throw new Error('H7-03: Kiểm chứng hình học tia phân giác OP không đạt yêu cầu.');
 }

 const angleOP=angle(O,P);
 const OpEnd=polar(O,395,angleOP);

 // Các điểm mút cố định cho thước có độ dài vật lý không đổi
 const rulerOxB=polar(O,RULER_LEN,angleOx);
 const rulerOyB=polar(O,RULER_LEN,angleOy);
 const rulerOPB=polar(O,RULER_LEN,angleOP);

 // Góc quét các cung tròn
 const arcOStart=0.09; // bắt đầu ngay dưới Ox, quay liên tục qua Ox đến quá Oy một chút
 const arcOEnd=angleOy-0.09;
 const aM=angle(M,P);
 const arcMStart=aM-0.36;
 const arcMEnd=aM+0.36;
 const aN=angle(N,P);
 const arcNStart=aN-0.36;
 const arcNEnd=aN+0.36;

 const checkItems=[
  '∠xOP = 30°.',
  '∠POy = 30°.',
  '∠xOy = 60°.',
  'OP là tia phân giác của góc xOy.'
 ];

 return {
  id:'H7-03',
  grade:7,
  template:'v4',
  lockGrid:true,
  status:'approved',
  reviewStatus:'Đã nghiệm thu',
  title:'Dựng tia phân giác của một góc bằng thước và compa',
  sidebarTitle:'Dựng tia phân giác của một góc bằng thước và compa',
  subtitle:'Đề bài mẫu: Cho góc xOy = 60°. Dùng thước thẳng và compa dựng tia phân giác OP',
  problem:'Cho góc xOy có số đo 60°. Dùng thước thẳng và compa dựng tia phân giác OP.',
  tools:['Thước thẳng','Compa','Bút chì','Thước đo góc (kiểm tra)'],
  source:'Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 8: Góc ở vị trí đặc biệt. Tia phân giác của một góc',
  sourceNote:'Quy trình dựng bằng thước và compa là kịch bản thực hành bổ trợ dựa trên kiến thức tia phân giác, không phải phần trích nguyên văn SGK.',
  check:checkItems.join(' '),
  checkItems,
  geometry:{O,X,Y,OxEnd,OyEnd,M,N,P,OpEnd,r,s,intersections},
  proof,
  measure:{
   whole:proof.angleXOY,
   half:proof.angleXOP,
   angleXOP:proof.angleXOP,
   anglePOY:proof.anglePOY,
   OM:proof.OM,
   ON:proof.ON,
   MN:proof.MN,
   MP:proof.MP,
   NP:proof.NP,
   OP:proof.OP
  },
  steps:[
   // Bước 01
   step(
    'Chấm điểm O',
    'Em dùng bút chì chấm một điểm nhỏ và đặt tên là O.',
    'Không chấm điểm quá to.',
    {type:'point',p:O,name:'O',aux:false,dx:-26,dy:31,smoothTouch:true},
    'pencil',
    950,
    null,
    '',
    'Em dùng bút chì chấm một điểm nhỏ và đặt tên là O.'
   ),
   // Bước 02
   step(
    'Đặt thước qua O',
    'Em đặt cạnh thẳng của thước đi qua điểm O.',
    'Không dùng cạnh trên của thước nếu đó không phải mép đang dùng để kẻ.',
    {type:'rulerPlace',fromOrigin:[275,525],fromAngle:0.12,a:O,b:rulerOxB,length:RULER_LEN,focusPoints:[O]},
    'ruler',
    1300,
    {kind:'ruler',a:O,b:rulerOxB},
    '',
    'Em đặt cạnh thẳng của thước đi qua đúng điểm O.'
   ),
   // Bước 03
   step(
    'Kẻ tia Ox',
    'Giữ thước cố định rồi kẻ một tia từ O sang bên phải.',
    'Tia phải xuất phát đúng từ O.',
    {type:'line',a:O,b:OxEnd,rulerSpan:[O,rulerOxB],aux:false},
    'ruler',
    1550,
    {kind:'ruler',a:O,b:rulerOxB},
    '',
    'Giữ thước cố định rồi kẻ tia O x từ O sang bên phải.'
   ),
   // Bước 04
   step(
    'Đánh dấu X',
    'Em đặt tên X ở một điểm trên tia vừa vẽ.',
    'X phải nằm trên tia Ox.',
    {type:'point',p:X,name:'X',aux:false,dx:0,dy:51,smoothTouch:true,restingTool:{kind:'ruler',a:O,b:rulerOxB,opacity:.38}},
    'pencil',
    900,
    {kind:'ruler',a:O,b:rulerOxB},
    '',
    'Em đánh dấu điểm X trên tia O x vừa vẽ.'
   ),
   // Bước 05
   step(
    'Xoay thước',
    'Em xoay thước quanh O để chuẩn bị kẻ cạnh thứ hai của góc.',
    'Không làm thay đổi vị trí O.',
    {type:'rulerRotate',pivot:O,length:RULER_LEN,fromAngle:angleOx,toAngle:angleOy,focusPoints:[O]},
    'ruler',
    1450,
    {kind:'ruler',a:O,b:rulerOyB},
    '',
    'Em xoay thước quanh gốc O để chuẩn bị kẻ cạnh thứ hai của góc.'
   ),
   // Bước 06
   step(
    'Kẻ tia Oy',
    'Em giữ thước rồi kẻ tia thứ hai từ O hướng lên trên.',
    'Hai tia phải có chung gốc O.',
    {type:'line',a:O,b:OyEnd,rulerSpan:[O,rulerOyB],aux:false},
    'ruler',
    1550,
    {kind:'ruler',a:O,b:rulerOyB},
    '',
    'Em giữ thước rồi kẻ tia O y từ O hướng lên trên.'
   ),
   // Bước 07
   step(
    'Đánh dấu Y',
    'Em đánh dấu Y trên tia vừa kẻ.',
    'Không đặt Y nhầm sang Ox.',
    {type:'point',p:Y,name:'Y',aux:false,dx:-26.5,dy:14.5,smoothTouch:true,restingTool:{kind:'ruler',a:O,b:rulerOyB,opacity:.36}},
    'pencil',
    900,
    {kind:'ruler',a:O,b:rulerOyB},
    '',
    'Em đánh dấu điểm Y trên tia O y vừa kẻ.'
   ),
   // Bước 08
   step(
    'Nhấc thước ra',
    'Em nhấc thước ra để chuẩn bị dùng compa.',
    'Không làm mất hoặc thay đổi hai tia đã vẽ.',
    {type:'rulerLift',a:O,b:rulerOyB,toOrigin:[185,545],toAngle:0},
    'ruler',
    1150,
    null,
    '',
    'Em nhấc thước ra để chuẩn bị dùng com pa.'
   ),
   // Bước 09
   step(
    'Đặt compa tại O',
    'Em đưa mũi kim compa đặt đúng vào điểm O.',
    'Mũi kim không được lệch khỏi đỉnh O.',
    {type:'compassPlace',from:[195,290],to:O,radius:65,fromAngle:.25,angle:arcOStart,focusPoints:[O]},
    'compass',
    1300,
    {kind:'compass',center:O,radius:65,angle:arcOStart},
    '',
    'Em đưa mũi kim com pa đặt đúng vào đỉnh O.'
   ),
   // Bước 10
   step(
    'Mở compa',
    'Em giữ mũi kim ở O rồi mở hai chân compa một khoảng vừa đủ.',
    'Không nhấc mũi kim trong khi mở compa.',
    {type:'compassOpen',center:O,fromRadius:65,radius:r,angle:arcOStart,badge:'Mở bán kính r = {r}',focusPoints:[O]},
    'compass',
    1250,
    {kind:'compass',center:O,radius:r,angle:arcOStart},
    '',
    'Em giữ mũi kim ở O rồi mở hai chân com pa một khoảng vừa đủ.'
   ),
   // Bước 11
   step(
    'Quay cung tâm O',
    'Giữ nguyên độ mở, em quay compa để cung tròn cắt cả hai cạnh của góc.',
    'Không thay đổi khẩu độ khi đang quay.',
    {type:'arc',center:O,radius:r,start:arcOStart,end:arcOEnd,aux:true},
    'compass',
    1650,
    {kind:'compass',center:O,radius:r,angle:arcOEnd},
    '',
    'Giữ nguyên độ mở, em quay com pa để cung tròn cắt cả hai tia O x và O y.'
   ),
   // Bước 12
   step(
    'Đánh dấu M',
    'Em chấm giao điểm của cung tròn với tia Ox và gọi là M.',
    'M phải nằm trên Ox.',
    {type:'point',p:M,name:'M',aux:true,dx:18,dy:51,smoothTouch:true,restingTool:{kind:'compass',center:O,radius:r,angle:arcOEnd,opacity:.24}},
    'pencil',
    950,
    {kind:'compass',center:O,radius:r,angle:arcOEnd,opacity:.35},
    '',
    'Em chấm giao điểm của cung tròn với tia O x và gọi là M.'
   ),
   // Bước 13
   step(
    'Đánh dấu N',
    'Em chấm giao điểm còn lại trên tia Oy và gọi là N.',
    'OM và ON phải bằng nhau vì cùng là bán kính một cung tròn.',
    {type:'point',p:N,name:'N',aux:true,dx:-26,dy:8,smoothTouch:true,restingTool:{kind:'compass',center:O,radius:r,angle:arcOEnd,opacity:.22}},
    'pencil',
    950,
    {kind:'compass',center:O,radius:r,angle:arcOEnd},
    '',
    'Em chấm giao điểm còn lại trên tia O y và gọi là N.'
   ),
   // Bước 14
   step(
    'Nhấc compa khỏi O',
    'Em nhẹ nhàng nhấc compa lên khỏi điểm O.',
    'Không làm xê dịch các dấu M và N.',
    {type:'compassLift',center:O,radius:r,angle:arcOEnd,liftPx:26,badge:'Giữ độ mở r = 160'},
    'compass',
    1050,
    {kind:'compass',center:O,radius:r,angle:arcOEnd,lift:26},
    '',
    'Em nhẹ nhàng nhấc com pa lên khỏi điểm O.'
   ),
   // Bước 15
   step(
    'Đặt compa tại M',
    'Bây giờ em đặt mũi kim compa vào điểm M.',
    'Không đặt nhầm vào O.',
    {type:'compassPlace',from:O,to:M,radius:r,fromAngle:arcOEnd,angle:arcMStart,fromLifted:true,focusPoints:[M]},
    'compass',
    1300,
    {kind:'compass',center:M,radius:r,angle:arcMStart},
    '',
    'Bây giờ em đặt mũi kim com pa vào điểm M.'
   ),
   // Bước 16
   step(
    'Chỉnh độ mở mới',
    'Em mở compa đủ rộng để hai cung tiếp theo cắt nhau trong góc.',
    'Khẩu độ phải lớn hơn nửa độ dài MN.',
    {type:'compassOpen',center:M,fromRadius:r,radius:s,angle:arcMStart,badge:'Khẩu độ s = {r} (> MN/2 = 80)',focusPoints:[M]},
    'compass',
    1250,
    {kind:'compass',center:M,radius:s,angle:arcMStart},
    '',
    'Em chỉnh độ mở com pa lớn hơn một nửa khoảng cách M N để hai cung tiếp theo cắt nhau trong góc.'
   ),
   // Bước 17
   step(
    'Vẽ cung tâm M',
    'Em giữ mũi kim tại M rồi quay một cung ngắn bên trong góc.',
    'Cung phải được vẽ ở miền trong góc.',
    {type:'arc',center:M,radius:s,start:arcMStart,end:arcMEnd,aux:true},
    'compass',
    1600,
    {kind:'compass',center:M,radius:s,angle:arcMEnd},
    '',
    'Em giữ mũi kim tại M rồi quay một cung ngắn bên trong góc.'
   ),
   // Bước 18
   step(
    'Nhấc compa khỏi M',
    'Em nhấc mũi kim compa khỏi điểm M.',
    'Từ lúc này không được thay đổi độ mở s.',
    {type:'compassLift',center:M,radius:s,angle:arcMEnd,liftPx:26,badge:'Giữ cố định s = 157'},
    'compass',
    1050,
    {kind:'compass',center:M,radius:s,angle:arcMEnd,lift:26},
    '',
    'Em nhấc mũi kim com pa khỏi điểm M và giữ nguyên độ mở.'
   ),
   // Bước 19
   step(
    'Dời compa sang N',
    'Giữ nguyên độ mở hai chân, em chuyển mũi kim sang N.',
    'Không mở rộng hoặc khép hai chân khi di chuyển.',
    {type:'compassTransfer',from:M,to:N,radius:s,fromAngle:arcMEnd,angle:arcNStart,startLift:26,badge:'Giữ nguyên s = 157',focusPoints:[N]},
    'compass',
    1450,
    {kind:'compass',center:N,radius:s,angle:arcNStart},
    '',
    'Giữ nguyên độ mở hai chân, em chuyển mũi kim com pa sang điểm N.'
   ),
   // Bước 20
   step(
    'Vẽ cung tâm N',
    'Em giữ kim tại N rồi quay cung thứ hai cắt cung vừa vẽ.',
    'Hai cung phải dùng đúng cùng một khẩu độ s.',
    {type:'arc',center:N,radius:s,start:arcNStart,end:arcNEnd,aux:true},
    'compass',
    1600,
    {kind:'compass',center:N,radius:s,angle:arcNEnd},
    '',
    'Em giữ kim tại N rồi quay cung thứ hai cắt cung vừa vẽ.'
   ),
   // Bước 21
   step(
    'Đánh dấu P',
    'Em chấm giao điểm P của hai cung nằm bên trong góc.',
    'Nếu có hai giao điểm, phải chọn giao điểm thích hợp nằm trong góc xOy, không trùng O.',
    {type:'point',p:P,name:'P',aux:false,dx:-16,dy:4,smoothTouch:true,restingTool:{kind:'compass',center:N,radius:s,angle:arcNEnd,opacity:.22}},
    'pencil',
    1000,
    {kind:'compass',center:N,radius:s,angle:arcNEnd},
    '',
    'Em chấm giao điểm P của hai cung nằm ở miền trong góc x O y.'
   ),
   // Bước 22
   step(
    'Cất compa',
    'Em nhấc compa ra khỏi vùng vẽ.',
    'Giữ nguyên các điểm và cung đã dựng.',
    {type:'compassRemove',from:N,to:[165,145],radius:s,angle:arcNEnd},
    'compass',
    1150,
    null,
    '',
    'Em cất com pa ra khỏi vùng vẽ.'
   ),
   // Bước 23
   step(
    'Đặt thước qua O và P',
    'Em đặt cạnh thước đi qua đúng hai điểm O và P.',
    'Không căn thước theo điểm M hoặc N.',
    {type:'rulerPlace',fromOrigin:[255,535],fromAngle:0.06,a:O,b:rulerOPB,length:RULER_LEN,focusPoints:[O,P]},
    'ruler',
    1400,
    {kind:'ruler',a:O,b:rulerOPB},
    '',
    'Em đặt cạnh thước thẳng đi qua đúng hai điểm O và P.'
   ),
   // Bước 24
   step(
    'Kẻ tia OP',
    'Em giữ thước rồi kẻ tia bắt đầu từ O, đi qua P.',
    'Tia phải đi qua P và bắt đầu từ O.',
    {type:'line',a:O,b:OpEnd,rulerSpan:[O,rulerOPB],aux:false,result:true},
    'ruler',
    1750,
    null,
    '',
    'Em giữ thước cố định rồi kẻ tia O P bắt đầu từ O đi qua P.'
   ),
   // Bước 25
   step(
    'Đánh dấu góc xOP',
    'Em đánh dấu góc nhỏ thứ nhất, từ Ox đến OP.',
    'Không đánh dấu nhầm toàn bộ góc xOy.',
    {type:'angleMark',vertex:O,radius:58,start:angleOx,end:angleOP,tickCount:1,focusPoints:[O]},
    'pencil',
    1050,
    null,
    '',
    'Em đánh dấu góc nhỏ thứ nhất x O P.'
   ),
   // Bước 26
   step(
    'Đánh dấu góc POy',
    'Em đánh dấu góc nhỏ thứ hai, từ OP đến Oy.',
    'Hai ký hiệu góc bằng nhau phải thống nhất.',
    {type:'angleMark',vertex:O,radius:58,start:angleOP,end:angleOy,tickCount:1,focusPoints:[O]},
    'pencil',
    1050,
    null,
    '',
    'Em đánh dấu góc nhỏ thứ hai P O y cùng ký hiệu bằng nhau.'
   ),
   // Bước 27
   step(
    'Đặt thước đo góc tại O',
    'Em đặt tâm thước đo góc trùng với đỉnh O.',
    'Không đặt cạnh thước tại O mà lệch tâm thước.',
    {type:'protractorPlace',from:[430,305],center:O,fromRotation:-22,rotation:-14,face:1,focusPoints:[O]},
    'protractor',
    1300,
    {kind:'protractor',center:O,rotation:-14,face:1,opacity:.94},
    '',
    'Em đặt tâm của thước đo góc trùng đúng với đỉnh O.'
   ),
   // Bước 28
   step(
    'Căn vạch 0°',
    'Em xoay thước để vạch 0° trùng với tia Ox.',
    'Không đọc nhầm thang số bắt đầu từ 180°.',
    {type:'protractorAlign',center:O,fromRotation:-14,rotation:0,face:1,baselineEnd:X,focusPoints:[O]},
    'protractor',
    1250,
    {kind:'protractor',center:O,rotation:0,face:1,opacity:.94},
    '',
    'Em xoay thước đo góc để vạch không độ trùng với tia O x.'
   ),
   // Bước 29
   step(
    'Kiểm tra góc xOP',
    'Em nhìn vào tia OP. Góc xOP bằng 30°.',
    'Phải đọc đúng vạch mà OP đi qua.',
    {type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:30,label:'∠xOP = 30°',focusPoints:[O]},
    'protractor',
    1300,
    {kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:30,label:'∠xOP = 30°'},
    '',
    'Em nhìn vào tia O P: góc x O P có số đo đúng bằng 30 độ.'
   ),
   // Bước 30
   step(
    'Kiểm tra góc POy',
    'Em kiểm tra góc còn lại. Góc POy cũng bằng 30°.',
    'Không được chỉ ước lượng bằng mắt.',
    {type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:30,toDeg:60,prevSector:[0,30],label:'∠POy = 30°',focusPoints:[O]},
    'protractor',
    1300,
    {kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:30,toDeg:60,prevSector:[0,30],label:'∠POy = 30°'},
    '',
    'Em kiểm tra góc còn lại: góc P O y cũng bằng 30 độ.'
   ),
   // Bước 31
   step(
    'Hoàn thành bài dựng',
    'Hai góc nhỏ bằng nhau, nên OP chính là tia phân giác của góc xOy.',
    'Bước hoàn thành chỉ dùng để kết luận và kiểm tra lại hai góc bằng nhau, không vẽ thêm nét mới.',
    {
     type:'finishSummary',
     vertex:O,
     fadeFromTool:{kind:'protractor',center:O,rotation:0,face:1,opacity:.92},
     angleLabels:[
      {p:polar(O,96,-Math.PI/12),text:'30°'},
      {p:polar(O,96,-Math.PI/4),text:'30°'}
     ],
     items:[
      '∠xOP = 30°',
      '∠POy = 30°',
      '∠xOy = 60°',
      'OP là tia phân giác của góc xOy'
     ]
    },
    'none',
    1500,
    null,
    '∠xOP = 30°; ∠POy = 30°; ∠xOy = 60°; OP là tia phân giác của góc xOy.',
    'Hai góc nhỏ đều bằng 30 độ, nên tia O P chính là tia phân giác của góc x O y.'
   )
  ]
 };
}
