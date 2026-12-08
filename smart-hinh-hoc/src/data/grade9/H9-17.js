import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 unitVector,
 angle,
 angleBetweenRaysDeg,
 tangentPointsFromExternal,
 lineCircleIntersections
} from '../../core/geometry.js';
import {
 CH5,
 SRC_CH5_16,
 NOTE_PRACTICE,
 fmtCm,
 step,
 circleDrawSteps,
 constructMidpointWithCompass
} from './_helpers.js';

/** H9-17 – Dựng hai tiếp tuyến của (O; R) đi qua điểm ngoài P bằng thước thẳng và compa. */
export function createH917Lesson({O=[320,290],rCm=2.4,P=[680,290]}={}){
 const R=rCm*SVG_UNITS_PER_CM;
 const opPx=dist(O,P);
 if(!(rCm>0.8&&rCm<=3.8&&opPx>R+1e-3)){
  throw new Error('H9-17: Điểm P phải nằm ngoài đường tròn (O; R), tức OP > R.');
 }

 // Giai đoạn 1-3: tìm trung điểm M của OP bằng compa & thước thẳng (cung phụ E, F)
 const midBis=constructMidpointWithCompass({
  A:O,B:P,nameA:'O',nameB:'P',midName:'M',pName:'E',qName:'F',
  radiusFactor:0.58,mode:'sub',keepBisectorLine:false,markTicks:true,tickCount:1,markRightAngle:true,
  bounds:{x0:80,y0:50,x1:880,y1:490}
 });
 const M=midBis.M;
 const ext=tangentPointsFromExternal(O,R,P);
 const {rM,T1,T2}=ext;

 // Kiểm chứng hình học 9 điều kiện chuẩn xác
 const opGtR=opPx>R;
 const omEqMp=Math.abs(dist(O,M)-dist(M,P))<1e-6;
 const mtEqualMo=Math.abs(dist(M,T1)-rM)<1e-5&&Math.abs(dist(M,T2)-rM)<1e-5&&Math.abs(dist(M,O)-rM)<1e-5;
 const otEqualR=Math.abs(dist(O,T1)-R)<1e-6&&Math.abs(dist(O,T2)-R)<1e-6;
 const perp1=Math.abs(dot2(unitVector(O,T1),unitVector(T1,P)))<1e-6;
 const perp2=Math.abs(dot2(unitVector(O,T2),unitVector(T2,P)))<1e-6;
 const pt1=dist(P,T1),pt2=dist(P,T2);
 const tangentsEqual=Math.abs(pt1-pt2)<1e-5;
 const angP1=angleBetweenRaysDeg(P,O,T1),angP2=angleBetweenRaysDeg(P,O,T2);
 const angO1=angleBetweenRaysDeg(O,P,T1),angO2=angleBetweenRaysDeg(O,P,T2);
 const anglePEqual=Math.abs(angP1-angP2)<1e-5;
 const angleOEqual=Math.abs(angO1-angO2)<1e-5;
 const cuts1=lineCircleIntersections(P,T1,O,R),cuts2=lineCircleIntersections(P,T2,O,R);
 const verified=opGtR&&omEqMp&&mtEqualMo&&otEqualR&&perp1&&perp2&&tangentsEqual&&anglePEqual&&angleOEqual&&cuts1.length===1&&cuts2.length===1;

 const proof={
  rCm,opCm:opPx/SVG_UNITS_PER_CM,pt1Cm:pt1/SVG_UNITS_PER_CM,pt2Cm:pt2/SVG_UNITS_PER_CM,
  angP1,angP2,angO1,angO2,
  opGtR,omEqMp,mtEqualMo,otEqualR,perp1,perp2,tangentsEqual,anglePEqual,angleOEqual,
  verified
 };

 const uOT1=unitVector(O,T1),uT1P=unitVector(T1,P);
 const uOT2=unitVector(O,T2),uT2P=unitVector(T2,P);
 const checkItems=[
  `OP ≈ ${proof.opCm.toFixed(1)} cm > R = ${fmtCm(rCm)} cm; M là trung điểm OP (OM = MP).`,
  `OT₁ = OT₂ = R; OT₁ ⊥ PT₁ tại T₁ và OT₂ ⊥ PT₂ tại T₂ (góc nội tiếp chắn nửa đường tròn).`,
  `PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm; PO là phân giác ∠T₁PT₂ và OP là phân giác ∠T₁OT₂.`
 ];

 return {
  id:'H9-17',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng tiếp tuyến từ điểm nằm ngoài đường tròn',sidebarTitle:'Tiếp tuyến từ điểm ngoài P',
  subtitle:`Dựng trung điểm M của OP bằng compa, quay đường tròn (M; MO) cắt (O; R) tại T₁, T₂ rồi nối hai tiếp tuyến PT₁, PT₂`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm) và điểm P nằm ngoài đường tròn. Hãy dùng thước thẳng và compa dựng hai tiếp tuyến đi qua P tới đường tròn (O).`,
  parameters:{O,rCm,P},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,P,M,T1,T2,R,rM},proof,validation:proof,
  measure:{rCm,opCm:proof.opCm,pt1Cm:proof.pt1Cm,pt2Cm:proof.pt2Cm,angP1,angP2,angO1,angO2},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Lấy điểm P nằm ngoài đường tròn (O; R)','Chấm điểm P ở phía bên phải sao cho OP > R.','Điểm P bắt buộc phải nằm ngoài đường tròn (OP > R) mới có hai tiếp tuyến.',{type:'point',p:P,name:'P',smoothTouch:true,focusPoints:[P]},'pencil',800,null,'','Chấm điểm P nằm ngoài đường tròn tâm O.'),
   step('Nối đoạn thẳng OP','Đặt thước thẳng qua tâm O và điểm P, kẻ đoạn thẳng nối O với P.','M là trung điểm đoạn thẳng OP sẽ được dựng bằng compa, không đo bằng thước chia vạch.',{type:'line',a:O,b:P,rulerSpan:[O,P],aux:true,focusPoints:[O,P]},'ruler',1100,null,'','Nối đoạn thẳng nối tâm O với điểm ngoài P.'),
   ...midBis.steps,
   step('Đặt compa tại trung điểm M, mở đúng bán kính MO','Đặt mũi kim compa đúng tâm M vừa tìm được, mở đầu bút chì chạm tới điểm O (MO = MP).','Độ mở compa phải đúng bằng một nửa OP.',{type:'compassOpen',center:M,fromRadius:Math.max(40,rM*0.55),radius:rM,angle:angle(M,O),badge:'R = MO = MP',focusPoints:[M,O,P]},'compass',1150,{kind:'compass',center:M,radius:rM,angle:angle(M,O)},'','Đặt mũi kim tại trung điểm M, mở com pa đúng bằng đoạn M O.'),
   step('Quay đường tròn phụ (M; MO) cắt (O) tại T₁ và T₂','Giữ mũi kim tại M, quay đường tròn đường kính OP cắt đường tròn (O; R) tại hai giao điểm T₁ và T₂.','Đường tròn (M; MO) đi qua cả hai điểm O và P.',{type:'circle',center:M,radius:rM,startAngle:angle(M,O),aux:true,focusPoints:[T1,T2]},'compass',2050,{kind:'compass',center:M,radius:rM,angle:angle(M,O)},'','Quay đường tròn phụ tâm M bán kính M O cắt đường tròn tâm O tại hai tiếp điểm.'),
   step('Nhấc compa và chấm hai tiếp điểm T₁, T₂','Nhấc compa ra ngoài và chấm tiếp điểm phía trên T₁.', '∠OT₁P nội tiếp chắn nửa đường tròn đường kính OP nên bằng 90°.',{type:'point',p:T1,name:'T₁',smoothTouch:true,focusPoints:[T1]},'pencil',800,null,'','Chấm tiếp điểm thứ nhất T 1.'),
   step('Chấm tiếp điểm thứ hai T₂','Chấm giao điểm phía dưới T₂ của hai đường tròn.','Đây là tiếp điểm thứ hai của đường tròn (O).',{type:'point',p:T2,name:'T₂',smoothTouch:true,focusPoints:[T2]},'pencil',800,null,'','Chấm tiếp điểm thứ hai T 2.'),
   step('Đặt thước và kẻ tiếp tuyến thứ nhất PT₁','Đặt thước qua P và T₁, kéo bút chì kẻ tiếp tuyến PT₁.','Không kéo lệch khỏi giao điểm T₁.',{type:'line',a:P,b:T1,rulerSpan:[P,T1],color:'#c04b14',width:3.8,focusPoints:[P,T1]},'ruler',1150,null,'','Đặt thước nối P với T 1 để kẻ tiếp tuyến thứ nhất.'),
   step('Đặt thước và kẻ tiếp tuyến thứ hai PT₂','Đặt thước qua P và T₂, kẻ tiếp tuyến PT₂ đối xứng qua OP.','Hai tiếp tuyến từ một điểm ngoài cắt nhau tại P luôn đối xứng qua OP.',{type:'line',a:P,b:T2,rulerSpan:[P,T2],color:'#c04b14',width:3.8,focusPoints:[P,T2]},'ruler',1150,null,'','Đặt thước nối P với T 2 để kẻ tiếp tuyến thứ hai.'),
   step('Kẻ hai bán kính OT₁ và OT₂','Kẻ hai bán kính OT₁ và OT₂ để thấy rõ hai góc vuông tại tiếp điểm.','Nhờ đó ta dễ thấy ΔOT₁P và ΔOT₂P vuông tại T₁, T₂.',{type:'line',a:O,b:T1,rulerSpan:[O,T1],color:'#0c7866',width:2.8,focusPoints:[O,T1]},'ruler',900,null,'','Nối bán kính O T 1.'),
   step('Kẻ bán kính OT₂','Nối tâm O với tiếp điểm T₂.','OT₂ = OT₁ = R.',{type:'line',a:O,b:T2,rulerSpan:[O,T2],color:'#0c7866',width:2.8,focusPoints:[O,T2]},'ruler',900,null,'','Nối bán kính O T 2.'),
   step('Đánh dấu hai góc vuông tại T₁, T₂ và hai đoạn tiếp tuyến bằng nhau','Vẽ ký hiệu góc vuông tại T₁ và T₂.','Bởi góc nội tiếp chắn nửa đường tròn (M; MO) luôn bằng 90°.',{type:'rightAngle',vertex:T1,u:[-uOT1[0],-uOT1[1]],v:uT1P,size:14,focusPoints:[T1]},'pencil',750,null,'','Đánh dấu góc vuông tại T 1.'),
   step('Đánh dấu góc vuông tại tiếp điểm T₂ và ký hiệu PT₁ = PT₂','Vẽ ký hiệu góc vuông tại T₂.','PT₁ vuông góc OT₁, PT₂ vuông góc OT₂.',{type:'rightAngle',vertex:T2,u:[-uOT2[0],-uOT2[1]],v:uT2P,size:14,focusPoints:[T2]},'pencil',750,null,'','Đánh dấu góc vuông tại T 2.'),
   step('Ký hiệu hai tiếp tuyến bằng nhau PT₁ = PT₂','Đánh dấu gạch bằng nhau trên hai đoạn PT₁ và PT₂.','Tính chất hai tiếp tuyến cắt nhau: PT₁ = PT₂.',{type:'ticks',pairs:[{a:P,b:T1,count:2},{a:P,b:T2,count:2}],count:2,focusPoints:[P]},'pencil',850,null,'','Ký hiệu hai đoạn tiếp tuyến P T 1 và P T 2 bằng nhau.'),
   step('Kiểm tra và kết luận',`PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm; ∠OT₁P = ∠OT₂P = 90°; PO phân giác ∠T₁PT₂.`,'Sai lầm hay gặp: chia đôi OP bằng mắt hoặc lấy trung điểm không dùng compa – hãy luôn dựng đường trung trực bằng compa.',{type:'finishSummary',conclusion:`PT₁, PT₂ là hai tiếp tuyến từ P ⇒ PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm`,items:[`M là trung điểm OP (dựng bằng compa)`,`OT₁ ⊥ PT₁, OT₂ ⊥ PT₂ tại T₁, T₂`,`PT₁ = PT₂, ∠T₁PO = ∠T₂PO`]},'none',1350,null,'Đạt nếu M là trung điểm OP dựng bằng compa, MT₁ = MT₂ = MO, OT₁ ⊥ PT₁, OT₂ ⊥ PT₂ và PT₁ = PT₂.','Hoàn thành bài dựng hai tiếp tuyến của đường tròn đi qua một điểm nằm ngoài đường tròn.')
  ]
 };
}
