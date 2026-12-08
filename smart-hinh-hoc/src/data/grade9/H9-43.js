import {dist,dot2,unitVector,mathToSvg,sampleParabolaPoints} from '../../core/geometry.js';
import {CH6,SRC_CH6_18,NOTE_SUPPORTED,step} from './_helpers.js';

/** H9-43 – Dựng các cặp điểm đối xứng qua trục tung Oy của đồ thị parabol y = ax². */
export function createH943Lesson({aCoeff=0.5}={}){
 if(!Number.isFinite(aCoeff)||aCoeff===0||Math.abs(aCoeff)>1.5)throw new Error('H9-43: Hệ số a ≠ 0 và phù hợp khung hình.');
 const origin=aCoeff>0?[480,415]:[480,145];
 const yMin=aCoeff>0?-1:-7,yMax=aCoeff>0?7:1;
 const unit=42;

 const curvePts=sampleParabolaPoints(aCoeff,origin,unit,-3.5,3.5,91);
 const A=mathToSvg(origin,unit,-3,aCoeff*9),Ap=mathToSvg(origin,unit,3,aCoeff*9);
 const B=mathToSvg(origin,unit,-2,aCoeff*4),Bp=mathToSvg(origin,unit,2,aCoeff*4);
 const H=mathToSvg(origin,unit,0,aCoeff*9),K=mathToSvg(origin,unit,0,aCoeff*4);

 const symA=Math.abs(dist(A,H)-dist(H,Ap))<1e-6&&Math.abs(A[1]-Ap[1])<1e-6;
 const symB=Math.abs(dist(B,K)-dist(K,Bp))<1e-6&&Math.abs(B[1]-Bp[1])<1e-6;
 const perpA=Math.abs(dot2(unitVector(A,Ap),[0,-1]))<1e-7;
 const perpB=Math.abs(dot2(unitVector(B,Bp),[0,-1]))<1e-7;
 const verified=symA&&symB&&perpA&&perpB;
 const proof={aCoeff,symA,symB,perpA,perpB,verified};

 const checkItems=[
  `Hai điểm đối xứng A(−3; ${aCoeff*9}) và A'(3; ${aCoeff*9}) có cùng tung độ, hoành độ đối nhau.`,
  `Tương tự B(−2; ${aCoeff*4}) và B'(2; ${aCoeff*4}) đối xứng qua trục tung Oy.`,
  'Trục tung Oy là đường trung trực của cả đoạn AA\' (tại H) và đoạn BB\' (tại K).'
 ];

 return {
  id:'H9-43',grade:9,chapter:CH6,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Dựng các cặp điểm đối xứng qua trục tung của đồ thị parabol',sidebarTitle:'Đối xứng trục của parabol',
  subtitle:'Dựng nhánh phải parabol rồi lấy đối xứng qua trục tung Oy bằng thước & compa cho cặp điểm A–A\' và B–B\'',
  problem:`Cho parabol (P): y = ${aCoeff}x². Hãy dựng hai cặp điểm đối xứng A(−3; ${aCoeff*9}) ↔ A'(3; ${aCoeff*9}) và B(−2; ${aCoeff*4}) ↔ B'(2; ${aCoeff*4}) qua trục tung Oy và kiểm chứng Oy là trung trực của AA', BB'.`,
  parameters:{aCoeff},tools:['Thước thẳng','Compa','Ê-ke','Bút chì'],source:SRC_CH6_18,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{origin,unit,A,Ap,B,Bp,H,K,curvePts},proof,validation:proof,
  measure:{aCoeff,ahPx:dist(A,H),haPx:dist(H,Ap)},
  steps:[
   step('Vẽ hệ trục tọa độ Oxy và đường parabol y = ' + aCoeff + 'x²','Dựng hệ trục tọa độ Oxy cân đối quanh trục tung Oy.', 'Trục tung Oy là trục đối xứng của parabol y = ax².',{type:'coordGrid',origin,unit,xMin:-4,xMax:4,yMin,yMax,showSubGrid:true,focusPoints:[origin]},'ruler',1300,null,'','Dựng hệ trục tọa độ O x y.'),
   step('Vẽ đường parabol y = ' + aCoeff + 'x²','Vẽ đường parabol trơn qua gốc O(0; 0).','Mỗi điểm ở nhánh trái đều có một điểm đối xứng nằm trên nhánh phải qua Oy.',{type:'curve',pts:curvePts,color:'#0c7866',width:3.4,result:true,focusPoints:[origin]},'pencil',1550,null,'','Vẽ đường parabol y bằng 0,5 x bình phương.'),
   step(`Chấm hai điểm A(−3; ${aCoeff*9}) và B(−2; ${aCoeff*4}) ở nhánh trái`,`Chấm điểm A tại x = −3 trên nhánh trái parabol.`,'Do (−x)² = x² nên điểm đối xứng phía phải có cùng tung độ.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',700,null,'','Chấm điểm A ở nhánh trái parabol.'),
   step(`Chấm điểm B(−2; ${aCoeff*4}) trên nhánh trái`,`Chấm điểm B ứng với x = −2.`,'Chuẩn bị gióng vuông góc sang trục Oy và lấy đối xứng.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',700,null,'','Chấm điểm B trên nhánh trái.'),
   step('Kẻ đường thẳng qua A vuông góc với Oy cắt tại H rồi kéo dài sang phải','Kẻ đường ngang từ A cắt trục tung tại H và kéo dài bằng thước sang nhánh phải.','Đường vuông góc với Oy thì song song với Ox.',{type:'line',a:A,b:Ap,rulerSpan:[A,Ap],aux:true,focusPoints:[A,H,Ap]},'ruler',1100,null,'','Kẻ đoạn nằm ngang qua A vuông góc trục tung cắt tại H rồi kéo sang phải.'),
   step('Chấm giao điểm H trên Oy và đo chuyển khoảng cách HA = HA\' bằng compa','Chấm giao điểm H trên trục tung Oy.','Dùng compa đặt tại H mở bán kính HA rồi đánh dấu đối diện tại A\'.',{type:'point',p:H,name:'H',aux:true,smoothTouch:true,focusPoints:[H]},'pencil',650,null,'','Chấm giao điểm H trên trục tung.'),
   step('Dùng compa chuyển khoảng cách HA sang phía bên phải dựng A\'','Đặt mũi kim compa tại H mở tới A và quay sang phải cắt tia ngang tại điểm A\'.','HA\' = HA và AA\' ⊥ Oy nên A\' đối xứng A qua Oy.',{type:'arc',center:H,radius:dist(H,A),start:-0.22,end:0.22,aux:true,focusPoints:[Ap]},'compass',1100,{kind:'compass',center:H,radius:dist(H,A),angle:0},'','Đặt kim com pa tại H, quay cung bán kính H A sang bên phải cắt tại A phẩy.'),
   step('Chấm điểm đối xứng A\' trên nhánh phải','Đánh dấu điểm A\'(3; ' + (aCoeff*9) + ') đúng trên nhánh phải của parabol.','A và A\' cùng tung độ, hoành độ trái dấu.',{type:'point',p:Ap,name:"A'",smoothTouch:true,color:'#c04b14',focusPoints:[Ap]},'pencil',750,null,'','Chấm điểm đối xứng A phẩy.'),
   step('Kẻ đoạn vuông góc qua B cắt Oy tại K rồi kéo sang phải tìm B\'','Kẻ đoạn ngang qua B cắt trục tung tại K kéo sang nhánh phải tới B\'.','KB\' = KB và BB\' ⊥ Oy tại K.',{type:'line',a:B,b:Bp,rulerSpan:[B,Bp],aux:true,focusPoints:[B,K,Bp]},'ruler',1050,null,'','Kẻ đoạn nằm ngang qua B vuông góc trục tung cắt tại K.'),
   step('Chấm K và chuyển cung KB sang B\'','Chấm K trên trục tung Oy.','Dùng compa chuyển khoảng cách KB sang phải.',{type:'point',p:K,name:'K',aux:true,smoothTouch:true,focusPoints:[K]},'pencil',650,null,'','Chấm điểm K trên trục tung.'),
   step('Chấm điểm đối xứng B\' trên nhánh phải','Đánh dấu điểm B\'(2; ' + (aCoeff*4) + ') đối xứng với B qua Oy.','B\' nằm ngay trên parabol.',{type:'point',p:Bp,name:"B'",smoothTouch:true,color:'#c04b14',focusPoints:[Bp]},'pencil',750,null,'','Chấm điểm đối xứng B phẩy.'),
   step('Đánh dấu góc vuông tại H, K và hai cặp đoạn bằng nhau','Vẽ ký hiệu góc vuông tại H (AA\' ⊥ Oy) và ký hiệu HA = HA\', KB = KB\'.','Trục tung Oy là trung trực của mọi đoạn nối cặp điểm đối xứng.',{type:'rightAngle',vertex:H,u:[1,0],v:[0,1],size:12,focusPoints:[H]},'pencil',750,null,'','Đánh dấu góc vuông tại H.'),
   step('Ký hiệu HA = HA\' và KB = KB\'','Gạch ký hiệu bằng nhau chứng tỏ H là trung điểm AA\' và K là trung điểm BB\'.','Đồ thị hàm số y = ax² đối xứng qua trục Oy.',{type:'ticks',pairs:[{a:A,b:H,count:1},{a:H,b:Ap,count:1},{a:B,b:K,count:2},{a:K,b:Bp,count:2}],count:1,focusPoints:[H,K]},'pencil',850,null,'','Ký hiệu H A bằng H A phẩy và K B bằng K B phẩy.'),
   step('Kiểm tra và kết luận',`Oy ⊥ AA' tại trung điểm H và Oy ⊥ BB' tại trung điểm K ⇒ (P): y = ${aCoeff}x² nhận Oy làm trục đối xứng.`,'Khi vẽ parabol, chỉ cần tính nhánh bên phải rồi lấy đối xứng qua trục Oy.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[1,0],v:[0,1],size:12},conclusion:`Parabol y = ${aCoeff}x² nhận trục tung Oy làm trục đối xứng`,items:[`A(−3; ${aCoeff*9}) ↔ A'(3; ${aCoeff*9})`,`B(−2; ${aCoeff*4}) ↔ B'(2; ${aCoeff*4})`,'Oy là trung trực của AA\' và BB\'']},'none',1300,null,'Đạt nếu Oy ⊥ AA\', HA = HA\' và A, A\' đều thuộc parabol y = ax².','Hoàn thành bài dựng các cặp điểm đối xứng qua trục tung của parabol.')
  ]
 };
}
