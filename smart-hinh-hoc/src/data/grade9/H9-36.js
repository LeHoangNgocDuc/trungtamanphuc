import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 angle,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-36 – Vẽ tam giác đều nội tiếp đường tròn bằng thước và compa (chia 6 cung bán kính R rồi nối cách đỉnh). */
export function createH936Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-36: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const P1=polar(O,R,-Math.PI/2);
 const P2=polar(O,R,-Math.PI/6);
 const P3=polar(O,R,Math.PI/6);
 const P4=polar(O,R,Math.PI/2);
 const P5=polar(O,R,(5*Math.PI)/6);
 const P6=polar(O,R,-(5*Math.PI)/6);
 const A=P1,B=P3,C=P5;

 const ab=dist(A,B),bc=dist(B,C),ca=dist(C,A);
 const angA=angleBetweenRaysDeg(A,B,C),angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,A,B);
 const sideExp=R*Math.sqrt(3);
 const verified=Math.abs(ab-sideExp)<1e-4&&Math.abs(bc-sideExp)<1e-4&&Math.abs(ca-sideExp)<1e-4&&Math.abs(angA-60)<1e-4&&Math.abs(angB-60)<1e-4;
 const proof={rCm,abCm:ab/SVG_UNITS_PER_CM,bcCm:bc/SVG_UNITS_PER_CM,caCm:ca/SVG_UNITS_PER_CM,angA,angB,angC,verified};

 const arcAt=(from,to,name)=>({
  type:'arc',center:from,radius:R,start:angle(from,to)-0.25,end:angle(from,to)+0.25,aux:true,focusPoints:[to]
 });
 const checkItems=[
  'Giữ nguyên khẩu độ compa đúng bằng bán kính R để chia đường tròn thành 6 cung bằng nhau (mỗi cung 60°).',
  'Nối ba đỉnh cách đều nhau một đỉnh: A (P₁), B (P₃), C (P₅).',
  `Tam giác đều ABC nội tiếp (O; ${fmtCm(rCm)} cm) có AB = BC = CA = R√3 ≈ ${proof.abCm.toFixed(2)} cm.`
 ];

 return {
  id:'H9-36',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ tam giác đều nội tiếp đường tròn',sidebarTitle:'Tam giác đều nội tiếp',
  subtitle:`Giữ nguyên bán kính R = ${fmtCm(rCm)} cm chia đường tròn thành 6 cung bằng compa rồi nối 3 đỉnh cách đều A, B, C`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm). Bằng thước thẳng và compa (không dùng thước đo góc), hãy dựng tam giác đều ABC nội tiếp đường tròn (O).`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,P2,P4,P6,R},proof,validation:proof,
  measure:{rCm,abCm:proof.abCm,bcCm:proof.bcCm,caCm:proof.caCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm đỉnh A trên đường tròn và giữ nguyên khẩu độ compa bằng R','Chấm đỉnh A ở đỉnh trên cùng của đường tròn.','Bán kính R là dây cung ứng với cung 60°, nhờ vậy bước 6 lần liên tiếp bằng compa sẽ chia đường tròn thành 6 phần đều.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm đỉnh A ở phía trên đường tròn.'),
   step('Dời compa lên A (khẩu độ đúng bằng R) quay cung tìm đỉnh phụ D₁','Đặt mũi kim compa tại A giữ nguyên bán kính R = 3,2 cm, quay cung nhỏ cắt đường tròn sang phải tại mốc P₁.','Không thay đổi khẩu độ compa R.',{type:'arc',center:A,radius:R,start:angle(A,P2)-0.28,end:angle(A,P2)+0.28,aux:true,focusPoints:[P2]},'compass',1000,{kind:'compass',center:A,radius:R,angle:angle(A,P2)+0.28},'','Đặt mũi kim tại A với khẩu độ đúng bằng R, quay cung cắt đường tròn sang phải.'),
   step('Chuyển kim sang mốc P₁, quay cung tìm đỉnh B','Dời kim compa sang giao điểm vừa tạo (vẫn giữ nguyên khẩu độ R).','Từ A đến B tổng góc ở tâm là 60° + 60° = 120°.',{type:'compassTransfer',from:A,to:P2,radius:R,fromAngle:angle(A,P2)+0.28,angle:angle(P2,B)-0.25,startLift:20,badge:'Giữ nguyên R',focusPoints:[P2]},'compass',900,{kind:'compass',center:P2,radius:R,angle:angle(P2,B)-0.25},'','Giữ nguyên khẩu độ R, chuyển mũi kim sang giao điểm thứ nhất.'),
   step('Quay cung cắt đường tròn tại đỉnh thứ hai B','Quay cung tâm P₁ bán kính R cắt đường tròn tại B.','Chấm đỉnh B tại giao điểm này.',arcAt(P2,B,'B'),'compass',1000,null,'','Quay cung cắt đường tròn tại đỉnh thứ hai B.'),
   step('Chấm đỉnh B của tam giác đều','Đánh dấu đỉnh B trên đường tròn.','Đi tiếp 2 bước cung R nữa sẽ tìm được đỉnh C.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',700,null,'','Đánh dấu đỉnh B.'),
   step('Từ B, bước liên tiếp hai cung R tìm đỉnh thứ ba C','Từ B quay cung bán kính R sang mốc dưới tại P₄.','Mỗi bước là 60° trên đường tròn.',arcAt(B,P4,'P4'),'compass',950,{kind:'compass',center:B,radius:R,angle:angle(B,P4)+0.25},'','Từ B quay tiếp một cung bán kính R xuống phía dưới.'),
   step('Chuyển kim sang mốc P₄, quay cung xác định đỉnh C','Dời mũi kim giữ nguyên bán kính R sang P₄ và quay cung cắt sang trái tại đỉnh C.','Từ B đến C là 120°; từ C về A cũng đúng 120°.',{type:'arc',center:P4,radius:R,start:angle(P4,C)-0.25,end:angle(P4,C)+0.25,aux:true,focusPoints:[C]},'compass',1000,null,'','Tiếp tục bước cung bán kính R cắt đường tròn tại đỉnh thứ ba C.'),
   step('Chấm đỉnh C của tam giác đều','Đánh dấu đỉnh C bên trái đường tròn.','Ba đỉnh A, B, C chia đường tròn thành 3 cung 120° bằng nhau.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',700,null,'','Đánh dấu đỉnh C.'),
   step('Nối ba cạnh AB, BC, CA của tam giác đều ABC','Đặt thước nối A với B.','AB = R√3.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#0c7866',width:3.8,focusPoints:[A,B]},'ruler',950,null,'','Nối cạnh A B.'),
   step('Nối cạnh BC','Đặt thước nối B với C.','BC = AB = R√3.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#0c7866',width:3.8,focusPoints:[B,C]},'ruler',950,null,'','Nối cạnh B C.'),
   step('Nối cạnh CA khép kín tam giác đều ABC','Đặt thước nối C với A.','Tam giác ABC có ba cạnh bằng nhau nên là tam giác đều.',{type:'line',a:C,b:A,rulerSpan:[C,A],color:'#0c7866',width:3.8,focusPoints:[C,A]},'ruler',950,null,'','Nối cạnh C A khép kín tam giác đều A B C.'),
   step('Đánh dấu 3 cạnh bằng nhau và kết luận',`Tam giác đều ABC nội tiếp (O; ${fmtCm(rCm)} cm) với AB = BC = CA = R√3 ≈ ${proof.abCm.toFixed(2)} cm.`,'Không vẽ tam giác đều nội tiếp bằng cách đo ước lượng mỗi cạnh 60° bằng mắt.',{type:'ticks',pairs:[{a:A,b:B,count:1},{a:B,b:C,count:1},{a:C,b:A,count:1}],count:1,focusPoints:[A,B,C]},'pencil',850,null,'','Ký hiệu ba cạnh bằng nhau.'),
   step('Kiểm tra thuật toán tam giác đều nội tiếp',`AB = BC = CA ≈ ${proof.abCm.toFixed(2)} cm; ∠A = ∠B = ∠C = 60°.`,'Đây là cách dựng chuẩn bằng thước và compa từ việc chia 6 cung bằng bán kính R.',{type:'finishSummary',conclusion:`ΔABC đều nội tiếp (O; ${fmtCm(rCm)} cm) · cạnh R√3 ≈ ${proof.abCm.toFixed(2)} cm`,items:[`Chia 6 cung bằng R (= 60°/cung)`,`Lấy cách đỉnh: A, B, C (cách nhau 120°)`,`AB = BC = CA, ∠A = ∠B = ∠C = 60°`]},'none',1300,null,'Đạt nếu A, B, C thuộc (O) và AB = BC = CA = R√3.','Hoàn thành bài dựng tam giác đều nội tiếp đường tròn.')
  ]
 };
}
