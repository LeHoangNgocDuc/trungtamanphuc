import {
 dist,
 angle,
 polar,
 verifyVerticalAngles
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
 * H7-01 – Vẽ hai góc đối đỉnh từ hai đường thẳng cắt nhau.
 * SGK Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Chương III – Bài 8:
 * Góc ở vị trí đặc biệt. Tia phân giác của một góc.
 * Lưu ý: Kịch bản 19 thao tác chia nhỏ từng động tác dụng cụ là đề xuất sư phạm
 * theo đúng định nghĩa hai góc đối đỉnh trong SGK, không phải trích nguyên văn SGK.
 */
export function createH701VerticalAnglesLesson({
 O=[480,310],
 angleDeg=50
}={}){
 if(!Array.isArray(O)||O.length!==2||!O.every(Number.isFinite)){
  throw new Error('H7-01: Tọa độ đỉnh chung O không hợp lệ.');
 }
 const deg=Number(angleDeg);
 if(!Number.isFinite(deg)||deg<=0||deg>=180){
  throw new Error(`H7-01: Số đo góc mẫu (${angleDeg}) phải thỏa mãn 0° < α < 180°.`);
 }

 const rad=(deg*Math.PI)/180;
 const degText=Number.isInteger(deg)?String(deg):String(deg).replace('.',',');
 const degSpeech=`${degText} độ`;
 const suppDeg=180-deg;
 const suppText=Number.isInteger(suppDeg)?String(suppDeg):String(suppDeg).replace('.',',');

 // Đường thẳng xx' nằm ngang qua O (Ox hướng 0°, tia đối Ox' hướng 180°)
 const rayXLen=290;
 const X=polar(O,rayXLen,0);
 const Xp=polar(O,rayXLen,Math.PI);
 const rulerXXSpan=[Xp,X];
 const rulerXXLen=dist(Xp,X);

 // Điểm dấu trên vành thước đo góc (bán kính vành thước = 215) tại vạch angleDeg
 const markD=polar(O,215,-rad);

 // Đường thẳng yy' qua O và điểm đánh dấu markD (Oy hướng -rad, tia đối Oy' hướng π - rad)
 const rayYLen=235;
 const rayYpLen=220;
 const Y=polar(O,rayYLen,-rad);
 const Yp=polar(O,rayYpLen,Math.PI-rad);
 const rulerYYSpan=[Yp,Y];
 const rulerYYLen=dist(Yp,Y);
 const angYY=angle(Yp,Y);

 // Kiểm chứng hình học bằng phép tính số (không ước lượng bằng mắt)
 const proof=verifyVerticalAngles({O,X,Xp,Y,Yp,expectedDeg:deg});
 if(!proof.verified){
  throw new Error('H7-01: Kiểm chứng hình học hai góc đối đỉnh không đạt yêu cầu.');
 }

 const labelXOY=polar(O,98,-rad/2);
 const labelXpOYp=polar(O,98,Math.PI-rad/2);

 const checkItems=[
  "Ox và Ox' là hai tia đối nhau (cùng nằm trên đường thẳng xx', chung gốc O).",
  "Oy và Oy' là hai tia đối nhau (cùng nằm trên đường thẳng yy', chung gốc O).",
  `∠xOy = ${degText}° và ∠x'Oy' = ${degText}° (hai góc đối đỉnh thì bằng nhau).`,
  `Góc kề bù ∠xOy' = ∠x'Oy = ${suppText}° (${degText}° + ${suppText}° = 180°).`
 ];

 return {
  id:'H7-01',
  grade:7,
  chapter:'Chương III · Góc và đường thẳng song song',
  template:'v4',
  status:'approved',
  reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai góc đối đỉnh từ hai đường thẳng cắt nhau',
  sidebarTitle:'Vẽ hai góc đối đỉnh',
  subtitle:`Đề bài mẫu: Vẽ hai đường thẳng xx' và yy' cắt nhau tại O sao cho ∠xOy = ${degText}°, xác định cặp góc đối đỉnh`,
  problem:`Vẽ hai đường thẳng xx' và yy' cắt nhau tại O sao cho ∠xOy = ${degText}°. Đánh dấu và kiểm tra hai góc đối đỉnh ∠xOy và ∠x'Oy'.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],
  source:'Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 8: Góc ở vị trí đặc biệt. Tia phân giác của một góc',
  sourceNote:'Kịch bản 19 thao tác mô phỏng cách dựng hai góc đối đỉnh theo định nghĩa SGK, không phải phần trích nguyên văn SGK.',
  check:checkItems.join(' '),
  checkItems,
  geometry:{
   O,X,Xp,Y,Yp,markD,
   angleDeg:deg,
   suppDeg
  },
  proof,
  measure:{
   angleXOY:proof.angleXOY,
   angleXpOYp:proof.angleXpOYp,
   angleXOYp:proof.angleXOYp,
   dotX:proof.dotX,
   dotY:proof.dotY
  },
  steps:[
   // Bước 01
   step(
    'Chấm điểm O',
    'Em chấm một điểm nhỏ ở giữa giấy và đặt tên là O.',
    'Chấm nhỏ để hai đường thẳng cắt nhau thật chính xác tại O.',
    {type:'point',p:O,name:'O',aux:false,dx:-18,dy:-14,smoothTouch:true},
    'pencil',
    950,
    null,
    '',
    'Em chấm một điểm nhỏ ở giữa giấy và đặt tên là O.'
   ),
   // Bước 02
   step(
    'Đặt thước qua O',
    'Em đặt mép thước thẳng nằm ngang đi qua điểm O.',
    'Mép thước phải chạm đúng điểm O và đủ dài về cả hai phía trái, phải.',
    {type:'rulerPlace',fromOrigin:[Xp[0]-15,Xp[1]+130],fromAngle:0.1,a:Xp,b:X,length:rulerXXLen,focusPoints:[O]},
    'ruler',
    1250,
    {kind:'ruler',a:Xp,b:X},
    '',
    'Em đặt mép thước thẳng nằm ngang đi qua điểm O.'
   ),
   // Bước 03
   step(
    'Kẻ tia Ox',
    'Từ O, em kẻ tia Ox sang bên phải dọc theo mép thước.',
    'Bắt đầu đúng tại gốc O, không làm xê dịch thước.',
    {type:'line',a:O,b:X,rulerSpan:rulerXXSpan,aux:false,lineLabel:{p:X,text:'x',dx:18,dy:6}},
    'ruler',
    1400,
    {kind:'ruler',a:Xp,b:X},
    '',
    'Từ điểm O, em kẻ tia O x sang bên phải dọc theo mép thước.'
   ),
   // Bước 04
   step(
    "Kẻ tia đối Ox'",
    "Giữ nguyên thước không dịch chuyển, từ O em kẻ tia đối Ox' sang bên trái.",
    "Ox và Ox' phải nằm trên cùng một đường thẳng xx' đi qua O.",
    {type:'line',a:O,b:Xp,rulerSpan:rulerXXSpan,aux:false,lineLabel:{p:Xp,text:"x'",dx:-18,dy:6}},
    'ruler',
    1400,
    {kind:'ruler',a:Xp,b:X},
    '',
    'Giữ nguyên thước không dịch chuyển, từ O em kẻ tia đối O x phẩy sang bên trái.'
   ),
   // Bước 05
   step(
    'Nhấc thước thẳng',
    "Em nhấc thước ra để quan sát đường thẳng xx' gồm hai tia đối nhau Ox và Ox'.",
    'Không làm nhòe nét đường thẳng vừa kẻ.',
    {type:'rulerLift',a:Xp,b:X,length:rulerXXLen,toOrigin:[Xp[0]-30,Xp[1]+145],toAngle:0.08,liftPx:26,endOpacity:.08,focusPoints:[O]},
    'ruler',
    1100,
    null,
    '',
    'Em nhấc thước thẳng ra để quan sát đường thẳng x x phẩy gồm hai tia đối nhau O x và O x phẩy.'
   ),
   // Bước 06
   step(
    'Đặt thước đo góc tại O',
    'Em đưa thước đo góc vào và đặt tâm thước trùng đúng điểm O.',
    'Tâm thước đo góc phải đặt chính xác tại đỉnh O.',
    {type:'protractorPlace',from:[O[0]+105,O[1]-100],center:O,fromRotation:-14,rotation:-12,face:1,focusPoints:[O]},
    'protractor',
    1250,
    {kind:'protractor',center:O,rotation:-12,face:1},
    '',
    'Em đưa thước đo góc vào và đặt tâm thước trùng đúng điểm O.'
   ),
   // Bước 07
   step(
    'Căn vạch 0° trùng tia Ox',
    'Em xoay nhẹ thước đo góc sao cho vạch 0° trùng khít với tia Ox.',
    'Vừa giữ tâm thước tại O, vừa căn thẳng vạch 0° theo tia Ox.',
    {type:'protractorAlign',center:O,fromRotation:-12,rotation:0,face:1,baselineEnd:X,focusPoints:[O]},
    'protractor',
    1200,
    {kind:'protractor',center:O,rotation:0,face:1},
    '',
    'Em xoay nhẹ thước đo góc sao cho vạch không độ trùng khít với tia O x.'
   ),
   // Bước 08
   step(
    `Đánh dấu vạch ${degText}°`,
    `Đọc từ vạch 0° của tia Ox, em tìm vạch ${degText}° và chấm một dấu nhỏ trên mép thước.`,
    `Không đọc nhầm sang thang chia ${suppText}° ở phía đối diện.`,
    {type:'protractorMark',center:O,degrees:deg,rotation:0,face:1,markPoint:markD,aux:true,focusPoints:[markD]},
    'protractor',
    1350,
    {kind:'protractor',center:O,rotation:0,face:1,mark:deg},
    '',
    `Đọc từ vạch không độ của tia O x, em tìm vạch ${degSpeech} và chấm một dấu nhỏ trên mép thước.`
   ),
   // Bước 09
   step(
    'Nhấc thước đo góc',
    'Em nhấc thước đo góc ra khỏi hình vẽ để chuẩn bị đặt thước thẳng.',
    'Giữ rõ điểm đánh dấu vừa chấm.',
    {type:'protractorLift',center:O,to:[O[0]+120,O[1]-105],rotation:0,face:1,focusPoints:[O,markD]},
    'protractor',
    1100,
    null,
    '',
    'Em nhấc thước đo góc ra khỏi hình vẽ để chuẩn bị đặt thước thẳng.'
   ),
   // Bước 10
   step(
    'Đặt thước qua O và điểm đánh dấu',
    'Em đặt và xoay mép thước thẳng đi qua đúng điểm O và điểm đánh dấu vừa chấm.',
    'Mép thước phải đi qua đồng thời cả O và điểm dấu, không bị lệch.',
    {type:'rulerPlace',fromOrigin:[Yp[0]-85,Yp[1]+70],fromAngle:angYY+0.28,a:Yp,b:Y,length:rulerYYLen,focusPoints:[O,markD]},
    'ruler',
    1350,
    {kind:'ruler',a:Yp,b:Y},
    '',
    'Em đặt và xoay mép thước thẳng đi qua đúng điểm O và điểm đánh dấu vừa chấm.'
   ),
   // Bước 11
   step(
    'Kẻ tia Oy',
    `Giữ cố định thước, từ O em kẻ tia Oy đi qua điểm đánh dấu để tạo góc xOy bằng ${degText}°.`,
    'Bắt đầu đúng từ gốc O và đi qua chính xác điểm dấu.',
    {type:'line',a:O,b:Y,rulerSpan:rulerYYSpan,aux:false,result:true,lineLabel:{p:Y,text:'y',dx:14,dy:-12}},
    'ruler',
    1450,
    {kind:'ruler',a:Yp,b:Y},
    '',
    `Giữ cố định thước, từ O em kẻ tia O y đi qua điểm đánh dấu để tạo góc x O y bằng ${degSpeech}.`
   ),
   // Bước 12
   step(
    "Kẻ tia đối Oy'",
    "Không xoay thước, từ O em kẻ thẳng về phía ngược lại để được tia đối Oy'.",
    "Oy và Oy' phải thẳng hàng với nhau để tạo thành đường thẳng yy'.",
    {type:'line',a:O,b:Yp,rulerSpan:rulerYYSpan,aux:false,result:true,lineLabel:{p:Yp,text:"y'",dx:-18,dy:14}},
    'ruler',
    1450,
    {kind:'ruler',a:Yp,b:Y},
    '',
    'Không xoay thước, từ O em kẻ thẳng về phía ngược lại để được tia đối O y phẩy.'
   ),
   // Bước 13
   step(
    'Nhấc thước thẳng',
    "Em nhấc thước ra để quan sát hai đường thẳng xx' và yy' cắt nhau tại O.",
    'Quan sát rõ bốn tia chung gốc O gồm hai cặp tia đối nhau.',
    {type:'rulerLift',a:Yp,b:Y,length:rulerYYLen,toOrigin:[Yp[0]-95,Yp[1]+90],toAngle:angYY+0.15,liftPx:26,endOpacity:.08,focusPoints:[O]},
    'ruler',
    1100,
    null,
    '',
    'Em nhấc thước thẳng ra để quan sát hai đường thẳng x x phẩy và y y phẩy cắt nhau tại O.'
   ),
   // Bước 14
   step(
    'Đánh dấu góc xOy',
    'Em vẽ một cung ký hiệu góc cho góc xOy ở phía trên bên phải.',
    'Cung góc nằm gọn giữa hai tia Ox và Oy.',
    {type:'angleMark',vertex:O,radius:58,start:-rad,end:0,tickCount:1,focusPoints:[O]},
    'pencil',
    1200,
    null,
    '',
    'Em vẽ một cung ký hiệu góc cho góc x O y ở phía trên bên phải.'
   ),
   // Bước 15
   step(
    "Đánh dấu góc đối đỉnh x'Oy'",
    "Em vẽ cung ký hiệu giống hệt cho góc x'Oy' nằm đối diện qua đỉnh O.",
    "Hai góc đối đỉnh có số đo bằng nhau nên dùng cùng một kiểu ký hiệu.",
    {type:'angleMark',vertex:O,radius:58,start:Math.PI-rad,end:Math.PI,tickCount:1,focusPoints:[O]},
    'pencil',
    1200,
    null,
    '',
    'Em vẽ cung ký hiệu giống hệt cho góc x phẩy O y phẩy nằm đối diện qua đỉnh O.'
   ),
   // Bước 16
   step(
    "Đặt thước đo góc kiểm tra ∠x'Oy'",
    "Em xoay thước đo góc đặt tâm tại O sao cho vạch 0° trùng với tia Ox'.",
    "Tâm thước vẫn đặt tại O, vạch 0° áp sát tia Ox'.",
    {type:'protractorPlace',from:[O[0]-115,O[1]+100],center:O,fromRotation:162,rotation:180,face:1,focusPoints:[O]},
    'protractor',
    1300,
    {kind:'protractor',center:O,rotation:180,face:1},
    '',
    'Em xoay thước đo góc đặt tâm tại O sao cho vạch không độ trùng với tia O x phẩy.'
   ),
   // Bước 17
   step(
    "Đọc số đo góc x'Oy'",
    `Em quan sát tia Oy' đi qua đúng vạch ${degText}°: vậy ∠x'Oy' = ${degText}° = ∠xOy.`,
    'Đọc theo đúng thang bắt đầu từ 0° trên tia Ox\'.',
    {type:'protractorMeasure',center:O,rotation:180,face:1,fromDeg:0,toDeg:deg,label:`∠x'Oy' = ${degText}°`,focusPoints:[O]},
    'protractor',
    1500,
    {kind:'protractorMeasure',center:O,rotation:180,face:1,fromDeg:0,toDeg:deg,label:`∠x'Oy' = ${degText}°`},
    '',
    `Em quan sát tia O y phẩy đi qua đúng vạch ${degSpeech}. Vậy góc x phẩy O y phẩy bằng ${degSpeech}, đúng bằng góc x O y.`
   ),
   // Bước 18
   step(
    'Nhấc thước đo góc',
    'Em nhấc thước đo góc ra khỏi bảng vẽ để quan sát trọn vẹn hình.',
    'Giữ nguyên các ký hiệu hai góc đối đỉnh bằng nhau.',
    {type:'protractorLift',center:O,to:[O[0]-120,O[1]+110],rotation:180,face:1,focusPoints:[O]},
    'protractor',
    1100,
    null,
    '',
    'Em nhấc thước đo góc ra khỏi bảng vẽ để quan sát trọn vẹn hình.'
   ),
   // Bước 19
   step(
    'Kiểm tra và kết luận',
    `Hai góc ∠xOy và ∠x'Oy' có mỗi cạnh của góc này là tia đối của một cạnh góc kia, nên là hai góc đối đỉnh và cùng bằng ${degText}°.`,
    'Hai góc chỉ chung đỉnh mà hai cạnh không phải là hai tia đối nhau thì không phải hai góc đối đỉnh.',
    {
     type:'finishSummary',
     vertex:O,
     conclusion:`∠xOy và ∠x'Oy' là hai góc đối đỉnh (${degText}°)`,
     angleLabels:[
      {p:labelXOY,text:`${degText}°`},
      {p:labelXpOYp,text:`${degText}°`}
     ],
     items:[
      "Ox, Ox' đối nhau",
      "Oy, Oy' đối nhau",
      `∠xOy = ∠x'Oy' = ${degText}°`
     ]
    },
    'none',
    1400,
    null,
    `Đạt nếu Ox, Ox' đối nhau; Oy, Oy' đối nhau và ∠xOy = ∠x'Oy' = ${degText}°.`,
    `Hai góc x O y và x phẩy O y phẩy có mỗi cạnh của góc này là tia đối của một cạnh góc kia, nên là hai góc đối đỉnh và cùng bằng ${degSpeech}.`
   )
  ]
 };
}
