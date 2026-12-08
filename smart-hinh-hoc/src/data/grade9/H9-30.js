import {
 SVG_UNITS_PER_CM,
 dist,
 projectToLine,
 lineIntersection,
 lineCircleIntersections,
 angle,
 unitVector
} from '../../core/geometry.js';
import {
 CH9,
 SRC_CH9_28,
 NOTE_PRACTICE,
 fmtCm,
 step,
 angleBisectorSteps
} from './_helpers.js';

/** H9-30 – Vẽ đường tròn nội tiếp một tam giác (giao 2 phân giác + bán kính vuông góc cạnh). */
export function createH930Lesson(){
 const A=[270,410],B=[690,410],C=[460,130];
 const bisA=angleBisectorSteps({vertex:A,rayA:B,rayB:C,vName:'A',r1:82,r2:68,pName:'M',qName:'N',kName:'K',oppA:B,oppB:C});
 const bisB=angleBisectorSteps({vertex:B,rayA:A,rayB:C,vName:'B',r1:82,r2:68,pName:'E',qName:'F',kName:'G',oppA:A,oppB:C});

 const I=lineIntersection(A,bisA.K,B,bisB.K);
 if(!I)throw new Error('H9-30: Hai tia phân giác không cắt nhau.');
 const D=projectToLine(I,A,B);
 const E=projectToLine(I,B,C);
 const F=projectToLine(I,C,A);
 const r=dist(I,D);
 const equalDist=Math.abs(dist(I,D)-dist(I,E))<1e-5&&Math.abs(dist(I,D)-dist(I,F))<1e-5;
 const c1=lineCircleIntersections(A,B,I,r),c2=lineCircleIntersections(B,C,I,r),c3=lineCircleIntersections(C,A,I,r);
 const verified=equalDist&&c1.length===1&&c2.length===1&&c3.length===1;
 const proof={rCm:r/SVG_UNITS_PER_CM,idCm:dist(I,D)/SVG_UNITS_PER_CM,ieCm:dist(I,E)/SVG_UNITS_PER_CM,ifCm:dist(I,F)/SVG_UNITS_PER_CM,equalDist,verified};

 const rTxt=fmtCm(Number((r/SVG_UNITS_PER_CM).toFixed(2)));
 const startA=angle(I,D);
 const checkItems=[
  'Dựng tia phân giác góc A và góc B bằng compa cắt nhau tại tâm nội tiếp I.',
  `Dùng ê-ke hạ ID ⊥ AB tại D ⇒ bán kính nội tiếp r = ID ≈ ${rTxt} cm.`,
  'Đường tròn (I; ID) tiếp xúc với cả ba cạnh AB, BC, CA.'
 ];

 return {
  id:'H9-30',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường tròn nội tiếp một tam giác',sidebarTitle:'Đường tròn nội tiếp tam giác',
  subtitle:`Dựng hai tia phân giác ∠A, ∠B cắt nhau tại I, hạ ID ⊥ AB bằng ê-ke rồi quay (I; ID) tiếp xúc cả 3 cạnh ΔABC`,
  problem:'Cho tam giác ABC. Hãy dùng thước thẳng, compa và ê-ke để dựng đường tròn nội tiếp tam giác ABC.',
  parameters:{},tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_CH9_28,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,I,D,E,F,r},proof,validation:proof,
  measure:{rCm:proof.rCm,idCm:proof.idCm,ieCm:proof.ieCm,ifCm:proof.ifCm},
  steps:[
   step('Vẽ tam giác ABC cho trước','Chấm ba đỉnh A, B, C trên giao điểm lưới ô vở rồi nối ba cạnh thành tam giác ABC.','Đường tròn nội tiếp nằm hoàn toàn bên trong tam giác và tiếp xúc cả ba cạnh.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh A.'),
   step('Chấm đỉnh B và đỉnh C','Chấm đỉnh B ở góc phải đáy.','AB nằm ngang thuận tiện cho bước hạ vuông góc bằng ê-ke.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C phía trên tạo tam giác nhọn rộng rãi.','Chuẩn bị nối 3 cạnh.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh C.'),
   step('Kẻ ba cạnh AB, BC, CA của tam giác ABC','Nối cạnh đáy AB.','Cạnh AB.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',850,null,'','Em kẻ cạnh đáy A B.'),
   step('Kẻ cạnh BC','Nối B với C.','Cạnh BC.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',850,null,'','Em kẻ cạnh bên B C.'),
   step('Kẻ cạnh CA','Nối C với A hoàn chỉnh ΔABC.','Bây giờ dựng hai tia phân giác góc A và góc B bằng compa.',{type:'line',a:C,b:A,rulerSpan:[C,A],result:true},'ruler',850,null,'','Em nối cạnh C A.'),
   ...bisA.steps,
   ...bisB.steps,
   step('Đánh dấu tâm nội tiếp I là giao điểm hai phân giác','Chấm giao điểm I của hai tia phân giác góc A và góc B.','Vì I nằm trên cả hai phân giác nên I cách đều ba cạnh AB, BC, CA.',{type:'point',p:I,name:'I',smoothTouch:true,color:'#c04b14',focusPoints:[I]},'pencil',850,null,'','Chấm tâm nội tiếp I tại giao điểm hai tia phân giác.'),
   step('Áp ê-ke trượt dọc cạnh đáy AB đến vị trí đi qua I','Đặt một cạnh góc vuông ê-ke áp sát cạnh đáy AB và trượt tới khi cạnh vuông kia đi qua I.','Phải hạ vuông góc bằng ê-ke để tìm bán kính thực r = ID; không đo xiên.',{type:'setSquarePlace',at:D,along:[B[0]-A[0],B[1]-A[1]],side:-1,focusPoints:[I,D]},'setsquare',1200,{kind:'setsquare',at:D,along:[B[0]-A[0],B[1]-A[1]],side:-1},'','Áp ê ke sát cạnh A B sao cho cạnh vuông góc đi qua I.'),
   step('Hạ bán kính ID vuông góc xuống AB','Giữ ê-ke, kẻ đoạn thẳng từ tâm I vuông góc xuống AB chạm tại tiếp điểm D.','Độ dài ID chính là bán kính của đường tròn nội tiếp.',{type:'line',a:I,b:D,withSetSquare:true,setSquareAt:D,along:[B[0]-A[0],B[1]-A[1]],side:-1,color:'#0c7866',width:3,focusPoints:[I,D]},'setsquare',1150,null,'','Kẻ I D vuông góc với A B.'),
   step('Chấm tiếp điểm D và ký hiệu góc vuông tại D','Chấm chân đường vuông góc D trên cạnh AB.','ID ⊥ AB tại D.',{type:'point',p:D,name:'D',smoothTouch:true,focusPoints:[D]},'pencil',750,null,'','Chấm chân đường vuông góc D.'),
   step('Đánh dấu góc vuông tại tiếp điểm D','Vẽ ký hiệu góc vuông tại D.','Chuẩn bị mở compa đúng khẩu độ ID.',{type:'rightAngle',vertex:D,u:unitVector(D,A),v:unitVector(D,I),size:14,focusPoints:[D]},'pencil',800,null,'','Đánh dấu góc vuông tại D.'),
   step('Đặt compa tại I, mở đúng bán kính ID','Đặt mũi kim compa đúng tâm nội tiếp I và mở đầu bút chì chạm tới D.',`Bán kính r = ID ≈ ${rTxt} cm.`,{type:'compassOpen',center:I,fromRadius:Math.max(30,r*0.5),radius:r,angle:startA,badge:`r = ID ≈ ${rTxt} cm`,focusPoints:[I,D]},'compass',1150,{kind:'compass',center:I,radius:r,angle:startA},'','Đặt kim tại I, mở com pa đúng bằng bán kính I D.'),
   step('Quay đường tròn nội tiếp (I; ID) tiếp xúc cả 3 cạnh','Quay compa trọn 360°: đường tròn chạm đồng thời cả ba cạnh AB, BC, CA!','Đường tròn không được cắt xuyên ra ngoài bất kì cạnh nào của tam giác.',{type:'circle',center:I,radius:r,startAngle:startA,color:'#155fa0',width:3.4,focusPoints:[I,D]},'compass',2050,{kind:'compass',center:I,radius:r,angle:startA},'','Quay com pa trọn 360 độ tạo đường tròn nội tiếp tiếp xúc cả ba cạnh tam giác.'),
   step('Nhấc compa và kiểm tra kết quả','Nhấc compa ra khỏi bảng vẽ để quan sát rõ đường tròn nội tiếp ΔABC.','Ba tiếp điểm là D, E, F nằm trên ba cạnh.',{type:'compassRemove',from:I,to:[I[0]+110,I[1]-95],radius:r,angle:startA},'compass',750,null,'','Nhấc com pa ra khỏi hình.'),
   step('Kiểm tra và kết luận',`I là giao hai phân giác, r = ID = IE = IF ≈ ${rTxt} cm ⇒ (I; ID) là đường tròn nội tiếp ΔABC.`,'Sai lầm hay gặp: lấy độ dài I tới một đỉnh hay lấy trung điểm cạnh làm bán kính – bán kính nội tiếp luôn là đoạn vuông góc hạ từ I tới cạnh.',{type:'finishSummary',highlightRightAngle:{vertex:D,u:unitVector(D,A),v:unitVector(D,I),size:14},conclusion:`Đường tròn nội tiếp (I; ID) tiếp xúc 3 cạnh · r ≈ ${rTxt} cm`,items:[`I = giao hai tia phân giác ∠A, ∠B`,`ID ⊥ AB (hạ bằng ê-ke)`,`ID = IE = IF = r ≈ ${rTxt} cm`]},'none',1300,null,'Đạt nếu I là giao hai phân giác, ID ⊥ AB và (I; ID) tiếp xúc cả 3 cạnh AB, BC, CA.','Hoàn thành bài dựng đường tròn nội tiếp tam giác A B C.')
  ]
 };
}
