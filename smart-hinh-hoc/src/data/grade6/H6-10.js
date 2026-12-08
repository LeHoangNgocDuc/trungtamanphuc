import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 segmentEndpoint,
 rulerMarkPoint,
 verifySegmentLength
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

const formatCm=val=>Number.isInteger(val)?String(val):String(val).replace('.',',');
const VI_DIGITS={'0':'không','1':'một','2':'hai','3':'ba','4':'bốn','5':'năm','6':'sáu','7':'bảy','8':'tám','9':'chín','10':'mười','11':'mười một','12':'mười hai'};
const speakCm=val=>{
 const key=String(val);
 if(key in VI_DIGITS)return `${VI_DIGITS[key]} xăng-ti-mét`;
 const parts=key.split('.');
 if(parts.length===2&&parts[0] in VI_DIGITS&&parts[1] in VI_DIGITS){
  return `${VI_DIGITS[parts[0]]} phẩy ${VI_DIGITS[parts[1]]} xăng-ti-mét`;
 }
 return `${formatCm(val)} xăng-ti-mét`;
};

/**
 * H6-10 – Vẽ đoạn thẳng có độ dài cho trước.
 * SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 34: Đoạn thẳng. Độ dài đoạn thẳng.
 * Lưu ý: Kịch bản chia nhỏ 13 thao tác là đề xuất sư phạm, không phải trích dẫn nguyên văn SGK.
 */
