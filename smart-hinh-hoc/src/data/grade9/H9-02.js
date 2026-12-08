import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 lineIntersection,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH4,SRC_CH4_12,NOTE_SUPPORTED,fmtCm,step} from './_helpers.js';

function buildH902Variant({mode='hypotenuse',includeVariants=false}={}){
 let B=[250,410],A,C,givenText,titleTag,degB;
 const dirBC=-(35*Math.PI)/180;
 if(mode==='hypotenuse'){
  degB=35;
  const hypCm=7,hypPx=hypCm*SVG_UNITS_PER_CM;
  C=polar(B,hypPx,-(degB*Math.PI)/180);
  A=[C[0],B[1]];
  titleTag=`Cạnh huyền BC = 7 cm, ∠B = 35°`;
  givenText=`cạnh huyền BC = 7 cm và góc nhọn ∠B = 35°`;
 }else if(mode==='adjacent'){
  degB=40;
  const abCm=6,abPx=abCm*SVG_UNITS_PER_CM;
  A=[B[0]+abPx,B[1]];
  const rad=-(degB*Math.PI)/180;
  C=lineIntersection(B,polar(B,420,rad),A,[A[0],A[1]-320]);
  titleTag=`Cạnh kề AB = 6 cm, ∠B = 40°`;
  givenText=`cạnh góc vuông kề AB = 6 cm và góc nhọn ∠B = 40°`;
 }else if(mode==='opposite'){
  degB=40;
  const acCm=4,acPx=acCm*SVG_UNITS_PER_CM;
  A=[570,410];
  C=[A[0],A[1]-acPx];
  // B nằm trên tia ngang qua A về bên trái sao cho ∠ABC = 40° -> AB = AC / tan(40°)
  const abPx=acPx/Math.tan((degB*Math.PI)/180);
  B=[A[0]-abPx,A[1]];
  titleTag=`Cạnh đối AC = 4 cm, ∠B = 40°`;
  givenText=`cạnh góc vuông đối AC = 4 cm và góc nhọn ∠B = 40°`;
 }else{
  throw new Error('H9-02: Chế độ cạnh cho trước phải là hypotenuse, adjacent hoặc opposite.');
 }

 const angA=angleBetweenRaysDeg(A,B,C),angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,A,B);
 const abCm=dist(A,B)/SVG_UNITS_PER_CM,acCm=dist(A,C)/SVG_UNITS_PER_CM,bcCm=dist(B,C)/SVG_UNITS_PER_CM;
 const rightOk=Math.abs(dot2(unitVector(A,B),unitVector(A,C)))<1e-6;
 const degOk=Math.abs(angB-degB)<1e-5&&Math.abs(angB+angC-90)<1e-5;
 const sideOk=mode==='hypotenuse'?Math.abs(bcCm-7)<1e-6:mode==='adjacent'?Math.abs(abCm-6)<1e-6:Math.abs(acCm-4)<1e-6;
 const verified=rightOk&&degOk&&sideOk;
 const proof={mode,abCm,acCm,bcCm,angA,angB,angC,rightOk,degOk,sideOk,verified};
 const checkItems=[
  `Tam giác ABC vuông tại A (∠A = 90°).`,
  `Góc nhọn ∠B = ${degB}° ⇒ ∠C = ${90-degB}°.`,
  `Độ dài các cạnh: AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm.`
 ];

 let steps=[];
 if(mode==='hypotenuse'){
  const baseRayEnd=[680,B[1]],markB=polar(B,215,-(degB*Math.PI)/180);
  const footRayEnd=[C[0],C[1]+40];
  steps=[
   step('Chấm đỉnh B và kẻ tia đáy Bx','Em chấm đỉnh B trên giao điểm ô vở rồi kẻ tia nằm ngang Bx sang phải.','Chừa đủ 7 cm theo hướng góc 35° lên phía trên.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',800,null,'','Em chấm đỉnh B và kẻ tia nằm ngang B x.'),
   step('Kẻ tia đáy Bx','Đặt thước kẻ tia nằm ngang từ B sang phải chứa cạnh AB.','Điểm A sẽ là hình chiếu vuông góc của C xuống tia này.',{type:'line',a:B,b:baseRayEnd,aux:true,rulerSpan:[B,baseRayEnd]},'ruler',1000,null,'','Đặt thước kẻ tia nằm ngang B x.'),
   step(`Đặt thước đo góc tại B đánh dấu ∠B = ${degB}°`,`Đặt tâm thước đo góc tại B, vạch 0° trùng tia Bx và chấm vạch ${degB}°.`,'Đọc đúng thang số bắt đầu từ 0° trên tia đáy.',{type:'protractorMark',center:B,degrees:degB,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1250,{kind:'protractor',center:B,rotation:0,face:1,mark:degB},'',`Đặt thước đo góc tại B, đánh dấu vạch ${degB} độ.`),
   step(`Kẻ cạnh huyền BC = 7 cm theo hướng ${degB}°`,`Đặt thước qua B và dấu góc, đo đúng 7 cm rồi kẻ cạnh huyền BC.`,'Vì đề cho cạnh huyền BC = 7 cm nên lấy 7 cm ngay trên tia nghiêng này.',{type:'line',a:B,b:C,rulerSpan:[B,polar(B,390,dirBC)],result:true},'ruler',1250,null,'',`Kẻ cạnh huyền B C dài đúng 7 xăng-ti-mét theo góc ${degB} độ.`),
   step('Đánh dấu đỉnh C','Chấm điểm C đúng tại vạch 7 cm trên tia vừa kẻ.','Từ C hạ vuông góc xuống tia Bx sẽ được đỉnh góc vuông A.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',800,null,'','Em đánh dấu đỉnh C.'),
   step('Áp ê-ke lên tia đáy Bx trượt tới C','Áp một cạnh góc vuông ê-ke dọc theo tia đáy và trượt cho cạnh vuông kia đi qua C.','Tuyệt đối không vẽ xiên bằng mắt từ C xuống tia đáy.',{type:'setSquareSlide',from:B,to:A,along:[300,0],guide:[B,A],side:-1,focusPoints:[C,A]},'setsquare',1300,{kind:'setsquare',at:A,along:[300,0],side:-1},'','Áp ê ke dọc theo tia đáy và trượt cho cạnh vuông góc đi qua C.'),
   step('Hạ đường cao CA vuông góc xuống tia đáy tại A','Giữ chắc ê-ke, kẻ đoạn thẳng CA từ đỉnh C vuông góc xuống tia đáy cắt tại A.','Giao điểm A chính là đỉnh góc vuông của tam giác.',{type:'line',a:C,b:A,withSetSquare:true,setSquareAt:A,along:[300,0],side:-1,result:true,rulerSpan:[C,footRayEnd]},'setsquare',1200,null,'','Giữ chắc ê ke, hạ C A vuông góc xuống tia đáy tại A.'),
   step('Chấm đỉnh góc vuông A và tô cạnh AB','Chấm điểm A tại chân đường vuông góc và tô rõ cạnh đáy AB.','AB = BC · cos(35°), AC = BC · sin(35°).',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',850,null,'','Em chấm đỉnh góc vuông A.'),
   step('Tô rõ cạnh kề AB','Tô đậm đoạn thẳng AB khép kín tam giác vuông ABC.','Kiểm tra lại độ dài trên thước.',{type:'line',a:B,b:A,rulerSpan:[B,A],result:true},'ruler',950,null,'','Em tô rõ cạnh A B.'),
   step('Ký hiệu góc vuông tại A và góc nhọn B','Đánh dấu góc vuông tại A và cung góc 35° tại B.','Ba đỉnh thỏa đầy đủ dữ kiện cạnh huyền BC = 7 cm và góc B = 35°.',{type:'rightAngle',vertex:A,u:[-1,0],v:[0,-1],size:15},'pencil',900,null,'','Đánh dấu góc vuông tại A.'),
   step('Kết luận dựng tam giác vuông',`ΔABC vuông tại A có BC = 7 cm, ∠B = 35° ⇒ AB ≈ ${abCm.toFixed(1)} cm, AC ≈ ${acCm.toFixed(1)} cm.`,'Nhớ phân biệt cạnh huyền nằm đối diện góc vuông A.',{type:'finishSummary',highlightRightAngle:{vertex:A,u:[-1,0],v:[0,-1],size:15},conclusion:`ΔABC vuông tại A (BC = 7 cm, ∠B = 35°)`,items:[`BC = 7 cm (huyền)`,`∠B = 35°, ∠C = 55°`,`AB ≈ ${abCm.toFixed(1)}, AC ≈ ${acCm.toFixed(1)} cm`]},'none',1300,null,'Đạt nếu ∠A = 90°, ∠B = 35° và BC = 7 cm.','Hoàn thành dựng tam giác vuông biết cạnh huyền và một góc nhọn.')
  ];
 }else if(mode==='adjacent'){
  const radB=-(degB*Math.PI)/180,markB=polar(B,215,radB);
  const rayBEnd=polar(B,410,radB),rayAEnd=[A[0],A[1]-310];
  steps=[
   step('Chấm đỉnh B và A cho cạnh kề AB = 6 cm','Em chấm B và A trên lưới ô vở cách nhau 6 cm làm cạnh góc vuông kề của góc B.','Đề cho cạnh kề góc B là AB = 6 cm.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',800,null,'','Em chấm hai đỉnh B và A cách nhau 6 xăng-ti-mét.'),
   step('Kẻ cạnh góc vuông kề AB = 6 cm','Đặt thước kẻ đoạn thẳng AB = 6 cm.','AB nằm ngang, vuông góc với AC tại A.',{type:'line',a:B,b:A,rulerSpan:[B,A],result:true},'ruler',1100,null,'','Em kẻ cạnh góc vuông kề A B dài 6 xăng-ti-mét.'),
   step('Đánh dấu đỉnh góc vuông A','Chấm đỉnh A ở đầu mút bên phải.','Góc vuông đặt tại đỉnh A.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh góc vuông A.'),
   step('Dùng ê-ke dựng tia vuông góc tại A','Áp ê-ke trùng AB, đỉnh vuông tại A và kẻ tia thẳng đứng lên trên chứa cạnh AC.','Cạnh đối AC vuông góc với cạnh kề AB tại A.',{type:'line',a:A,b:rayAEnd,withSetSquare:true,setSquareAt:A,along:[-260,0],side:1,aux:true,focusPoints:[A]},'setsquare',1200,{kind:'setsquare',at:A,along:[-260,0],side:1},'','Dùng ê ke dựng tia vuông góc với A B tại A.'),
   step('Ký hiệu góc vuông tại A','Đánh dấu góc vuông tại đỉnh A.','Mọi điểm trên tia đứng (khác A) tạo góc 90° với AB.',{type:'rightAngle',vertex:A,u:[-1,0],v:[0,-1],size:15},'pencil',850,null,'','Đánh dấu góc vuông tại A.'),
   step(`Đặt thước đo góc tại B đánh dấu ∠B = ${degB}°`,`Đặt tâm thước đo góc tại B, vạch 0° trùng BA, đánh dấu góc ${degB}°.`,'Không đọc nhầm từ thang 180°.',{type:'protractorMark',center:B,degrees:degB,rotation:0,face:1,markPoint:markB,aux:true,focusPoints:[B,markB]},'protractor',1250,{kind:'protractor',center:B,rotation:0,face:1,mark:degB},'',`Đặt thước đo góc tại B, đánh dấu vạch ${degB} độ.`),
   step('Kẻ tia cạnh huyền từ B cắt tia đứng tại C','Đặt thước qua B và dấu góc vừa chấm, kẻ tia cắt tia vuông góc từ A tại đỉnh C.','Giao điểm C hoàn toàn xác định.',{type:'line',a:B,b:rayBEnd,aux:true,rulerSpan:[B,rayBEnd]},'ruler',1100,null,'','Kẻ tia từ B đi qua vạch đánh dấu cắt tia đứng tại điểm C.'),
   step('Chấm đỉnh C và tô rõ cạnh đối AC, cạnh huyền BC','Chấm giao điểm C của hai tia vừa dựng.','Đo được AC = AB · tan(40°) ≈ 5,0 cm.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',850,null,'','Em chấm đỉnh C tại giao điểm hai tia.'),
   step('Tô rõ cạnh AC và cạnh huyền BC','Tô đậm đoạn thẳng AC.','Cạnh huyền BC đối diện góc vuông A.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',950,null,'','Em tô rõ cạnh góc vuông A C.'),
   step('Tô rõ cạnh huyền BC','Tô đậm đoạn thẳng BC khép kín tam giác ABC.','BC = AB / cos(40°).',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',950,null,'','Em tô rõ cạnh huyền B C.'),
   step('Kiểm tra và kết luận',`ΔABC vuông tại A với cạnh kề AB = 6 cm, ∠B = 40° ⇒ AC ≈ ${acCm.toFixed(1)} cm, BC ≈ ${bcCm.toFixed(1)} cm.`,'Kiểm tra tỷ lệ tan(40°) = AC / AB.',{type:'finishSummary',highlightRightAngle:{vertex:A,u:[-1,0],v:[0,-1],size:15},conclusion:`ΔABC vuông tại A (cạnh kề AB = 6 cm, ∠B = 40°)`,items:[`AB = 6 cm (kề ∠B)`,`∠B = 40°, ∠C = 50°`,`AC ≈ ${acCm.toFixed(1)}, BC ≈ ${bcCm.toFixed(1)} cm`]},'none',1300,null,'Đạt nếu ∠A = 90°, ∠B = 40° và AB = 6 cm.','Hoàn thành dựng tam giác vuông biết cạnh kề và một góc nhọn.')
  ];
 }else{
  const radC=-((180-50)*Math.PI)/180; // tia từ C xuống trái tạo ∠C = 50° với CA => ∠B = 40°
  const rayBLeft=[150,A[1]],markC=polar(C,215,Math.PI/2-50*Math.PI/180); // face -1: rot 90°, quay sang trái 50° => góc π/2 + 50° (hướng xuống trái!)
  const realMarkC=polar(C,215,Math.PI/2+(50*Math.PI)/180);
  steps=[
   step('Chấm đỉnh góc vuông A và tia nằm ngang hướng trái','Em chấm đỉnh góc vuông A trên lưới ô vở rồi kẻ tia nằm ngang sang trái để chứa cạnh AB.','Đề cho cạnh đối AC = 4 cm và ∠B = 40° ⇒ ∠C = 50°.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',850,null,'','Em chấm đỉnh góc vuông A ở bên phải.'),
   step('Kẻ tia nằm ngang từ A sang trái','Kẻ tia phụ từ A sang bên trái làm giá chứa cạnh AB.','Ta sẽ tìm đỉnh B trên tia này.',{type:'line',a:A,b:rayBLeft,aux:true,rulerSpan:[A,rayBLeft]},'ruler',1050,null,'','Kẻ tia nằm ngang từ A sang trái chứa cạnh A B.'),
   step('Dùng ê-ke dựng cạnh đối AC = 4 cm vuông góc tại A','Áp ê-ke tại A và dựng cạnh góc vuông thẳng đứng AC dài 4 cm.','Cạnh AC đối diện góc B nên dài 4 cm.',{type:'line',a:A,b:C,withSetSquare:true,setSquareAt:A,along:[-260,0],side:1,result:true},'setsquare',1250,{kind:'setsquare',at:A,along:[-260,0],side:1},'','Dùng ê ke dựng cạnh A C dài 4 xăng-ti-mét vuông góc tại A.'),
   step('Đánh dấu đỉnh C và ký hiệu góc vuông tại A','Chấm đỉnh C ở đầu mút trên và đánh dấu góc vuông tại A.','Trong ΔABC vuông tại A, ∠B = 40° nên góc phụ ∠C = 90° − 40° = 50°.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',850,null,'','Em đánh dấu đỉnh C.'),
   step('Ký hiệu góc vuông tại đỉnh A','Đánh dấu góc vuông tại A.','∠C = 90° − ∠B = 50°.',{type:'rightAngle',vertex:A,u:[-1,0],v:[0,-1],size:15},'pencil',800,null,'','Đánh dấu góc vuông tại A.'),
   step('Dời thước đo góc lên đỉnh C đánh dấu ∠ACB = 50°','Đặt tâm thước đo góc tại C, vạch 0° trùng cạnh CA hướng xuống rồi đánh dấu góc 50° về bên trái.','Khi ∠ACB = 50° thì góc nhọn còn lại tại B chắc chắn bằng 90° − 50° = 40°!',{type:'protractorMark',center:C,degrees:50,rotation:90,face:-1,markPoint:realMarkC,aux:true,focusPoints:[C,realMarkC]},'protractor',1350,{kind:'protractor',center:C,rotation:90,face:-1,mark:50},'','Đặt thước đo góc tại C, căn vạch không độ theo C A và đánh dấu góc 50 độ.'),
   step('Kẻ tia cạnh huyền từ C cắt tia nằm ngang tại B','Đặt thước qua C và dấu góc 50°, kẻ tia cắt tia nằm ngang tại B.','Giao điểm B thỏa AC = 4 cm và ∠ABC = 40°.',{type:'line',a:C,b:B,rulerSpan:[C,polar(C,dist(C,B)+30,Math.atan2(B[1]-C[1],B[0]-C[0]))],result:true},'ruler',1250,null,'','Kẻ tia từ C qua vạch đánh dấu cắt tia ngang tại điểm B.'),
   step('Chấm đỉnh B tại giao điểm','Em chấm đỉnh B trên tia ngang vừa cắt.','Kiểm tra ∠ABC = 40° và AB = AC / tan(40°).',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',850,null,'','Em chấm đỉnh B tại giao điểm.'),
   step('Tô rõ cạnh góc vuông AB','Tô đậm đoạn thẳng AB khép kín tam giác vuông ABC.','Tam giác đã đủ 3 cạnh rõ nét.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',950,null,'','Em tô rõ cạnh A B khép kín tam giác.'),
   step('Kiểm tra và kết luận',`ΔABC vuông tại A với cạnh đối AC = 4 cm, ∠B = 40° ⇒ AB ≈ ${abCm.toFixed(1)} cm, BC ≈ ${bcCm.toFixed(1)} cm.`,'Biết cạnh đối và góc B thì đổi qua góc phụ ∠C = 90° − ∠B để dựng từ C!',{type:'finishSummary',highlightRightAngle:{vertex:A,u:[-1,0],v:[0,-1],size:15},conclusion:`ΔABC vuông tại A (cạnh đối AC = 4 cm, ∠B = 40°)`,items:[`AC = 4 cm (đối ∠B)`,`∠C = 50° ⇒ ∠B = 40°`,`AB ≈ ${abCm.toFixed(1)}, BC ≈ ${bcCm.toFixed(1)} cm`]},'none',1300,null,'Đạt nếu ∠A = 90°, AC = 4 cm và ∠B = 40°.','Hoàn thành dựng tam giác vuông biết cạnh đối và một góc nhọn.')
  ];
 }

 const lesson={
  id:'H9-02',grade:9,chapter:CH4,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Dựng tam giác vuông biết một cạnh và một góc nhọn · ${titleTag}`,sidebarTitle:'Dựng tam giác vuông (cạnh & góc)',
  subtitle:`Dựng ΔABC vuông tại A biết ${givenText}`,
  problem:`Dựng tam giác ABC vuông tại A biết ${givenText}.`,
  parameters:{mode,degB},tools:['Thước thẳng','Ê-ke','Thước đo góc','Bút chì'],source:SRC_CH4_12,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C},proof,validation:proof,
  measure:{abCm,acCm,bcCm,angB,angC},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'hypotenuse',label:'Cạnh huyền (BC=7cm, ∠B=35°)',lesson:{...lesson,variants:undefined}},
   {id:'adjacent',label:'Cạnh kề (AB=6cm, ∠B=40°)',lesson:buildH902Variant({mode:'adjacent',includeVariants:false})},
   {id:'opposite',label:'Cạnh đối (AC=4cm, ∠B=40°)',lesson:buildH902Variant({mode:'opposite',includeVariants:false})}
  ];
 }
 return lesson;
}

export function createH902Lesson(opts={}){
 return buildH902Variant({mode:opts.mode||'hypotenuse',includeVariants:opts.includeVariants!==false});
}
