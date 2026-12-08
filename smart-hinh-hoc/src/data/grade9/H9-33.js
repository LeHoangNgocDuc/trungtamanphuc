import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector
} from '../../core/geometry.js';
import {CH9,SRC_CH9_29,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

function buildH933Variant({mode='rectangle',includeVariants=false}={}){
 const rCm=3.2,O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 let A,B,C,D,labelTag;
 if(mode==='rectangle'){
  const theta=(32*Math.PI)/180;
  A=polar(O,R,Math.PI+theta);C=polar(O,R,theta);
  B=polar(O,R,-theta);D=polar(O,R,Math.PI-theta);
  labelTag='Hình chữ nhật nội tiếp';
 }else if(mode==='square'){
  const theta=Math.PI/4;
  A=polar(O,R,Math.PI+theta);C=polar(O,R,theta);
  B=polar(O,R,-theta);D=polar(O,R,Math.PI-theta);
  labelTag='Hình vuông nội tiếp';
 }else{
  throw new Error('H9-33: Chế độ phải là rectangle hoặc square.');
 }

 const perpA=Math.abs(dot2(unitVector(A,D),unitVector(A,B)));
 const perpB=Math.abs(dot2(unitVector(B,A),unitVector(B,C)));
 const ab=dist(A,B),bc=dist(B,C),cd=dist(C,D),da=dist(D,A);
 const rectOk=perpA<1e-6&&perpB<1e-6&&Math.abs(ab-cd)<1e-5&&Math.abs(bc-da)<1e-5;
 const squareExtra=mode==='square'?Math.abs(ab-bc)<1e-5&&Math.abs(dot2(unitVector(A,C),unitVector(B,D)))<1e-6:true;
 const verified=rectOk&&squareExtra&&Math.abs(dist(O,A)-R)<1e-6;
 const proof={mode,rCm,abCm:ab/SVG_UNITS_PER_CM,bcCm:bc/SVG_UNITS_PER_CM,rectOk,squareExtra,verified};

 const checkItems=[
  'Hai đường chéo AC và BD đều là đường kính cắt nhau tại tâm O (OA = OB = OC = OD = R).',
  mode==='square'?'Hai đường kính vuông góc AC ⊥ BD ⇒ tứ giác là hình vuông (AB = BC = CD = DA).':'Bốn góc đều chắn nửa đường tròn nên bằng 90° ⇒ tứ giác ABCD là hình chữ nhật.',
  `Tâm đường tròn ngoại tiếp là trung điểm O của hai đường chéo; bán kính R = ${fmtCm(rCm)} cm.`
 ];

 const steps=[
  ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
  step('Kẻ đường kính thứ nhất AC đi qua tâm O','Đặt thước qua tâm O kẻ đường kính AC nối hai điểm đối tâm A và C.','Đường kính AC sẽ là đường chéo thứ nhất của tứ giác.',{type:'line',a:A,b:C,rulerSpan:[A,C],aux:true,focusPoints:[A,O,C]},'ruler',1050,null,'','Kẻ đường kính thứ nhất A C đi qua tâm O.'),
  step('Chấm hai đầu mút A và C','Đánh dấu hai đỉnh đối diện A và C trên đường tròn.','Mọi góc chắn đường kính AC đều bằng 90°.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A.'),
  step('Chấm đỉnh C','Đánh dấu đỉnh C đối xứng với A qua tâm O.','Chuẩn bị dựng đường kính thứ hai BD.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',650,null,'','Chấm điểm C.'),
  ...(mode==='square'?[
   step('Đặt ê-ke tại O dựng đường kính BD vuông góc AC','Áp cạnh góc vuông ê-ke theo OC, đỉnh vuông tại O để dựng đường kính thứ hai BD ⊥ AC.','Hai đường kính vuông góc nhau tạo thành 4 cung 90° đều nhau.',{type:'setSquarePlace',at:O,along:[C[0]-O[0],C[1]-O[1]],side:-1,focusPoints:[O]},'setsquare',1150,{kind:'setsquare',at:O,along:[C[0]-O[0],C[1]-O[1]],side:-1},'','Đặt ê ke vuông góc với A C tại tâm O.'),
   step('Kẻ đường kính BD vuông góc với AC','Kẻ đường kính BD qua O cắt đường tròn tại B và D.','BD = AC = 2R và BD ⊥ AC.',{type:'line',a:B,b:D,withSetSquare:true,setSquareAt:O,along:[C[0]-O[0],C[1]-O[1]],side:-1,aux:true,focusPoints:[B,D]},'setsquare',1150,null,'','Kẻ đường kính thứ hai B D vuông góc với A C.')
  ]:[
   step('Kẻ đường kính thứ hai BD cắt AC tại tâm O','Đặt thước qua tâm O theo hướng xiên khác AC và kẻ đường kính BD.','Hai đường kính cắt nhau tại trung điểm O tạo thành hai đường chéo bằng nhau.',{type:'line',a:B,b:D,rulerSpan:[B,D],aux:true,focusPoints:[B,O,D]},'ruler',1100,null,'','Kẻ đường kính thứ hai B D đi qua tâm O.')
  ]),
  step('Chấm hai đầu mút B và D','Chấm đỉnh B ở góc phần tư trên–phải.','Bốn đỉnh A, B, C, D cùng nằm trên (O).',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B.'),
  step('Chấm đỉnh D','Chấm đỉnh D đối tâm với B qua O.','Chuẩn bị nối 4 cạnh thành hình khép kín.',{type:'point',p:D,name:'D',smoothTouch:true},'pencil',650,null,'','Chấm điểm D.'),
  step('Nối bốn cạnh AB, BC, CD, DA','Nối cạnh AB.','AB = CD.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.6},'ruler',850,null,'','Em nối cạnh A B.'),
  step('Nối cạnh BC','Nối B với C.','BC = DA.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#0c7866',width:3.6},'ruler',850,null,'','Em nối cạnh B C.'),
  step('Nối cạnh CD','Nối C với D.','Các góc ở đỉnh đều chắn nửa đường tròn nên bằng 90°.',{type:'line',a:C,b:D,rulerSpan:[C,D],color:'#0c7866',width:3.6},'ruler',850,null,'','Em nối cạnh C D.'),
  step('Nối cạnh DA khép kín tứ giác','Nối D với A hoàn thiện tứ giác nội tiếp.','Kiểm tra các góc vuông tại đỉnh.',{type:'line',a:D,b:A,rulerSpan:[D,A],color:'#0c7866',width:3.6},'ruler',850,null,'','Em nối cạnh D A.'),
  step('Đánh dấu góc vuông ở đỉnh A','Vẽ ký hiệu góc vuông tại đỉnh A (chắn nửa đường tròn đường kính BD).','Tương tự các góc B, C, D đều bằng 90°.',{type:'rightAngle',vertex:A,u:unitVector(A,B),v:unitVector(A,D),size:14,focusPoints:[A]},'pencil',800,null,'','Đánh dấu góc vuông tại A.'),
  step('Kiểm tra và kết luận',`${labelTag} đường tròn (O; ${fmtCm(rCm)} cm): hai đường chéo là đường kính cắt nhau tại O.`,mode==='square'?'Khi hai đường kính vuông góc nhau, bốn cạnh bằng nhau và cùng bằng R√2.':'Mọi hình chữ nhật và hình vuông đều nội tiếp được một đường tròn có tâm tại giao hai đường chéo.',{type:'finishSummary',highlightRightAngle:{vertex:A,u:unitVector(A,B),v:unitVector(A,D),size:14},conclusion:`${labelTag} (O; ${fmtCm(rCm)} cm) · AC = BD = 2R`,items:[`AC, BD là đường kính cắt nhau tại O`,'4 góc nội tiếp chắn nửa đường tròn = 90°',mode==='square'?'AC ⊥ BD ⇒ 4 cạnh bằng R√2':`AB ≈ ${proof.abCm.toFixed(1)} cm, BC ≈ ${proof.bcCm.toFixed(1)} cm`]},'none',1300,null,'Đạt nếu A, B, C, D thuộc (O) và có 4 góc 90° (hình vuông thêm điều kiện AC ⊥ BD).',`Hoàn thành vẽ ${labelTag.toLowerCase()} đường tròn.`)
 ];

 const lesson={
  id:'H9-33',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ hình chữ nhật, hình vuông nội tiếp đường tròn · ${labelTag}`,sidebarTitle:'Hình chữ nhật, vuông nội tiếp',
  subtitle:'Kẻ hai đường kính cắt nhau tại tâm O (lệch góc với hình chữ nhật, vuông góc với hình vuông) và nối 4 đầu mút',
  problem:'Cho đường tròn (O; R). Hãy vẽ hình chữ nhật nội tiếp (từ hai đường kính bất kì) và hình vuông nội tiếp (từ hai đường kính vuông góc).',
  parameters:{mode,rCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH9_29,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,R},proof,validation:proof,
  measure:{rCm,abCm:proof.abCm,bcCm:proof.bcCm},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'rectangle',label:'Hình chữ nhật nội tiếp',lesson:{...lesson,variants:undefined}},
   {id:'square',label:'Hình vuông nội tiếp',lesson:buildH933Variant({mode:'square',includeVariants:false})}
  ];
 }
 return lesson;
}

export function createH933Lesson(opts={}){
 return buildH933Variant({mode:opts.mode||'rectangle',includeVariants:opts.includeVariants!==false});
}