export function createH610SegmentLesson({
 lengthCm=6,
 angleDeg=0,
 origin=[300,300],
 unitsPerCm=SVG_UNITS_PER_CM
}={}){
 if(!Number.isFinite(lengthCm)||lengthCm<=0||lengthCm>12){
  throw new Error('H6-10: Độ dài đoạn thẳng mẫu phải nằm trong khoảng (0; 12] cm.');
 }
 const A=[...origin];
 const angleRad=(angleDeg*Math.PI)/180;
 const B=segmentEndpoint(A,lengthCm,angleRad,unitsPerCm);
 const proof=verifySegmentLength({A,B,lengthCm,angleRad,unitsPerCm});
 if(!proof.verified){
  throw new Error('H6-10: Kiểm chứng toán học độ dài đoạn thẳng AB không đạt.');
 }

 const cmText=formatCm(lengthCm);
 const cmSpeech=speakCm(lengthCm);
 const RULER_LEN=Math.max(400,Math.ceil(lengthCm+2)*unitsPerCm);
 const nearOrigin=[A[0]-20,A[1]+68];
 const nearAngle=angleRad+0.14;
 const rulerNearB=polar(nearOrigin,RULER_LEN,nearAngle);
 const rulerTiltedB=polar(A,RULER_LEN,nearAngle);
 const rulerEndB=polar(A,RULER_LEN,angleRad);
 const loweredOrigin=[A[0]-10,A[1]+150];
 const loweredAngle=angleRad+0.07;
 const rulerLoweredB=polar(loweredOrigin,RULER_LEN,loweredAngle);
 const markSix=rulerMarkPoint(A,angleRad,lengthCm,unitsPerCm);

 const checkItems=[
  'Hai đầu mút A và B phân biệt.',
  `Vạch 0 trùng A, điểm B trùng vạch ${cmText} cm.`,
  `Độ dài đoạn thẳng AB = ${cmText} cm (${Math.round(proof.actualUnits)} đơn vị SVG quy ước).`
 ];

 return {
  id:'H6-10',
  grade:6,
  chapter:'Chương VIII · Những hình hình học cơ bản',
  template:'v4',
  lockGrid:true,
  status:'testing',
  reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ đoạn thẳng có độ dài cho trước',
  sidebarTitle:'Vẽ đoạn thẳng có độ dài cho trước',
  subtitle:`Đề bài mẫu: Vẽ đoạn thẳng AB dài ${cmText} cm bằng thước thẳng và bút chì`,
  problem:`Vẽ đoạn thẳng AB dài ${cmText} cm.`,
  tools:['Thước thẳng','Bút chì'],
  source:'SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 34: Đoạn thẳng. Độ dài đoạn thẳng',
  sourceNote:'Kịch bản mô phỏng 13 thao tác là đề xuất sư phạm chia nhỏ hành động, không phải phần trích nguyên văn SGK.',
  check:checkItems.join(' '),
  checkItems,
  geometry:{
   A,
   B,
   lengthCm,
   angleDeg,
   angleRad,
   unitsPerCm,
   rulerLength:RULER_LEN,
   zeroMark:A,
   targetMark:markSix
  },
  proof,
  measure:{
   lengthCm,
   AB:proof.actualCm,
   units:proof.actualUnits,
   distAB:dist(A,B)
  },
  steps:[
   // Bước 01
   step(
    'Chấm điểm A',
    'Em chấm một điểm nhỏ trên giấy và gọi là A.',
    'Chấm nhỏ thôi em nhé. Chấm quá to sẽ khó đo chính xác.',
    {type:'point',p:A,name:'A',aux:false,dx:-14,dy:-6,smoothTouch:true},
    'pencil',
    950,
    null,
    '',
    'Em chấm một điểm nhỏ trên giấy và gọi là A.'
   ),
   // Bước 02
   step(
    'Đưa thước vào bảng vẽ',
    'Em cầm thước thẳng và đặt gần điểm A.',
    'Không để thước che mất điểm A.',
    {
     type:'rulerPlace',
     fromOrigin:[145,560],
     fromAngle:angleRad+0.24,
     a:nearOrigin,
     b:rulerNearB,
     length:RULER_LEN,
     focusPoints:[A]
    },
    'ruler',
    1250,
    {kind:'ruler',a:nearOrigin,b:rulerNearB},
    '',
    'Em cầm thước thẳng và đặt gần điểm A.'
   ),
   // Bước 03
   step(
    'Đặt vạch 0 tại A',
    'Em đặt vạch số 0 của thước trùng với điểm A.',
    'Nhớ dùng vạch số 0, không dùng mép ngoài của thước.',
    {
     type:'rulerPlace',
     fromOrigin:nearOrigin,
     fromAngle:nearAngle,
     a:A,
     b:rulerTiltedB,
     length:RULER_LEN,
     lowLift:true,
     markHighlights:[{cm:0,label:'0'}],
     badge:'Vạch 0 trùng A',
     focusPoints:[A]
    },
    'ruler',
    1300,
    {kind:'ruler',a:A,b:rulerTiltedB,markHighlights:[{cm:0,label:'0'}]},
    '',
    'Em đặt vạch số không của thước trùng với điểm A.'
   ),
   // Bước 04
   step(
    'Căn chỉnh thước',
    'Em giữ thước thẳng, hướng từ A sang bên phải.',
    'Không để thước nghiêng trong khi đánh dấu điểm B.',
    {
     type:'rulerRotate',
     pivot:A,
     length:RULER_LEN,
     fromAngle:nearAngle,
     toAngle:angleRad,
     markHighlights:[{cm:0,label:'0'}],
     focusPoints:[A]
    },
    'ruler',
    1350,
    {kind:'ruler',a:A,b:rulerEndB,markHighlights:[{cm:0,label:'0'}]},
    '',
    'Em giữ thước thẳng, hướng từ A sang bên phải.'
   ),
   // Bước 05
   step(
    `Xác định vạch ${cmText} cm`,
    `Em tìm vạch ghi số ${cmText} trên thước.`,
    `Không nhầm vạch ${cmText} cm với ${cmText} mm.`,
    {
     type:'rulerMarkFocus',
     a:A,
     b:rulerEndB,
     length:RULER_LEN,
     sweepFromCm:0,
     sweepToCm:lengthCm,
     marks:[{cm:0,label:'0'},{cm:lengthCm,label:`${cmText} cm`}],
     guidePoint:B,
     badge:`Vạch ${cmText} cm`,
     focusPoints:[B]
    },
    'ruler',
    1450,
    {
     kind:'ruler',
     a:A,
     b:rulerEndB,
     markHighlights:[{cm:0,label:'0'},{cm:lengthCm,label:`${cmText} cm`}],
     guidePoint:B
    },
    '',
    `Em tìm vạch ${cmSpeech} trên thước.`
   ),
   // Bước 06
   step(
    'Đánh dấu B',
    `Em chấm điểm B đúng tại vạch ${cmText} cm.`,
    'Không để thước bị xê dịch khi đánh dấu B.',
    {
     type:'point',
     p:B,
     name:'B',
     aux:false,
     dx:14,
     dy:-6,
     smoothTouch:true,
     restingTool:{
      kind:'ruler',
      a:A,
      b:rulerEndB,
      markHighlights:[{cm:lengthCm,label:`${cmText} cm`}]
     }
    },
    'pencil',
    1050,
    {kind:'ruler',a:A,b:rulerEndB},
    '',
    `Em chấm điểm B đúng tại vạch ${cmSpeech}.`
   ),
   // Bước 07
   step(
    'Nhấc thước',
    'Em nhấc thước lên để quan sát hai điểm A và B.',
    'Không làm thay đổi vị trí vừa đánh dấu.',
    {
     type:'rulerLift',
     a:A,
     b:rulerEndB,
     length:RULER_LEN,
     toOrigin:loweredOrigin,
     toAngle:loweredAngle,
     liftPx:24,
     endOpacity:.95,
     focusPoints:[A,B]
    },
    'ruler',
    1200,
    {kind:'ruler',a:loweredOrigin,b:rulerLoweredB,opacity:.95},
    '',
    'Em nhấc thước lên để quan sát hai điểm A và B.'
   ),
   // Bước 08
   step(
    'Đặt lại thước qua A và B',
    'Em đặt mép thước đi qua đúng cả hai điểm A và B.',
    'Mép thước phải đi qua hai điểm, không chỉ đi gần hai điểm.',
    {
     type:'rulerPlace',
     fromOrigin:loweredOrigin,
     fromAngle:loweredAngle,
     a:A,
     b:rulerEndB,
     length:RULER_LEN,
     badge:'Mép thước qua A và B',
     focusPoints:[A,B]
    },
    'ruler',
    1300,
    {kind:'ruler',a:A,b:rulerEndB},
    '',
    'Em đặt mép thước đi qua đúng cả hai điểm A và B.'
   ),
   // Bước 09
   step(
    'Kẻ đoạn AB',
    'Em giữ thước rồi kẻ một nét từ A đến B.',
    'Dừng đúng tại B, không kéo dài nét quá B.',
    {
     type:'line',
     a:A,
     b:B,
     rulerSpan:[A,rulerEndB],
     aux:false,
     result:true
    },
    'ruler',
    1650,
    {kind:'rulerWithPencil',a:A,b:rulerEndB,pencilAt:B},
    '',
    'Em giữ thước rồi kẻ một nét từ A đến B.'
   ),
   // Bước 10
   step(
    'Nhấc bút chì',
    'Em nhấc đầu bút chì khỏi điểm B.',
    'Không kéo thêm nét khi nhấc bút.',
    {
     type:'pencilLift',
     from:B,
     to:[B[0]+42,B[1]-52],
     liftPx:24,
     restingTool:{kind:'ruler',a:A,b:rulerEndB},
     focusPoints:[]
    },
    'pencil',
    950,
    {kind:'ruler',a:A,b:rulerEndB},
    '',
    'Em nhấc đầu bút chì khỏi điểm B.'
   ),
   // Bước 11
   step(
    'Cất thước',
    'Em nhấc thước ra để nhìn rõ đoạn thẳng AB.',
    'Hình phải còn rõ hai đầu mút A và B.',
    {
     type:'rulerLift',
     a:A,
     b:rulerEndB,
     length:RULER_LEN,
     toOrigin:[165,560],
     toAngle:angleRad+0.16,
     liftPx:30,
     endOpacity:.12,
     focusPoints:[]
    },
    'ruler',
    1150,
    null,
    '',
    'Em nhấc thước ra để nhìn rõ đoạn thẳng A B.'
   ),
   // Bước 12
   step(
    'Kiểm tra độ dài',
    `Em đặt lại vạch 0 tại A và kiểm tra xem B có trùng vạch ${cmText} cm không.`,
    'Nếu không bắt đầu từ vạch 0 thì kết quả đo sẽ sai.',
    {
     type:'rulerMarkFocus',
     a:A,
     b:rulerEndB,
     length:RULER_LEN,
     enterFrom:{origin:[195,535],angle:angleRad+0.14},
     sweepFromCm:0,
     sweepToCm:lengthCm,
     marks:[{cm:0,label:'0'},{cm:lengthCm,label:`${cmText} cm`}],
     badge:`AB = ${cmText} cm`,
     focusPoints:[A,B]
    },
    'ruler',
    1700,
    {
     kind:'ruler',
     a:A,
     b:rulerEndB,
     markHighlights:[{cm:0,label:'0'},{cm:lengthCm,label:`${cmText} cm`}],
     sweepToCm:lengthCm
    },
    '',
    `Em đặt lại vạch số không tại A và kiểm tra xem điểm B có trùng vạch ${cmSpeech} không.`
   ),
   // Bước 13
   step(
    'Hoàn thành',
    `Em đã vẽ được đoạn AB dài ${cmText} cm.`,
    'Hai đầu mút A, B phải phân biệt và độ dài AB đúng bằng số đo đã cho.',
    {
     type:'finishSummary',
     vertex:A,
     fadeFromTool:{kind:'ruler',a:A,b:rulerEndB},
     dimensionCallout:{
      a:A,
      b:B,
      text:`AB = ${cmText} cm`,
      offsetY:-44
     },
     items:[
      'Vạch 0 đặt tại A',
      `B trùng vạch ${cmText} cm`,
      `AB = ${cmText} cm`,
      `Đoạn thẳng AB dài ${cmText} cm`
     ]
    },
    'none',
    1350,
    null,
    `Đạt nếu A, B phân biệt và AB = ${cmText} cm.`,
    `Em đã vẽ được đoạn thẳng A B dài ${cmSpeech}.`
   )
  ]
 };
}
