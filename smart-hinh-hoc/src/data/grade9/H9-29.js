import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 pointLineDistance,
 lineIntersection,
 angle
} from '../../core/geometry.js';
import {
 CH9,
 SRC_CH9_28,
 NOTE_SUPPORTED,
 fmtCm,
 step,
 constructMidpointWithCompass
} from './_helpers.js';

/** H9-29 – Xác định tâm ngoại tiếp từ sự đồng quy của ba đường trung trực của tam giác. */
export function createH929Lesson(){
 const A=[310,370],B=[630,370],C=[430,170];
 const bounds={x0:70,y0:45,x1:890,y1:495};

 const bis1=constructMidpointWithCompass({
  A,B,nameA:'A',nameB:'B',midName:'M',pName:'P',qName:'Q',
  radiusFactor:0.62,mode:'sub',keepBisectorLine:true,markTicks:true,tickCount:1,markRightAngle:true,bounds
 });
 const bis2=constructMidpointWithCompass({
  A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'E',qName:'F',
  radiusFactor:0.65,mode:'sub',keepBisectorLine:true,markTicks:true,tickCount:2,markRightAngle:true,bounds
 });
 const bis3=constructMidpointWithCompass({
  A:B,B:C,nameA:'B',nameB:'C',midName:'K',pName:'U',qName:'V',
  radiusFactor:0.62,mode:'sub',keepBisectorLine:true,markTicks:true,tickCount:3,markRightAngle:true,bounds
 });

 const O=lineIntersection(bis1.bisectorLine.a,bis1.bisectorLine.b,bis2.bisectorLine.a,bis2.bisectorLine.b);
 if(!O)throw new Error('H9-29: Hai đường trung trực không cắt nhau.');
 const dBis3=pointLineDistance(O,bis3.bisectorLine.a,bis3.bisectorLine.b);
 const oa=dist(O,A),ob=dist(O,B),oc=dist(O,C);
 const equalRadii=Math.abs(oa-ob)<1e-5&&Math.abs(oa-oc)<1e-5;
 const concurrent=dBis3<1e-5;
 const verified=equalRadii&&concurrent;
 const proof={rCm:oa/SVG_UNITS_PER_CM,oaCm:oa/SVG_UNITS_PER_CM,obCm:ob/SVG_UNITS_PER_CM,ocCm:oc/SVG_UNITS_PER_CM,dBis3,concurrent,equalRadii,verified};

 const ext1=polar(bis1.M,Math.max(dist(bis1.M,O)+28,110),angle(bis1.M,O));
 const ext2=polar(bis2.M,Math.max(dist(bis2.M,O)+28,110),angle(bis2.M,O));
 const ext3=polar(bis3.M,Math.max(dist(bis3.M,O)+28,110),angle(bis3.M,O));
 const checkItems=[
  'Dựng cả ba đường trung trực d₁ (của AB qua M), d₂ (của AC qua N), d₃ (của BC qua K) bằng compa.',
  'Cả ba đường trung trực đồng quy tại duy nhất một điểm O.',
  `Tâm ngoại tiếp O cách đều ba đỉnh: OA = OB = OC ≈ ${(oa/SVG_UNITS_PER_CM).toFixed(2)} cm.`
 ];

 return {
  id:'H9-29',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Xác định tâm ngoại tiếp từ các đường trung trực của tam giác',sidebarTitle:'Tâm ngoại tiếp & 3 trung trực',
  subtitle:'Dựng đủ ba đường trung trực của ΔABC bằng compa – thước thẳng, chứng minh đồng quy tại tâm O cách đều A, B, C',
  problem:'Cho tam giác ABC. Hãy dựng ba đường trung trực của các cạnh AB, AC, BC bằng thước thẳng và compa; chứng minh ba đường đồng quy tại tâm ngoại tiếp O.',
  parameters:{},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH9_28,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M:bis1.M,N:bis2.M,K:bis3.M,O},proof,validation:proof,
  measure:{oaCm:proof.oaCm,obCm:proof.obCm,ocCm:proof.ocCm,dBis3},
  steps:[
   step('Vẽ tam giác ABC ban đầu','Chấm ba đỉnh A, B, C trên lưới ô vở rồi nối thành tam giác ABC.','Ta sẽ lần lượt dựng trung trực của cả 3 cạnh.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh A.'),
   step('Chấm đỉnh B và C','Chấm đỉnh B bên phải đáy.','Ba điểm A, B, C không thẳng hàng.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C phía trên.','Chuẩn bị nối 3 cạnh.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh C.'),
   step('Kẻ ba cạnh AB, BC, CA của tam giác ABC','Nối A với B.','Cạnh đáy AB.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',850,null,'','Kẻ cạnh A B.'),
   step('Kẻ cạnh BC','Nối B với C.','Cạnh bên BC.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',850,null,'','Kẻ cạnh B C.'),
   step('Kẻ cạnh CA','Nối C với A hoàn thành tam giác ABC.','Chuẩn bị dựng trung trực thứ nhất.',{type:'line',a:C,b:A,rulerSpan:[C,A],result:true},'ruler',850,null,'','Kẻ cạnh C A.'),
   ...bis1.steps,
   step('Kéo dài đường trung trực thứ nhất d₁ của AB','Kéo dài trung trực PQ qua M vào trong tam giác.','Mọi điểm trên d₁ cách đều A và B.',{type:'line',a:bis1.M,b:ext1,rulerSpan:[bis1.P,ext1],color:'#0c7866',width:2.4},'ruler',850,null,'','Kéo dài đường trung trực d 1 của A B.'),
   ...bis2.steps,
   step('Kéo dài đường trung trực thứ hai d₂ của AC cắt d₁ tại O','Kéo dài trung trực EF qua N cắt d₁ tại giao điểm O.','Do OA = OB và OA = OC nên theo tính chất bắc cầu OB = OC.',{type:'line',a:bis2.M,b:ext2,rulerSpan:[bis2.P,ext2],color:'#0c7866',width:2.4},'ruler',850,null,'','Kéo dài đường trung trực d 2 của A C cắt d 1.'),
   ...bis3.steps,
   step('Kéo dài trung trực thứ ba d₃ của BC và kiểm tra đi qua chính xác O','Kéo dài trung trực UV qua K: thấy d₃ đi xuyên qua chính xác giao điểm O của d₁ và d₂!','Ba đường trung trực đồng quy tại O vì OB = OC ⇒ O thuộc trung trực BC.',{type:'line',a:bis3.M,b:ext3,rulerSpan:[bis3.P,ext3],color:'#155fa0',width:2.6,focusPoints:[O]},'ruler',1050,null,'','Kéo dài đường trung trực thứ ba d 3 và thấy đi qua đúng giao điểm O.'),
   step('Chấm tâm ngoại tiếp O và nối OA, OB, OC','Chấm điểm đồng quy O của ba đường trung trực.','O là tâm đường tròn ngoại tiếp tam giác ABC.',{type:'point',p:O,name:'O',smoothTouch:true,color:'#c04b14',focusPoints:[O]},'pencil',850,null,'','Chấm điểm đồng quy O là tâm đường tròn ngoại tiếp.'),
   step('Nối ba bán kính OA, OB, OC','Kẻ OA, OB, OC bằng nét mảnh đối chiếu.','OA = OB = OC.',{type:'line',a:O,b:A,rulerSpan:[O,A],color:'#c04b14',width:2.0},'ruler',750,null,'','Em nối bán kính O A.'),
   step('Nối OB và OC','Kẻ OB, OC kiểm chứng bằng nhau.','Ba đỉnh cách đều O.',{type:'line',a:O,b:B,rulerSpan:[O,B],color:'#c04b14',width:2.0},'ruler',750,null,'','Em nối bán kính O B.'),
   step('Nối OC','Kẻ OC hoàn tất phép kiểm chứng.','Cả ba đỉnh đều nằm trên (O; OA).',{type:'line',a:O,b:C,rulerSpan:[O,C],color:'#c04b14',width:2.0},'ruler',750,null,'','Em nối bán kính O C.'),
   step('Kiểm tra và kết luận',`Ba đường trung trực đồng quy tại O với OA = OB = OC ≈ ${(oa/SVG_UNITS_PER_CM).toFixed(2)} cm ⇒ O là tâm ngoại tiếp ΔABC.`,'Luôn dựng trung trực bằng compa, không đo trung điểm rồi kẻ bằng mắt.',{type:'finishSummary',conclusion:'Ba đường trung trực đồng quy tại tâm ngoại tiếp O (OA = OB = OC)',items:[`d₁ ⊥ AB tại M, d₂ ⊥ AC tại N, d₃ ⊥ BC tại K`,'d₁, d₂, d₃ đồng quy tại O',`OA = OB = OC ≈ ${(oa/SVG_UNITS_PER_CM).toFixed(2)} cm`]},'none',1300,null,'Đạt nếu ba trung trực cùng đi qua O và OA = OB = OC.','Hoàn thành bài xác định tâm ngoại tiếp từ ba đường trung trực của tam giác.')
  ]
 };
}
