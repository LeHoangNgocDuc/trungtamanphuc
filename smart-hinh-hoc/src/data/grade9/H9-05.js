import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 lineIntersection,
 lerp
} from '../../core/geometry.js';
import {
 CH5,
 SRC_CH5_13,
 NOTE_SUPPORTED,
 step,
 constructMidpointWithCompass
} from './_helpers.js';

/** H9-05 – Xác định tâm đường tròn bằng giao điểm hai đường trung trực của hai dây. */
export function createH905Lesson(){
 // Đường tròn có tâm ẩn tại giao điểm ô vở O = [480, 285], R = 155 (3,1 cm)
 const trueO=[480,285],R=155;
 const A=polar(trueO,R,-(155*Math.PI)/180);
 const B=polar(trueO,R,-(55*Math.PI)/180);
 const C=polar(trueO,R,(35*Math.PI)/180);

 const bounds={x0:70,y0:45,x1:890,y1:490};
 const bis1=constructMidpointWithCompass({
  A,B,nameA:'A',nameB:'B',midName:'M',pName:'P',qName:'Q',
  radiusFactor:0.68,mode:'sub',keepBisectorLine:true,markTicks:false,markRightAngle:true,bounds
 });
 const bis2=constructMidpointWithCompass({
  A:B,B:C,nameA:'B',nameB:'C',midName:'N',pName:'E',qName:'F',
  radiusFactor:0.68,mode:'sub',keepBisectorLine:true,markTicks:false,markRightAngle:true,bounds
 });

 const O=lineIntersection(bis1.bisectorLine.a,bis1.bisectorLine.b,bis2.bisectorLine.a,bis2.bisectorLine.b);
 if(!O)throw new Error('H9-05: Hai đường trung trực không cắt nhau (ba điểm A, B, C thẳng hàng).');

 const uAB=unitVector(A,B),uBC=unitVector(B,C);
 const perp1=Math.abs(dot2(uAB,unitVector(bis1.M,O)))<1e-6;
 const perp2=Math.abs(dot2(uBC,unitVector(bis2.M,O)))<1e-6;
 const oa=dist(O,A),ob=dist(O,B),oc=dist(O,C);
 const equalR=Math.abs(oa-R)<1e-5&&Math.abs(ob-R)<1e-5&&Math.abs(oc-R)<1e-5;
 const verified=perp1&&perp2&&equalR;
 const proof={oaCm:oa/SVG_UNITS_PER_CM,obCm:ob/SVG_UNITS_PER_CM,ocCm:oc/SVG_UNITS_PER_CM,perp1,perp2,equalR,verified};

 // Kéo dài hai đường trung trực đi qua sâu tới tâm O
 const ext1End=polar(bis1.M,Math.max(dist(bis1.M,O)+35,165),Math.atan2(O[1]-bis1.M[1],O[0]-bis1.M[0]));
 const ext2End=polar(bis2.M,Math.max(dist(bis2.M,O)+35,165),Math.atan2(O[1]-bis2.M[1],O[0]-bis2.M[0]));

 const checkItems=[
  'Kẻ hai dây cung AB và BC không song song thuộc đường tròn.',
  'Dựng hai đường trung trực của AB (qua M) và BC (qua N) bằng compa – thước thẳng.',
  'Giao điểm O cách đều ba điểm: OA = OB = OC = R ⇒ O là tâm đường tròn.'
 ];

 return {
  id:'H9-05',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Xác định tâm đường tròn bằng đường trung trực của hai dây',sidebarTitle:'Tìm tâm từ hai dây cung',
  subtitle:'Lấy ba điểm A, B, C trên đường tròn, dựng trung trực dây AB và BC bằng compa rồi tìm giao điểm O',
  problem:'Cho một đường tròn nhưng chưa đánh dấu tâm. Hãy xác định tâm O của đường tròn đó bằng thước thẳng và compa.',
  parameters:{rCm:R/SVG_UNITS_PER_CM},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH5_13,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M:bis1.M,N:bis2.M,O,R},proof,validation:proof,
  measure:{oaCm:proof.oaCm,obCm:proof.obCm,ocCm:proof.ocCm},
  steps:[
   step('Quan sát đường tròn chưa biết tâm','Cho trước một đường tròn trên bảng vẽ nhưng chưa đánh dấu tâm.','Không chấm tâm bằng mắt; phải dựng hình theo tính chất đường trung trực.',{type:'circle',center:trueO,radius:R,startAngle:-Math.PI/2,result:true,focusPoints:[A,B,C]},'compass',1500,null,'','Quan sát một đường tròn cho trước chưa biết tâm.'),
   step('Lấy hai dây cung AB và BC trên đường tròn','Chấm ba điểm phân biệt A, B, C nằm trên đường tròn sao cho A, B, C không đối xứng qua một đường kính gần thẳng hàng.','Ba điểm phải phân biệt trên đường tròn.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm điểm A trên đường tròn.'),
   step('Chấm tiếp điểm B trên đường tròn','Chấm điểm B trên phần cung phía trên đường tròn.','Dây AB không song song với dây BC.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',750,null,'','Chấm điểm B trên đường tròn.'),
   step('Chấm tiếp điểm C trên đường tròn','Chấm điểm C về phía phải của đường tròn.','Bây giờ ta nối hai dây cung AB và BC.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',750,null,'','Chấm điểm C trên đường tròn.'),
   step('Nối dây cung AB','Đặt thước thẳng qua A và B rồi kẻ dây cung AB.','Tâm đường tròn nằm trên đường trung trực của mọi dây cung.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1050,null,'','Nối dây cung A B.'),
   step('Nối dây cung BC','Đặt thước thẳng qua B và C rồi kẻ dây cung BC.','Hai dây AB và BC cắt nhau nên hai trung trực chắc chắn cắt nhau.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Nối dây cung B C.'),
   ...bis1.steps,
   step('Kéo dài đường trung trực dây AB vào miền trong đường tròn','Đặt thước theo đường trung trực của AB vừa dựng và kéo dài qua phía trong hình tròn.','Tâm đường tròn phải nằm trên đường thẳng này.',{type:'line',a:bis1.M,b:ext1End,rulerSpan:[bis1.P,ext1End],color:'#0c7866',width:2.5},'ruler',1000,null,'','Kéo dài đường trung trực của dây A B vào bên trong đường tròn.'),
   ...bis2.steps,
   step('Kéo dài đường trung trực dây BC cắt trung trực thứ nhất','Đặt thước theo đường trung trực của BC và kéo dài để cắt đường trung trực vừa vẽ.','Giao điểm duy nhất của hai trung trực chính là tâm O cần tìm.',{type:'line',a:bis2.M,b:ext2End,rulerSpan:[bis2.P,ext2End],color:'#0c7866',width:2.5},'ruler',1000,null,'','Kéo dài đường trung trực của dây B C cắt đường trung trực thứ nhất.'),
   step('Xác định giao điểm O chính là tâm đường tròn','Chấm giao điểm O của hai đường trung trực. Kiểm tra OA = OB = OC đúng bằng bán kính.','Tâm O nằm trên cả hai đường trung trực nên OA = OB và OB = OC.',{type:'point',p:O,name:'O',smoothTouch:true,color:'#c04b14',focusPoints:[O]},'pencil',950,null,'','Chấm giao điểm O: đây chính là tâm của đường tròn.'),
   step('Kiểm tra và kết luận',`OA = OB = OC = ${(oa/SVG_UNITS_PER_CM).toFixed(1)} cm. Giao điểm O của hai trung trực hai dây chính là tâm đường tròn.`,'Không dùng hai dây song song vì hai trung trực của chúng sẽ song song hoặc trùng nhau.',{type:'finishSummary',conclusion:'Tâm O = giao điểm hai đường trung trực của dây AB và BC',items:[`M là trung điểm AB, d₁ ⊥ AB`,`N là trung điểm BC, d₂ ⊥ BC`,`OA = OB = OC ≈ ${(oa/SVG_UNITS_PER_CM).toFixed(1)} cm`]},'none',1300,null,'Đạt nếu d₁ ⊥ AB tại trung điểm M, d₂ ⊥ BC tại trung điểm N và OA = OB = OC.','Hoàn thành bài xác định tâm đường tròn bằng giao hai đường trung trực của hai dây.')
  ]
 };
}
