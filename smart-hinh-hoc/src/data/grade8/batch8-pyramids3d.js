import {
 SVG_UNITS_PER_CM,
 sub3,
 add3,
 scale3,
 dot3,
 cross3,
 dist3,
 project3DTo2D
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='',speechText='')=>({
 title,
 teacher,
 speechText:speechText||teacher,
 warning,
 action,
 instrument,
 duration,
 afterTool,
 check
});

const CH10='Chương X · Một số hình khối trong thực tiễn';
const SRC_B38='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương X, Bài 38 (trang 111–115): Hình chóp tam giác đều';
const SRC_B39='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương X, Bài 39 (trang 116–121): Hình chóp tứ giác đều';
const NOTE='Mô hình tọa độ không gian 3D chuẩn chiếu xiên xuống mặt phẳng SVG 2D theo quy ước nét liền – nét đứt SGK Toán 8 KNTT.';

const PROJ_OPTS={depthRatio:0.48,depthAngleRad:-Math.PI/5.2};
// Hướng tia nhìn V từ vật thể ra mắt người quan sát ứng với phép chiếu song song project3DTo2D
const VIEW_DIR=[
 PROJ_OPTS.depthRatio*Math.cos(PROJ_OPTS.depthAngleRad),
 -1,
 -PROJ_OPTS.depthRatio*Math.sin(PROJ_OPTS.depthAngleRad)
];

/** Tính pháp tuyến hướng ra ngoài khối chóp của mặt (P, Q, R) dựa vào tâm trong I3. */
function outwardNormal3(P,Q,R,interiorPoint3){
 const n=cross3(sub3(Q,P),sub3(R,P));
 const toFace=sub3(P,interiorPoint3);
 return dot3(n,toFace)>=0?n:scale3(n,-1);
}

function isFaceVisible3(P,Q,R,interiorPoint3){
 return dot3(outwardNormal3(P,Q,R,interiorPoint3),VIEW_DIR)>0;
}

/** Cạnh ngoài thấy (hidden = false) khi ít nhất 1 trong 2 mặt kề hướng về phía người nhìn; khuất (hidden = true) khi cả 2 mặt kề đều khuất. */
function isEdgeHidden3(faceAVisible,faceBVisible){
 return !(faceAVisible||faceBVisible);
}

