import {SVG_UNITS_PER_CM,dist,dot2,unitVector} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-37 – Vẽ hình vuông nội tiếp đường tròn từ hai đường kính vuông góc. */
export function createH937Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-37: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const A=[O[0]-R,O[1]],C=[O[0]+R,O[1]]; // Đường kính AC nằm ngang
 const B=[O[0],O[1]-R],D=[O[0],O[1]+R]; // Đường kính BD thẳng đứng

 const ab=dist(A,B),bc=dist(B,C),cd=dist(C,D),da=dist(D,A);
 const sideExp=R*Math.SQRT2;
 const diagPerp=Math.abs(dot2(unitVector(A,C),unitVector(B,D)));
 const cornerA=Math.abs(dot2(unitVector(A,B),unitVector(A,D)));
 const verified=diagPerp<1e-7&&cornerA<1e-7&&[ab,bc,cd,da].every(s=>Math.abs(s-sideExp)<1e-5);
 const proof={rCm,sideCm:ab/SVG_UNITS_PER_CM,diagPerp,cornerA,verified};

 const checkItems=[
  'Kẻ hai đường kính AC và BD vuông góc nhau tại tâm O (AC ⊥ BD).',
  `Bốn cạnh bằng nhau: AB = BC = CD = DA = R√2 ≈ ${proof.sideCm.toFixed(2)} cm.`,
  'Bốn góc tại đỉnh đều bằng 90° ⇒ ABCD là hình vuông nội tiếp (O; R).'
 ];

 return {
  id:'H9-37',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình vuông nội tiếp đường tròn',sidebarTitle:'Hình vuông nội tiếp đường tròn',
  subtitle:`Vẽ (O; ${fmtCm(rCm)} cm), kẻ hai đường kính vuông góc AC ⊥ BD bằng ê-ke rồi nối bốn đỉnh A, B, C, D`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Hãy dựng hình vuông ABCD nội tiếp đường tròn (O) bằng hai đường kính vuông góc.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,sideCm:proof.sideCm,diagPerp},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Kẻ đường kính thứ nhất AC đi qua tâm O','Đặt thước qua tâm O kẻ đường kính nằm ngang AC cắt đường tròn tại A (trái) và C (phải).','Đường kính AC sẽ là đường chéo thứ nhất của hình vuông.',{type:'line',a:A,b:C,rulerSpan:[A,C],aux:true,focusPoints:[A,O,C]},'ruler',1050,null,'','Kẻ đường kính thứ nhất A C nằm ngang đi qua tâm O.'),
   step('Chấm hai đỉnh A và C','Đánh dấu giao điểm A ở đầu bên trái.','Độ dài đường chéo AC = 2R.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh A.'),
   step('Chấm đỉnh C','Đánh dấu giao điểm C ở đầu bên phải.','Chuẩn bị dựng đường kính thứ hai vuông góc AC tại O.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh C.'),
   step('Đặt ê-ke tại tâm O vuông góc với AC','Áp một cạnh góc vuông ê-ke theo đường kính AC, đỉnh vuông đặt chính xác tại tâm O.','Hai đường chéo hình vuông vuông góc và bằng nhau tại tâm đối xứng O.',{type:'setSquarePlace',at:O,along:[C[0]-O[0],0],side:1,focusPoints:[O]},'setsquare',1150,{kind:'setsquare',at:O,along:[C[0]-O[0],0],side:1},'','Áp ê ke trùng với A C và đặt đỉnh vuông tại tâm O.'),
   step('Kẻ đường kính thứ hai BD vuông góc AC tại O','Dựa vào cạnh góc vuông còn lại của ê-ke, kẻ đường kính thẳng đứng BD đi qua tâm O cắt đường tròn tại B và D.','B ở trên cùng và D ở dưới cùng đường tròn.',{type:'line',a:B,b:D,withSetSquare:true,setSquareAt:O,along:[C[0]-O[0],0],side:1,aux:true,focusPoints:[B,D]},'setsquare',1200,null,'','Kẻ đường kính B D vuông góc với A C tại tâm O.'),
   step('Đánh dấu đỉnh B, D và góc vuông tại tâm O','Chấm đỉnh B ở phía trên cùng đường tròn.','Bốn cung AB, BC, CD, DA đều có số đo bằng 90°.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh D','Chấm đỉnh D ở phía dưới cùng đường tròn.','Đánh dấu góc vuông tại tâm O.',{type:'point',p:D,name:'D',smoothTouch:true},'pencil',650,null,'','Chấm đỉnh D.'),
   step('Đánh dấu góc vuông giữa hai đường kính tại O','Vẽ ký hiệu góc vuông tại tâm O (AC ⊥ BD).','Mỗi góc ở tâm bằng 90°.',{type:'rightAngle',vertex:O,u:[1,0],v:[0,-1],size:14,focusPoints:[O]},'pencil',750,null,'','Đánh dấu góc vuông tại tâm O.'),
   step('Nối bốn cạnh AB, BC, CD, DA của hình vuông','Nối A với B bằng thước thẳng.','Cạnh AB = R√2.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.8},'ruler',850,null,'','Nối cạnh A B.'),
   step('Nối cạnh BC','Nối B với C.','Cạnh thứ hai BC = R√2.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#0c7866',width:3.8},'ruler',850,null,'','Nối cạnh B C.'),
   step('Nối cạnh CD','Nối C với D.','Cạnh thứ ba CD = R√2.',{type:'line',a:C,b:D,rulerSpan:[C,D],color:'#0c7866',width:3.8},'ruler',850,null,'','Nối cạnh C D.'),
   step('Nối cạnh DA khép kín hình vuông ABCD','Nối D với A khép kín hình vuông nội tiếp.','Bốn cạnh bằng nhau và bốn góc bằng 90°.',{type:'line',a:D,b:A,rulerSpan:[D,A],color:'#0c7866',width:3.8},'ruler',850,null,'','Nối cạnh D A khép kín hình vuông A B C D.'),
   step('Ký hiệu 4 cạnh bằng nhau và kiểm tra kết luận','Gạch ký hiệu bằng nhau trên 4 cạnh hình vuông ABCD.',`Cạnh hình vuông = R√2 ≈ ${proof.sideCm.toFixed(2)} cm.`,{type:'ticks',pairs:[{a:A,b:B,count:1},{a:B,b:C,count:1},{a:C,b:D,count:1},{a:D,b:A,count:1}],count:1,focusPoints:[O]},'pencil',850,null,'','Ký hiệu bốn cạnh hình vuông bằng nhau.'),
   step('Kiểm tra và kết luận',`Hình vuông ABCD nội tiếp (O; ${fmtCm(rCm)} cm): AC ⊥ BD, AB = BC = CD = DA = R√2 ≈ ${proof.sideCm.toFixed(2)} cm.`,'Chu vi hình vuông = 4R√2; diện tích = 2R².',{type:'finishSummary',highlightRightAngle:{vertex:O,u:[1,0],v:[0,-1],size:14},conclusion:`Hình vuông ABCD nội tiếp (O; ${fmtCm(rCm)} cm) · cạnh R√2 ≈ ${proof.sideCm.toFixed(2)} cm`,items:[`AC, BD là hai đường kính vuông góc`,`4 cạnh bằng nhau = R√2 ≈ ${proof.sideCm.toFixed(2)} cm`,`4 góc tại đỉnh bằng 90°`]},'none',1300,null,'Đạt nếu AC ⊥ BD tại O và 4 cạnh đều bằng R√2.','Hoàn thành bài dựng hình vuông nội tiếp đường tròn.')
  ]
 };
}
