import {
 SVG_UNITS_PER_CM,
 dist,
 projectToLine,
 lineIntersection,
 pointLineDistance
} from '../../core/geometry.js';
import {
 CH9,
 SRC_CH9_28,
 NOTE_SUPPORTED,
 fmtCm,
 step,
 angleBisectorSteps
} from './_helpers.js';

/** H9-31 – Xác định tâm nội tiếp từ sự đồng quy của ba đường phân giác trong tam giác. */
export function createH931Lesson(){
 const A=[270,410],B=[690,410],C=[460,130];
 const bisA=angleBisectorSteps({vertex:A,rayA:B,rayB:C,vName:'A',r1:82,r2:68,pName:'M',qName:'N',kName:'K',oppA:B,oppB:C});
 const bisB=angleBisectorSteps({vertex:B,rayA:A,rayB:C,vName:'B',r1:82,r2:68,pName:'E',qName:'F',kName:'G',oppA:A,oppB:C});
 const bisC=angleBisectorSteps({vertex:C,rayA:A,rayB:B,vName:'C',r1:80,r2:66,pName:'R',qName:'S',kName:'T',oppA:A,oppB:B});

 const I=lineIntersection(A,bisA.K,B,bisB.K);
 if(!I)throw new Error('H9-31: Không tìm được giao điểm hai tia phân giác.');
 const dBisC=pointLineDistance(I,C,bisC.K);
 const D=projectToLine(I,A,B),E=projectToLine(I,B,C),F=projectToLine(I,C,A);
 const d1=dist(I,D),d2=dist(I,E),d3=dist(I,F);
 const equalSides=Math.abs(d1-d2)<1e-5&&Math.abs(d1-d3)<1e-5;
 const concurrent=dBisC<1e-5;
 const verified=concurrent&&equalSides;
 const proof={rCm:d1/SVG_UNITS_PER_CM,idCm:d1/SVG_UNITS_PER_CM,ieCm:d2/SVG_UNITS_PER_CM,ifCm:d3/SVG_UNITS_PER_CM,dBisC,concurrent,equalSides,verified};

 const rTxt=fmtCm(Number((d1/SVG_UNITS_PER_CM).toFixed(2)));
 const checkItems=[
  'Dựng cả ba đường phân giác trong của ∠A, ∠B, ∠C bằng compa và thước thẳng.',
  'Cả ba tia phân giác đồng quy tại một điểm I nằm bên trong tam giác.',
  `Tâm nội tiếp I cách đều ba cạnh: d(I, AB) = d(I, BC) = d(I, CA) ≈ ${rTxt} cm.`
 ];

 return {
  id:'H9-31',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Xác định tâm nội tiếp từ các đường phân giác của tam giác',sidebarTitle:'Tâm nội tiếp & 3 phân giác',
  subtitle:'Dựng đủ ba đường phân giác góc A, góc B, góc C bằng compa rồi chứng minh đồng quy tại I cách đều 3 cạnh',
  problem:'Cho tam giác ABC. Dựng ba đường phân giác của các góc A, B, C bằng thước thẳng và compa; chứng minh ba đường đồng quy tại tâm nội tiếp I.',
  parameters:{},tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_CH9_28,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,I,D,E,F},proof,validation:proof,
  measure:{idCm:proof.idCm,ieCm:proof.ieCm,ifCm:proof.ifCm,dBisC},
  steps:[
   step('Vẽ tam giác ABC','Chấm ba đỉnh A, B, C tại các giao điểm ô vở và nối ba cạnh thành tam giác ABC.','Tâm nội tiếp luôn nằm bên trong mọi tam giác.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh A.'),
   step('Chấm đỉnh B và C','Chấm đỉnh B.','Đỉnh B ở góc phải đáy.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C phía trên.','Nối ba cạnh tam giác.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh C.'),
   step('Kẻ ba cạnh AB, BC, CA','Nối A với B.','Cạnh AB.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',800,null,'','Em kẻ cạnh A B.'),
   step('Kẻ cạnh BC','Nối B với C.','Cạnh BC.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',800,null,'','Em kẻ cạnh B C.'),
   step('Kẻ cạnh CA','Nối C với A.','Ta lần lượt dựng phân giác cả ba góc.',{type:'line',a:C,b:A,rulerSpan:[C,A],result:true},'ruler',800,null,'','Em nối cạnh C A.'),
   ...bisA.steps,
   ...bisB.steps,
   ...bisC.steps,
   step('Đánh dấu tâm đồng quy I của ba đường phân giác','Chấm giao điểm chung I mà cả ba tia phân giác đều đi qua!','Vì I thuộc phân giác ∠A nên d(I,AB)=d(I,AC); tương tự với ∠B nên d(I,BC)=d(I,CA), suy ra I thuộc phân giác ∠C.',{type:'point',p:I,name:'I',smoothTouch:true,color:'#c04b14',focusPoints:[I]},'pencil',900,null,'','Chấm điểm đồng quy I của ba tia phân giác.'),
   step('Hạ ba khoảng cách vuông góc từ I tới ba cạnh để đối chiếu','Kẻ đoạn vuông góc ID từ I xuống AB.','ID là khoảng cách từ I đến AB.',{type:'line',a:I,b:D,rulerSpan:[I,D],color:'#0c7866',width:2.6},'ruler',850,null,'','Kẻ đoạn I D vuông góc A B.'),
   step('Kẻ IE ⊥ BC và IF ⊥ CA','Kẻ IE vuông góc xuống BC.','IE = ID.',{type:'line',a:I,b:E,rulerSpan:[I,E],color:'#0c7866',width:2.6},'ruler',850,null,'','Kẻ đoạn I E vuông góc B C.'),
   step('Kẻ IF ⊥ CA và đánh dấu ba đoạn bằng nhau','Kẻ IF vuông góc xuống CA.','Cả ba đoạn ID, IE, IF đều bằng r.',{type:'line',a:I,b:F,rulerSpan:[I,F],color:'#0c7866',width:2.6},'ruler',850,null,'','Kẻ đoạn I F vuông góc C A.'),
   step('Ký hiệu ID = IE = IF','Gạch ký hiệu bằng nhau trên ba khoảng cách ID, IE, IF.','Khẳng định I cách đều ba cạnh tam giác.',{type:'ticks',pairs:[{a:I,b:D,count:1},{a:I,b:E,count:1},{a:I,b:F,count:1}],count:1,focusPoints:[I]},'pencil',850,null,'','Ký hiệu ba khoảng cách I D, I E, I F bằng nhau.'),
   step('Kiểm tra và kết luận',`Ba tia phân giác đồng quy tại tâm nội tiếp I với ID = IE = IF ≈ ${rTxt} cm.`,'Phân biệt rõ: trung trực → tâm ngoại tiếp (cách đều 3 đỉnh); phân giác → tâm nội tiếp (cách đều 3 cạnh).',{type:'finishSummary',conclusion:'Ba đường phân giác đồng quy tại tâm nội tiếp I (ID = IE = IF)',items:[`3 phân giác góc A, B, C đồng quy tại I`,`d(I, AB) = d(I, BC) = d(I, CA) ≈ ${rTxt} cm`,'I luôn nằm bên trong tam giác']},'none',1300,null,'Đạt nếu ba phân giác đi qua I và ID = IE = IF.','Hoàn thành bài xác định tâm nội tiếp từ ba đường phân giác.')
  ]
 };
}
