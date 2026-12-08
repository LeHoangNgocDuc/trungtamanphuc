import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH4,SRC_CH4_12,NOTE_PRACTICE,fmtCm,step} from './_helpers.js';

/** H9-03 – Vẽ hình xác định chiều cao và khoảng cách trong thực tế (tan α = h / d). */
export function createH903Lesson({distCm=7,elevDeg=32}={}){
 if(!(distCm>0&&elevDeg>5&&elevDeg<80))throw new Error('H9-03: Khoảng cách phải dương và góc nâng phải trong khoảng (5°; 80°).');
 const A=[220,420]; // Vị trí người quan sát / giác kế (đặt tại giao điểm ô vở)
 const dPx=distCm*SVG_UNITS_PER_CM;
 const B=[A[0]+dPx,A[1]]; // Chân tháp / tòa nhà trên mặt đất
 const rad=(elevDeg*Math.PI)/180;
 const hPx=dPx*Math.tan(rad);
 const C=[B[0],B[1]-hPx]; // Đỉnh vật cần đo chiều cao
 const hCm=hPx/SVG_UNITS_PER_CM;
 const sightLenCm=dist(A,C)/SVG_UNITS_PER_CM;
 const rightOk=Math.abs(dot2(unitVector(B,A),unitVector(B,C)))<1e-7;
 const angActual=angleBetweenRaysDeg(A,B,C);
 const tanCheck=Math.abs(hCm/distCm-Math.tan(rad))<1e-6;
 const verified=rightOk&&Math.abs(angActual-elevDeg)<1e-5&&tanCheck;
 const proof={distCm,elevDeg,hCm,sightLenCm,rightOk,angActual,tanCheck,verified};
 const markA=polar(A,215,-rad);
 const checkItems=[
  `Khoảng cách nằm ngang đo được AB = ${fmtCm(distCm)} cm (tỉ lệ mô hình), góc nâng α = ${elevDeg}°.`,
  `Đường cao vật cần đo vuông góc mặt đất (CB ⊥ AB tại B).`,
  `Hệ thức lượng thực tế: BC = AB · tan(${elevDeg}°) ≈ ${hCm.toFixed(2)} cm (không ước lượng bằng mắt).`
 ];
 return {
  id:'H9-03',grade:9,chapter:CH4,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình xác định chiều cao và khoảng cách bằng góc nâng',sidebarTitle:'Đo chiều cao và khoảng cách',
  subtitle:`Vẽ mặt đất nằm ngang AB = ${fmtCm(distCm)} cm, dựng góc nâng ${elevDeg}° bằng thước đo góc và đường đứng chiều cao BC`,
  problem:`Mô hình hóa bài toán đo chiều cao của một tháp: người quan sát đứng tại A cách chân tháp B một khoảng nằm ngang biểu diễn bằng ${fmtCm(distCm)} cm, đo được góc nâng nhìn tới đỉnh C là ${elevDeg}°. Hãy dựng hình và tính chiều cao BC theo tỉ số lượng giác.`,
  parameters:{distCm,elevDeg},tools:['Thước thẳng','Ê-ke','Thước đo góc','Bút chì'],source:SRC_CH4_12,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C},proof,validation:proof,
  measure:{distCm,hCm,elevDeg},
  steps:[
   step('Vẽ đường mặt đất nằm ngang','Em kẻ đường thẳng nằm ngang biểu diễn mặt đất phẳng để xác định vị trí quan sát A và chân tháp B.','Mặt đất được xem là đường thẳng nằm ngang vuông góc với phương thẳng đứng.',{type:'line',a:[160,420],b:[760,420],aux:true,rulerSpan:[[160,420],[760,420]]},'ruler',1000,null,'','Em kẻ đường thẳng nằm ngang biểu diễn mặt đất phẳng.'),
   step('Chấm vị trí người quan sát A và chân vật cần đo B','Chấm điểm A tại vị trí đặt giác kế trên giao điểm lưới ô vở.','A và B phải cách đúng khoảng cách nằm ngang d của bài toán.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',800,null,'','Em chấm vị trí người quan sát A.'),
   step(`Kẻ đoạn khoảng cách nằm ngang AB = ${fmtCm(distCm)} cm`,`Đo trên mặt đất từ A sang phải đúng ${fmtCm(distCm)} cm rồi kẻ đoạn AB.`,'Đây là khoảng cách nằm ngang d từ người quan sát đến chân vật.',{type:'line',a:A,b:B,rulerSpan:[A,[700,420]],result:true},'ruler',1150,null,'',`Kẻ đoạn nằm ngang A B dài ${fmtCm(distCm)} xăng-ti-mét biểu diễn khoảng cách tới chân tháp.`),
   step('Chấm chân đối tượng cần đo B','Chấm điểm B tại vạch 7 cm ngay trên đường mặt đất.','Phương thẳng đứng của tháp luôn vuông góc với mặt đất tại B.',{type:'point',p:B,name:'B',smoothTouch:true,focusPoints:[B]},'pencil',800,null,'','Em chấm điểm B là chân đối tượng cần đo.'),
   step('Đặt ê-ke dựng đường thẳng đứng biểu diễn chiều cao tại B','Áp một cạnh góc vuông ê-ke trùng với AB, đỉnh vuông tại B rồi kẻ tia thẳng đứng lên trên.','Chiều cao thực tế phải đo theo phương vuông góc với mặt đất.',{type:'line',a:B,b:[B[0],130],withSetSquare:true,setSquareAt:B,along:[-260,0],side:1,aux:true,focusPoints:[B]},'setsquare',1250,{kind:'setsquare',at:B,along:[-260,0],side:1},'','Đặt ê ke vuông góc tại B và dựng đường thẳng đứng lên trên.'),
   step(`Đặt thước đo góc tại A đánh dấu góc nâng α = ${elevDeg}°`,`Đặt tâm thước đo góc tại A, căn vạch 0° trùng mặt đất AB và chấm vạch ${elevDeg}°.`,'Góc nâng được tính từ tia nằm ngang nhìn chếch lên phía trên.',{type:'protractorMark',center:A,degrees:elevDeg,rotation:0,face:1,markPoint:markA,aux:true,focusPoints:[A,markA]},'protractor',1300,{kind:'protractor',center:A,rotation:0,face:1,mark:elevDeg},'',`Đặt thước đo góc tại A, đánh dấu góc nâng ${elevDeg} độ.`),
   step('Kẻ tia ngắm từ A hướng lên đỉnh C','Đặt thước qua A và dấu góc vừa chấm, kẻ tia ngắm nét đứt cắt đường thẳng đứng tại điểm C.','Đỉnh C chính là giao điểm giữa tia ngắm và đường thẳng đứng qua B.',{type:'line',a:A,b:C,aux:true,rulerSpan:[A,polar(A,dist(A,C)+45,-rad)]},'ruler',1200,null,'','Đặt thước qua A và điểm đánh dấu, kẻ tia ngắm hướng lên cắt đường đứng tại C.'),
   step('Chấm đỉnh C của vật cần đo','Chấm giao điểm C trên đỉnh vật cần đo chiều cao.','Tam giác ABC là tam giác vuông tại B.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',850,null,'','Em chấm đỉnh C của tháp.'),
   step('Tô đậm đoạn chiều cao BC và tia ngắm AC','Tô rõ đoạn thẳng đứng BC biểu diễn chiều cao h cần tính.','Dừng đúng tại C.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1050,null,'','Em tô rõ đoạn thẳng đứng B C biểu diễn chiều cao cần đo.'),
   step('Tô rõ đoạn tia ngắm AC','Nối liền tia ngắm từ mắt A tới đỉnh C tạo hoàn chỉnh tam giác vuông ABC.','Cạnh AC là cạnh huyền; BC là cạnh đối của góc nâng A.',{type:'line',a:A,b:C,rulerSpan:[A,C],result:true},'ruler',1000,null,'','Em tô rõ cạnh huyền A C hoàn thiện tam giác vuông mô hình.'),
   step('Đánh dấu góc vuông tại B và góc nâng tại A','Vẽ ký hiệu góc vuông tại chân B và cung góc nâng 32° tại A.','Từ đó áp dụng h = d · tan(α) chính xác.',{type:'rightAngle',vertex:B,u:[-1,0],v:[0,-1],size:15},'pencil',900,null,'','Đánh dấu góc vuông tại chân B.'),
   step('Đánh dấu cung góc nâng tại A','Vẽ ký hiệu cung góc α tại vị trí quan sát A.','Góc nâng nằm giữa tia nằm ngang AB và tia ngắm AC.',{type:'angleMark',vertex:A,start:-rad,end:0,radius:48,tickCount:1},'pencil',850,null,'','Đánh dấu góc nâng tại A.'),
   step('Tính theo hệ thức lượng và kết luận',`Theo hệ thức lượng tam giác vuông ABC (vuông tại B): BC = AB · tan(${elevDeg}°) = ${fmtCm(distCm)} · tan(${elevDeg}°) ≈ ${hCm.toFixed(2)} cm.`,'Không dùng mắt ước lượng độ cao; luôn tính bằng công thức tan α = BC / AB.',{type:'finishSummary',highlightRightAngle:{vertex:B,u:[-1,0],v:[0,-1],size:15},dimensionCallouts:[{a:A,b:B,text:`d = ${fmtCm(distCm)} cm`,offsetY:34}],conclusion:`h = BC = AB · tan(${elevDeg}°) ≈ ${hCm.toFixed(2)} cm`,items:[`Góc nâng α = ${elevDeg}°`,`CB ⊥ AB tại B`,`tan α = BC / AB`]},'none',1350,null,'Đạt nếu CB ⊥ AB, ∠BAC = α và BC = AB · tan(α).',`Áp dụng hệ thức lượng trong tam giác vuông A B C: chiều cao B C bằng A B nhân tang ${elevDeg} độ, xấp xỉ ${hCm.toFixed(2)} xăng-ti-mét.`)
  ]
 };
}
