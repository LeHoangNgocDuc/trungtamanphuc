import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 pointLineDistance,
 lineCircleIntersections
} from '../../core/geometry.js';
import {CH5,SRC_CH5_14,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-08 – Vẽ các dây cung có khoảng cách tới tâm cho trước hoặc bằng nhau. */
export function createH908Lesson({rCm=3.3,dCm=1.8}={}){
 if(!(rCm>1.5&&rCm<=4.2&&dCm>=0&&dCm<rCm))throw new Error('H9-08: Khoảng cách từ tâm đến dây phải thỏa 0 ≤ d < R.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM,dPx=dCm*SVG_UNITS_PER_CM;

 // Dây thứ nhất AB nằm ngang phía trên (khoảng cách d theo tia -90°)
 const H=polar(O,dPx,-Math.PI/2);
 const cuts1=lineCircleIntersections([H[0]-R-40,H[1]],[H[0]+R+40,H[1]],O,R);
 if(cuts1.length!==2)throw new Error('H9-08: Không dựng được dây thứ nhất.');
 const [A,B]=[...cuts1].sort((u,v)=>u[0]-v[0]);

 // Dây thứ hai CD có khoảng cách tới tâm đúng bằng d theo góc 140°
 const ang2=(140*Math.PI)/180;
 const K=polar(O,dPx,ang2);
 const tDir=[-Math.sin(ang2),Math.cos(ang2)];
 const cuts2=lineCircleIntersections([K[0]-tDir[0]*(R+40),K[1]-tDir[1]*(R+40)],[K[0]+tDir[0]*(R+40),K[1]+tDir[1]*(R+40)],O,R);
 if(cuts2.length!==2)throw new Error('H9-08: Không dựng được dây thứ hai.');
 const [C,D]=[...cuts2].sort((u,v)=>u[0]-v[0]);

 const d1=pointLineDistance(O,A,B),d2=pointLineDistance(O,C,D);
 const lenAB=dist(A,B),lenCD=dist(C,D);
 const expLen=2*Math.sqrt(Math.max(0,R*R-dPx*dPx));
 const verified=Math.abs(d1-dPx)<1e-5&&Math.abs(d2-dPx)<1e-5&&Math.abs(lenAB-lenCD)<1e-5&&Math.abs(lenAB-expLen)<1e-5;
 const proof={rCm,dCm,d1Cm:d1/SVG_UNITS_PER_CM,d2Cm:d2/SVG_UNITS_PER_CM,abCm:lenAB/SVG_UNITS_PER_CM,cdCm:lenCD/SVG_UNITS_PER_CM,verified};

 const checkItems=[
  `Hai khoảng cách từ tâm O tới hai dây bằng nhau: OH = OK = d = ${fmtCm(dCm)} cm.`,
  `AB = CD = 2√(R² − d²) ≈ ${(expLen/SVG_UNITS_PER_CM).toFixed(2)} cm.`,
  'Trong một đường tròn, hai dây cách đều tâm thì bằng nhau.'
 ];

 return {
  id:'H9-08',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ các dây cung có khoảng cách tới tâm cho trước hoặc bằng nhau',sidebarTitle:'Dây cung cách đều tâm',
  subtitle:`Dựng khoảng cách OH = OK = ${fmtCm(dCm)} cm trong (O; ${fmtCm(rCm)} cm) rồi kẻ hai dây vuông góc AB và CD`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Hãy dựng hai dây cung AB và CD sao cho khoảng cách từ tâm O đến mỗi dây cùng bằng ${fmtCm(dCm)} cm; kiểm chứng AB = CD.`,
  parameters:{rCm,dCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_14,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,H,K,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,dCm,abCm:proof.abCm,cdCm:proof.cdCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step(`Dựng đoạn OH = ${fmtCm(dCm)} cm hướng thẳng đứng lên trên`,`Từ tâm O đo thẳng lên trên đúng ${fmtCm(dCm)} cm và chấm chân đường vuông góc H.`,'Khoảng cách d phải nhỏ hơn bán kính R để đường thẳng cắt đường tròn.',{type:'line',a:O,b:H,rulerSpan:[O,H],aux:true,focusPoints:[O,H]},'ruler',1050,null,'',`Từ tâm O, kẻ đoạn O H dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step('Đánh dấu chân H','Chấm điểm H ở khoảng cách 1,8 cm phía trên tâm O.','Chuẩn bị dùng ê-ke dựng dây AB vuông góc với OH tại H.',{type:'point',p:H,name:'H',smoothTouch:true,focusPoints:[H]},'pencil',750,null,'','Em đánh dấu điểm H.'),
   step('Dùng ê-ke dựng dây AB ⊥ OH tại H','Đặt ê-ke trùng OH, đỉnh vuông tại H rồi kẻ dây cung AB cắt đường tròn tại A và B.','Khoảng cách từ O tới AB chính là độ dài đoạn vuông góc OH.',{type:'line',a:A,b:B,withSetSquare:true,setSquareAt:H,along:[O[0]-H[0],O[1]-H[1]],side:1,color:'#0c7866',width:4,focusPoints:[A,B]},'setsquare',1200,{kind:'setsquare',at:H,along:[O[0]-H[0],O[1]-H[1]],side:1},'','Dùng ê ke kẻ dây A B vuông góc với O H tại H.'),
   step('Chấm hai đầu mút A, B và ký hiệu góc vuông tại H','Chấm giao điểm A, B trên đường tròn và ký hiệu góc vuông tại H.','OH ⊥ AB tại H.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Đánh dấu điểm A.'),
   step('Đánh dấu đầu mút B','Chấm điểm B trên đường tròn.','Ký hiệu góc vuông tại H.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Đánh dấu điểm B.'),
   step(`Dựng đoạn OK = ${fmtCm(dCm)} cm theo hướng khác`,`Từ tâm O kẻ đoạn OK có cùng độ dài ${fmtCm(dCm)} cm theo một hướng chéo xuống bên trái.`,'Để chứng minh tổng quát hai dây không cần song song vẫn bằng nhau khi cách đều tâm.',{type:'line',a:O,b:K,rulerSpan:[O,K],aux:true,focusPoints:[O,K]},'ruler',1050,null,'',`Từ tâm O, kẻ đoạn O K theo hướng khác cũng dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step('Đánh dấu chân K','Chấm điểm K cách tâm O đúng bằng OH.','Chuẩn bị dựng dây CD vuông góc OK tại K.',{type:'point',p:K,name:'K',smoothTouch:true,focusPoints:[K]},'pencil',750,null,'','Đánh dấu điểm K.'),
   step('Dùng ê-ke dựng dây CD ⊥ OK tại K','Áp ê-ke dọc theo OK tại đỉnh vuông K rồi kẻ dây CD cắt đường tròn tại C và D.','OK ⊥ CD tại K.',{type:'line',a:C,b:D,withSetSquare:true,setSquareAt:K,along:[O[0]-K[0],O[1]-K[1]],side:1,color:'#155fa0',width:4,focusPoints:[C,D]},'setsquare',1200,{kind:'setsquare',at:K,along:[O[0]-K[0],O[1]-K[1]],side:1},'','Dùng ê ke dựng dây C D vuông góc với O K tại K.'),
   step('Chấm giao điểm C và D trên đường tròn','Chấm hai đầu mút C và D của dây thứ hai.','Hai dây AB và CD đều cách tâm O một khoảng bằng 1,8 cm.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Đánh dấu điểm C.'),
   step('Đánh dấu điểm D và ký hiệu bằng nhau','Chấm điểm D và gạch ký hiệu OH = OK, AB = CD.','Trong một đường tròn, hai dây cách đều tâm thì bằng nhau.',{type:'point',p:D,name:'D',smoothTouch:true},'pencil',700,null,'','Đánh dấu điểm D.'),
   step('Ký hiệu hai khoảng cách và hai dây bằng nhau','Vẽ ký hiệu bằng nhau trên hai đoạn OH = OK và hai dây AB = CD.','Dây nào gần tâm hơn thì lớn hơn; cách đều tâm thì bằng nhau.',{type:'ticks',pairs:[{a:O,b:H,count:1},{a:O,b:K,count:1},{a:A,b:B,count:2},{a:C,b:D,count:2}],count:1,focusPoints:[O]},'pencil',900,null,'','Ký hiệu O H bằng O K và dây A B bằng dây C D.'),
   step('Kiểm tra và kết luận',`OH = OK = ${fmtCm(dCm)} cm ⇒ AB = CD ≈ ${(expLen/SVG_UNITS_PER_CM).toFixed(2)} cm.`,'Luôn hạ đoạn vuông góc từ tâm tới đường thẳng dây để đo đúng khoảng cách.',{type:'finishSummary',conclusion:`OH = OK = ${fmtCm(dCm)} cm ⇒ hai dây AB = CD`,items:[`d(O, AB) = OH = ${fmtCm(dCm)} cm`,`d(O, CD) = OK = ${fmtCm(dCm)} cm`,`AB = CD ≈ ${(expLen/SVG_UNITS_PER_CM).toFixed(2)} cm`]},'none',1300,null,'Đạt nếu 0 ≤ d < R, d(O, AB) = d(O, CD) = d và AB = CD.','Hoàn thành bài vẽ hai dây cung cách đều tâm.')
  ]
 };
}
