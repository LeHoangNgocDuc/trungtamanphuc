import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH4,SRC_CH4_11,NOTE_SUPPORTED,step} from './_helpers.js';

/** H9-01 – Vẽ tam giác vuông và xác định cạnh đối, cạnh kề, cạnh huyền. */
export function createH901Lesson(){
 // Điểm tự do A, B đặt chính xác tại mắt lưới 50; cạnh AB = 8 cm, AC = 5 cm
 const A=[250,400],B=[650,400],C=[250,150];
 const rayTop=[250,115];
 const rightDot=Math.abs(dot2(unitVector(A,B),unitVector(A,C)));
 const angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,A,B);
 const hypOk=dist(B,C)>dist(A,B)&&dist(B,C)>dist(A,C);
 const verified=rightDot<1e-8&&Math.abs(angB+angC-90)<1e-6&&hypOk;
 const proof={abCm:8,acCm:5,bcCm:dist(B,C)/SVG_UNITS_PER_CM,rightDot,angB,angC,verified};
 const checkItems=[
  'Tam giác ABC vuông tại A (AB ⊥ AC, ∠A = 90°).',
  'Cạnh huyền BC luôn đối diện góc vuông A và dài nhất.',
  'Với góc B: cạnh đối là AC, cạnh kề là AB. Với góc C: cạnh đối là AB, cạnh kề là AC.'
 ];
 return {
  id:'H9-01',grade:9,chapter:CH4,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác vuông và xác định cạnh đối, cạnh kề, cạnh huyền',sidebarTitle:'Cạnh đối, cạnh kề, cạnh huyền',
  subtitle:'Vẽ tam giác ABC vuông tại A (AB = 8 cm, AC = 5 cm), phân biệt cạnh huyền BC và cặp cạnh đối – kề theo từng góc nhọn',
  problem:'Vẽ tam giác ABC vuông tại A (AB = 8 cm, AC = 5 cm). Xác định cạnh huyền, cạnh đối và cạnh kề đối với góc B và đối với góc C.',
  parameters:{abCm:8,acCm:5},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH4_11,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C},proof,validation:proof,
  measure:{abCm:8,acCm:5,bcCm:proof.bcCm},
  steps:[
   step('Chấm đỉnh góc vuông A','Em chấm điểm A ở góc dưới bên trái tại đúng giao điểm đường lưới ô vở.','Chừa đủ không gian 8 cm sang phải và 5 cm lên trên.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',850,null,'','Em chấm đỉnh góc vuông A tại giao điểm ô vở.'),
   step('Đặt thước kẻ cạnh góc vuông AB = 8 cm','Đặt thước nằm ngang đi qua A, đo đúng 8 cm và kẻ đoạn thẳng AB.','Căn đúng vạch số 0 tại A.',{type:'line',a:A,b:B,rulerSpan:[A,[700,400]]},'ruler',1150,null,'','Đặt thước nằm ngang qua A, em kẻ đoạn thẳng A B dài 8 xăng-ti-mét.'),
   step('Đánh dấu đỉnh B','Chấm điểm B ở đầu mút bên phải tại đúng vạch 8 cm.','B là một trong hai đỉnh góc nhọn của tam giác vuông.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',800,null,'','Em đánh dấu đỉnh B.'),
   step('Đặt ê-ke vuông góc tại A','Áp một cạnh góc vuông của ê-ke trùng cạnh AB, đỉnh góc vuông đặt chính xác tại A.','Không dùng cạnh huyền ê-ke để dựng đường vuông góc.',{type:'setSquarePlace',at:A,along:[260,0],side:-1,focusPoints:[A]},'setsquare',1150,{kind:'setsquare',at:A,along:[260,0],side:-1},'','Áp cạnh góc vuông ê ke theo A B, đặt đỉnh vuông tại A.'),
   step('Dựng tia vuông góc với AB tại A','Kẻ tia thẳng đứng từ A đi lên phía trên theo cạnh góc vuông còn lại của ê-ke.','Tia phải vuông góc với AB.',{type:'line',a:A,b:rayTop,withSetSquare:true,setSquareAt:A,along:[260,0],side:-1,aux:true,focusPoints:[A]},'setsquare',1150,null,'','Dựng tia vuông góc với A B tại đỉnh A.'),
   step('Lấy điểm C cách A 5 cm và nối AC','Lấy điểm C trên tia đứng cách A đúng 5 cm và tô rõ cạnh góc vuông AC.','AC = 5 cm.',{type:'line',a:A,b:C,rulerSpan:[A,rayTop]},'ruler',1050,null,'','Lấy điểm C cách A đúng 5 xăng-ti-mét và nối cạnh A C.'),
   step('Đánh dấu đỉnh C và nối cạnh BC','Chấm điểm C phía trên đỉnh A.','Chuẩn bị nối hai đỉnh nhọn B và C.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',800,null,'','Em đánh dấu đỉnh C.'),
   step('Nối cạnh huyền BC','Đặt thước qua B và C rồi kéo bút chì nối hoàn thiện tam giác ABC.','BC là cạnh nối hai đỉnh góc nhọn B và C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true,focusPoints:[B,C]},'ruler',1200,null,'','Đặt thước nối B với C để hoàn thiện tam giác vuông A B C.'),
   step('Đánh dấu góc vuông tại A','Vẽ ký hiệu góc vuông 90° ngay tại đỉnh A.','Tam giác vuông luôn có hai cạnh góc vuông tạo thành góc 90°.',{type:'rightAngle',vertex:A,u:[1,0],v:[0,-1],size:16,focusPoints:[A]},'pencil',900,null,'','Em đánh dấu góc vuông 90 độ tại đỉnh A.'),
   step('Nhận diện cạnh huyền BC','Cạnh BC nằm đối diện góc vuông A và có độ dài lớn nhất gọi là CẠNH HUYỀN.','Cạnh huyền luôn cố định (đối diện góc 90°), không đổi theo góc nhọn.',{type:'line',a:B,b:C,color:'#0c7866',width:5.5,focusPoints:[B,C]},'none',1100,null,'','Cạnh B C nằm đối diện góc vuông A là cạnh huyền.'),
   step('Xét góc nhọn B: chỉ rõ cạnh đối AC và cạnh kề AB','Đánh dấu góc nhọn B: đối diện góc B là CẠNH ĐỐI AC; kề bên góc B (không phải cạnh huyền) là CẠNH KỀ AB.','Đừng nhầm cạnh huyền BC thành cạnh kề của góc B.',{type:'angleMark',vertex:B,start:Math.PI,end:Math.PI+Math.atan2(A[1]-C[1],B[0]-A[0]),radius:44,tickCount:1,focusPoints:[B]},'pencil',1100,null,'','Khi xét góc B: cạnh A C ở phía đối diện là cạnh đối, cạnh A B sát góc B là cạnh kề.'),
   step('Đổi sang góc nhọn C: cạnh đối và cạnh kề đổi vai trò','Đánh dấu góc nhọn C: bây giờ cạnh đối của góc C là AB, còn cạnh kề của góc C là AC.','Cạnh đối và cạnh kề LUÔN thay đổi tùy theo góc nhọn đang xét!',{type:'angleMark',vertex:C,start:Math.atan2(B[1]-C[1],B[0]-C[0]),end:Math.PI/2,radius:40,tickCount:2,focusPoints:[C]},'pencil',1150,null,'','Khi chuyển sang xét góc C: cạnh đối là A B, còn cạnh kề là A C.'),
   step('Kiểm tra và kết luận',`ΔABC vuông tại A: BC là cạnh huyền (≈ ${proof.bcCm.toFixed(1)} cm); đối diện ∠B là AC, đối diện ∠C là AB.`,'Cạnh đối và cạnh kề đổi vai trò khi đổi góc nhọn, riêng cạnh huyền luôn là BC.',{type:'finishSummary',highlightRightAngle:{vertex:A,u:[1,0],v:[0,-1],size:16},conclusion:'ΔABC vuông tại A · Cạnh huyền BC, đổi đối–kề theo góc',items:['Huyền: BC (đối ∠A)','∠B: đối AC, kề AB','∠C: đối AB, kề AC']},'none',1300,null,'Đạt nếu AB ⊥ AC, cạnh huyền BC đối diện góc vuông A và phân biệt đúng đối – kề cho góc B, góc C.','Hoàn thành bài phân biệt cạnh huyền, cạnh đối và cạnh kề trong tam giác vuông.')
  ]
 };
}
