import {
 SVG_UNITS_PER_CM,
 dist,
 lerp,
 angle,
 polar,
 cross2,
 projectToLine,
 lineIntersection,
 circleIntersections,
 angleBetweenRaysDeg,
 selectBisectorIntersection
} from '../../core/geometry.js';
import {constructMidpointWithCompass} from '../../core/midpointCompass.js';

const sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]];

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

const CH4='Chương IV · Định lí Thalès';
const SRC_B15='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương IV, Bài 15 (trang 76–83): Định lí Thalès trong tam giác';
const SRC_B16='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương IV, Bài 16 (trang 84–85): Đường trung bình của tam giác';
const SRC_B17='Toán 8 – Kết nối tri thức với cuộc sống – Tập 1 – Chương IV, Bài 17 (trang 86–88): Tính chất đường phân giác của tam giác';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ theo kiến thức SGK Toán 8 KNTT, không phải phần trích nguyên văn SGK.';
const fmtCm=v=>Number.isInteger(v)?String(v):Number(v.toFixed(2)).toString().replace('.',',');

/** H8-12 – Vẽ hai đoạn thẳng theo tỉ số độ dài cho trước. */
export function createH812SegmentRatioLesson({abCm=4,num=2,den=3}={}){
 if(!(abCm>0&&num>0&&den>0))throw new Error('H8-12: Độ dài đoạn thẳng và hai số của tỉ số phải dương.');
 const cdCm=(abCm*den)/num;
 const lenAB=abCm*SVG_UNITS_PER_CM,lenCD=cdCm*SVG_UNITS_PER_CM;
 const A=[230,225],B=[A[0]+lenAB,A[1]];
 const C=[230,365],D=[C[0]+lenCD,C[1]];
 const p1=lerp(A,B,1/num);
 const cMarks=Array.from({length:den-1},(_,i)=>lerp(C,D,(i+1)/den));
 const ratioActual=dist(A,B)/dist(C,D),ratioTarget=num/den;
 const ratioOk=Math.abs(ratioActual-ratioTarget)<1e-8;
 const proof={abCm,cdCm,ratioTarget,ratioActual,ratioOk,verified:ratioOk};
 const checkItems=[
  `AB = ${fmtCm(abCm)} cm (${num} phần bằng nhau, mỗi phần ${fmtCm(abCm/num)} cm).`,
  `CD = ${fmtCm(cdCm)} cm (${den} phần bằng nhau, mỗi phần ${fmtCm(cdCm/den)} cm).`,
  `Tỉ số AB / CD = ${fmtCm(abCm)} / ${fmtCm(cdCm)} = ${num}/${den} (sai số 0).`
 ];
 return {
  id:'H8-12',grade:8,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đoạn thẳng theo tỉ số độ dài cho trước',sidebarTitle:'Hai đoạn thẳng theo tỉ số',
  subtitle:`Cho AB = ${fmtCm(abCm)} cm và tỉ số AB / CD = ${num}/${den} ⇒ tính và dựng CD = ${fmtCm(cdCm)} cm`,
  problem:`Vẽ đoạn thẳng AB = ${fmtCm(abCm)} cm và đoạn thẳng CD sao cho tỉ số độ dài AB / CD = ${num}/${den}.`,
  parameters:{abCm,num,den,cdCm},tools:['Thước thẳng','Bút chì'],source:SRC_B15,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,D,p1,cMarks},proof,validation:proof,measure:{ab:abCm,cd:cdCm,ratio:ratioActual},
  steps:[
   step('Chấm điểm đầu A','Em chấm điểm A ở phía trên bên trái để bắt đầu dựng đoạn thẳng thứ nhất AB.','Chấm gọn, đặt đủ chỗ bên phải cho cả AB và CD.',{type:'point',p:A,name:'A',dx:-20,dy:6,smoothTouch:true},'pencil',850,null,'','Em chấm điểm đầu A cho đoạn thẳng thứ nhất.'),
   step(`Đặt thước và kẻ đoạn AB = ${fmtCm(abCm)} cm`,`Đặt vạch 0 của thước trùng điểm A rồi kẻ đoạn thẳng AB dài đúng ${fmtCm(abCm)} cm.`,'Luôn đo từ vạch số 0, không đo từ mép nhựa của thước.',{type:'line',a:A,b:B,rulerSpan:[A,[A[0]+Math.max(lenAB+80,260),A[1]]],result:true},'ruler',1250,{kind:'ruler',a:A,b:[A[0]+Math.max(lenAB+80,260),A[1]],markHighlights:[{cm:0,label:'0'},{cm:abCm,label:`${fmtCm(abCm)} cm`}],sweepToCm:abCm},'',`Đặt vạch số không tại A, em kẻ đoạn thẳng A B dài ${fmtCm(abCm)} xăng-ti-mét.`),
   step('Đánh dấu đầu mút B',`Tại vạch ${fmtCm(abCm)} cm, em chấm điểm B và ghi nhãn B.`,'Không kéo nét chì vượt quá vạch B.',{type:'point',p:B,name:'B',dx:20,dy:6,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đầu mút B.'),
   step(`Chia AB thành ${num} phần đơn vị bằng nhau`,`Vì AB / CD = ${num}/${den}, mỗi phần đơn vị có độ dài ${fmtCm(abCm)} : ${num} = ${fmtCm(abCm/num)} cm. Em đánh dấu vạch chia trên AB.`,'Các phần đơn vị trên hai đoạn thẳng phải cùng một độ dài.',{type:'point',p:p1,name:'',aux:true,smoothTouch:true,focusPoints:[p1]},'pencil',900,null,'',`Mỗi phần đơn vị ứng với ${fmtCm(abCm/num)} xăng-ti-mét. Em đánh dấu điểm chia trên A B.`),
   step(`Tính độ dài đoạn CD = ${fmtCm(cdCm)} cm`,`Từ AB / CD = ${num}/${den} suy ra CD = AB · ${den}/${num} = ${fmtCm(cdCm)} cm. Em chấm điểm C ngay phía dưới A.`,'Không làm tròn số trung gian làm lệch tỉ số AB/CD.',{type:'point',p:C,name:'C',dx:-20,dy:6,smoothTouch:true},'pencil',950,null,'',`Từ tỉ số ${num} phần ${den}, ta tính được C D bằng ${fmtCm(cdCm)} xăng-ti-mét. Em chấm điểm C ở phía dưới.`),
   step(`Đặt thước tại C và dóng vạch ${fmtCm(cdCm)} cm`,`Đặt vạch 0 của thước trùng điểm C, quan sát vạch ${fmtCm(cdCm)} cm trên mép thước.`,'Giữ CD song song AB để dễ đối chiếu trực quan hai độ dài.',{type:'rulerMarkFocus',a:C,b:[C[0]+lenCD+60,C[1]],marks:[{cm:0,label:'0'},{cm:cdCm,label:`${fmtCm(cdCm)} cm`}],sweepToCm:cdCm,guidePoint:D,focusPoints:[C,D]},'ruler',1200,{kind:'ruler',a:C,b:[C[0]+lenCD+60,C[1]],markHighlights:[{cm:0,label:'0'},{cm:cdCm,label:`${fmtCm(cdCm)} cm`}],sweepToCm:cdCm},'',`Đặt vạch không tại C và dóng đến vạch ${fmtCm(cdCm)} xăng-ti-mét.`),
   step(`Kẻ đoạn thẳng CD = ${fmtCm(cdCm)} cm`,`Giữ chắc thước và kéo đầu chì từ C đến đúng vạch ${fmtCm(cdCm)} cm.`,'Kéo một nét đều tay từ C đến D.',{type:'line',a:C,b:D,rulerSpan:[C,[C[0]+lenCD+60,C[1]]],result:true},'ruler',1250,null,'',`Em kẻ đoạn thẳng C D dài ${fmtCm(cdCm)} xăng-ti-mét.`),
   step('Đánh dấu đầu mút D','Chấm điểm D ở cuối đoạn thẳng vừa vẽ.','Kiểm tra lại độ dài CD trên thước.',{type:'point',p:D,name:'D',dx:20,dy:6,smoothTouch:true},'pencil',800,null,'','Em đánh dấu đầu mút D.'),
   step(`Đánh dấu ${den} phần đơn vị bằng nhau trên CD`,`Em chấm các điểm chia mỗi phần ${fmtCm(abCm/num)} cm trên đoạn CD để thấy rõ ${den} phần bằng nhau.`,'Mỗi phần trên CD bằng đúng mỗi phần trên AB.',{type:'ticks',pairs:[
    {a:A,b:p1,count:1},{a:p1,b:B,count:1},
    ...Array.from({length:den},(_,i)=>({a:i===0?C:cMarks[i-1],b:i===den-1?D:cMarks[i],count:1}))
   ],count:1,focusPoints:[p1,...cMarks]},'pencil',1250,null,'',`Em đánh dấu ${num} phần trên A B và ${den} phần bằng nhau trên C D.`),
   step('Nhấc thước ra khỏi vùng vẽ','Nhấc thước để quan sát trọn vẹn hai đoạn thẳng và các phần bằng nhau.','Hai đoạn phải cùng đơn vị đo cm.',{type:'rulerLift',a:C,b:[C[0]+lenCD+60,C[1]],toOrigin:[C[0]-40,C[1]+105],liftPx:26,endOpacity:0},'ruler',850,null,'','Em nhấc thước ra khỏi mặt giấy.'),
   step('Kiểm tra tỉ số và kết luận',`AB = ${fmtCm(abCm)} cm, CD = ${fmtCm(cdCm)} cm ⇒ AB / CD = ${num}/${den} đúng yêu cầu đề bài.`,'Tỉ số của hai đoạn thẳng không phụ thuộc vào đơn vị đo miễn cùng một đơn vị.',{type:'finishSummary',dimensionCallouts:[{a:A,b:B,text:`AB = ${fmtCm(abCm)} cm`,offsetY:-34},{a:C,b:D,text:`CD = ${fmtCm(cdCm)} cm`,offsetY:38}],conclusion:`AB / CD = ${fmtCm(abCm)} / ${fmtCm(cdCm)} = ${num}/${den}`,items:[`AB = ${fmtCm(abCm)} cm (${num} phần)`,`CD = ${fmtCm(cdCm)} cm (${den} phần)`,`AB / CD = ${num}/${den}`]},'none',1300,null,`Đạt nếu AB = ${fmtCm(abCm)} cm, CD = ${fmtCm(cdCm)} cm và AB/CD = ${num}/${den}.`,`Hoàn thành bài dựng: tỉ số A B trên C D bằng đúng ${num} phần ${den}.`)
  ]
 };
}

/** H8-13 – Kẻ đường thẳng song song với một cạnh của tam giác minh họa định lí Thalès. */
export function createH813ThalesParallelLesson({ratio=0.5,ratioLabel='1/2',includeVariants=true}={}){
 if(!(ratio>0&&ratio<1))throw new Error('H8-13: Tỉ số điểm M trên cạnh AB phải nằm trong khoảng (0; 1).');
 const A=[470,135],B=[235,455],C=[735,455];
 const M=lerp(A,B,ratio),N=lerp(A,C,ratio);
 const vector=sub2(C,B);
 const foot=projectToLine(M,B,C);
 const parallelCross=cross2(sub2(N,M),vector);
 const rAB=dist(A,M)/dist(A,B),rAC=dist(A,N)/dist(A,C),rBC=dist(M,N)/dist(B,C);
 const thalesOk=Math.abs(parallelCross)<1e-6&&Math.abs(rAB-ratio)<1e-6&&Math.abs(rAC-ratio)<1e-6&&Math.abs(rBC-ratio)<1e-6;
 const proof={ratio,parallelCross,rAB,rAC,rBC,thalesOk,verified:thalesOk};
 const checkItems=[
  `MN ∥ BC (tích có hướng bằng ${Math.abs(parallelCross).toFixed(4)}).`,
  `Định lí Thalès: AM / AB = AN / AC = ${ratioLabel} (≈ ${rAB.toFixed(2)}).`,
  `Hệ quả: MN / BC = ${ratioLabel} (≈ ${rBC.toFixed(2)}).`
 ];
 const base={
  id:'H8-13',grade:8,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Kẻ đường thẳng song song với một cạnh tam giác (Định lí Thalès)',sidebarTitle:'Đường song song trong tam giác (Thalès)',
  subtitle:`Qua M trên cạnh AB (AM/AB = ${ratioLabel}), trượt ê-ke kẻ MN ∥ BC cắt AC tại N`,
  problem:`Cho tam giác ABC và điểm M trên cạnh AB sao cho AM / AB = ${ratioLabel}. Qua M kẻ đường thẳng song song với BC cắt AC tại N và kiểm tra tỉ số Thalès.`,
  parameters:{ratio,ratioLabel},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B15,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M,N,foot,vector},proof,validation:proof,
  measure:{parallelCross,ratios:[rAB,rAC]},
  steps:[
   step('Chấm ba đỉnh A, B, C của tam giác','Em chấm đỉnh A ở trên và hai đỉnh B, C ở dưới tạo thành tam giác ABC.','Ba điểm A, B, C không thẳng hàng.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A ở phía trên.'),
   step('Chấm đỉnh B và đỉnh C','Em chấm tiếp đỉnh B bên trái và chuẩn bị chấm đỉnh C bên phải.','Đặt đáy BC thoáng để dễ đặt ê-ke trượt.',{type:'point',p:B,name:'B',dx:-20,dy:16,smoothTouch:true},'pencil',700,null,'','Em chấm đỉnh B ở góc dưới bên trái.'),
   step('Chấm đỉnh C','Em chấm đỉnh C ở góc dưới bên phải.','Hoàn tất ba đỉnh tam giác ABC.',{type:'point',p:C,name:'C',dx:20,dy:16,smoothTouch:true},'pencil',700,null,'','Em chấm đỉnh C ở góc dưới bên phải.'),
   step('Kẻ cạnh AB','Đặt thước nối đỉnh A với đỉnh B.','Nét kẻ đi đúng qua hai điểm A, B.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1050,null,'','Em dùng thước nối cạnh A B.'),
   step('Kẻ cạnh BC','Đặt thước nối đỉnh B với đỉnh C.','BC là cạnh chuẩn để dóng đường song song.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',1050,null,'','Em nối cạnh đáy B C.'),
   step('Kẻ cạnh CA khép kín tam giác','Đặt thước nối C về A hoàn thành tam giác ABC.','Kiểm tra tam giác ABC khép kín.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',1050,null,'','Em nối cạnh C A khép kín tam giác A B C.'),
   step(`Xác định điểm M trên cạnh AB (AM/AB = ${ratioLabel})`,`Em đo trên cạnh AB và chấm điểm M sao cho tỉ số AM / AB = ${ratioLabel}.`,'M phải nằm đúng trên đoạn thẳng AB.',{type:'point',p:M,name:'M',dx:-22,dy:-4,smoothTouch:true,focusPoints:[M]},'pencil',950,null,'',`Trên cạnh A B, em xác định điểm M sao cho A M trên A B bằng ${ratioLabel.replace('/',' phần ')}.`),
   step('Áp cạnh góc vuông ê-ke trùng cạnh BC','Đặt một cạnh góc vuông của ê-ke trùng khít cạnh đáy BC.','Không áp cạnh huyền của ê-ke lên BC khi trượt song song.',{type:'setSquarePlace',at:foot,along:vector,side:-1,focusPoints:[B,C]},'setsquare',1250,{kind:'setsquare',at:foot,along:vector,side:-1},'','Em áp một cạnh góc vuông của ê ke trùng khít với cạnh B C.'),
   step('Đặt thước thẳng làm thanh dẫn cố định','Áp sát thước thẳng vào cạnh góc vuông còn lại của ê-ke và giữ cố định thước dẫn.','Tay giữ thước dẫn phải thật chắc, không được xê dịch.',{type:'guideRuler',a:foot,b:M,along:vector},'ruler',1150,null,'','Em đặt thước thẳng sát cạnh góc vuông còn lại làm thanh dẫn cố định.'),
   step('Trượt ê-ke dọc thước dẫn lên điểm M','Giữ chặt thước dẫn, trượt ê-ke lên cho đến khi cạnh vẽ đi đúng qua điểm M.','Hướng cạnh góc vuông của ê-ke vẫn song song hoàn toàn với BC.',{type:'setSquareSlide',from:foot,to:M,along:vector,guide:[foot,M],side:-1,focusPoints:[M]},'setsquare',1550,{kind:'setsquare',at:M,along:vector,side:-1},'','Giữ chắc thước dẫn, em trượt ê ke đến đúng điểm M.'),
   step('Kẻ đoạn thẳng MN song song với BC','Giữ yên ê-ke tại M, kẻ đường thẳng theo mép ê-ke cắt cạnh AC tại N.','Dừng nét đúng trên cạnh AC để xác định rõ giao điểm N.',{type:'line',a:M,b:N,result:true,withSetSquare:true,along:vector,focusPoints:[M,N]},'setsquare',1350,null,'','Em kẻ đoạn thẳng từ M song song với B C cắt cạnh A C tại N.'),
   step('Chấm giao điểm N trên cạnh AC','Em chấm điểm N tại giao điểm của đường thẳng vừa kẻ với cạnh AC.','N phải nằm đúng trên cạnh AC.',{type:'point',p:N,name:'N',dx:22,dy:-4,smoothTouch:true,focusPoints:[N]},'pencil',850,null,'','Em chấm giao điểm N trên cạnh A C.'),
   step('Đánh dấu cặp cạnh song song MN ∥ BC','Vẽ ký hiệu mũi tên song song cùng chiều trên MN và BC.','MN ∥ BC là giả thiết trực tiếp của định lí Thalès.',{type:'parallelMarks',pairs:[{a:M,b:N,count:1},{a:B,b:C,count:1}],count:1,focusPoints:[M,N]},'pencil',1050,null,'','Em đánh dấu ký hiệu song song trên M N và B C.'),
   step('Kiểm tra tỉ số Thalès và kết luận',`Vì MN ∥ BC nên AM / AB = AN / AC = ${ratioLabel} (cùng bằng ${rAB.toFixed(2)}), đồng thời MB / AB = NC / AC = ${(1-ratio).toFixed(2)}.`,'Các đoạn tương ứng trên hai cạnh AB và AC phải lấy đúng thứ tự đỉnh.',{type:'finishSummary',highlightSegments:[{a:M,b:N},{a:B,b:C}],conclusion:`MN ∥ BC ⇒ AM/AB = AN/AC = ${ratioLabel}`,items:['MN ∥ BC',`AM / AB = ${ratioLabel}`,`AN / AC = ${ratioLabel}`]},'none',1300,null,'Đạt nếu MN ∥ BC và AM/AB = AN/AC.',`Vì M N song song với B C nên theo định lí Ta-lét, A M trên A B bằng A N trên A C cùng bằng ${ratioLabel.replace('/',' phần ')}.`)
  ]
 };
 if(includeVariants){
  base.variants=[
   {id:'ratio-1-2',label:'AM / AB = 1/2',lesson:{...base,variants:undefined}},
   {id:'ratio-2-5',label:'AM / AB = 2/5',lesson:createH813ThalesParallelLesson({ratio:0.4,ratioLabel:'2/5',includeVariants:false})}
  ];
 }
 return base;
}

/** H8-14 – Dựng đường trung bình của tam giác. */
export function createH814MidsegmentLesson(){
 const A=[465,140],B=[235,455],C=[735,455];
 const M=lerp(A,B,.5),N=lerp(A,C,.5);
 const mnCm=dist(M,N)/SVG_UNITS_PER_CM,bcCm=dist(B,C)/SVG_UNITS_PER_CM;
 const midM=Math.abs(dist(A,M)-dist(M,B))<1e-6;
 const midN=Math.abs(dist(A,N)-dist(N,C))<1e-6;
 const parallelOk=Math.abs(cross2(sub2(N,M),sub2(C,B)))<1e-6;
 const halfOk=Math.abs(dist(M,N)-dist(B,C)/2)<1e-6;
 const proof={mnCm,bcCm,midM,midN,parallelOk,halfOk,verified:midM&&midN&&parallelOk&&halfOk};
 const checkItems=[
  'M là trung điểm AB (AM = MB), N là trung điểm AC (AN = NC).',
  'Đường trung bình MN song song với cạnh đáy BC.',
  `Độ dài MN = ${mnCm.toFixed(2)} cm = 1/2 BC (${bcCm.toFixed(2)} cm).`
 ];
 return {
  id:'H8-14',grade:8,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Lấy trung điểm hai cạnh tam giác và vẽ đường trung bình',sidebarTitle:'Đường trung bình của tam giác',
  subtitle:'Xác định trung điểm M của AB, trung điểm N của AC rồi nối đường trung bình MN',
  problem:'Cho tam giác ABC. Dùng compa dựng trung điểm M của cạnh AB, trung điểm N của cạnh AC, vẽ đường trung bình MN và kiểm tra quan hệ với cạnh BC.',
  parameters:{bcCm:Number(bcCm.toFixed(2)),mnCm:Number(mnCm.toFixed(2))},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B16,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M,N},proof,validation:proof,measure:{mn:mnCm,bc:bcCm,ratio:mnCm/bcCm},
  steps:[
   step('Chấm đỉnh A, B, C của tam giác','Em chấm đỉnh A phía trên và hai đỉnh B, C phía dưới.','Ba đỉnh không thẳng hàng.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A ở phía trên.'),
   step('Chấm đỉnh B và đỉnh C','Chấm đỉnh B bên trái và chuẩn bị chấm C bên phải.','Tạo tam giác ABC cân đối.',{type:'point',p:B,name:'B',dx:-20,dy:16,smoothTouch:true},'pencil',700,null,'','Em chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C bên phải.','Hoàn tất ba đỉnh.',{type:'point',p:C,name:'C',dx:20,dy:16,smoothTouch:true},'pencil',700,null,'','Em chấm đỉnh C.'),
   step('Kẻ ba cạnh AB, BC, CA','Dùng thước thẳng nối lần lượt AB, BC và CA.','Nét vẽ gọn đúng qua các đỉnh.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'','Em nối cạnh A B.'),
   step('Nối cạnh đáy BC','Đặt thước nối B với C.','Giữ thước thẳng qua B và C.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',950,null,'','Em nối cạnh đáy B C.'),
   step('Nối cạnh CA','Đặt thước nối C về A hoàn thành tam giác ABC.','Chuẩn bị dùng compa dựng trung điểm hai cạnh.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',950,null,'','Em nối cạnh C A.'),
   ...constructMidpointWithCompass({A,B,nameA:'A',nameB:'B',midName:'M',pName:'P1',qName:'Q1',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đánh dấu AM = MB','Gạch một vạch bằng nhau trên hai đoạn AM và MB.','Ký hiệu rõ M là trung điểm AB.',{type:'ticks',pairs:[{a:A,b:M,count:1},{a:M,b:B,count:1}],count:1,focusPoints:[M]},'pencil',950,null,'','Em đánh dấu A M bằng M B.'),
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'P2',qName:'Q2',radiusFactor:0.6,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đánh dấu AN = NC','Gạch hai vạch bằng nhau trên hai đoạn AN và NC.','Dùng 2 vạch để phân biệt với cặp AM = MB.',{type:'ticks',pairs:[{a:A,b:N,count:2},{a:N,b:C,count:2}],count:2,focusPoints:[N]},'pencil',950,null,'','Em đánh dấu A N bằng N C bằng ký hiệu hai gạch.'),
   step('Đặt thước qua M, N và nối đường trung bình MN','Đặt mép thước đi qua hai trung điểm M và N rồi kẻ đoạn thẳng MN.','Đoạn thẳng nối trung điểm hai cạnh của tam giác là đường trung bình.',{type:'line',a:M,b:N,rulerSpan:[M,N],result:true,focusPoints:[M,N]},'ruler',1250,null,'','Em đặt thước qua hai trung điểm M, N và kẻ đường trung bình M N.'),
   step('Đánh dấu MN ∥ BC','Vẽ ký hiệu mũi tên song song trên đường trung bình MN và cạnh đáy BC.','Đường trung bình luôn song song với cạnh thứ ba.',{type:'parallelMarks',pairs:[{a:M,b:N,count:1},{a:B,b:C,count:1}],count:1,focusPoints:[M,N]},'pencil',1050,null,'','Em đánh dấu M N song song với B C.'),
   step('Kiểm tra độ dài và kết luận',`MN song song với BC và MN = ${mnCm.toFixed(1)} cm = 1/2 BC (${bcCm.toFixed(1)} cm).`,'Đường trung bình của tam giác song song với cạnh thứ ba và bằng nửa cạnh ấy.',{type:'finishSummary',dimensionCallouts:[{a:M,b:N,text:`MN = ${mnCm.toFixed(1)} cm`,offsetY:-28},{a:B,b:C,text:`BC = ${bcCm.toFixed(1)} cm`,offsetY:38}],conclusion:'MN là đường trung bình: MN ∥ BC và MN = BC / 2',items:['AM = MB, AN = NC','MN ∥ BC',`MN = ${mnCm.toFixed(1)} cm = BC/2`]},'none',1300,null,'Đạt nếu AM = MB, AN = NC, MN ∥ BC và MN = BC/2.','Đường trung bình M N song song với B C và bằng đúng một nửa độ dài B C.')
  ]
 };
}

/** H8-15 – Vẽ ba đường trung bình của một tam giác. */
export function createH815ThreeMidsegmentsLesson(){
 const A=[465,135],B=[230,455],C=[735,455];
 const M=lerp(A,B,.5),N=lerp(A,C,.5),P=lerp(B,C,.5);
 const okMN=Math.abs(dist(M,N)-dist(B,C)/2)<1e-6&&Math.abs(cross2(sub2(N,M),sub2(C,B)))<1e-6;
 const okNP=Math.abs(dist(N,P)-dist(A,B)/2)<1e-6&&Math.abs(cross2(sub2(P,N),sub2(B,A)))<1e-6;
 const okPM=Math.abs(dist(P,M)-dist(C,A)/2)<1e-6&&Math.abs(cross2(sub2(M,P),sub2(A,C)))<1e-6;
 const proof={okMN,okNP,okPM,verified:okMN&&okNP&&okPM};
 const checkItems=[
  'M, N, P lần lượt là trung điểm của AB, AC, BC.',
  'Ba đường trung bình: MN ∥ BC (MN = BC/2), NP ∥ AB (NP = AB/2), PM ∥ AC (PM = AC/2).',
  'Ba đường trung bình chia tam giác ABC thành 4 tam giác nhỏ bằng nhau.'
 ];
 return {
  id:'H8-15',grade:8,chapter:CH4,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ ba đường trung bình của một tam giác',sidebarTitle:'Ba đường trung bình tam giác',
  subtitle:'Xác định ba trung điểm M, N, P rồi lần lượt nối ba đường trung bình MN, NP, PM',
  problem:'Cho tam giác ABC. Dùng compa dựng trung điểm M, N, P của ba cạnh AB, AC, BC và vẽ đầy đủ ba đường trung bình của tam giác.',
  parameters:{},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B16,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M,N,P},proof,validation:proof,measure:{ratios:[dist(M,N)/dist(B,C),dist(N,P)/dist(A,B),dist(P,M)/dist(C,A)]},
  steps:[
   step('Chấm ba đỉnh A, B, C','Em chấm ba đỉnh A, B, C của tam giác trên bảng vẽ.','Đặt tam giác rộng rãi để ba đường trung bình bên trong hiện rõ.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A ở phía trên.'),
   step('Chấm đỉnh B và đỉnh C','Chấm đỉnh B bên trái và chuẩn bị chấm C bên phải.','Ba điểm không thẳng hàng.',{type:'point',p:B,name:'B',dx:-20,dy:16,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh B.'),
   step('Chấm đỉnh C','Chấm đỉnh C bên phải.','Hoàn tất ba đỉnh tam giác ABC.',{type:'point',p:C,name:'C',dx:20,dy:16,smoothTouch:true},'pencil',680,null,'','Em chấm đỉnh C.'),
   step('Kẻ cạnh AB','Dùng thước nối đỉnh A với đỉnh B.','Giữ nét thẳng qua A, B.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'','Em nối cạnh A B.'),
   step('Kẻ cạnh BC','Dùng thước nối B với C.','Tiếp tục nối CA.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',950,null,'','Em nối cạnh B C.'),
   step('Kẻ cạnh CA','Dùng thước nối C về A hoàn thành tam giác ABC.','Chuẩn bị dùng compa dựng trung điểm cả ba cạnh.',{type:'line',a:C,b:A,rulerSpan:[C,A]},'ruler',950,null,'','Em nối cạnh C A.'),
   ...constructMidpointWithCompass({A,B,nameA:'A',nameB:'B',midName:'M',pName:'U1',qName:'V1',radiusFactor:0.58,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'U2',qName:'V2',radiusFactor:0.58,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   ...constructMidpointWithCompass({A:B,B:C,nameA:'B',nameB:'C',midName:'P',pName:'U3',qName:'V3',radiusFactor:0.58,mode:'sub',keepBisectorLine:false,markTicks:false,markRightAngle:false,bounds:{x0:45,y0:40,x1:915,y1:495}}).steps,
   step('Đánh dấu các cặp đoạn bằng nhau trên ba cạnh','Đánh dấu AM = MB (1 gạch), AN = NC (2 gạch), BP = PC (3 gạch).','Phân biệt rõ ba cặp trung điểm trên ba cạnh khác nhau.',{type:'ticks',pairs:[{a:A,b:M,count:1},{a:M,b:B,count:1},{a:A,b:N,count:2},{a:N,b:C,count:2},{a:B,b:P,count:3},{a:P,b:C,count:3}],count:1},'pencil',1250,null,'','Em đánh dấu trung điểm trên cả ba cạnh của tam giác.'),
   step('Kẻ đường trung bình thứ nhất MN','Đặt thước qua M và N rồi nối đoạn thẳng MN.','MN ∥ BC và MN = BC / 2.',{type:'line',a:M,b:N,rulerSpan:[M,N],result:true,focusPoints:[M,N]},'ruler',1150,null,'','Em đặt thước nối đường trung bình thứ nhất M N.'),
   step('Kẻ đường trung bình thứ hai NP','Đặt thước qua N và P rồi nối đoạn thẳng NP.','NP ∥ AB và NP = AB / 2.',{type:'line',a:N,b:P,rulerSpan:[N,P],result:true,focusPoints:[N,P]},'ruler',1150,null,'','Em đặt thước nối đường trung bình thứ hai N P.'),
   step('Kẻ đường trung bình thứ ba PM','Đặt thước qua P và M rồi nối đoạn thẳng PM khép kín tam giác trung bình MNP.','PM ∥ AC và PM = AC / 2.',{type:'line',a:P,b:M,rulerSpan:[P,M],result:true,focusPoints:[P,M]},'ruler',1150,null,'','Em đặt thước nối đường trung bình thứ ba P M.'),
   step('Tô nhẹ tam giác trung bình MNP và đánh dấu song song','Làm nổi bật tam giác MNP ở giữa và cặp MN ∥ BC.','Bốn tam giác nhỏ AMN, MBP, NPC, PMN đôi một bằng nhau.',{type:'polygonFill',points:[M,N,P],fill:'#10a683',opacity:.13},'none',950,null,'','Ba đường trung bình tạo thành tam giác M N P ở chính giữa.'),
   step('Kiểm tra và kết luận','Mỗi đường trung bình song song với cạnh đối diện và bằng một nửa cạnh đó: MN = BC/2, NP = AB/2, PM = AC/2.','Mỗi tam giác có đúng ba đường trung bình.',{type:'finishSummary',highlightSegments:[{a:M,b:N},{a:N,b:P},{a:P,b:M}],conclusion:'3 đường trung bình MN, NP, PM đôi một song song và bằng nửa 3 cạnh',items:['MN ∥ BC, MN = BC/2','NP ∥ AB, NP = AB/2','PM ∥ AC, PM = AC/2']},'none',1300,null,'Đạt nếu M, N, P là trung điểm 3 cạnh và MN=BC/2, NP=AB/2, PM=AC/2.','Hoàn thành ba đường trung bình M N, N P, P M của tam giác A B C.')
  ]
 };
}

/** H8-16 – Minh họa tính chất đường phân giác của tam giác (dựng phân giác AD bằng compa). */
export function createH816AngleBisectorPropertyLesson(){
 // Chọn AB = 5 cm, AC = 7.5 cm, BC = 8 cm => AB / AC = 2 / 3 rất trực quan!
 const abCm=5,acCm=7.5,bcCm=8;
 const cLen=abCm*SVG_UNITS_PER_CM,bLen=acCm*SVG_UNITS_PER_CM,aLen=bcCm*SVG_UNITS_PER_CM;
 const B=[240,450],C=[B[0]+aLen,450];
 const cutsA=circleIntersections(B,cLen,C,bLen);
 const A=cutsA.reduce((best,p)=>(p[1]<best[1]?p:best),cutsA[0]);
 // Dựng phân giác góc A bằng compa chuẩn lớp 7
 const r1=105;
 const angAB=angle(A,B),angAC=angle(A,C);
 const P=polar(A,r1,angAB),Q=polar(A,r1,angAC);
 const r2=88;
 const cutsK=circleIntersections(P,r2,Q,r2);
 const K=selectBisectorIntersection(cutsK,A,B,C);
 const D=lineIntersection(A,K,B,C);
 const angBAD=angleBetweenRaysDeg(A,B,D),angDAC=angleBetweenRaysDeg(A,D,C);
 const bdCm=dist(B,D)/SVG_UNITS_PER_CM,dcCm=dist(D,C)/SVG_UNITS_PER_CM;
 const ratioSides=dist(A,B)/dist(A,C),ratioSegs=dist(B,D)/dist(D,C);
 const bisectorOk=Math.abs(angBAD-angDAC)<1e-4;
 const ratioOk=Math.abs(ratioSides-ratioSegs)<1e-6;
 const proof={abCm,acCm,bcCm,bdCm,dcCm,angBAD,angDAC,ratioSides,ratioSegs,bisectorOk,ratioOk,verified:bisectorOk&&ratioOk};
 const checkItems=[
  `AD là phân giác góc A: ∠BAD = ∠DAC ≈ ${angBAD.toFixed(1)}°.`,
  `Tỉ số hai cạnh kề: AB / AC = ${fmtCm(abCm)} / ${fmtCm(acCm)} = 2/3.`,
  `Tỉ số hai đoạn trên cạnh đối diện: BD / DC = ${bdCm.toFixed(1)} / ${dcCm.toFixed(1)} = 2/3 ⇒ BD / DC = AB / AC.`
 ];
 return {
  id:'H8-16',grade:8,chapter:CH4,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Minh họa tính chất đường phân giác của tam giác',sidebarTitle:'Tính chất đường phân giác tam giác',
  subtitle:'Dựng phân giác trong AD của góc A bằng compa, cắt BC tại D và kiểm chứng BD / DC = AB / AC',
  problem:`Cho tam giác ABC có AB = ${fmtCm(abCm)} cm, AC = ${fmtCm(acCm)} cm, BC = ${fmtCm(bcCm)} cm. Dựng đường phân giác AD của góc A (D ∈ BC) và kiểm tra tỉ số BD / DC với AB / AC.`,
  parameters:{abCm,acCm,bcCm},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_B17,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,P,Q,K,D,r1,r2},proof,validation:proof,measure:{ab:abCm,ac:acCm,bd:bdCm,dc:dcCm,ratioSides,ratioSegs},
  steps:[
   step('Vẽ cạnh đáy BC = 8 cm','Em kẻ cạnh đáy BC = 8 cm nằm ngang làm cơ sở cho tam giác ABC.','Đặt BC cân đối ở phần dưới bảng vẽ.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',1050,null,'','Em kẻ cạnh đáy B C dài 8 xăng-ti-mét.'),
   step('Ghi tên hai đỉnh B, C và chấm đỉnh A','Ghi tên hai đỉnh B, C và xác định đỉnh A với AB = 5 cm, AC = 7,5 cm.','AB và AC có tỉ số 5 / 7,5 = 2/3 để ta kiểm chứng định lí.',{type:'point',p:B,name:'B',dx:-20,dy:14,smoothTouch:true},'pencil',750,null,'','Em đánh dấu đỉnh B.'),
   step('Đánh dấu đỉnh C và đỉnh A','Ghi tên đỉnh C bên phải.','Tiếp tục chấm đỉnh A phía trên.',{type:'point',p:C,name:'C',dx:20,dy:14,smoothTouch:true},'pencil',680,null,'','Em đánh dấu đỉnh C.'),
   step('Chấm đỉnh A và nối hai cạnh AB, AC','Chấm đỉnh A ở phía trên.','Chuẩn bị nối AB và AC.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true},'pencil',750,null,'','Em chấm đỉnh A ở phía trên.'),
   step('Nối cạnh AB = 5 cm','Đặt thước nối A với B.','AB = 5 cm.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',950,null,'','Em nối cạnh A B dài 5 xăng-ti-mét.'),
   step('Nối cạnh AC = 7,5 cm','Đặt thước nối A với C hoàn thành tam giác ABC.','AC = 7,5 cm.',{type:'line',a:A,b:C,rulerSpan:[A,C]},'ruler',950,null,'','Em nối cạnh A C dài 7 phẩy 5 xăng-ti-mét.'),
   step('Đặt kim compa tại đỉnh A và quay cung cắt AB, AC','Đặt mũi kim compa đúng tại đỉnh A, mở bán kính vừa phải rồi quay cung cắt AB tại P và cắt AC tại Q.','Giữ nguyên bán kính để AP = AQ.',{type:'arc',center:A,radius:r1,start:angAC-.08,end:angAB+.08,aux:true,focusPoints:[P,Q]},'compass',1350,{kind:'compass',center:A,radius:r1,angle:angAB},'','Đặt mũi kim tại đỉnh A, em quay cung tròn cắt hai cạnh A B và A C tại P và Q.'),
   step('Chấm hai điểm phụ P và Q','Đánh dấu giao điểm P trên AB và Q trên AC.','AP = AQ.',{type:'point',p:P,name:'P',dx:-20,dy:-4,aux:true,smoothTouch:true},'pencil',750,null,'','Em đánh dấu giao điểm P trên cạnh A B.'),
   step('Đánh dấu điểm phụ Q trên AC','Đánh dấu giao điểm Q trên cạnh AC.','Chuẩn bị quay hai cung bằng nhau từ P và Q.',{type:'point',p:Q,name:'Q',dx:20,dy:-6,aux:true,smoothTouch:true},'pencil',700,null,'','Em đánh dấu giao điểm Q trên cạnh A C.'),
   step('Đặt kim tại P quay cung thứ nhất trong góc A','Đặt mũi kim tại P, mở bán kính lớn hơn nửa PQ rồi quay cung phụ trong miền trong góc A.','Ghi nhớ giữ nguyên khẩu độ compa cho bước kế tiếp.',{type:'arc',center:P,radius:r2,start:angle(P,K)-.35,end:angle(P,K)+.35,aux:true,focusPoints:[K]},'compass',1250,{kind:'compass',center:P,radius:r2,angle:angle(P,K)+.35},'','Đặt kim tại P, em quay cung tròn thứ nhất bên trong góc A.'),
   step('Dời compa sang Q giữ nguyên độ mở','Nhấc compa khỏi P và đặt mũi kim sang Q, tuyệt đối giữ nguyên độ mở.','Đổi khẩu độ lúc dời tâm sẽ làm tia phân giác bị lệch.',{type:'compassTransfer',from:P,to:Q,radius:r2,fromAngle:angle(P,K)+.35,angle:angle(Q,K)-.35,badge:'Giữ nguyên độ mở compa',focusPoints:[P,Q]},'compass',1150,{kind:'compass',center:Q,radius:r2,angle:angle(Q,K)-.35},'','Giữ nguyên độ mở com pa, em dời mũi kim từ P sang Q.'),
   step('Quay cung tâm Q cắt cung tâm P tại K','Giữ kim tại Q, quay cung thứ hai cắt cung trước tại điểm K.','Hai cung bằng nhau giao nhau tại K cách đều hai cạnh góc A.',{type:'arc',center:Q,radius:r2,start:angle(Q,K)-.35,end:angle(Q,K)+.35,aux:true,focusPoints:[K]},'compass',1250,null,'','Em quay cung tâm Q cắt cung trước tại điểm K.'),
   step('Chấm giao điểm K và đặt thước qua A, K','Chấm điểm phụ K rồi đặt thước thẳng đi qua đỉnh A và điểm K kéo tới cạnh BC.','Tia AK chính là tia phân giác của góc BAC.',{type:'point',p:K,name:'K',dx:18,dy:8,aux:true,smoothTouch:true,focusPoints:[K]},'pencil',800,null,'','Em chấm giao điểm K.'),
   step('Kẻ đường phân giác AD cắt cạnh BC tại D','Giữ thước đi qua A và K, kẻ đoạn thẳng AD cắt cạnh đối diện BC tại D.','Dừng đúng trên cạnh BC để xác định chân đường phân giác D.',{type:'line',a:A,b:D,rulerSpan:[A,D],result:true,focusPoints:[A,D]},'ruler',1250,null,'','Đặt thước đi qua A và K, em kẻ đường phân giác A D cắt cạnh B C tại D.'),
   step('Chấm điểm D và đánh dấu hai góc bằng nhau tại đỉnh A','Chấm điểm D trên BC và đánh dấu ∠BAD = ∠DAC cùng 1 gạch trên cung góc.','AD chia góc BAC thành hai góc bằng nhau.',{type:'point',p:D,name:'D',dx:0,dy:26,smoothTouch:true,focusPoints:[D]},'pencil',850,null,'','Em chấm chân đường phân giác D trên cạnh B C.'),
   step('Ký hiệu hai nửa góc A bằng nhau','Đánh dấu hai góc BAD và DAC bằng nhau.','Kiểm chứng độ dài BD và DC ở bước cuối.',{type:'angleMark',vertex:A,start:angle(A,D),end:angle(A,B),radius:38,tickCount:1},'pencil',900,null,'','Em đánh dấu góc B A D bằng góc D A C.'),
   step('Đánh dấu nửa góc còn lại DAC','Đánh dấu cung góc DAC cùng 1 vạch.','Hai nửa góc tại A bằng nhau.',{type:'angleMark',vertex:A,start:angle(A,C),end:angle(A,D),radius:44,tickCount:1},'pencil',900,null,'','Hai góc tại đỉnh A có cùng ký hiệu bằng nhau.'),
   step('So sánh tỉ số và kết luận',`Đo được BD = ${bdCm.toFixed(1)} cm, DC = ${dcCm.toFixed(1)} cm ⇒ BD / DC = 2/3 = AB / AC (${fmtCm(abCm)} / ${fmtCm(acCm)}).`,'Đường phân giác của tam giác chia cạnh đối diện thành hai đoạn tỉ lệ với hai cạnh kề hai đoạn ấy.',{type:'finishSummary',highlightSegments:[{a:A,b:D}],dimensionCallouts:[{a:B,b:D,text:`BD = ${bdCm.toFixed(1)} cm`,offsetY:38},{a:D,b:C,text:`DC = ${dcCm.toFixed(1)} cm`,offsetY:38}],conclusion:'AD là phân giác ∠BAC ⇒ BD / DC = AB / AC = 2/3',items:[`AB/AC = ${fmtCm(abCm)}/${fmtCm(acCm)} = 2/3`,`BD/DC = ${bdCm.toFixed(1)}/${dcCm.toFixed(1)} = 2/3`,'BD / DC = AB / AC']},'none',1350,null,'Đạt nếu ∠BAD = ∠DAC và BD/DC = AB/AC.','Hoàn thành kiểm chứng: đường phân giác A D chia cạnh B C theo đúng tỉ số B D trên D C bằng A B trên A C bằng 2 phần 3.')
  ]
 };
}

export function createBatch4Lessons(){
 return [
  createH812SegmentRatioLesson(),
  createH813ThalesParallelLesson(),
  createH814MidsegmentLesson(),
  createH815ThreeMidsegmentsLesson(),
  createH816AngleBisectorPropertyLesson()
 ];
}
