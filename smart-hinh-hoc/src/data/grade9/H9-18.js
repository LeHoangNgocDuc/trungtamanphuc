import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 unitVector,
 angle,
 angleBetweenRaysDeg,
 tangentPointsFromExternal,
 lineIntersection
} from '../../core/geometry.js';
import {
 CH5,
 SRC_CH5_16,
 NOTE_SUPPORTED,
 fmtCm,
 step,
 circleDrawSteps,
 constructMidpointWithCompass
} from './_helpers.js';

/** H9-18 – Vẽ hai tiếp tuyến của đường tròn cắt nhau tại một điểm và kiểm tra tính chất đối xứng. */
export function createH918Lesson({O=[330,295],rCm=2.4,P=[670,225]}={}){
 const R=rCm*SVG_UNITS_PER_CM;
 if(!(rCm>0.8&&rCm<=3.8&&dist(O,P)>R+1e-3)){
  throw new Error('H9-18: Điểm cắt nhau P phải nằm ngoài đường tròn (O; R).');
 }
 const midBis=constructMidpointWithCompass({
  A:O,B:P,nameA:'O',nameB:'P',midName:'M',pName:'E',qName:'F',
  radiusFactor:0.58,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,
  bounds:{x0:75,y0:45,x1:885,y1:490}
 });
 const M=midBis.M;
 const {rM,T1,T2}=tangentPointsFromExternal(O,R,P);
 const H=lineIntersection(O,P,T1,T2);
 const pt1=dist(P,T1),pt2=dist(P,T2);
 const angP1=angleBetweenRaysDeg(P,O,T1),angP2=angleBetweenRaysDeg(P,O,T2);
 const angO1=angleBetweenRaysDeg(O,P,T1),angO2=angleBetweenRaysDeg(O,P,T2);
 const poPerpChord=Math.abs(dot2(unitVector(O,P),unitVector(T1,T2)))<1e-6;
 const chordMid=Math.abs(dist(T1,H)-dist(H,T2))<1e-5;
 const verified=Math.abs(pt1-pt2)<1e-5&&Math.abs(angP1-angP2)<1e-5&&Math.abs(angO1-angO2)<1e-5&&poPerpChord&&chordMid;
 const proof={rCm,pt1Cm:pt1/SVG_UNITS_PER_CM,pt2Cm:pt2/SVG_UNITS_PER_CM,angP1,angP2,angO1,angO2,poPerpChord,chordMid,verified};

 const checkItems=[
  `Hai tiếp tuyến cắt nhau tại P có độ dài bằng nhau: PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm.`,
  `PO là tia phân giác góc tạo bởi hai tiếp tuyến: ∠T₁PO = ∠T₂PO ≈ ${angP1.toFixed(1)}°.`,
  `OP là tia phân giác góc tạo bởi hai bán kính: ∠T₁OP = ∠T₂OP ≈ ${angO1.toFixed(1)}° và OP ⊥ T₁T₂ tại H.`
 ];

 return {
  id:'H9-18',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai tiếp tuyến của đường tròn cắt nhau tại một điểm',sidebarTitle:'Hai tiếp tuyến cắt nhau tại P',
  subtitle:`Dựng hai tiếp tuyến PT₁, PT₂ cắt nhau tại P và kiểm chứng PT₁ = PT₂, tính chất phân giác và OP ⊥ T₁T₂`,
  problem:`Cho đường tròn (O; ${fmtCm(rCm)} cm) và hai tiếp tuyến qua tiếp điểm T₁, T₂ cắt nhau tại điểm P ngoài đường tròn. Kiểm chứng các tính chất của hai tiếp tuyến cắt nhau.`,
  parameters:{O,rCm,P},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_16,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,P,M,T1,T2,H,R,rM},proof,validation:proof,
  measure:{rCm,pt1Cm:proof.pt1Cm,pt2Cm:proof.pt2Cm,angP1,angP2},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chọn điểm P ngoài đường tròn và nối đoạn OP','Chấm điểm P nằm ngoài đường tròn (O) rồi nối tia tâm OP làm trục đối xứng.','OP chia đôi cả góc ở đỉnh P và góc ở tâm O.',{type:'point',p:P,name:'P',smoothTouch:true,focusPoints:[P]},'pencil',750,null,'','Chấm điểm P nằm ngoài đường tròn.'),
   step('Nối đường nối tâm OP','Đặt thước nối O với P.','Xác định hai tiếp điểm T₁, T₂ đối xứng qua OP.',{type:'line',a:O,b:P,rulerSpan:[O,P],color:'#155fa0',width:2.8,focusPoints:[O,P]},'ruler',1000,null,'','Nối đoạn O P làm trục đối xứng.'),
   ...midBis.steps,
   step('Quay đường tròn đường kính OP xác định T₁, T₂','Đặt kim tại trung điểm M quay đường tròn (M; MO) cắt (O) tại hai tiếp điểm T₁, T₂.','T₁ và T₂ đối xứng nhau qua đường thẳng OP.',{type:'circle',center:M,radius:rM,startAngle:angle(M,O),aux:true,focusPoints:[T1,T2]},'compass',1800,{kind:'compass',center:M,radius:rM,angle:angle(M,O)},'','Quay đường tròn phụ tâm M bán kính M O cắt đường tròn tâm O tại T 1 và T 2.'),
   step('Đánh dấu hai tiếp điểm T₁ và T₂','Chấm hai giao điểm T₁ và T₂ trên đường tròn (O).','Chuẩn bị nối hai tiếp tuyến cắt nhau tại P.',{type:'point',p:T1,name:'T₁',smoothTouch:true,focusPoints:[T1]},'pencil',700,null,'','Chấm tiếp điểm T 1.'),
   step('Chấm tiếp điểm T₂','Chấm điểm T₂ ở phía đối diện qua OP.','Hai tiếp tuyến PT₁, PT₂ sẽ cắt nhau tại đúng điểm P.',{type:'point',p:T2,name:'T₂',smoothTouch:true,focusPoints:[T2]},'pencil',700,null,'','Chấm tiếp điểm T 2.'),
   step('Kẻ hai tiếp tuyến cắt nhau tại P','Đặt thước nối P với T₁ thành tiếp tuyến thứ nhất.','PT₁ ⊥ OT₁ tại T₁.',{type:'line',a:P,b:T1,rulerSpan:[P,T1],color:'#c04b14',width:3.8,focusPoints:[P,T1]},'ruler',1050,null,'','Kẻ tiếp tuyến P T 1.'),
   step('Kẻ tiếp tuyến thứ hai PT₂ cắt PT₁ tại P','Đặt thước nối P với T₂ tạo góc cắt nhau tại đỉnh P.','PT₂ ⊥ OT₂ tại T₂.',{type:'line',a:P,b:T2,rulerSpan:[P,T2],color:'#c04b14',width:3.8,focusPoints:[P,T2]},'ruler',1050,null,'','Kẻ tiếp tuyến P T 2 cắt nhau tại P.'),
   step('Kẻ dây nối hai tiếp điểm T₁T₂ và hai bán kính OT₁, OT₂','Kẻ hai bán kính OT₁, OT₂ và dây tiếp điểm T₁T₂ cắt OP tại H.','OP là đường trung trực của dây T₁T₂.',{type:'line',a:O,b:T1,rulerSpan:[O,T1],color:'#0c7866',width:2.6},'ruler',800,null,'','Nối bán kính O T 1.'),
   step('Nối bán kính OT₂ và dây T₁T₂','Nối O với T₂.','OT₁ = OT₂ = R.',{type:'line',a:O,b:T2,rulerSpan:[O,T2],color:'#0c7866',width:2.6},'ruler',800,null,'','Nối bán kính O T 2.'),
   step('Kẻ dây nối hai tiếp điểm T₁T₂','Kẻ dây cung T₁T₂ cắt trục OP tại trung điểm H.','OP ⊥ T₁T₂ tại trung điểm H.',{type:'line',a:T1,b:T2,rulerSpan:[T1,T2],aux:true,focusPoints:[H]},'ruler',950,null,'','Kẻ dây nối hai tiếp điểm T 1 T 2.'),
   step('Đánh dấu các cặp yếu tố bằng nhau','Ký hiệu PT₁ = PT₂ và góc phân giác ∠T₁PO = ∠T₂PO.','Mọi cặp tương ứng qua trục OP đều bằng nhau.',{type:'ticks',pairs:[{a:P,b:T1,count:2},{a:P,b:T2,count:2}],count:2,focusPoints:[P]},'pencil',850,null,'','Đánh dấu hai tiếp tuyến P T 1 bằng P T 2.'),
   step('Kiểm tra và kết luận',`PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm; PO phân giác ∠P (${angP1.toFixed(1)}°); OP phân giác ∠O (${angO1.toFixed(1)}°) và OP ⊥ T₁T₂.`,'Ghi nhớ bộ 4 kết luận song hành của định lí hai tiếp tuyến cắt nhau.',{type:'finishSummary',conclusion:`PT₁ = PT₂ · PO phân giác ∠P · OP ⊥ T₁T₂`,items:[`PT₁ = PT₂ ≈ ${proof.pt1Cm.toFixed(2)} cm`,`∠T₁PO = ∠T₂PO = ${angP1.toFixed(1)}°`,`OP là trung trực của T₁T₂`]},'none',1300,null,'Đạt nếu PT₁ = PT₂, ∠T₁PO = ∠T₂PO, ∠T₁OP = ∠T₂OP và OP ⊥ T₁T₂ tại trung điểm H.','Hoàn thành bài hai tiếp tuyến của đường tròn cắt nhau tại một điểm.')
  ]
 };
}