/** H8-29 – Vẽ hình chóp tam giác đều S.ABC (tọa độ 3D chiếu xuống SVG 2D). */
export function createH829RegularTriangularPyramidLesson({R3=145,H3=225}={}){
 if(!(R3>0&&H3>0))throw new Error('H8-29: Bán kính đáy và chiều cao 3D phải dương.');
 const deg=d=>(d*Math.PI)/180;
 const A3=[R3*Math.cos(deg(155)),R3*Math.sin(deg(155)),0];
 const B3=[R3*Math.cos(deg(275)),R3*Math.sin(deg(275)),0];
 const C3=[R3*Math.cos(deg(35)),R3*Math.sin(deg(35)),0];
 const O3=[(A3[0]+B3[0]+C3[0])/3,(A3[1]+B3[1]+C3[1])/3,0];
 const S3=[0,0,H3];
 const M3=scale3(add3(B3,C3),0.5); // trung điểm BC
 const N3=scale3(add3(A3,C3),0.5); // trung điểm AC
 const I3=[0,0,H3*0.25];

 const visBase=isFaceVisible3(A3,B3,C3,I3);
 const visSAB=isFaceVisible3(S3,A3,B3,I3);
 const visSBC=isFaceVisible3(S3,B3,C3,I3);
 const visSCA=isFaceVisible3(S3,C3,A3,I3);
 const hidden={
  AB:isEdgeHidden3(visBase,visSAB),
  BC:isEdgeHidden3(visBase,visSBC),
  AC:isEdgeHidden3(visBase,visSCA),
  SA:isEdgeHidden3(visSAB,visSCA),
  SB:isEdgeHidden3(visSAB,visSBC),
  SC:isEdgeHidden3(visSBC,visSCA),
  SO:true,AM:true,BN:true
 };

 const orig=[480,380];
 const proj=p=>project3DTo2D(p,orig,PROJ_OPTS);
 const A=proj(A3),B=proj(B3),C=proj(C3),O=proj(O3),S=proj(S3),M=proj(M3),N=proj(N3);

 const ab3=dist3(A3,B3),bc3=dist3(B3,C3),ca3=dist3(C3,A3);
 const sa3=dist3(S3,A3),sb3=dist3(S3,B3),sc3=dist3(S3,C3);
 const baseEquilateral=Math.abs(ab3-bc3)<1e-6&&Math.abs(bc3-ca3)<1e-6;
 const lateralEqual=Math.abs(sa3-sb3)<1e-6&&Math.abs(sb3-sc3)<1e-6;
 const heightPerp=Math.abs(dot3(sub3(S3,O3),sub3(B3,A3)))<1e-6&&Math.abs(dot3(sub3(S3,O3),sub3(C3,B3)))<1e-6;
 const centroidOk=dist3(O3,[0,0,0])<1e-6;
 const visibilityConsistent=hidden.AC===true&&hidden.AB===false&&hidden.BC===false&&hidden.SA===false&&hidden.SB===false&&hidden.SC===false;
 const proof={
  baseSideCm:ab3/SVG_UNITS_PER_CM,lateralEdgeCm:sa3/SVG_UNITS_PER_CM,heightCm:H3/SVG_UNITS_PER_CM,
  baseEquilateral,lateralEqual,heightPerp,centroidOk,visibilityConsistent,hidden,
  verified:baseEquilateral&&lateralEqual&&heightPerp&&centroidOk&&visibilityConsistent
 };
 const checkItems=[
  'Trong không gian 3D: Mặt đáy ABC là tam giác đều (AB = BC = CA); O là trọng tâm đồng thời trực tâm đáy.',
  'Đường cao SO vuông góc với mặt phẳng đáy (ABC); ba cạnh bên bằng nhau SA = SB = SC.',
  'Quy ước biểu diễn phẳng: các cạnh nhìn thấy (AB, BC, SA, SB, SC) vẽ nét liền; cạnh khuất (AC) và đường bên trong (AM, BN, SO) vẽ nét đứt.'
 ];
 return {
  id:'H8-29',grade:8,chapter:CH10,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ biểu diễn hình chóp tam giác đều S.ABC',sidebarTitle:'Vẽ hình chóp tam giác đều S.ABC',
  subtitle:'Biểu diễn đáy tam giác đều ABC trong phép chiếu xiên, xác định trọng tâm O, dựng trục cao SO và nối SA, SB, SC',
  problem:'Vẽ hình biểu diễn của hình chóp tam giác đều S.ABC trên mặt phẳng, phân biệt đúng cạnh nhìn thấy (nét liền) và cạnh bị che khuất (nét đứt).',
  parameters:{R3,H3},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B38,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A3,B3,C3,O3,S3,M3,N3,A,B,C,O,S,M,N,hidden},proof,validation:proof,
  measure:{baseSide:proof.baseSideCm,lateral:proof.lateralEdgeCm,height:proof.heightCm},
  steps:[
   step('Chấm ba đỉnh A, B, C biểu diễn tam giác đáy','Trong hình biểu diễn không gian, tam giác đều ABC ở mặt đáy được vẽ thành tam giác thường ABC nhìn nghiêng.','Không vẽ đáy ABC thành tam giác đều phẳng đứng thẳng trên trang giấy.',{type:'point',p:A,name:'A',dx:-20,dy:4,smoothTouch:true},'pencil',750,null,'','Em chấm ba đỉnh A, B, C biểu diễn mặt đáy tam giác đều nhìn theo phương xiên.'),
   step('Đánh dấu đỉnh B phía trước và đỉnh C bên phải','Chấm đỉnh B ở phía trước và chuẩn bị chấm đỉnh C ở bên phải.','Đỉnh B nhô ra phía trước giúp khối chóp có chiều sâu rõ ràng.',{type:'point',p:B,name:'B',dx:0,dy:24,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh B ở phía trước.'),
   step('Đánh dấu đỉnh C bên phải','Chấm đỉnh C ở phía phải.','Chuẩn bị kẻ các cạnh đáy theo đúng quy ước thấy – khuất.',{type:'point',p:C,name:'C',dx:20,dy:4,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh C ở bên phải.'),
   step('Kẻ hai cạnh đáy nhìn thấy AB và BC bằng nét liền','Hai cạnh phía trước AB và BC không bị che khuất nên vẽ bằng nét liền rõ ràng.','Chỉ vẽ nét liền cho các cạnh nhìn thấy trực tiếp.',{type:'line',a:A,b:B,rulerSpan:[A,B],hidden:hidden.AB},'ruler',1000,null,'','Em dùng thước kẻ cạnh đáy nhìn thấy A B bằng nét liền.'),
   step('Kẻ tiếp cạnh đáy nhìn thấy BC bằng nét liền','Đặt thước nối B với C bằng nét liền.','Cạnh AC ở phía sau sẽ bị hai mặt bên che khuất.',{type:'line',a:B,b:C,rulerSpan:[B,C],hidden:hidden.BC},'ruler',1000,null,'','Em kẻ tiếp cạnh đáy nhìn thấy B C bằng nét liền.'),
   step('Kẻ cạnh đáy phía sau AC bằng nét đứt','Cạnh AC nằm khuất ở mặt sau hình chóp nên bắt buộc vẽ bằng nét đứt.','Nhầm cạnh khuất AC thành nét liền là lỗi phổ biến nhất khi vẽ hình không gian.',{type:'line',a:A,b:C,rulerSpan:[A,C],hidden:hidden.AC},'ruler',1100,null,'','Cạnh đáy A C nằm ở phía sau bị che khuất nên em vẽ bằng nét đứt.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'M',pName:'P1',qName:'Q1',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'P2',qName:'Q2',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Vẽ đường trung tuyến nét đứt AM tìm trọng tâm đáy','Đặt thước qua đỉnh A và trung điểm M vừa dựng của BC, kẻ đường trung tuyến nét đứt AM.','Hình chiếu chân đường cao của hình chóp tam giác đều trùng đúng trọng tâm O của đáy!',{type:'line',a:A,b:M,rulerSpan:[A,M],hidden:true,aux:true,focusPoints:[O]},'ruler',1050,null,'','Em kẻ đường trung tuyến nét đứt A M của mặt đáy.'),
   step('Kẻ đường trung tuyến thứ hai BN xác định tâm O','Kẻ tiếp đường trung tuyến nét đứt BN cắt AM tại trọng tâm O.','Không lấy nhầm trung điểm của một cạnh làm chân đường cao O!',{type:'line',a:B,b:N,rulerSpan:[B,N],hidden:true,aux:true,focusPoints:[O]},'ruler',1000,null,'','Kẻ tiếp trung tuyến nét đứt B N cắt A M tại trọng tâm O.'),
   step('Chấm tâm đáy O','Đánh dấu giao điểm O (trọng tâm mặt đáy ABC).','Trục thẳng đứng qua O chứa đỉnh S của hình chóp đều.',{type:'point',p:O,name:'O',dx:16,dy:18,aux:true,smoothTouch:true,focusPoints:[O]},'pencil',800,null,'','Em chấm trọng tâm O của mặt đáy.'),
   step('Từ O dựng đường cao thẳng đứng SO bằng nét đứt','Đặt ê-ke/thước thẳng đứng từ O lên trên, kẻ đoạn thẳng đứng SO bằng nét đứt làm chiều cao hình chóp.','Đường cao SO nằm bên trong khối chóp nên vẽ bằng nét đứt.',{type:'line',a:O,b:S,rulerSpan:[O,S],hidden:true,color:'#c95b2b',focusPoints:[O,S]},'setsquare',1200,{kind:'setsquare',at:O,along:[160,0],side:-1},'','Từ tâm O, em dựng đường cao thẳng đứng S O bằng nét đứt.'),
   step('Chấm đỉnh chóp S và ký hiệu SO ⊥ đáy','Chấm đỉnh S ở đầu trên trục cao và vẽ ký hiệu vuông góc tại chân đường cao O.','SO vuông góc với mọi đường thẳng nằm trong mặt đáy.',{type:'point',p:S,name:'S',dx:0,dy:-16,smoothTouch:true,focusPoints:[S]},'pencil',800,null,'','Em chấm đỉnh chóp S ở phía trên.'),
   step('Nối ba cạnh bên nhìn thấy SA, SB, SC bằng nét liền','Đặt thước nối đỉnh S xuống đỉnh A bằng nét liền.','Ba mặt bên SAB, SBC, SCA là ba tam giác cân bằng nhau.',{type:'line',a:S,b:A,rulerSpan:[S,A],result:true,hidden:hidden.SA},'ruler',1000,null,'','Em nối cạnh bên nhìn thấy S A bằng nét liền.'),
   step('Nối cạnh bên SB','Đặt thước nối S xuống đỉnh B phía trước bằng nét liền.','SB = SA.',{type:'line',a:S,b:B,rulerSpan:[S,B],result:true,hidden:hidden.SB},'ruler',1000,null,'','Em nối cạnh bên S B bằng nét liền.'),
   step('Nối cạnh bên SC hoàn thiện hình chóp tam giác đều','Đặt thước nối S xuống đỉnh C bên phải bằng nét liền.','SC = SB = SA.',{type:'line',a:S,b:C,rulerSpan:[S,C],result:true,hidden:hidden.SC},'ruler',1000,null,'','Em nối cạnh bên S C hoàn thiện hình chóp tam giác đều S A B C.'),
   step('Kiểm tra mô hình 3D và kết luận','Hình chóp tam giác đều S.ABC có đáy ABC là tam giác đều, các mặt bên là các tam giác cân bằng nhau, chân đường cao O là trọng tâm đáy.','Kiểm tra lại: AC, AM, BN, SO nét đứt; AB, BC, SA, SB, SC nét liền.',{type:'finishSummary',highlightSegments:[{a:S,b:O}],conclusion:'Hình chóp tam giác đều S.ABC · Đáy đều, SA = SB = SC, SO ⊥ (ABC)',items:['Đáy ABC: tam giác đều','SA = SB = SC (cạnh bên)','SO ⊥ (ABC) tại trọng tâm O']},'none',1350,null,'Đạt nếu O là trọng tâm đáy, SO thẳng đứng nét đứt và phân biệt đúng cạnh thấy – khuất.','Hoàn thành hình biểu diễn của hình chóp tam giác đều S A B C.')
  ]
 };
}

/** H8-30 – Vẽ hình chóp tứ giác đều S.ABCD (tọa độ 3D chiếu xuống SVG 2D). */
export function createH830RegularSquarePyramidLesson({halfSide3=115,H3=225}={}){
 if(!(halfSide3>0&&H3>0))throw new Error('H8-30: Cạnh đáy và chiều cao 3D phải dương.');
 const L=halfSide3;
 // Đáy hình vuông trên mặt phẳng Z = 0: A sau-trái, B trước-trái, C trước-phải, D sau-phải
 const A3=[-L,L,0],B3=[-L,-L,0],C3=[L,-L,0],D3=[L,L,0];
 const O3=[0,0,0],S3=[0,0,H3],I3=[0,0,H3*0.25];

 const visBase=isFaceVisible3(A3,B3,C3,I3);
 const visSAB=isFaceVisible3(S3,A3,B3,I3);
 const visSBC=isFaceVisible3(S3,B3,C3,I3);
 const visSCD=isFaceVisible3(S3,C3,D3,I3);
 const visSDA=isFaceVisible3(S3,D3,A3,I3);
 const hidden={
  AB:isEdgeHidden3(visBase,visSAB),
  BC:isEdgeHidden3(visBase,visSBC),
  CD:isEdgeHidden3(visBase,visSCD),
  DA:isEdgeHidden3(visBase,visSDA),
  SA:isEdgeHidden3(visSAB,visSDA),
  SB:isEdgeHidden3(visSAB,visSBC),
  SC:isEdgeHidden3(visSBC,visSCD),
  SD:isEdgeHidden3(visSCD,visSDA),
  AC:true,BD:true,SO:true
 };

 const orig=[470,378];
 const proj=p=>project3DTo2D(p,orig,PROJ_OPTS);
 const A=proj(A3),B=proj(B3),C=proj(C3),D=proj(D3),O=proj(O3),S=proj(S3);

 const side=dist3(A3,B3);
 const squareBase3D=[dist3(B3,C3),dist3(C3,D3),dist3(D3,A3)].every(d=>Math.abs(d-side)<1e-6)&&Math.abs(dot3(sub3(B3,A3),sub3(D3,A3)))<1e-6;
 const lat=dist3(S3,A3);
 const lateralEqual3D=[dist3(S3,B3),dist3(S3,C3),dist3(S3,D3)].every(d=>Math.abs(d-lat)<1e-6);
 const heightPerp3D=Math.abs(dot3(sub3(S3,O3),sub3(B3,A3)))<1e-6&&Math.abs(dot3(sub3(S3,O3),sub3(D3,A3)))<1e-6;
 const visOk=hidden.AB===true&&hidden.DA===true&&hidden.SA===true&&hidden.BC===false&&hidden.CD===false&&hidden.SB===false&&hidden.SC===false&&hidden.SD===false;
 const proof={
  baseSideCm:side/SVG_UNITS_PER_CM,lateralEdgeCm:lat/SVG_UNITS_PER_CM,heightCm:H3/SVG_UNITS_PER_CM,
  squareBase3D,lateralEqual3D,heightPerp3D,visOk,hidden,
  verified:squareBase3D&&lateralEqual3D&&heightPerp3D&&visOk
 };
 const checkItems=[
  'Trong không gian 3D: Đáy ABCD là hình vuông (biểu diễn phẳng thành hình bình hành ABCD); tâm O là giao điểm hai đường chéo AC, BD.',
  'Đường cao SO vuông góc với đáy tại O; bốn cạnh bên bằng nhau SA = SB = SC = SD.',
  'Quy ước thấy – khuất: AB, AD, SA và AC, BD, SO vẽ nét đứt; BC, CD, SB, SC, SD vẽ nét liền.'
 ];
 return {
  id:'H8-30',grade:8,chapter:CH10,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ biểu diễn hình chóp tứ giác đều S.ABCD',sidebarTitle:'Vẽ hình chóp tứ giác đều S.ABCD',
  subtitle:'Vẽ đáy hình vuông thành hình bình hành ABCD, lấy giao hai đường chéo O, dựng trục đứng SO và nối bốn cạnh bên',
  problem:'Vẽ hình biểu diễn của hình chóp tứ giác đều S.ABCD trên mặt phẳng giấy với đầy đủ quy ước nét liền (cạnh thấy) và nét đứt (cạnh khuất).',
  parameters:{halfSide3,H3},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B39,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A3,B3,C3,D3,O3,S3,A,B,C,D,O,S,hidden},proof,validation:proof,
  measure:{baseSide:proof.baseSideCm,lateral:proof.lateralEdgeCm,height:proof.heightCm},
  steps:[
   step('Chấm bốn đỉnh A, B, C, D biểu diễn mặt đáy hình vuông','Trong phép chiếu xiên, mặt đáy hình vuông ABCD được biểu diễn thành hình bình hành ABCD (hai cạnh trước – phải thấy rõ, hai cạnh sau – trái khuất).','Không vẽ mặt đáy thành hình vuông phẳng đứng thẳng.',{type:'point',p:B,name:'B',dx:-20,dy:14,smoothTouch:true},'pencil',700,null,'','Trong phép chiếu xiên, hình vuông đáy A B C D được biểu diễn bằng hình bình hành A B C D.'),
   step('Đánh dấu các đỉnh C, D, A của mặt đáy','Chấm đỉnh C trước-phải, D sau-phải và A sau-trái.','Giữ AB ∥ DC và AD ∥ BC trên hình biểu diễn.',{type:'point',p:C,name:'C',dx:18,dy:16,smoothTouch:true},'pencil',600,null,'','Em chấm đỉnh C và đỉnh D.'),
   step('Đánh dấu đỉnh D và đỉnh A','Chấm đỉnh D bên phải và đỉnh A phía sau bên trái.','Chuẩn bị kẻ hai cạnh đáy thấy và hai cạnh đáy khuất.',{type:'point',p:D,name:'D',dx:20,dy:0,smoothTouch:true},'pencil',600,null,'','Đánh dấu đỉnh D và đỉnh A.'),
   step('Chấm đỉnh A phía trong bên trái','Ghi nhãn đỉnh A (đỉnh khuất phía sau bên trái).','Các cạnh xuất phát từ A nằm khuất phía sau sẽ vẽ bằng nét đứt.',{type:'point',p:A,name:'A',dx:-18,dy:-8,smoothTouch:true},'pencil',600,null,'','Chấm đỉnh khuất A ở phía sau bên trái.'),
   step('Kẻ hai cạnh đáy nhìn thấy BC và CD bằng nét liền','Kẻ cạnh đáy phía trước BC bằng nét liền.','BC nằm ngay mặt trước nên nhìn thấy toàn bộ.',{type:'line',a:B,b:C,rulerSpan:[B,C],hidden:hidden.BC},'ruler',950,null,'','Em kẻ cạnh đáy phía trước B C bằng nét liền.'),
   step('Kẻ cạnh đáy bên phải CD bằng nét liền','Đặt thước nối C với D bằng nét liền.','CD thuộc mặt bên phải nhìn thấy.',{type:'line',a:C,b:D,rulerSpan:[C,D],hidden:hidden.CD},'ruler',950,null,'','Em kẻ tiếp cạnh đáy bên phải C D bằng nét liền.'),
   step('Kẻ hai cạnh đáy khuất AB và AD bằng nét đứt','Cạnh AB ở phía trái sau bị các mặt trước che khuất nên vẽ bằng nét đứt.','Luôn phân biệt rõ nét đứt cho cạnh khuất.',{type:'line',a:A,b:B,rulerSpan:[A,B],hidden:hidden.AB},'ruler',950,null,'','Cạnh đáy A B bị che khuất nên em vẽ bằng nét đứt.'),
   step('Kẻ cạnh đáy khuất AD bằng nét đứt','Đặt thước nối A với D ở phía sau bằng nét đứt.','Hình bình hành ABCD biểu diễn hình vuông đáy trong không gian.',{type:'line',a:D,b:A,rulerSpan:[D,A],hidden:hidden.DA},'ruler',950,null,'','Kẻ tiếp cạnh đáy phía sau A D bằng nét đứt.'),
   step('Kẻ hai đường chéo nét đứt AC và BD tìm tâm đáy O','Kẻ đường chéo AC bằng nét đứt.','Giao điểm hai đường chéo của hình vuông đáy là chân đường cao O.',{type:'line',a:A,b:C,rulerSpan:[A,C],hidden:true,aux:true},'ruler',900,null,'','Em kẻ hai đường chéo nét đứt A C và B D của mặt đáy.'),
   step('Kẻ đường chéo BD cắt AC tại tâm O','Kẻ tiếp đường chéo BD bằng nét đứt cắt AC tại đúng tâm O.','O cách đều bốn đỉnh A, B, C, D trong không gian 3D.',{type:'line',a:B,b:D,rulerSpan:[B,D],hidden:true,aux:true,focusPoints:[O]},'ruler',900,null,'','Hai đường chéo cắt nhau tại tâm O của mặt đáy.'),
   step('Chấm tâm đáy O và dựng đường cao thẳng đứng SO nét đứt','Chấm tâm O rồi dựng thẳng đứng đoạn SO bằng nét đứt xác định đỉnh chóp S.','Trục SO phải thẳng đứng vuông góc với mặt phẳng ngang.',{type:'point',p:O,name:'O',dx:8,dy:22,aux:true,smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Em chấm tâm O của đáy.'),
   step('Kẻ đường cao thẳng đứng SO và chấm đỉnh chóp S','Dùng ê-ke/thước dựng đoạn thẳng đứng SO bằng nét đứt.','SO nằm bên trong hình chóp nên luôn vẽ nét đứt.',{type:'line',a:O,b:S,rulerSpan:[O,S],hidden:true,color:'#c95b2b',focusPoints:[O,S]},'setsquare',1150,{kind:'setsquare',at:O,along:[160,0],side:-1},'','Từ tâm O, em dựng thẳng đứng đường cao S O bằng nét đứt lên đỉnh S.'),
   step('Chấm đỉnh chóp S và nối cạnh bên khuất SA bằng nét đứt','Chấm đỉnh S phía trên rồi chuẩn bị nối bốn cạnh bên.','Riêng cạnh bên SA nằm khuất phía sau nên phải vẽ nét đứt!',{type:'point',p:S,name:'S',dx:0,dy:-16,smoothTouch:true,focusPoints:[S]},'pencil',750,null,'','Em chấm đỉnh chóp S.'),
   step('Kẻ cạnh bên khuất SA bằng nét đứt','Đặt thước nối S với đỉnh khuất A bằng nét đứt.','Cả hai mặt SAB và SAD đều khuất nên giao tuyến SA của chúng là cạnh khuất.',{type:'line',a:S,b:A,rulerSpan:[S,A],hidden:hidden.SA},'ruler',1000,null,'','Cạnh bên S A nằm ở phía sau bị che khuất nên em kẻ bằng nét đứt.'),
   step('Nối ba cạnh bên nhìn thấy SB, SC, SD bằng nét liền','Đặt thước nối S với đỉnh B bằng nét liền.','Ba cạnh SB, SC, SD thuộc các mặt nhìn thấy phía trước và bên phải.',{type:'line',a:S,b:B,rulerSpan:[S,B],result:true,hidden:hidden.SB},'ruler',950,null,'','Em nối cạnh bên nhìn thấy S B bằng nét liền.'),
   step('Nối cạnh bên nhìn thấy SC','Đặt thước nối S với C bằng nét liền.','SC nằm ngay chính diện phía trước.',{type:'line',a:S,b:C,rulerSpan:[S,C],result:true,hidden:hidden.SC},'ruler',950,null,'','Em nối cạnh bên S C bằng nét liền.'),
   step('Nối cạnh bên nhìn thấy SD hoàn thành S.ABCD','Đặt thước nối S với D bằng nét liền.','Bốn mặt bên là bốn tam giác cân bằng nhau.',{type:'line',a:S,b:D,rulerSpan:[S,D],result:true,hidden:hidden.SD},'ruler',950,null,'','Em nối cạnh bên S D hoàn thiện hình chóp tứ giác đều S A B C D.'),
   step('Kiểm tra mô hình 3D và kết luận','S.ABCD có đáy ABCD là hình vuông, bốn cạnh bên SA = SB = SC = SD, đường cao SO ⊥ (ABCD) tại giao điểm hai đường chéo O.','Nhớ quy tắc 3 cạnh khuất xuất phát từ đỉnh A phía sau: AB, AD và SA đều vẽ nét đứt!',{type:'finishSummary',highlightSegments:[{a:S,b:O}],conclusion:'Hình chóp tứ giác đều S.ABCD · Đáy hình vuông, 4 cạnh bên bằng nhau',items:['Đáy ABCD: hình vuông','SA = SB = SC = SD','AB, AD, SA, SO: nét đứt']},'none',1350,null,'Đạt nếu O là giao hai đường chéo đáy, SO thẳng đứng và AB, AD, SA vẽ nét đứt.','Hoàn thành hình biểu diễn chuẩn xác của hình chóp tứ giác đều S A B C D.')
  ]
 };
}

/** H8-31 – Vẽ và phân biệt các yếu tố của hình chóp tứ giác đều (mặt đáy, cạnh đáy, cạnh bên, chiều cao SO, trung đoạn SM). */
export function createH831PyramidElementsLesson({halfSide3=115,H3=225}={}){
 if(!(halfSide3>0&&H3>0))throw new Error('H8-31: Kích thước hình chóp phải dương.');
 const L=halfSide3;
 const A3=[-L,L,0],B3=[-L,-L,0],C3=[L,-L,0],D3=[L,L,0];
 const O3=[0,0,0],S3=[0,0,H3];
 // Chọn M là trung điểm cạnh bên phải CD (thuộc mặt thấy SCD nên trung đoạn SM thấy rõ toàn bộ!)
 const M3=scale3(add3(C3,D3),0.5); // [L, 0, 0]

 const orig=[465,378];
 const proj=p=>project3DTo2D(p,orig,PROJ_OPTS);
 const A=proj(A3),B=proj(B3),C=proj(C3),D=proj(D3),O=proj(O3),S=proj(S3),M=proj(M3);

 const side3=dist3(C3,D3),lat3=dist3(S3,C3),so3=dist3(S3,O3),om3=dist3(O3,M3),sm3=dist3(S3,M3);
 const heightPerp=Math.abs(dot3(sub3(S3,O3),sub3(D3,C3)))<1e-6;
 const slantPerpEdge=Math.abs(dot3(sub3(S3,M3),sub3(D3,C3)))<1e-6;
 const pythSlant=Math.abs(so3*so3+om3*om3-sm3*sm3)<1e-6;
 const slantDiffersLateral=Math.abs(lat3-sm3)>1;
 const proof={
  baseSideCm:side3/SVG_UNITS_PER_CM,lateralCm:lat3/SVG_UNITS_PER_CM,
  heightCm:so3/SVG_UNITS_PER_CM,apothemBaseCm:om3/SVG_UNITS_PER_CM,slantHeightCm:sm3/SVG_UNITS_PER_CM,
  heightPerp,slantPerpEdge,pythSlant,slantDiffersLateral,
  verified:heightPerp&&slantPerpEdge&&pythSlant&&slantDiffersLateral
 };
 const checkItems=[
  `Chiều cao SO = ${proof.heightCm.toFixed(2)} cm hạ từ đỉnh S vuông góc với mặt đáy tại tâm O.`,
  `Trung đoạn SM = ${proof.slantHeightCm.toFixed(2)} cm hạ từ đỉnh S vuông góc với cạnh đáy CD tại trung điểm M (SM² = SO² + OM²).`,
  `Phân biệt rõ: Chiều cao SO (${proof.heightCm.toFixed(2)} cm) < Trung đoạn SM (${proof.slantHeightCm.toFixed(2)} cm) < Cạnh bên SC (${proof.lateralCm.toFixed(2)} cm).`
 ];
 return {
  id:'H8-31',grade:8,chapter:CH10,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ và ký hiệu chiều cao, trung đoạn, cạnh đáy, cạnh bên của hình chóp đều',sidebarTitle:'Chiều cao & trung đoạn hình chóp đều',
  subtitle:'Làm nổi bật và phân biệt rõ mặt đáy ABCD, mặt bên SCD, chiều cao SO ⊥ (ABCD), trung đoạn SM ⊥ CD và cạnh bên SC',
  problem:'Trên hình chóp tứ giác đều S.ABCD, hãy dựng và ký hiệu rõ các yếu tố: mặt đáy, cạnh đáy, cạnh bên, chiều cao SO và trung đoạn SM; kiểm tra hệ thức vuông góc giữa SO, OM và SM.',
  parameters:{halfSide3,H3},tools:['Thước thẳng','Ê-ke','Compa','Bút chì'],source:SRC_B39,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A3,B3,C3,D3,O3,S3,M3,A,B,C,D,O,S,M},proof,validation:proof,
  measure:{height:proof.heightCm,slantHeight:proof.slantHeightCm,lateral:proof.lateralCm,baseSide:proof.baseSideCm},
  steps:[
   step('Vẽ và tô nhẹ mặt đáy hình vuông ABCD','Em biểu diễn mặt đáy hình vuông ABCD và tô màu nhẹ để nhận diện rõ mặt đáy của hình chóp tứ giác đều.','Mặt đáy ABCD có 4 cạnh đáy bằng nhau: AB = BC = CD = DA.',{type:'polygonFill',points:[A,B,C,D],fill:'#3b82f6',opacity:.1,stroke:'none',strokeWidth:0},'ruler',900,null,'','Em biểu diễn mặt đáy hình vuông A B C D của hình chóp tứ giác đều.'),
   step('Kẻ hai cạnh đáy nhìn thấy BC, CD và hai cạnh đáy khuất AB, AD','Kẻ nét liền cho hai cạnh đáy thấy BC, CD.','Cạnh đáy là cạnh của hình vuông mặt đáy.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',850,null,'','Em kẻ hai cạnh đáy nhìn thấy B C và C D bằng nét liền.'),
   step('Kẻ cạnh đáy thấy CD và các cạnh đáy khuất','Kẻ tiếp cạnh đáy CD bằng nét liền.','Tiếp tục kẻ nét đứt cho AB và AD.',{type:'line',a:C,b:D,rulerSpan:[C,D]},'ruler',800,null,'','Kẻ cạnh đáy C D.'),
   step('Kẻ hai cạnh đáy khuất AB và AD bằng nét đứt','Kẻ AB và AD bằng nét đứt cùng tên bốn đỉnh đáy A, B, C, D.','AB và AD bị che khuất phía sau.',{type:'line',a:A,b:B,rulerSpan:[A,B],hidden:true},'ruler',750,null,'','Kẻ hai cạnh đáy khuất A B và A D bằng nét đứt.'),
   step('Hoàn tất cạnh đáy khuất AD và gắn nhãn A, B, C, D','Kẻ đoạn nét đứt AD.','Tiếp theo xác định tâm đáy O.',{type:'line',a:D,b:A,rulerSpan:[D,A],hidden:true},'ruler',750,null,'','Hoàn tất bốn cạnh của mặt đáy.'),
   step('Gắn nhãn các đỉnh đáy và xác định giao hai đường chéo O','Kẻ hai đường chéo nét đứt AC, BD cắt nhau tại tâm O của mặt đáy.','Tâm O là chân đường cao của hình chóp tứ giác đều.',{type:'line',a:A,b:C,rulerSpan:[A,C],hidden:true,aux:true},'ruler',800,null,'','Kẻ hai đường chéo nét đứt A C và B D tìm tâm O của đáy.'),
   step('Kẻ đường chéo BD và chấm tâm đáy O','Kẻ đường chéo nét đứt BD cắt AC tại O.','O cách đều 4 đỉnh đáy và 4 cạnh đáy.',{type:'line',a:B,b:D,rulerSpan:[B,D],hidden:true,aux:true,focusPoints:[O]},'ruler',800,null,'','Xác định giao điểm O của hai đường chéo đáy.'),
   step('Ghi nhãn các đỉnh B, C, D, A và tâm O','Đánh dấu rõ tên các đỉnh mặt đáy và tâm O.','Chuẩn bị dựng chiều cao SO.',{type:'point',p:B,name:'B',dx:-20,dy:14,smoothTouch:true},'pencil',550,null,'','Ghi tên các đỉnh mặt đáy và tâm O.'),
   step('Ghi nhãn C, D, A, O','Đánh dấu đỉnh C, D, A, O.','Chấm C trước-phải.',{type:'point',p:C,name:'C',dx:16,dy:18,smoothTouch:true},'pencil',500,null,'','Đánh dấu đỉnh C.'),
   step('Ghi nhãn D, A và tâm O','Đánh dấu đỉnh D bên phải.','Tiếp tục A và O.',{type:'point',p:D,name:'D',dx:20,dy:-2,smoothTouch:true},'pencil',500,null,'','Đánh dấu đỉnh D.'),
   step('Ghi nhãn đỉnh A phía sau bên trái','Đánh dấu đỉnh khuất A ở phía sau bên trái.','Tiếp tục chấm tâm O.',{type:'point',p:A,name:'A',dx:-18,dy:-8,smoothTouch:true},'pencil',500,null,'','Đánh dấu đỉnh A.'),
   step('Ghi nhãn tâm O của mặt đáy','Đánh dấu tâm O của mặt đáy.','Bây giờ dựng chiều cao SO.',{type:'point',p:O,name:'O',dx:-14,dy:20,smoothTouch:true,focusPoints:[O]},'pencil',550,null,'','Đánh dấu tâm O của mặt đáy.'),
   step('Dựng CHIỀU CAO SO thẳng đứng vuông góc với mặt đáy','Từ tâm O, dựng đoạn thẳng đứng SO bằng nét đứt màu cam: SO chính là CHIỀU CAO của hình chóp.','Chiều cao SO đi từ đỉnh S xuống TÂM ĐÁY O, không phải xuống cạnh đáy!',{type:'line',a:O,b:S,rulerSpan:[O,S],hidden:true,color:'#c95b2b',width:3,lineLabel:{p:[O[0]-8,O[1]-105],dx:-28,dy:0,text:'h = SO'},focusPoints:[O,S]},'setsquare',1250,{kind:'setsquare',at:O,along:[150,0],side:-1},'','Từ tâm O, em dựng đoạn thẳng đứng S O bằng nét đứt: đó là chiều cao của hình chóp.'),
   step('Chấm đỉnh S và nối bốn CẠNH BÊN SA, SB, SC, SD','Chấm đỉnh S rồi nối SA (nét đứt) và SB, SC, SD (nét liền).','SA, SB, SC, SD là bốn cạnh bên bằng nhau của hình chóp.',{type:'point',p:S,name:'S',dx:0,dy:-16,smoothTouch:true,focusPoints:[S]},'pencil',700,null,'','Em chấm đỉnh S và nối các cạnh bên.'),
   step('Kẻ cạnh bên khuất SA và ba cạnh bên thấy SB, SC, SD','Kẻ SA bằng nét đứt.','Tiếp tục kẻ SB, SC, SD nét liền.',{type:'line',a:S,b:A,rulerSpan:[S,A],hidden:true},'ruler',750,null,'','Kẻ cạnh bên khuất S A bằng nét đứt.'),
   step('Kẻ cạnh bên thấy SB','Nối S với B bằng nét liền.','SB là cạnh bên.',{type:'line',a:S,b:B,rulerSpan:[S,B]},'ruler',750,null,'','Nối cạnh bên S B.'),
   step('Kẻ cạnh bên thấy SC và SD','Nối S với C bằng nét liền.','SC là cạnh bên của mặt SCD.',{type:'line',a:S,b:C,rulerSpan:[S,C]},'ruler',750,null,'','Nối cạnh bên S C.'),
   step('Kẻ cạnh bên thấy SD và tô nhẹ mặt bên SCD','Nối S với D hoàn thành mặt bên tam giác cân SCD.','Ta sẽ dựng trung đoạn trên mặt bên nhìn thấy SCD.',{type:'line',a:S,b:D,rulerSpan:[S,D]},'ruler',800,null,'','Nối cạnh bên S D.'),
   step('Làm nổi bật mặt bên tam giác cân SCD','Tô màu nhẹ miền tam giác cân SCD ở phía bên phải.','Đường cao của mặt bên tam giác cân SCD hạ từ đỉnh S chính là TRUNG ĐOẠN!',{type:'polygonFill',points:[S,C,D],fill:'#10a683',opacity:.13},'none',900,null,'','Mặt bên S C D là một tam giác cân tại đỉnh S.'),
   ...constructMidpointWithCompass({A:C,B:D,nameA:'C',nameB:'D',midName:'M',pName:'P1',qName:'Q1',radiusFactor:0.62,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ đoạn OM nét đứt nối tâm đáy với trung điểm M','Nối O với M bằng nét đứt: tam giác SOM vuông tại O!','Trong ΔSOM vuông tại O: SM là cạnh huyền, SO và OM là hai cạnh góc vuông.',{type:'line',a:O,b:M,rulerSpan:[O,M],hidden:true,aux:true,focusPoints:[O,M]},'ruler',950,null,'','Nối đoạn O M bằng nét đứt trên mặt đáy, tạo thành tam giác vuông S O M vuông tại O.'),
   step('Kẻ TRUNG ĐOẠN SM vuông góc với cạnh đáy CD tại M','Đặt thước nối đỉnh S xuống trung điểm M bằng nét liền nổi bật: SM là TRUNG ĐOẠN của hình chóp đều!','Tuyệt đối không nhầm trung đoạn SM (vuông góc cạnh đáy, dùng tính diện tích xung quanh) với chiều cao SO (vuông góc mặt đáy, dùng tính thể tích) hay cạnh bên SC!',{type:'line',a:S,b:M,rulerSpan:[S,M],result:true,lineLabel:{p:[(S[0]+M[0])/2,(S[1]+M[1])/2],dx:28,dy:-4,text:'d = SM'},focusPoints:[S,M]},'ruler',1300,null,'','Em nối đỉnh S với trung điểm M: đoạn thẳng S M vuông góc với cạnh đáy C D được gọi là trung đoạn của hình chóp đều.'),
   step('Đánh dấu CM = MD và vuông góc tại O, tại M','Đánh dấu CM = MD trên cạnh đáy CD và góc vuông tại M (SM ⊥ CD).','SM dùng trong công thức S_xq = p · d; còn SO dùng trong công thức V = 1/3 · S_đáy · h.',{type:'ticks',pairs:[{a:C,b:M,count:1},{a:M,b:D,count:1}],count:1,focusPoints:[M]},'pencil',950,null,'','Em đánh dấu trung điểm M chia đôi cạnh đáy C D.'),
   step('Đối chiếu ba yếu tố và kết luận',`Đã phân biệt rõ: Chiều cao SO = ${proof.heightCm.toFixed(2)} cm ⊥ (ABCD), Trung đoạn SM = ${proof.slantHeightCm.toFixed(2)} cm ⊥ CD (với SO² + OM² = SM²), Cạnh bên SC = ${proof.lateralCm.toFixed(2)} cm.`,'Ghi nhớ: Tính diện tích xung quanh dùng TRUNG ĐOẠN SM; tính thể tích dùng CHIỀU CAO SO!',{type:'finishSummary',highlightSegments:[{a:S,b:O},{a:S,b:M}],conclusion:'Chiều cao SO ⊥ (ABCD) · Trung đoạn SM ⊥ CD · SO² + OM² = SM²',items:['Chiều cao h = SO ⊥ đáy','Trung đoạn d = SM ⊥ CD','Cạnh bên SC > SM > SO']},'none',1400,null,'Đạt nếu phân biệt rõ SO (chiều cao), SM (trung đoạn), SC (cạnh bên) và SO² + OM² = SM².','Hoàn thành bài phân biệt chiều cao S O, trung đoạn S M, cạnh bên và cạnh đáy của hình chóp tứ giác đều.')
  ]
 };
}

export function createBatch8Lessons(){
 return [
  createH829RegularTriangularPyramidLesson(),
  createH830RegularSquarePyramidLesson(),
  createH831PyramidElementsLesson()
 ];
}
