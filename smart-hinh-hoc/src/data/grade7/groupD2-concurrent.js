import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 unitVector,
 projectToLine,
 perpendicularFrame,
 lineIntersection,
 circleIntersections,
 selectBisectorIntersection,
 angleBetweenRaysDeg,
 triangleCentroid,
 triangleIncenter,
 triangleCircumcenter,
 triangleOrthocenter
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

const CH9='Chương IX · Quan hệ giữa các yếu tố trong tam giác';
const SRC_B34='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 34: Sự đồng quy của ba đường trung tuyến, ba đường phân giác trong một tam giác';
const SRC_B35='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 35: Sự đồng quy của ba đường trung trực, ba đường cao trong một tam giác';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 7 KNTT, không phải phần trích nguyên văn SGK.';

/** H7-27 – Dựng một đường trung tuyến của tam giác. */
export function createH727MedianLesson(){
 const A=[420,165],B=[250,435],C=[690,435];
 const M=lerp(B,C,.5);
 const bm=dist(B,M),mc=dist(M,C);
 const proof={bm,mc,equalHalves:Math.abs(bm-mc)<1e-6,mOnBC:dist(M,projectToLine(M,B,C))<1e-6,verified:Math.abs(bm-mc)<1e-6};
 const checkItems=['M là trung điểm của cạnh BC (BM = MC).','Đoạn thẳng AM nối đỉnh A với trung điểm M của cạnh đối diện BC.','AM là đường trung tuyến xuất phát từ đỉnh A của tam giác ABC.'];
 return {
  id:'H7-27',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ một đường trung tuyến của tam giác',sidebarTitle:'Vẽ đường trung tuyến',
  subtitle:'Dựng trung điểm M của cạnh đối diện BC bằng compa rồi dùng thước nối đỉnh A với M',
  problem:'Cho tam giác ABC. Hãy dùng compa dựng trung điểm M của cạnh BC và dùng thước thẳng dựng đường trung tuyến AM.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,M},proof,measure:{bm:bm/SVG_UNITS_PER_CM,mc:mc/SVG_UNITS_PER_CM},
  steps:[
   step('Vẽ tam giác ABC','Em dựng ba đỉnh A, B, C và kẻ cạnh đáy BC.','Xác định rõ cạnh đối diện với đỉnh A là cạnh BC.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',1050,null,'','Em kẻ cạnh đáy B C của tam giác A B C.'),
   step('Kẻ cạnh AB và AC','Em nối A với B và A với C để hoàn thiện tam giác ABC.','Giữ ba đỉnh A, B, C rõ ràng.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1000,null,'','Em nối cạnh A B.'),
   step('Hoàn thiện cạnh AC','Em nối A với C khép kín tam giác ABC.','Chuẩn bị đo cạnh BC tìm trung điểm M.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',1000,null,'','Em nối cạnh A C khép kín tam giác A B C.'),
   step('Đặt tên các đỉnh A, B, C','Em ghi rõ tên ba đỉnh A, B, C.','Đỉnh xuất phát đường trung tuyến là A.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',600,null,'','Ghi tên đỉnh A.'),
   step('Đặt tên đỉnh B và C','Ghi tên hai đầu mút B, C của cạnh đáy.','Trung điểm M nằm chính giữa B và C.',{type:'point',p:B,name:'B',dx:-20,dy:14},'pencil',550,null,'','Ghi tên đỉnh B.'),
   step('Đặt tên đỉnh C','Ghi tên đỉnh C.','Dùng compa và thước thẳng dựng trung điểm M của cạnh BC.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',550,null,'','Ghi tên đỉnh C.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'M',pName:'P',qName:'Q',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:true,tickCount:1,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đặt thước qua A và M rồi kẻ trung tuyến AM','Em đặt mép thước đi qua đỉnh A và trung điểm M, sau đó kẻ đoạn thẳng AM.','Đường trung tuyến đi qua đỉnh và trung điểm cạnh đối diện, không nhầm với đường cao.',{type:'line',a:A,b:M,rulerSpan:[A,M],result:true,focusPoints:[A,M]},'ruler',1400,null,'','Em đặt thước đi qua A và M rồi kẻ đường trung tuyến A M.'),
   step('Kiểm tra và kết luận','Đoạn thẳng AM nối đỉnh A với trung điểm M của cạnh BC (BM = MC) là đường trung tuyến của tam giác ABC.','Mỗi tam giác có ba đường trung tuyến ứng với ba đỉnh.',{type:'finishSummary',vertex:M,highlightSegments:[{a:A,b:M}],conclusion:'AM là đường trung tuyến của ΔABC (BM = MC)',items:['M thuộc BC','BM = MC','AM nối đỉnh A với M']},'none',1300,null,'Đạt nếu BM = MC và AM nối A với M.','Đoạn thẳng A M nối đỉnh A với trung điểm M của cạnh B C là đường trung tuyến của tam giác A B C.')
  ]
 };
}

/** H7-28 – Dựng ba đường trung tuyến và trọng tâm G (kiểm chứng đồng quy & tỉ số 2:1). */
export function createH728CentroidLesson(){
 const A=[425,155],B=[250,435],C=[695,435];
 const M=lerp(B,C,.5),N=lerp(A,C,.5),P=lerp(A,B,.5);
 const G=triangleCentroid(A,B,C);
 const G12=lineIntersection(A,M,B,N),G23=lineIntersection(B,N,C,P);
 const concurrent=dist(G,G12)<1e-6&&dist(G,G23)<1e-6;
 const rA=dist(A,G)/dist(G,M),rB=dist(B,G)/dist(G,N),rC=dist(C,G)/dist(G,P);
 const ratio2to1=Math.abs(rA-2)<1e-6&&Math.abs(rB-2)<1e-6&&Math.abs(rC-2)<1e-6;
 const proof={concurrent,rA,rB,rC,ratio2to1,verified:concurrent&&ratio2to1};
 const checkItems=['Ba đường trung tuyến AM, BN, CP đồng quy tại duy nhất một điểm G (trọng tâm).','Tỉ số độ dài: AG / GM = BG / GN = CG / GP = 2 (AG = 2/3 AM).','Trọng tâm G luôn nằm bên trong tam giác.'];
 return {
  id:'H7-28',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ ba đường trung tuyến và xác định trọng tâm',sidebarTitle:'Ba đường trung tuyến và trọng tâm',
  subtitle:'Lần lượt dựng ba trung điểm M, N, P bằng compa, kẻ AM, BN, CP và kiểm chứng tỉ số AG : GM = 2 : 1',
  problem:'Cho tam giác ABC. Hãy dùng compa dựng ba trung điểm M, N, P, dựng ba đường trung tuyến AM, BN, CP, xác định trọng tâm G và kiểm tra tỉ số AG : GM.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,M,N,P,G},proof,measure:{rA,rB,rC},
  steps:[
   step('Dựng tam giác ABC','Em dựng tam giác ABC với ba đỉnh A, B, C.','Chuẩn bị tìm trung điểm từng cạnh.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',900,null,'','Em dựng tam giác A B C.'),
   step('Hoàn thiện cạnh AB và AC','Kẻ tiếp hai cạnh AB và AC.','Đặt tên các đỉnh rõ ràng.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',850,null,'','Kẻ cạnh A B.'),
   step('Khép kín tam giác ABC','Kẻ cạnh AC khép kín tam giác.','Bắt đầu lấy lần lượt ba trung điểm M, N, P.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',850,null,'','Kẻ cạnh A C.'),
   step('Ghi tên ba đỉnh A, B, C','Ghi tên A, B, C ở ba đỉnh tam giác.','Chấm nhỏ rõ ràng.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',550,null,'','Em ghi tên đỉnh A của tam giác.'),
   step('Ghi tên B và C','Ghi tên đỉnh B và C ở đáy.','Sẵn sàng xác định trung điểm M của BC.',{type:'point',p:B,name:'B',dx:-20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh B ở góc dưới bên trái.'),
   step('Ghi tên đỉnh C','Ghi tên đỉnh C.','Dùng compa dựng trung điểm M của BC.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh C ở góc dưới bên phải.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'M',pName:'U1',qName:'V1',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ đường trung tuyến thứ nhất AM','Đặt thước qua A và M rồi kẻ đường trung tuyến AM.','Kẻ thẳng từ đỉnh A tới trung điểm M.',{type:'line',a:A,b:M,rulerSpan:[A,M],result:true},'ruler',1250,null,'','Em kẻ đường trung tuyến thứ nhất A M.'),
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'U2',qName:'V2',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ đường trung tuyến thứ hai BN','Đặt thước qua B và N rồi kẻ đường trung tuyến BN.','Quan sát giao điểm của BN với AM.',{type:'line',a:B,b:N,rulerSpan:[B,N],result:true},'ruler',1250,null,'','Em kẻ đường trung tuyến thứ hai B N.'),
   ...constructMidpointWithCompass({A,B,nameA:'A',nameB:'B',midName:'P',pName:'U3',qName:'V3',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ đường trung tuyến thứ ba CP','Đặt thước qua C và P rồi kẻ đường trung tuyến CP: đường này đi qua đúng giao điểm của AM và BN!','Nếu CP không đi qua giao điểm của AM và BN thì trung điểm đã dựng bị lệch.',{type:'line',a:C,b:P,rulerSpan:[C,P],result:true,focusPoints:[G]},'ruler',1300,null,'','Em kẻ đường trung tuyến thứ ba C P đi qua đúng giao điểm của hai đường trung tuyến trước.'),
   step('Đánh dấu trọng tâm G','Em chấm điểm đồng quy của ba đường trung tuyến và gọi là G.','G gọi là trọng tâm của tam giác ABC.',{type:'point',p:G,name:'G',dx:18,dy:-14,smoothTouch:true,focusPoints:[G]},'pencil',1000,null,'','Em chấm điểm đồng quy của ba đường trung tuyến và gọi là trọng tâm G.'),
   step('Kiểm tra và kết luận','Ba đường trung tuyến AM, BN, CP đồng quy tại trọng tâm G với tỉ số AG : GM = BG : GN = CG : GP = 2 : 1.','Trọng tâm cách mỗi đỉnh một khoảng bằng 2/3 độ dài đường trung tuyến đi qua đỉnh ấy.',{type:'finishSummary',vertex:G,conclusion:'Ba đường trung tuyến đồng quy tại trọng tâm G (AG : GM = 2 : 1)',items:['AM, BN, CP đồng quy tại G','AG : GM = 2 : 1','AG = 2/3 AM']},'none',1350,null,'Đạt nếu ba đường đồng quy tại G và AG/GM = 2.','Ba đường trung tuyến A M, B N và C P đồng quy tại trọng tâm G với tỉ số A G chia G M bằng hai phần một.')
  ]
 };
}

/** H7-29 – Dựng một đường phân giác của tam giác bằng thước và compa. */
export function createH729TriangleBisectorLesson(){
 const A=[420,160],B=[250,435],C=[690,435];
 const r=105,s=100;
 const angAB=angle(A,B),angAC=angle(A,C);
 const P=polar(A,r,angAB),Q=polar(A,r,angAC);
 const cuts=circleIntersections(P,s,Q,s);
 const K=selectBisectorIntersection(cuts,A,B,C);
 const D=lineIntersection(A,K,B,C);
 const a1=angleBetweenRaysDeg(A,B,D),a2=angleBetweenRaysDeg(A,D,C);
 const proof={a1,a2,equalHalves:Math.abs(a1-a2)<1e-4,dOnBC:dist(D,projectToLine(D,B,C))<1e-5,verified:Math.abs(a1-a2)<1e-4&&dist(D,projectToLine(D,B,C))<1e-5};
 const checkItems=['Cung tâm A cắt AB tại P, AC tại Q (AP = AQ).','Hai cung cùng bán kính tâm P và Q cắt nhau tại K trong góc A.','Đường phân giác AD cắt BC tại D và chia ∠BAC thành hai góc bằng nhau (∠BAD = ∠CAD).'];
 return {
  id:'H7-29',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ một đường phân giác của tam giác',sidebarTitle:'Vẽ đường phân giác của tam giác',
  subtitle:'Dùng thước và compa dựng tia phân giác góc A cắt cạnh đối diện BC tại D',
  problem:'Cho tam giác ABC. Dùng thước thẳng và compa dựng đường phân giác AD của tam giác ABC (D thuộc BC).',
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,P,Q,K,D,r,s},proof,measure:{a1,a2},
  steps:[
   step('Dựng tam giác ABC','Em dựng tam giác ABC với đỉnh A ở phía trên.','Chọn dựng đường phân giác xuất phát từ góc A.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',900,null,'','Em dựng tam giác A B C.'),
   step('Kẻ cạnh AB và AC','Hoàn thiện hai cạnh AB và AC tạo thành góc A.','Ghi nhớ đỉnh góc A.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',850,null,'','Kẻ cạnh A B.'),
   step('Khép tam giác ABC','Kẻ cạnh AC và đặt tên ba đỉnh A, B, C.','Chuẩn bị đặt compa tại đỉnh A.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',850,null,'','Kẻ cạnh A C.'),
   step('Ghi tên đỉnh A, B, C','Ghi tên A, B, C rõ ràng.','Đỉnh A là đỉnh góc cần chia đôi.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',550,null,'','Em ghi tên đỉnh A ở phía trên.'),
   step('Ghi tên đỉnh B','Ghi tên đỉnh B.','Chuẩn bị đặt đỉnh C.',{type:'point',p:B,name:'B',dx:-20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh B ở góc dưới bên trái.'),
   step('Ghi tên đỉnh C','Ghi tên đỉnh C.','Đặt compa tại A.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh C ở góc dưới bên phải.'),
   step('Quay cung tâm A cắt AB và AC','Đặt mũi kim tại A, quay một cung tròn cắt cạnh AB tại P và cắt cạnh AC tại Q.','Giữ nguyên bán kính khi quay cắt cả hai cạnh.',{type:'arc',center:A,radius:r,start:angAC-.08,end:angAB+.08,aux:true,focusPoints:[A,P,Q]},'compass',1350,null,'','Đặt mũi kim tại A, em quay cung tròn cắt cạnh A B và A C.'),
   step('Quay cung tâm P bên trong góc A','Đặt mũi kim tại giao điểm P trên AB, mở bán kính lớn hơn nửa PQ rồi quay cung vào miền trong góc A.','Giữ nguyên bán kính này để chuyển sang Q.',{type:'arc',center:P,radius:s,start:angle(P,K)-.35,end:angle(P,K)+.35,aux:true,focusPoints:[P]},'compass',1300,{kind:'compass',center:P,radius:s,angle:angle(P,K)+.35},'','Đặt mũi kim tại giao điểm trên A B rồi quay cung vào bên trong góc A.'),
   step('Dời compa sang Q giữ nguyên bán kính','Nhấc compa chuyển mũi kim sang Q trên AC, tuyệt đối giữ nguyên độ mở.','Khẩu độ ở Q phải bằng khẩu độ ở P.',{type:'compassTransfer',from:P,to:Q,radius:s,fromAngle:angle(P,K)+.35,angle:angle(Q,K)-.35,startLift:24,badge:'Giữ nguyên bán kính',focusPoints:[Q]},'compass',1250,{kind:'compass',center:Q,radius:s,angle:angle(Q,K)-.35},'','Chuyển mũi kim sang giao điểm trên A C, giữ nguyên độ mở com pa.'),
   step('Quay cung tâm Q cắt cung tâm P','Giữ kim tại Q, quay cung cắt cung vừa dựng tạo giao điểm K bên trong góc A.','Giao điểm K nằm trên tia phân giác góc A.',{type:'arc',center:Q,radius:s,start:angle(Q,K)-.35,end:angle(Q,K)+.35,aux:true,focusPoints:[K]},'compass',1300,null,'','Quay cung cắt cung trước tạo giao điểm K bên trong góc A.'),
   step('Đặt thước qua A, K và kẻ đường phân giác AD','Em đặt thước đi qua A và giao điểm K, kẻ đoạn thẳng AD kéo dài tới cắt cạnh đối diện BC tại D.','Đường phân giác của tam giác là đoạn thẳng AD (dừng tại cạnh BC).',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true,focusPoints:[A,D]},'ruler',1350,null,'','Em đặt thước đi qua A và K, kẻ đường phân giác A D cắt cạnh B C tại D.'),
   step('Đánh dấu điểm D và hai góc bằng nhau','Em chấm giao điểm D trên BC và đánh dấu ∠BAD = ∠CAD bằng hai ký hiệu giống nhau.','Không nhầm đường phân giác với đường trung tuyến.',{type:'point',p:D,name:'D',dx:0,dy:26,smoothTouch:true,focusPoints:[D]},'pencil',900,null,'','Em chấm giao điểm D trên cạnh B C.'),
   step('Đánh dấu ∠BAD = ∠CAD','Vẽ hai cung bằng nhau cho góc BAD và góc CAD.','Hai nửa góc bằng nhau cùng kiểu gạch.',{type:'angleMark',vertex:A,radius:46,start:angAC,end:angle(A,D),tickCount:1,focusPoints:[A]},'pencil',950,null,'','Đánh dấu nửa góc thứ nhất.'),
   step('Đánh dấu nửa góc thứ hai','Vẽ cung giống hệt cho nửa góc còn lại.','Hoàn tất ký hiệu phân giác.',{type:'angleMark',vertex:A,radius:46,start:angle(A,D),end:angAB,tickCount:1,focusPoints:[A]},'pencil',950,null,'','Đánh dấu nửa góc thứ hai bằng nhau.'),
   step('Kiểm tra và kết luận',`Đoạn thẳng AD chia góc A thành hai góc bằng nhau (∠BAD = ∠CAD ≈ ${a1.toFixed(1)}°) nên AD là đường phân giác của ΔABC.`,'Điểm D không nhất thiết là trung điểm của BC.',{type:'finishSummary',vertex:D,conclusion:`AD là đường phân giác góc A (∠BAD = ∠CAD ≈ ${a1.toFixed(1)}°)`,items:[`∠BAD ≈ ${a1.toFixed(1)}°`,`∠CAD ≈ ${a2.toFixed(1)}°`,'D thuộc cạnh BC']},'none',1300,null,'Đạt nếu ∠BAD = ∠CAD và D thuộc BC.',`Đoạn thẳng A D chia góc A thành hai góc bằng nhau nên A D là đường phân giác của tam giác A B C.`)
  ]
 };
}

/** H7-30 – Dựng ba đường phân giác và giao điểm I (cách đều ba cạnh). */
export function createH730IncenterLesson(){
 const A=[420,150],B=[245,435],C=[700,435];
 const I=triangleIncenter(A,B,C);
 const D=lineIntersection(A,I,B,C),E=lineIntersection(B,I,A,C),F=lineIntersection(C,I,A,B);
 const hBC=projectToLine(I,B,C),hAC=projectToLine(I,A,C),hAB=projectToLine(I,A,B);
 const r1=dist(I,hBC),r2=dist(I,hAC),r3=dist(I,hAB);
 const equalDist=Math.abs(r1-r2)<1e-5&&Math.abs(r2-r3)<1e-5;
 const concurrent=dist(I,lineIntersection(A,D,B,E))<1e-5&&dist(I,lineIntersection(B,E,C,F))<1e-5;
 const proof={r1,r2,r3,equalDist,concurrent,verified:equalDist&&concurrent};
 const checkItems=['Ba đường phân giác AD, BE, CF đồng quy tại duy nhất một điểm I.',`Điểm I cách đều ba cạnh của tam giác: d(I, AB) = d(I, BC) = d(I, CA) ≈ ${(r1/SVG_UNITS_PER_CM).toFixed(2)} cm.`,'I là tâm đường tròn nội tiếp tam giác ABC.'];
 return {
  id:'H7-30',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ ba đường phân giác và xác định giao điểm I',sidebarTitle:'Ba đường phân giác và giao điểm',
  subtitle:'Lần lượt dựng ba đường phân giác AD, BE, CF, chấm giao điểm I và kiểm chứng I cách đều ba cạnh',
  problem:'Cho tam giác ABC. Dựng ba đường phân giác AD, BE, CF, xác định điểm đồng quy I và kiểm tra khoảng cách từ I đến ba cạnh.',
  tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B34,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,D,E,F,I,rIn:r1,hBC,hAC,hAB},proof,measure:{r1,r2,r3},
  steps:[
   step('Dựng tam giác ABC','Em vẽ tam giác ABC với ba đỉnh A, B, C.','Chuẩn bị dựng lần lượt ba đường phân giác.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',850,null,'','Em vẽ tam giác A B C.'),
   step('Kẻ cạnh AB và AC','Hoàn thiện cạnh AB và AC của tam giác.','Ghi rõ tên đỉnh A, B, C.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',800,null,'','Kẻ cạnh A B.'),
   step('Khép kín tam giác','Kẻ cạnh AC.','Đặt tên các đỉnh.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',800,null,'','Kẻ cạnh A C.'),
   step('Ghi tên A, B, C','Ghi tên A, B, C ở ba đỉnh.','Bắt đầu dựng đường phân giác góc A.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',550,null,'','Em ghi tên đỉnh A của tam giác.'),
   step('Ghi tên B','Ghi tên đỉnh B.','Chuẩn bị đỉnh C.',{type:'point',p:B,name:'B',dx:-20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh B của tam giác.'),
   step('Ghi tên C','Ghi tên đỉnh C.','Bắt đầu dựng đường phân giác thứ nhất.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh C của tam giác.'),
   step('Dựng đường phân giác thứ nhất AD (góc A)','Dùng compa và thước dựng đường phân giác góc A cắt BC tại D.','Chia đôi chính xác góc A.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true,focusPoints:[A,D]},'ruler',1250,null,'','Em dựng đường phân giác thứ nhất A D chia đôi góc A.'),
   step('Dựng đường phân giác thứ hai BE (góc B)','Dựng đường phân giác góc B cắt cạnh AC tại E.','Quan sát giao điểm của AD và BE.',{type:'line',a:B,b:E,rulerSpan:[B,E],result:true,focusPoints:[B,E]},'ruler',1250,null,'','Em dựng đường phân giác thứ hai B E chia đôi góc B.'),
   step('Dựng đường phân giác thứ ba CF (góc C)','Dựng đường phân giác góc C cắt cạnh AB tại F: đi qua đúng giao điểm của AD và BE!','Ba đường phân giác luôn đồng quy tại một điểm bên trong tam giác.',{type:'line',a:C,b:F,rulerSpan:[C,F],result:true,focusPoints:[I]},'ruler',1300,null,'','Em dựng đường phân giác thứ ba C F đi qua đúng giao điểm của hai đường trước.'),
   step('Chấm điểm đồng quy I','Em chấm giao điểm của ba đường phân giác và đặt tên là I.','I cách đều cả ba cạnh của tam giác ABC.',{type:'point',p:I,name:'I',dx:18,dy:-12,smoothTouch:true,focusPoints:[I]},'pencil',950,null,'','Em chấm điểm đồng quy của ba đường phân giác và gọi là I.'),
   step('Minh họa đường tròn tâm I tiếp xúc ba cạnh','Quay đường tròn phụ tâm I có bán kính bằng khoảng cách từ I đến BC: đường tròn tiếp xúc đều cả ba cạnh AB, BC, CA!','Chứng tỏ khoảng cách từ I đến ba cạnh bằng nhau.',{type:'circle',center:I,radius:r1,aux:true,focusPoints:[hBC,hAC,hAB]},'compass',1500,null,'','Quay đường tròn phụ tâm I tiếp xúc đều cả ba cạnh của tam giác, chứng tỏ I cách đều ba cạnh.'),
   step('Kiểm tra và kết luận','Ba đường phân giác đồng quy tại I và điểm I cách đều ba cạnh của tam giác ABC.','I luôn nằm bên trong tam giác (khác với trực tâm hay tâm ngoại tiếp).',{type:'finishSummary',vertex:I,conclusion:'Ba đường phân giác đồng quy tại I (cách đều ba cạnh)',items:['AD, BE, CF đồng quy tại I',`d(I,AB)=d(I,BC)=d(I,CA)`,`r ≈ ${(r1/SVG_UNITS_PER_CM).toFixed(2)} cm`]},'none',1350,null,'Đạt nếu ba phân giác đồng quy tại I và khoảng cách đến ba cạnh bằng nhau.','Ba đường phân giác đồng quy tại điểm I và điểm I cách đều cả ba cạnh của tam giác.')
  ]
 };
}

/** H7-31 – Dựng ba đường trung trực và giao điểm O (cách đều ba đỉnh). */
export function createH731CircumcenterLesson(){
 const A=[455,155],B=[285,430],C=[675,415];
 const O=triangleCircumcenter(A,B,C);
 const mAB=lerp(A,B,.5),mBC=lerp(B,C,.5),mCA=lerp(C,A,.5);
 const perpSpan=(m,p,q,len=150)=>{const u=unitVector(p,q),n=[-u[1],u[0]];return [[m[0]-n[0]*len,m[1]-n[1]*len],[m[0]+n[0]*len,m[1]+n[1]*len]];};
 const pbAB=perpSpan(mAB,A,B,155),pbBC=perpSpan(mBC,B,C,155),pbCA=perpSpan(mCA,C,A,155);
 const OA=dist(O,A),OB=dist(O,B),OC=dist(O,C);
 const equalRadii=Math.abs(OA-OB)<1e-5&&Math.abs(OB-OC)<1e-5;
 const concurrent=dist(O,lineIntersection(pbAB[0],pbAB[1],pbBC[0],pbBC[1]))<1e-5&&dist(O,lineIntersection(pbBC[0],pbBC[1],pbCA[0],pbCA[1]))<1e-5;
 const proof={OA,OB,OC,equalRadii,concurrent,verified:equalRadii&&concurrent};
 const checkItems=['Ba đường trung trực của AB, BC, CA đồng quy tại điểm O.',`OA = OB = OC ≈ ${(OA/SVG_UNITS_PER_CM).toFixed(2)} cm (O cách đều ba đỉnh A, B, C).`,'Đường tròn tâm O bán kính OA đi qua cả ba đỉnh A, B, C (đường tròn ngoại tiếp).'];
 return {
  id:'H7-31',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ ba đường trung trực và giao điểm cách đều ba đỉnh',sidebarTitle:'Ba đường trung trực và giao điểm',
  subtitle:'Dựng ba đường trung trực của AB, BC, CA đồng quy tại O và kiểm chứng OA = OB = OC',
  problem:'Cho tam giác nhọn ABC. Dựng ba đường trung trực của ba cạnh, xác định điểm đồng quy O và vẽ đường tròn ngoại tiếp minh họa.',
  tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_B35,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{A,B,C,O,mAB,mBC,mCA,R:OA},proof,measure:{OA,OB,OC},
  steps:[
   step('Dựng tam giác ABC','Em vẽ tam giác ABC với ba đỉnh A, B, C.','Chuẩn bị dựng lần lượt đường trung trực của từng cạnh.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',850,null,'','Em vẽ tam giác A B C.'),
   step('Kẻ cạnh AB và AC','Hoàn thiện cạnh AB và AC.','Đặt tên rõ ba đỉnh.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',800,null,'','Kẻ cạnh A B.'),
   step('Khép tam giác','Kẻ cạnh AC.','Ghi tên A, B, C.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',800,null,'','Kẻ cạnh A C.'),
   step('Ghi tên A, B, C','Ghi tên A, B, C tại ba đỉnh.','Đường trung trực đi qua trung điểm và vuông góc với cạnh.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',500,null,'','Em ghi tên đỉnh A của tam giác.'),
   step('Ghi tên B','Ghi tên đỉnh B.','Chuẩn bị đỉnh C.',{type:'point',p:B,name:'B',dx:-20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh B của tam giác.'),
   step('Ghi tên C','Ghi tên đỉnh C.','Bắt đầu dựng đường trung trực cạnh BC.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',500,null,'','Em ghi tên đỉnh C của tam giác.'),
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'M',pName:'U1',qName:'V1',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:true,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ dài đường trung trực cạnh BC','Kéo dài đường trung trực vừa dựng đi qua trung điểm M và vuông góc với BC vào miền trong tam giác.','Đường trung trực của cạnh tam giác không nhất thiết đi qua đỉnh đối diện.',{type:'line',a:pbBC[0],b:pbBC[1],rulerSpan:pbBC,result:true,focusPoints:[mBC]},'ruler',1200,null,'','Em kéo dài đường trung trực của cạnh B C vào trong tam giác.'),
   ...constructMidpointWithCompass({A,B,nameA:'A',nameB:'B',midName:'N',pName:'U2',qName:'V2',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:true,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ dài đường trung trực cạnh AB','Kéo dài đường trung trực vuông góc tại trung điểm N của cạnh AB cắt đường trung trực của BC.','Quan sát giao điểm của hai đường trung trực đầu tiên.',{type:'line',a:pbAB[0],b:pbAB[1],rulerSpan:pbAB,result:true,focusPoints:[mAB,O]},'ruler',1200,null,'','Em kéo dài đường trung trực của cạnh A B.'),
   ...constructMidpointWithCompass({A:C,B:A,nameA:'C',nameB:'A',midName:'P',pName:'U3',qName:'V3',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:true,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Kẻ dài đường trung trực cạnh CA','Kéo dài đường trung trực thứ ba vuông góc tại trung điểm P của cạnh CA: đi qua đúng giao điểm O!','Ba đường trung trực luôn đồng quy tại một điểm.',{type:'line',a:pbCA[0],b:pbCA[1],rulerSpan:pbCA,result:true,focusPoints:[mCA,O]},'ruler',1200,null,'','Em kéo dài đường trung trực thứ ba của cạnh C A đi qua đúng giao điểm O.'),
   step('Đánh dấu giao điểm O','Em chấm điểm đồng quy của ba đường trung trực và gọi là O.','O cách đều ba đỉnh A, B và C.',{type:'point',p:O,name:'O',dx:18,dy:20,smoothTouch:true,focusPoints:[O]},'pencil',950,null,'','Em chấm điểm đồng quy của ba đường trung trực và gọi là O.'),
   step('Quay đường tròn tâm O bán kính OA minh họa','Đặt mũi kim compa tại O, mở đầu chì đến A rồi quay trọn một vòng: đường tròn đi qua đúng cả A, B và C!','Điều này khẳng định OA = OB = OC.',{type:'circle',center:O,radius:OA,aux:true,focusPoints:[A,B,C]},'compass',1700,null,'','Quay đường tròn tâm O bán kính O A: đường tròn đi qua đúng cả ba đỉnh A, B và C.'),
   step('Kiểm tra và kết luận','Ba đường trung trực của ΔABC đồng quy tại O và OA = OB = OC.','Đường tròn đi qua ba đỉnh tam giác gọi là đường tròn ngoại tiếp tam giác.',{type:'finishSummary',vertex:O,conclusion:'Ba đường trung trực đồng quy tại O (OA = OB = OC)',items:['Đồng quy tại O',`OA = OB = OC`,`R ≈ ${(OA/SVG_UNITS_PER_CM).toFixed(2)} cm`]},'none',1350,null,'Đạt nếu ba đường trung trực đồng quy và OA = OB = OC.','Ba đường trung trực của tam giác A B C đồng quy tại O và O cách đều ba đỉnh A, B, C.')
  ]
 };
}

/** Helper builder for single altitude H7-32 across acute / right / obtuse triangles. */
function buildSingleAltitudeVariant(kind){
 const cfg={
  acute:{label:'Tam giác nhọn',A:[425,165],B:[255,425],C:[685,425],note:'Chân đường cao H nằm bên trong cạnh BC.'},
  right:{label:'Tam giác vuông',A:[320,175],B:[320,425],C:[670,425],note:'Vì ΔABC vuông tại B nên chân đường cao H trùng đúng đỉnh góc vuông B (AB là đường cao).'},
  obtuse:{label:'Tam giác tù',A:[275,175],B:[435,425],C:[715,425],note:'Vì góc B tù nên phải kéo dài cạnh BC về phía B để lấy chân đường cao H nằm ngoài cạnh BC.'}
 }[kind];
 const {A,B,C}=cfg;
 const f=perpendicularFrame(A,B,C);
 const H=f.foot;
 const dotP=dot2(f.unit,unitVector(H,A));
 const extStart=kind==='obtuse'?[H[0]-45,H[1]]:B;
 const proof={kind,altitude:f.altitude,dotP,perpendicular:Math.abs(dotP)<1e-8,outsideEdge:kind==='obtuse'&&H[0]<B[0],verified:Math.abs(dotP)<1e-8};
 const checkItems=[
  `Loại tam giác: ${cfg.label}.`,
  cfg.note,
  'Đường cao AH vuông góc với đường thẳng chứa cạnh BC (tích vô hướng = 0, góc 90°).'
 ];
 const steps=[
  step(`Dựng ${cfg.label.toLowerCase()} ABC`,'Em vẽ cạnh đáy BC của tam giác ABC.','Quan sát dạng góc tại đỉnh B.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',950,null,'',`Em vẽ cạnh đáy B C của ${cfg.label.toLowerCase()} A B C.`),
  step('Kẻ cạnh AB và AC','Hoàn thiện cạnh AB của tam giác.','Ghi nhớ đỉnh A.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',900,null,'','Kẻ cạnh A B.'),
  step('Kẻ cạnh AC','Hoàn thiện cạnh AC khép kín tam giác.','Chuẩn bị hạ đường cao từ đỉnh A.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',900,null,'','Kẻ cạnh A C.'),
  step('Ghi tên ba đỉnh A, B, C','Ghi tên A, B, C rõ ràng.','Đường cao kẻ từ A phải vuông góc với đường thẳng BC.',{type:'point',p:A,name:'A',dx:0,dy:-16},'pencil',550,null,'','Em ghi tên đỉnh A ở phía trên.'),
  step('Ghi tên B','Ghi tên đỉnh B.','Quan sát góc B.',{type:'point',p:B,name:'B',dx:kind==='obtuse'?14:-20,dy:24},'pencil',500,null,'','Em ghi tên đỉnh B ở cạnh đáy.'),
  step('Ghi tên C','Ghi tên đỉnh C.','Bắt đầu dựng đường cao từ A.',{type:'point',p:C,name:'C',dx:20,dy:16},'pencil',500,null,'','Em ghi tên đỉnh C ở cạnh đáy.')
 ];
 if(kind==='obtuse'){
  steps.push(step('Kéo dài cạnh BC về phía B','Vì góc B tù, chân đường cao sẽ nằm ngoài đoạn BC nên em dùng thước kéo dài cạnh BC bằng nét đứt về phía B.','Không ép đường cao phải cắt vào bên trong đoạn BC khi tam giác có góc tù.',{type:'line',a:B,b:extStart,rulerSpan:[extStart,C],aux:true,focusPoints:[B,H]},'ruler',1300,null,'','Vì góc B tù, em kéo dài cạnh B C về phía B bằng nét phụ để lấy chân đường cao bên ngoài.'));
 }
 steps.push(
  step('Đặt và trượt ê-ke dọc đường thẳng BC','Áp một cạnh góc vuông ê-ke trùng đường thẳng BC rồi trượt đến khi cạnh góc vuông còn lại đi qua đúng đỉnh A.','Không dùng cạnh huyền của ê-ke.',{type:'setSquareSlide',from:lerp(B,C,.6),to:H,along:[240,0],guide:[extStart,C],side:f.side,focusPoints:[A,H]},'setsquare',1450,{kind:'setsquare',at:H,along:[240,0],side:f.side},'','Em áp cạnh góc vuông ê ke trùng đường thẳng B C rồi trượt cho cạnh góc vuông kia đi qua đỉnh A.'),
  step('Kẻ đường cao AH','Giữ chặt ê-ke, em kẻ đoạn AH từ đỉnh A vuông góc xuống đường thẳng BC.','Kẻ sát cạnh góc vuông của ê-ke.',{type:'line',a:A,b:H,rulerSpan:[A,H],result:true,focusPoints:[A,H]},'setsquare',1300,null,'','Giữ chặt ê ke, em kẻ đường cao A H vuông góc xuống đường thẳng B C.'),
  step('Đánh dấu chân đường cao H và góc vuông','Em chấm chân đường cao H và đánh dấu góc vuông 90° tại H.',cfg.note,{type:'point',p:H,name:kind==='right'?'H ≡ B':'H',dx:kind==='right'?-36:0,dy:28,smoothTouch:true,focusPoints:[H]},'pencil',950,null,'','Em đánh dấu chân đường cao H.'),
  step('Đánh dấu góc vuông 90° tại H','Em vẽ ký hiệu góc vuông tại H.','Đường cao luôn tạo góc 90 độ với đường thẳng chứa cạnh đối diện.',{type:'rightAngle',vertex:H,u:f.unit,v:f.normal,size:18,focusPoints:[H]},'pencil',1000,null,'','Em vẽ ký hiệu góc vuông chín mươi độ tại H.'),
  step('Kiểm tra và kết luận',`${cfg.label}: AH ⊥ BC tại H (tích vô hướng = 0). ${cfg.note}`,'Ghi nhớ vị trí chân đường cao thay đổi theo tam giác nhọn, vuông hay tù.',{type:'finishSummary',vertex:H,highlightRightAngle:{vertex:H,u:f.unit,v:f.normal,size:18},conclusion:`Đường cao AH ⊥ BC (${cfg.label})`,items:[cfg.label,'AH ⊥ BC (90°)',kind==='obtuse'?'H nằm ngoài BC':kind==='right'?'H trùng đỉnh B':'H nằm trong BC']},'none',1300,null,'Đạt nếu AH vuông góc đường thẳng BC tại chân H.',`Đường cao A H vuông góc với đường thẳng B C tại H. ${cfg.note}`)
 );
 return {
  id:'H7-32',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ một đường cao của tam giác nhọn, vuông, tù',sidebarTitle:'Vẽ đường cao (nhọn, vuông, tù)',
  subtitle:`Đang xem: ${cfg.label} · Trượt ê-ke hạ đường cao AH vuông góc đường thẳng BC`,
  problem:`Chọn loại tam giác (nhọn, vuông hoặc tù) và dùng ê-ke dựng đường cao AH kẻ từ đỉnh A xuống đường thẳng chứa cạnh BC.`,
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B35,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{kind,A,B,C,H},proof,measure:{altitude:f.altitude,dotP},steps
 };
}

/** H7-32 – Đường cao trong 3 loại tam giác (nhọn / vuông / tù). */
export function createH732AltitudeLesson(){
 const acute=buildSingleAltitudeVariant('acute');
 const right=buildSingleAltitudeVariant('right');
 const obtuse=buildSingleAltitudeVariant('obtuse');
 return {
  ...acute,
  variants:[
   {id:'acute',label:'Tam giác nhọn',lesson:acute},
   {id:'right',label:'Tam giác vuông',lesson:right},
   {id:'obtuse',label:'Tam giác tù',lesson:obtuse}
  ]
 };
}

/** Helper builder for 3 altitudes & orthocenter H7-33 across acute / right / obtuse triangles. */
function buildOrthocenterVariant(kind){
 const cfg={
  acute:{label:'Tam giác nhọn',A:[425,155],B:[260,430],C:[685,430],posText:'Trực tâm H nằm bên trong tam giác.'},
  right:{label:'Tam giác vuông',A:[320,165],B:[320,430],C:[680,430],posText:'Trực tâm H trùng đúng với đỉnh góc vuông B.'},
  obtuse:{label:'Tam giác tù',A:[370,145],B:[440,265],C:[680,265],posText:'Ba đường thẳng chứa ba đường cao kéo dài cắt nhau tại trực tâm H nằm bên ngoài tam giác.'}
 }[kind];
 const {A,B,C}=cfg;
 const hA=projectToLine(A,B,C),hB=projectToLine(B,A,C),hC=projectToLine(C,A,B);
 const H=triangleOrthocenter(A,B,C);
 const d1=Math.abs(dot2(unitVector(B,C),unitVector(A,hA)));
 const d2=Math.abs(dot2(unitVector(A,C),unitVector(B,hB)));
 const d3=Math.abs(dot2(unitVector(A,B),unitVector(C,hC)));
 const concurrent=dist(H,lineIntersection(A,hA,B,hB))<1e-5&&dist(H,lineIntersection(B,hB,C,hC))<1e-5;
 const proof={kind,H,hA,hB,hC,d1,d2,d3,concurrent,verified:concurrent&&d1<1e-7&&d2<1e-7&&d3<1e-7};
 const checkItems=[
  `Loại tam giác: ${cfg.label}.`,
  'Ba đường cao vuông góc với ba đường thẳng chứa ba cạnh đối diện (tích vô hướng đều bằng 0).',
  cfg.posText
 ];
 const steps=[
  step(`Dựng ${cfg.label.toLowerCase()} ABC`,'Em dựng tam giác ABC với ba đỉnh A, B, C.','Chuẩn bị dựng lần lượt ba đường cao.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',850,null,'',`Em dựng ${cfg.label.toLowerCase()} A B C.`),
  step('Kẻ cạnh AB','Kẻ cạnh AB của tam giác.','Ghi nhớ các đỉnh.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',800,null,'','Kẻ cạnh A B.'),
  step('Kẻ cạnh AC','Kẻ cạnh AC khép kín tam giác.','Ghi tên A, B, C.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',800,null,'','Kẻ cạnh A C.'),
  step('Ghi tên A, B, C','Ghi tên A, B, C ở ba đỉnh.','Bắt đầu dựng đường cao thứ nhất từ đỉnh A.',{type:'point',p:A,name:'A',dx:-10,dy:-16},'pencil',500,null,'','Em ghi tên đỉnh A của tam giác.'),
  step('Ghi tên đỉnh B','Ghi tên đỉnh B.','Quan sát góc B.',{type:'point',p:B,name:'B',dx:kind==='obtuse'?18:-20,dy:20},'pencil',450,null,'','Em ghi tên đỉnh B của tam giác.'),
  step('Ghi tên đỉnh C','Ghi tên đỉnh C.','Chuẩn bị dựng ba đường cao.',{type:'point',p:C,name:'C',dx:20,dy:14},'pencil',450,null,'','Em ghi tên đỉnh C của tam giác.')
 ];
 if(kind==='obtuse'){
  steps.push(
   step('Kéo dài hai cạnh góc tù BC và AB','Vì góc B tù, em kéo dài đường thẳng BC và đường thẳng AB bằng nét đứt để xác định các chân đường cao ngoài cạnh.','Ở tam giác tù, hai chân đường cao nằm trên phần kéo dài của hai cạnh góc tù.',{type:'line',a:B,b:[hA[0]-35,hA[1]],rulerSpan:[[hA[0]-35,hA[1]],C],aux:true,focusPoints:[hA]},'ruler',1100,null,'','Vì góc B tù, em kéo dài cạnh B C về phía B.'),
   step('Kéo dài cạnh AB qua B','Tiếp tục kéo dài cạnh AB qua B bằng nét đứt để lấy chân đường cao từ C.','Kéo dài đủ để hạ vuông góc từ C.',{type:'line',a:B,b:lerp(A,hC,1.12),rulerSpan:[A,lerp(A,hC,1.12)],aux:true,focusPoints:[hC]},'ruler',1100,null,'','Tiếp tục kéo dài cạnh A B qua B bằng nét phụ.')
  );
 }
 steps.push(
  step('Dựng đường cao thứ nhất từ A','Đặt ê-ke vuông góc đường thẳng BC và kẻ đường cao từ A xuống chân đường cao trên BC.',kind==='obtuse'?'Kéo dài đường cao xuống dưới để gặp hai đường cao còn lại tại trực tâm H.':'Kẻ thẳng từ A vuông góc với BC.',{type:'line',a:A,b:kind==='obtuse'?H:hA,rulerSpan:[A,kind==='obtuse'?H:hA],result:true,focusPoints:[A,hA]},'setsquare',1300,null,'','Em dựng đường cao thứ nhất kẻ từ đỉnh A vuông góc với đường thẳng B C.'),
  step('Dựng đường cao thứ hai từ B','Đặt ê-ke vuông góc với cạnh AC rồi kẻ đường cao từ đỉnh B.',kind==='obtuse'?'Kéo dài đường cao qua B xuống phía dưới.':'Đường cao thứ hai cắt đường cao thứ nhất.',{type:'line',a:kind==='obtuse'?hB:B,b:kind==='obtuse'?H:hB,rulerSpan:[kind==='obtuse'?hB:B,kind==='obtuse'?H:hB],result:true,focusPoints:[B,hB]},'setsquare',1300,null,'','Em dựng đường cao thứ hai kẻ từ đỉnh B vuông góc với cạnh A C.'),
  step('Dựng đường cao thứ ba từ C','Đặt ê-ke vuông góc với đường thẳng AB rồi kẻ đường cao từ đỉnh C: đi qua đúng giao điểm H của hai đường cao trước!','Ba đường cao luôn đồng quy tại một điểm gọi là trực tâm.',{type:'line',a:C,b:kind==='obtuse'?H:hC,rulerSpan:[C,kind==='obtuse'?H:hC],result:true,focusPoints:[C,H]},'setsquare',1350,null,'','Em dựng đường cao thứ ba kẻ từ đỉnh C vuông góc với đường thẳng A B.'),
  step('Đánh dấu trực tâm H','Em chấm giao điểm đồng quy của ba đường cao và gọi là trực tâm H.',cfg.posText,{type:'point',p:H,name:kind==='right'?'H ≡ B':'H',dx:kind==='obtuse'?-22:18,dy:kind==='right'?26:-12,smoothTouch:true,focusPoints:[H]},'pencil',1000,null,'','Em chấm giao điểm đồng quy của ba đường cao và gọi là trực tâm H.'),
  step('Kiểm tra và kết luận',`${cfg.label}: Ba đường cao đồng quy tại trực tâm H. ${cfg.posText}`,'Trực tâm không phải lúc nào cũng nằm bên trong tam giác.',{type:'finishSummary',vertex:H,conclusion:`Ba đường cao đồng quy tại trực tâm H (${cfg.label})`,items:[cfg.label,'3 đường cao đồng quy tại H',kind==='obtuse'?'H nằm ngoài ΔABC':kind==='right'?'H trùng đỉnh vuông B':'H nằm trong ΔABC']},'none',1350,null,'Đạt nếu ba đường cao vuông góc cạnh đối diện và đồng quy tại H.',`Ba đường cao của ${cfg.label.toLowerCase()} đồng quy tại trực tâm H. ${cfg.posText}`)
 );
 return {
  id:'H7-33',grade:7,chapter:CH9,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ ba đường cao và xác định trực tâm',sidebarTitle:'Ba đường cao và trực tâm',
  subtitle:`Đang xem: ${cfg.label} · ${cfg.posText}`,
  problem:'Chọn loại tam giác (nhọn, vuông hoặc tù), dựng ba đường cao và quan sát vị trí của trực tâm H.',
  tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B35,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{kind,A,B,C,H,hA,hB,hC},proof,measure:{d1,d2,d3},steps
 };
}

/** H7-33 – Ba đường cao và trực tâm (trình diễn riêng nhọn / vuông / tù). */
export function createH733OrthocenterLesson(){
 const acute=buildOrthocenterVariant('acute');
 const right=buildOrthocenterVariant('right');
 const obtuse=buildOrthocenterVariant('obtuse');
 return {
  ...acute,
  variants:[
   {id:'acute',label:'Tam giác nhọn (H trong)',lesson:acute},
   {id:'right',label:'Tam giác vuông (H ≡ B)',lesson:right},
   {id:'obtuse',label:'Tam giác tù (H ngoài)',lesson:obtuse}
  ]
 };
}

export function createGroupD2Lessons(){
 return [
  createH727MedianLesson(),
  createH728CentroidLesson(),
  createH729TriangleBisectorLesson(),
  createH730IncenterLesson(),
  createH731CircumcenterLesson(),
  createH732AltitudeLesson(),
  createH733OrthocenterLesson()
 ];
}
