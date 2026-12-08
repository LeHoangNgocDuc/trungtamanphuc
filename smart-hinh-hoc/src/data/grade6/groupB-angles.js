import {
 polar,
 angle,
 angleBetweenRaysDeg,
 isStrictlyInsideConvexAngle
} from '../../core/geometry.js';

const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='')=>({
 title,teacher,warning,action,instrument,duration,afterTool,check
});

const SOURCE_B36='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 36: Góc';
const SOURCE_B37='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 37: Số đo góc';
const NOTE_V4='Kịch bản chia nhỏ từng thao tác là đề xuất sư phạm bổ trợ, không phải phần trích nguyên văn SGK.';

export function createH615(){
 const O=[300,410],deg=55,rad=-deg*Math.PI/180,rLen=390;
 const xEnd=polar(O,360,0),yEnd=polar(O,340,rad);
 const A=polar(O,280,0),B=polar(O,260,rad);
 const rOx=polar(O,rLen,0),rOy=polar(O,rLen,rad);
 const measured=angleBetweenRaysDeg(O,xEnd,yEnd);
 const checkItems=['Góc xOy gồm hai tia chung gốc Ox và Oy.','Đỉnh của góc là O, hai cạnh của góc là tia Ox và tia Oy.','Khi viết tên góc ∠xOy hoặc ∠AOB, chữ chỉ đỉnh O luôn đặt ở giữa.'];
 return {
  id:'H6-15',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ góc tạo bởi hai tia chung gốc và đặt tên góc',
  sidebarTitle:'Vẽ góc tạo bởi hai tia chung gốc; đặt tên góc',
  subtitle:'Đề bài mẫu: Vẽ góc xOy tạo bởi hai tia chung gốc Ox, Oy và ký hiệu tên góc ∠xOy (∠AOB)',
  problem:'Chấm đỉnh O, vẽ hai tia chung gốc Ox và Oy không trùng nhau, đánh dấu A ∈ Ox, B ∈ Oy rồi đặt tên góc.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B36,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,yEnd,A,B,deg},
  proof:{angleDeg:measured,verified:Math.abs(measured-deg)<1e-6},
  measure:{angleDeg:measured},
  steps:[
   step('Chấm đỉnh O','Em chấm một điểm nhỏ làm đỉnh góc và đặt tên là O.','Hai cạnh của góc bắt buộc phải xuất phát từ cùng một đỉnh O.',{type:'point',p:O,name:'O',dx:-24,dy:24,smoothTouch:true},'pencil',950),
   step('Đặt thước đi qua O','Em đặt mép thước thẳng nằm ngang đi qua đúng đỉnh O.','Không làm lệch đỉnh O khỏi mép kẻ.',{type:'rulerPlace',fromOrigin:[240,540],fromAngle:.12,a:O,b:rOx,length:rLen,focusPoints:[O]},'ruler',1200,{kind:'ruler',a:O,b:rOx}),
   step('Kẻ cạnh thứ nhất Ox','Em giữ thước rồi kẻ tia Ox từ O hướng sang bên phải.','Tia phải bắt đầu đúng tại O.',{type:'line',a:O,b:xEnd,rulerSpan:[O,rOx],result:true,lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1450,{kind:'ruler',a:O,b:rOx}),
   step('Xoay thước quanh đỉnh O','Em xoay thước quanh chốt O hướng lên trên để chuẩn bị kẻ cạnh thứ hai.','Giữ nguyên gốc O không bị xê dịch khi xoay thước.',{type:'rulerRotate',pivot:O,length:rLen,fromAngle:0,toAngle:rad,focusPoints:[O]},'ruler',1350,{kind:'ruler',a:O,b:rOy}),
   step('Kẻ cạnh thứ hai Oy','Em giữ thước và kẻ tia Oy từ O hướng lên trên.','Cả hai tia Ox và Oy phải chung gốc O.',{type:'line',a:O,b:yEnd,rulerSpan:[O,rOy],result:true,lineLabel:{p:yEnd,text:'y',dx:10,dy:-12}},'ruler',1450,{kind:'ruler',a:O,b:rOy}),
   step('Cất thước thẳng','Em nhấc thước ra khỏi bảng vẽ để quan sát rõ góc vừa tạo.','Giữ nguyên hai tia Ox và Oy.',{type:'rulerLift',a:O,b:rOy,toOrigin:[170,545],toAngle:0,focusPoints:[]},'ruler',1050,null),
   step('Đánh dấu điểm A trên Ox','Em chấm một điểm A trên tia Ox để có thể gọi tên góc theo ba điểm.','Điểm A phải nằm trên cạnh Ox và khác đỉnh O.',{type:'point',p:A,name:'A',dx:0,dy:48,smoothTouch:true},'pencil',900),
   step('Đánh dấu điểm B trên Oy','Em chấm điểm B trên tia Oy (khác đỉnh O).','Không đặt nhầm điểm B sang tia Ox.',{type:'point',p:B,name:'B',dx:-24,dy:6,smoothTouch:true},'pencil',900),
   step('Ký hiệu cung góc tại đỉnh O','Em vẽ một cung nhỏ nối từ cạnh Ox đến cạnh Oy quanh đỉnh O.','Cung góc phải nằm bên trong góc giữa hai tia Ox, Oy.',{type:'angleMark',vertex:O,radius:58,start:0,end:rad,tickCount:1,focusPoints:[O]},'pencil',1100),
   step('Đọc và viết tên góc','Góc này có đỉnh O, hai cạnh Ox, Oy nên ký hiệu là ∠xOy, ∠yOx, ∠AOB hoặc ∠BOA.','Chữ chỉ đỉnh O luôn phải đứng ở chính giữa.',{type:'highlight',p:O,label:'Đỉnh O · ∠xOy = ∠AOB',focusPoints:[O]},'none',1150),
   step('Hoàn thành','Em đã vẽ xong góc xOy và biết cách đọc, viết tên góc chuẩn xác.','Không viết nhầm ∠OAB thay cho ∠AOB.',{type:'finishSummary',vertex:O,items:['Đỉnh: O','Cạnh: Ox, Oy','Ký hiệu: ∠xOy hoặc ∠AOB','Góc xOy tạo bởi hai tia chung gốc Ox và Oy']},'none',1200)
  ]
 };
}

export function createH616(){
 const O=[320,410],deg=50,rad=-deg*Math.PI/180;
 const xEnd=polar(O,365,0),yEnd=polar(O,340,rad);
 const measured=angleBetweenRaysDeg(O,xEnd,yEnd);
 const checkItems=['Tâm thước đo góc đặt trùng khít đỉnh O.','Vạch 0° của thang đo ngoài trùng với tia Ox.','Tia Oy đi qua vạch 50° nên ∠xOy = 50°.'];
 return {
  id:'H6-16',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Dùng thước đo góc đo số đo góc có sẵn',
  sidebarTitle:'Dùng thước đo góc đo số đo góc có sẵn',
  subtitle:'Đề bài mẫu: Đo số đo góc xOy cho trước bằng thước đo góc (∠xOy = 50°)',
  problem:'Cho trước góc xOy. Dùng thước đo góc đặt đúng tâm và vạch 0° để đo chính xác số đo góc xOy.',
  tools:['Thước đo góc'],source:SOURCE_B37,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,yEnd,deg},
  proof:{angleDeg:measured,verified:Math.abs(measured-deg)<1e-6},
  measure:{angleDeg:measured},
  steps:[
   step('Quan sát đỉnh O của góc','Đề bài cho sẵn góc xOy có đỉnh là O.','Xác định rõ đỉnh O trước khi đặt thước đo góc.',{type:'point',p:O,name:'O',dx:-24,dy:24},'none',750),
   step('Quan sát cạnh thứ nhất Ox','Cạnh thứ nhất của góc là tia Ox nằm ngang sang phải.','Ta sẽ căn vạch 0° trùng với cạnh Ox này.',{type:'line',a:O,b:xEnd,lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'none',850),
   step('Quan sát cạnh thứ hai Oy','Cạnh thứ hai là tia Oy đi lên phía trên từ O.','Không ước lượng số đo góc bằng mắt thường.',{type:'line',a:O,b:yEnd,lineLabel:{p:yEnd,text:'y',dx:10,dy:-12}},'none',850),
   step('Đặt tâm thước đo góc tại O','Em đưa thước đo góc vào và đặt đúng tâm thước trùng với đỉnh O.','Không đặt mép đáy thước tại O mà bị lệch tâm thước.',{type:'protractorPlace',from:[450,295],center:O,fromRotation:-22,rotation:-14,face:1,focusPoints:[O]},'protractor',1300,{kind:'protractor',center:O,rotation:-14,face:1,opacity:.94}),
   step('Xoay thước căn vạch 0° trùng Ox','Em xoay nhẹ thước quanh tâm O sao cho vạch 0° trùng khít với tia Ox.','Chú ý chọn đúng thang số bắt đầu từ 0° trên cạnh Ox, không đọc từ 180°.',{type:'protractorAlign',center:O,fromRotation:-14,rotation:0,face:1,baselineEnd:xEnd,focusPoints:[O]},'protractor',1300,{kind:'protractor',center:O,rotation:0,face:1,opacity:.94}),
   step('Dõi theo tia Oy lên vành thước','Từ vạch 0° trên tia Ox, em đếm tăng dần 10°, 20°, 30°, 40°, 50° tới tia Oy.','Đọc đúng vòng chia độ có số 0° nằm trên tia Ox.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:'∠xOy = 50°',focusPoints:[O]},'protractor',1500,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:'∠xOy = 50°'}),
   step('Xác nhận số đo 50°','Tia Oy đi qua đúng vạch 50°, vậy số đo góc xOy bằng 50°.','Không đọc nhầm sang số 130° ở thang ngược chiều.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:'50° (nhọn)',focusPoints:[O]},'protractor',1200,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:'∠xOy = 50°'}),
   step('Nhấc thước đo góc ra','Em nhẹ nhàng nhấc thước đo góc ra khỏi hình.','Giữ nguyên góc xOy để ghi ký hiệu số đo.',{type:'protractorLift',center:O,rotation:0,face:1,to:[460,290],focusPoints:[]},'protractor',1100,null),
   step('Ký hiệu góc 50°','Em vẽ cung góc giữa Ox và Oy để ghi nhận kết quả đo.','Góc 50° là góc nhọn vì 0° < 50° < 90°.',{type:'angleMark',vertex:O,radius:58,start:0,end:rad,tickCount:1,focusPoints:[O]},'pencil',1000),
   step('Hoàn thành','Kết quả đo bằng thước đo góc: ∠xOy = 50°.','Luôn kiểm tra tâm thước trùng đỉnh và một cạnh trùng vạch 0°.',{type:'finishSummary',vertex:O,angleLabels:[{p:polar(O,96,rad/2),text:'50°'}],items:['Tâm thước trùng O','Tia Ox trùng 0°','Tia Oy qua vạch 50°','Kết quả đo: ∠xOy = 50°']},'none',1200)
  ]
 };
}

export function createH617(){
 const O=[310,410],deg=65,rad=-deg*Math.PI/180,rLen=390;
 const xEnd=polar(O,365,0),yEnd=polar(O,345,rad);
 const markPt=polar(O,215,rad);
 const rOx=polar(O,rLen,0),rOy=polar(O,rLen,rad);
 const measured=angleBetweenRaysDeg(O,xEnd,yEnd);
 const checkItems=['Tia Ox kẻ nằm ngang từ đỉnh O.','Điểm chuẩn M đánh dấu chính xác tại vạch 65° trên vành thước đo góc.','Tia Oy đi qua O và M tạo thành ∠xOy = 65°.'];
 return {
  id:'H6-17',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ góc có số đo cho trước bằng thước đo góc',
  sidebarTitle:'Vẽ góc có số đo cho trước bằng thước đo góc',
  subtitle:'Đề bài mẫu: Vẽ góc xOy có số đo bằng 65° bằng thước thẳng và thước đo góc',
  problem:'Dùng thước thẳng và thước đo góc để vẽ góc xOy có số đo bằng 65°.',
  tools:['Thước thẳng','Thước đo góc','Bút chì'],source:SOURCE_B37,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,yEnd,markPt,deg},
  proof:{angleDeg:measured,verified:Math.abs(measured-deg)<1e-6},
  measure:{angleDeg:measured},
  steps:[
   step('Chấm đỉnh O','Em chấm điểm O làm đỉnh của góc cần vẽ.','Chấm nhỏ gọn để đặt tâm thước đo góc thật chính xác.',{type:'point',p:O,name:'O',dx:-24,dy:24,smoothTouch:true},'pencil',900),
   step('Đặt thước thẳng qua O','Em đặt mép thước nằm ngang đi qua đỉnh O.','Chuẩn bị kẻ cạnh thứ nhất của góc.',{type:'rulerPlace',fromOrigin:[240,540],fromAngle:.12,a:O,b:rOx,length:rLen,focusPoints:[O]},'ruler',1150,{kind:'ruler',a:O,b:rOx}),
   step('Kẻ tia Ox','Em giữ thước và kẻ tia Ox từ O sang phải.','Tia Ox đóng vai trò cạnh gốc để căn vạch 0°.',{type:'line',a:O,b:xEnd,rulerSpan:[O,rOx],lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1400,{kind:'ruler',a:O,b:rOx}),
   step('Cất thước thẳng','Em nhấc thước thẳng ra để đặt thước đo góc.','Không làm mờ đỉnh O và tia Ox.',{type:'rulerLift',a:O,b:rOx,toOrigin:[170,550],toAngle:.12,focusPoints:[]},'ruler',1000,null),
   step('Đặt tâm thước đo góc tại O','Em đặt tâm của thước đo góc trùng khít với đỉnh O.','Nếu lệch tâm thước thì góc vẽ ra sẽ sai số đo.',{type:'protractorPlace',from:[450,295],center:O,fromRotation:-20,rotation:-12,face:1,focusPoints:[O]},'protractor',1250,{kind:'protractor',center:O,rotation:-12,face:1,opacity:.94}),
   step('Căn vạch 0° trùng tia Ox','Em xoay thước để vạch 0° trùng khít với tia Ox.','Nhớ dùng vòng số bắt đầu từ 0° trên tia Ox.',{type:'protractorAlign',center:O,fromRotation:-12,rotation:0,face:1,baselineEnd:xEnd,focusPoints:[O]},'protractor',1250,{kind:'protractor',center:O,rotation:0,face:1,opacity:.94}),
   step('Đánh dấu vạch 65°','Em tìm đúng vạch 65° (chính giữa 60° và 70°) rồi dùng bút chì chấm điểm dấu M ngay sát vành thước.','Đừng chấm nhầm sang vạch 115° ở thang đo ngược chiều.',{type:'protractorMark',center:O,rotation:0,face:1,degrees:deg,markPoint:markPt,name:'M',dx:16,dy:-2,aux:true,focusPoints:[markPt]},'protractor',1500,{kind:'protractor',center:O,rotation:0,face:1,mark:deg,opacity:.92}),
   step('Nhấc thước đo góc ra','Em nhấc thước đo góc ra để dùng thước thẳng nối O với điểm dấu M.','Giữ rõ chấm nhỏ M vừa đánh dấu.',{type:'protractorLift',center:O,rotation:0,face:1,to:[465,285],focusPoints:[]},'protractor',1050,null),
   step('Đặt thước thẳng qua O và M','Em đặt mép thước thẳng đi qua chính xác hai điểm O và M.','Phải căn qua đúng cả đỉnh O và chấm M.',{type:'rulerPlace',fromOrigin:[240,540],fromAngle:0,a:O,b:rOy,length:rLen,focusPoints:[O,markPt]},'ruler',1300,{kind:'ruler',a:O,b:rOy}),
   step('Kẻ tia Oy qua M','Em giữ thước và kẻ tia Oy bắt đầu từ O đi qua điểm M.','Kéo tia dài hơn điểm M để tạo thành cạnh thứ hai rõ ràng.',{type:'line',a:O,b:yEnd,rulerSpan:[O,rOy],result:true,lineLabel:{p:yEnd,text:'y',dx:10,dy:-12}},'ruler',1500,{kind:'ruler',a:O,b:rOy}),
   step('Cất thước và ký hiệu góc','Em cất thước thẳng rồi vẽ cung ký hiệu góc xOy.','Kiểm tra lại bằng thước đo góc nếu cần.',{type:'angleMark',vertex:O,radius:58,start:0,end:rad,tickCount:1,focusPoints:[O]},'pencil',1100),
   step('Hoàn thành','Em đã vẽ chính xác góc xOy có số đo bằng 65°.','Bật "Nét phụ" nếu muốn xem lại chấm chuẩn M tại vạch 65°.',{type:'finishSummary',vertex:O,angleLabels:[{p:polar(O,96,rad/2),text:'65°'}],items:['Đỉnh O, cạnh Ox, Oy','Chấm chuẩn tại 65°','∠xOy = 65°','Đã vẽ góc xOy có số đo bằng 65°']},'none',1250)
  ]
 };
}

export function createH618(){
 // 4 góc chuẩn trên lưới 2x2 sạch sẽ
 const O1=[170,240],a1=-45*Math.PI/180,x1=polar(O1,175,0),y1=polar(O1,165,a1);
 const O2=[580,240],a2=-Math.PI/2,x2=polar(O2,175,0),y2=polar(O2,155,a2);
 const O3=[280,450],a3=-125*Math.PI/180,x3=polar(O3,170,0),y3=polar(O3,155,a3);
 const O4=[700,450],a4=-Math.PI,x4=polar(O4,145,0),y4=polar(O4,145,a4);
 const d1=angleBetweenRaysDeg(O1,x1,y1),d2=angleBetweenRaysDeg(O2,x2,y2),d3=angleBetweenRaysDeg(O3,x3,y3),d4=angleBetweenRaysDeg(O4,x4,y4);
 const checkItems=['Góc nhọn: 0° < số đo < 90° (ví dụ 45°).','Góc vuông: số đo = 90° (ký hiệu ô vuông góc).','Góc tù: 90° < số đo < 180° (125°); Góc bẹt: số đo = 180° (hai tia đối nhau).'];
 return {
  id:'H6-18',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ và nhận biết góc nhọn, góc vuông, góc tù và góc bẹt',
  sidebarTitle:'Vẽ và nhận biết góc nhọn, vuông, tù, bẹt',
  subtitle:'Đề bài mẫu: Vẽ và phân biệt bốn loại góc chuẩn: 45° (nhọn), 90° (vuông), 125° (tù), 180° (bẹt)',
  problem:'Vẽ lần lượt bốn góc đại diện: góc nhọn 45°, góc vuông 90°, góc tù 125° và góc bẹt 180°, kèm ký hiệu nhận biết.',
  tools:['Thước thẳng','Ê-ke','Thước đo góc','Bút chì'],source:SOURCE_B37,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O1,O2,O3,O4},
  proof:{acute:d1>0&&d1<90,right:Math.abs(d2-90)<1e-6,obtuse:d3>90&&d3<180,straight:Math.abs(d4-180)<1e-6,verified:d1<90&&Math.abs(d2-90)<1e-6&&d3>90&&d3<180&&Math.abs(d4-180)<1e-6},
  measure:{acute:d1,right:d2,obtuse:d3,straight:d4},
  steps:[
   step('Chấm đỉnh A và kẻ cạnh góc nhọn','Ở góc trên bên trái, em chấm đỉnh A và kẻ cạnh nằm ngang chuẩn bị vẽ góc nhọn 45°.','Góc nhọn có số đo lớn hơn 0° và nhỏ hơn 90°.',{type:'point',p:O1,name:'A',dx:-20,dy:22,smoothTouch:true},'pencil',850),
   step('Vẽ hai cạnh góc nhọn 45°','Em kẻ cạnh đáy nằm ngang của góc nhọn đỉnh A.','Bắt đầu đúng tại đỉnh A.',{type:'line',a:O1,b:x1,rulerSpan:[O1,x1]},'ruler',1100),
   step('Kẻ cạnh nghiêng 45° và ký hiệu','Em kẻ cạnh thứ hai tạo góc 45° nhỏ hơn góc vuông.','Nhìn góc nhọn hẹp hơn góc vuông của ê-ke.',{type:'line',a:O1,b:y1,rulerSpan:[O1,y1],result:true},'ruler',1150),
   step('Đánh dấu cung góc nhọn','Em vẽ cung ký hiệu góc nhọn 45°.','Không dùng ký hiệu ô vuông cho góc nhọn.',{type:'angleMark',vertex:O1,radius:42,start:0,end:a1,tickCount:1,focusPoints:[O1]},'pencil',900),
   step('Chấm đỉnh B và kẻ cạnh góc vuông','Ở góc trên bên phải, em chấm đỉnh B và kẻ cạnh ngang của góc vuông 90°.','Góc vuông có số đo đúng bằng 90°.',{type:'point',p:O2,name:'B',dx:-20,dy:22,smoothTouch:true},'pencil',850),
   step('Kẻ hai cạnh góc vuông bằng ê-ke','Em kẻ cạnh đáy nằm ngang rồi đặt cạnh góc vuông ê-ke kẻ tia thẳng đứng lên trên.','Dùng đúng góc vuông của ê-ke, không ước lượng bằng mắt.',{type:'line',a:O2,b:x2,rulerSpan:[O2,x2]},'ruler',1050),
   step('Kẻ cạnh vuông góc tại B','Em kẻ tia thẳng đứng vuông góc tại đỉnh B tạo góc 90°.','Hai cạnh vuông góc tạo thành góc vuông.',{type:'line',a:O2,b:y2,withSetSquare:true,along:[175,0],result:true},'setsquare',1150),
   step('Vẽ ký hiệu góc vuông tại B','Em vẽ ký hiệu ô vuông nhỏ ngay góc đỉnh B.','Ký hiệu ô vuông đặc trưng riêng cho góc 90°.',{type:'rightAngle',vertex:O2,u:[1,0],v:[0,-1],size:18,focusPoints:[O2]},'pencil',900),
   step('Vẽ góc tù 125° tại đỉnh C','Ở phía dưới bên trái, em chấm đỉnh C và kẻ cạnh đáy sang phải.','Góc tù lớn hơn 90° nhưng nhỏ hơn 180°.',{type:'point',p:O3,name:'C',dx:-4,dy:44,smoothTouch:true},'pencil',850),
   step('Kẻ hai cạnh góc tù 125°','Em kẻ cạnh nằm ngang và cạnh mở rộng 125° ngả sang trái.','Góc tù rộng hơn góc vuông của ê-ke.',{type:'line',a:O3,b:x3,rulerSpan:[O3,x3]},'ruler',1050),
   step('Kẻ cạnh mở rộng 125°','Em kẻ cạnh thứ hai nghiêng 125° tạo góc tù rõ ràng.','Đo bằng thước đo góc thấy 90° < 125° < 180°.',{type:'line',a:O3,b:y3,rulerSpan:[O3,y3],result:true},'ruler',1150),
   step('Đánh dấu cung góc tù','Em vẽ cung ký hiệu góc tù 125°.','Cung góc tù mở rộng vượt quá góc vuông.',{type:'angleMark',vertex:O3,radius:42,start:0,end:a3,tickCount:1,focusPoints:[O3]},'pencil',900),
   step('Vẽ góc bẹt 180° tại đỉnh D','Ở phía dưới bên phải, em chấm đỉnh D và vẽ hai tia đối nhau tạo góc bẹt 180°.','Hai cạnh của góc bẹt là hai tia đối nhau tạo thành một đường thẳng.',{type:'point',p:O4,name:'D',dx:0,dy:44,smoothTouch:true},'pencil',850),
   step('Kẻ hai tia đối nhau tạo góc bẹt','Em kẻ tia sang phải và tia đối sang trái từ đỉnh D.','Góc bẹt có số đo đúng bằng 180°.',{type:'line',a:y4,b:x4,rulerSpan:[y4,x4],result:true},'ruler',1200),
   step('Đánh dấu nửa đường tròn góc bẹt','Em vẽ cung nửa đường tròn 180° tại đỉnh D.','Cung góc bẹt là một nửa vòng tròn.',{type:'angleMark',vertex:O4,radius:42,start:0,end:a4,tickCount:1,focusPoints:[O4]},'pencil',950),
   step('Hoàn thành','Em đã vẽ và phân biệt trọn vẹn 4 loại góc: nhọn (45°), vuông (90°), tù (125°) và bẹt (180°).','So sánh góc với góc vuông 90° và góc bẹt 180° để phân loại nhanh.',{type:'finishSummary',vertex:O1,angleLabels:[{p:polar(O1,78,a1/2),text:'45°'},{p:polar(O2,72,a2/2),text:'90°'},{p:polar(O3,76,a3/2),text:'125°'},{p:polar(O4,72,-Math.PI/2),text:'180°'}],items:['Nhọn: 45° (< 90°)','Vuông: 90° · Tù: 125°','Bẹt: 180°','Bốn loại góc: nhọn, vuông, tù và bẹt']},'none',1250)
  ]
 };
}

export function createH619(){
 const O=[300,410],aY=-72*Math.PI/180,aZ=-34*Math.PI/180,rLen=390;
 const xEnd=polar(O,365,0),yEnd=polar(O,345,aY),zEnd=polar(O,360,aZ);
 const M=polar(O,225,-52*Math.PI/180); // điểm trong góc xOy
 const N=[210,240]; // điểm ngoài góc xOy
 const insideM=isStrictlyInsideConvexAngle(M,O,xEnd,yEnd);
 const insideN=isStrictlyInsideConvexAngle(N,O,xEnd,yEnd);
 const checkItems=['Ba tia Ox, Oz, Oy chung gốc O tạo nên 3 góc chung đỉnh: ∠xOz, ∠zOy, ∠xOy.','Điểm M nằm hoàn toàn bên trong góc xOy.','Điểm N nằm bên ngoài góc xOy.'];
 return {
  id:'H6-19',grade:6,chapter:'Chương VIII · Những hình hình học cơ bản',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ các góc chung đỉnh và xác định điểm nằm trong góc',
  sidebarTitle:'Vẽ các góc chung đỉnh và xác định các điểm nằm trong góc',
  subtitle:'Đề bài mẫu: Vẽ 3 tia chung gốc Ox, Oz, Oy; xác định điểm M trong góc và điểm N ngoài góc xOy',
  problem:'Vẽ góc xOy (72°), vẽ tia Oz nằm trong góc xOy để tạo các góc chung đỉnh O, rồi chấm điểm M nằm trong góc xOy và điểm N nằm ngoài góc xOy.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B36,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{O,xEnd,yEnd,zEnd,M,N},
  proof:{insideM,outsideN:!insideN,insideZ:isStrictlyInsideConvexAngle(zEnd,O,xEnd,yEnd),verified:insideM&&!insideN&&isStrictlyInsideConvexAngle(zEnd,O,xEnd,yEnd)},
  measure:{angleXOY:72,angleXOZ:34,angleZOY:38},
  steps:[
   step('Chấm đỉnh chung O','Em chấm đỉnh O làm gốc chung của cả ba tia.','Mọi tia của các góc chung đỉnh đều xuất phát từ O.',{type:'point',p:O,name:'O',dx:-24,dy:24,smoothTouch:true},'pencil',900),
   step('Đặt thước qua O kẻ tia Ox','Em đặt thước nằm ngang qua O rồi kẻ tia Ox sang phải.','Tia Ox là cạnh thứ nhất của góc xOy.',{type:'rulerPlace',fromOrigin:[240,540],fromAngle:.1,a:O,b:polar(O,rLen,0),length:rLen,focusPoints:[O]},'ruler',1100,{kind:'ruler',a:O,b:polar(O,rLen,0)}),
   step('Kẻ tia Ox','Em giữ thước và kéo bút chì vẽ tia Ox từ O sang phải.','Bắt đầu chính xác tại đỉnh O.',{type:'line',a:O,b:xEnd,rulerSpan:[O,polar(O,rLen,0)],lineLabel:{p:xEnd,text:'x',dx:18,dy:6}},'ruler',1300,{kind:'ruler',a:O,b:polar(O,rLen,0)}),
   step('Xoay thước và kẻ tia Oy','Em xoay thước quanh O hướng lên trên 72° để kẻ cạnh thứ hai Oy.','Giữ cố định đỉnh O khi xoay.',{type:'rulerRotate',pivot:O,length:rLen,fromAngle:0,toAngle:aY,focusPoints:[O]},'ruler',1250,{kind:'ruler',a:O,b:polar(O,rLen,aY)}),
   step('Kẻ tia Oy','Em kẻ tia Oy từ gốc O tạo nên góc xOy.','Góc xOy giới hạn một miền trong giữa hai tia Ox và Oy.',{type:'line',a:O,b:yEnd,rulerSpan:[O,polar(O,rLen,aY)],lineLabel:{p:yEnd,text:'y',dx:8,dy:-12}},'ruler',1350,{kind:'ruler',a:O,b:polar(O,rLen,aY)}),
   step('Xoay thước vào giữa để kẻ tia Oz','Em xoay thước vào khoảng giữa hai tia Ox và Oy (góc 34°).','Tia Oz phải nằm trong miền giữa Ox và Oy.',{type:'rulerRotate',pivot:O,length:rLen,fromAngle:aY,toAngle:aZ,focusPoints:[O]},'ruler',1200,{kind:'ruler',a:O,b:polar(O,rLen,aZ)}),
   step('Kẻ tia Oz nằm trong góc xOy','Em kẻ tia Oz xuất phát từ đỉnh O nằm giữa hai tia Ox và Oy.','Ta thu được ba góc chung đỉnh O: ∠xOz, ∠zOy và ∠xOy.',{type:'line',a:O,b:zEnd,rulerSpan:[O,polar(O,rLen,aZ)],result:true,lineLabel:{p:zEnd,text:'z',dx:16,dy:-6}},'ruler',1400,{kind:'ruler',a:O,b:polar(O,rLen,aZ)}),
   step('Cất thước thẳng','Em nhấc thước ra để đánh dấu các góc chung đỉnh và điểm trong, ngoài góc.','Giữ sạch hình vẽ ba tia.',{type:'rulerLift',a:O,b:polar(O,rLen,aZ),toOrigin:[170,550],toAngle:0,focusPoints:[]},'ruler',1000,null),
   step('Đánh dấu hai góc kề chung đỉnh','Em đánh dấu cung góc ∠xOz và góc ∠zOy chung cạnh Oz.','Hai góc ∠xOz và ∠zOy đều chung đỉnh O.',{type:'angleMark',vertex:O,radius:52,start:0,end:aZ,tickCount:1,focusPoints:[O]},'pencil',950),
   step('Đánh dấu góc thứ hai ∠zOy','Em đánh dấu tiếp cung góc ∠zOy bằng hai gạch phân biệt (vì 34° ≠ 38°).','Hai góc không bằng nhau cần dùng ký hiệu khác nhau.',{type:'angleMark',vertex:O,radius:62,start:aZ,end:aY,tickCount:2,focusPoints:[O]},'pencil',950),
   step('Chấm điểm M nằm trong góc xOy','Em chấm điểm M nằm hẳn bên trong miền giữa hai tia Ox và Oy.','Điểm nằm trên cạnh Ox hoặc Oy không gọi là điểm nằm trong góc.',{type:'point',p:M,name:'M',dx:0,dy:-8,smoothTouch:true},'pencil',950),
   step('Chấm điểm N nằm ngoài góc xOy','Em chấm điểm N ở phía ngoài hai tia Ox và Oy để đối chiếu.','N nằm ngoài miền góc xOy nên không phải điểm trong của góc.',{type:'point',p:N,name:'N',dx:0,dy:-8,smoothTouch:true},'pencil',950),
   step('Hoàn thành','Em đã vẽ được các góc chung đỉnh O (∠xOz, ∠zOy, ∠xOy) và phân biệt M trong góc, N ngoài góc.','Mọi điểm thuộc tia Oz (khác O) cũng đều là điểm nằm trong góc xOy.',{type:'finishSummary',vertex:O,items:['3 góc chung đỉnh O','M nằm trong ∠xOy','N nằm ngoài ∠xOy','Các góc chung đỉnh và điểm nằm trong góc xOy']},'none',1250)
  ]
 };
}

export const groupBLessons=[createH615,createH616,createH617,createH618,createH619];
