import {
 SVG_UNITS_PER_CM,
 dist,
 dot2,
 unitVector,
 lineCircleIntersections
} from '../../core/geometry.js';
import {CH5,SRC_CH5_14,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-07 – Vẽ dây cung vuông góc với một đường kính và trung điểm dây. */
export function createH907Lesson({rCm=3.2,ohCm=1.6}={}){
 if(!(rCm>1.5&&rCm<=4.2&&ohCm>0&&ohCm<rCm))throw new Error('H9-07: Cần có 0 < OH < R và R ≤ 4,2 cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM,ohPx=ohCm*SVG_UNITS_PER_CM;
 const A=[O[0]-R,O[1]],B=[O[0]+R,O[1]]; // Đường kính AB ngang
 const H=[O[0]+ohPx,O[1]];
 const cuts=lineCircleIntersections([H[0],H[1]-R-40],[H[0],H[1]+R+40],O,R);
 if(cuts.length!==2)throw new Error('H9-07: Không tìm được hai giao điểm của dây cung vuông góc đường kính.');
 const [C,D]=[...cuts].sort((u,v)=>u[1]-v[1]);

 const ch=dist(C,H),hd=dist(H,D);
 const perpOk=Math.abs(dot2(unitVector(A,B),unitVector(C,D)))<1e-7;
 const midOk=Math.abs(ch-hd)<1e-6;
 const pythOk=Math.abs(ch-Math.sqrt(R*R-ohPx*ohPx))<1e-5;
 const verified=perpOk&&midOk&&pythOk;
 const proof={rCm,ohCm,chCm:ch/SVG_UNITS_PER_CM,hdCm:hd/SVG_UNITS_PER_CM,perpOk,midOk,pythOk,verified};

 const checkItems=[
  'Đường kính AB vuông góc với dây CD tại điểm H (CD ⊥ AB).',
  `H là trung điểm của dây CD: HC = HD = √(R² − OH²) ≈ ${(ch/SVG_UNITS_PER_CM).toFixed(2)} cm.`,
  'Quan hệ đường kính – dây cung: đường kính vuông góc dây cung thì đi qua trung điểm dây ấy.'
 ];

 return {
  id:'H9-07',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ dây cung vuông góc với một đường kính và trung điểm dây',sidebarTitle:'Đường kính vuông góc dây',
  subtitle:`Dùng ê-ke dựng dây CD ⊥ AB tại H trên (O; ${fmtCm(rCm)} cm) và kiểm chứng HC = HD`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm) và đường kính AB. Lấy điểm H trên đoạn OB sao cho OH = ${fmtCm(ohCm)} cm, dựng dây CD vuông góc với AB tại H. Chứng minh và kiểm tra HC = HD.`,
  parameters:{rCm,ohCm},tools:['Compa','Thước thẳng','Ê-ke','Bút chì'],source:SRC_CH5_14,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,H,C,D,R},proof,validation:proof,
  measure:{rCm,ohCm,hcCm:proof.chCm,hdCm:proof.hdCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm A, B và kẻ đường kính AB đi qua tâm O','Đặt thước qua tâm O kẻ đường kính nằm ngang AB cắt đường tròn tại A và B.','Đường kính AB đi qua chính tâm O.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true,focusPoints:[A,B]},'ruler',1150,null,'','Kẻ đường kính A B nằm ngang đi qua tâm O.'),
   step('Đánh dấu hai đầu đường kính A và B','Chấm hai điểm A, B trên đường tròn.','AB = 2R.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',700,null,'','Đánh dấu đầu mút A.'),
   step('Đánh dấu đầu mút B','Chấm điểm B ở đầu bên phải đường kính.','Tiếp theo lấy điểm H trên bán kính OB.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',700,null,'','Đánh dấu đầu mút B.'),
   step(`Lấy điểm H trên OB cách O ${fmtCm(ohCm)} cm`,`Đánh dấu điểm H trên OB sao cho OH = ${fmtCm(ohCm)} cm.`,'H phải nằm bên trong đường tròn (OH < R).',{type:'point',p:H,name:'H',smoothTouch:true,focusPoints:[H]},'pencil',850,null,'',`Lấy điểm H trên O B cách O ${fmtCm(ohCm)} xăng-ti-mét.`),
   step('Đặt ê-ke vuông góc với đường kính AB tại H','Áp một cạnh góc vuông ê-ke trùng với AB, đỉnh vuông đặt đúng tại H.','Không nghiêng ê-ke làm dây không vuông góc.',{type:'setSquarePlace',at:H,along:[-240,0],side:1,focusPoints:[H]},'setsquare',1150,{kind:'setsquare',at:H,along:[-240,0],side:1},'','Áp ê ke trùng với đường kính A B, đặt đỉnh vuông tại điểm H.'),
   step('Dựng dây cung CD đi qua H vuông góc với AB','Kẻ đường thẳng qua H theo cạnh góc vuông kia của ê-ke cắt đường tròn tại C và D.','C và D là giao điểm trên đường tròn.',{type:'line',a:[H[0],C[1]-22],b:[H[0],D[1]+22],withSetSquare:true,setSquareAt:H,along:[-240,0],side:1,aux:true,focusPoints:[C,D]},'setsquare',1200,null,'','Dựng đường thẳng vuông góc với A B tại H cắt đường tròn tại C và D.'),
   step('Đánh dấu hai giao điểm C và D trên đường tròn','Chấm hai giao điểm C (trên) và D (dưới) trên đường tròn.','CD là dây cung vuông góc với đường kính AB tại H.',{type:'point',p:C,name:'C',smoothTouch:true,focusPoints:[C]},'pencil',750,null,'','Đánh dấu giao điểm C.'),
   step('Đánh dấu điểm D','Chấm điểm D ở phía dưới.','Tô đậm dây cung CD.',{type:'point',p:D,name:'D',smoothTouch:true,focusPoints:[D]},'pencil',750,null,'','Đánh dấu giao điểm D.'),
   step('Tô đậm dây cung CD','Đặt thước tô rõ dây cung CD nối hai điểm C, D qua H.','Nhìn trực quan hai nửa HC và HD đối xứng qua AB.',{type:'line',a:C,b:D,rulerSpan:[C,D],color:'#0c7866',width:4,focusPoints:[C,D]},'ruler',1050,null,'','Tô rõ dây cung C D.'),
   step('Đánh dấu góc vuông tại H và hai nửa bằng nhau HC = HD','Vẽ ký hiệu góc vuông tại H và đánh dấu gạch bằng nhau trên HC, HD.','ΔOCD cân tại O có OH là đường cao nên cũng là trung tuyến.',{type:'rightAngle',vertex:H,u:[-1,0],v:[0,-1],size:14,focusPoints:[H]},'pencil',850,null,'','Đánh dấu góc vuông tại H.'),
   step('Ký hiệu HC = HD','Đánh dấu hai vạch bằng nhau trên đoạn HC và HD.','H là trung điểm của dây CD.',{type:'ticks',pairs:[{a:C,b:H,count:1},{a:H,b:D,count:1}],count:1,focusPoints:[H]},'pencil',850,null,'','Ký hiệu H C bằng H D.'),
   step('Kiểm tra và kết luận',`AB ⊥ CD tại H ⇒ H là trung điểm của CD (HC = HD ≈ ${(ch/SVG_UNITS_PER_CM).toFixed(2)} cm).`,'Nhớ điều kiện ngược: dây CD không phải đường kính qua trung điểm H của một dây không qua tâm cũng vuông góc dây đó.',{type:'finishSummary',highlightRightAngle:{vertex:H,u:[-1,0],v:[0,-1],size:14},conclusion:'Đường kính AB ⊥ dây CD tại H ⇒ H là trung điểm CD (HC = HD)',items:[`OH = ${fmtCm(ohCm)} cm < R`,`AB ⊥ CD tại H`,`HC = HD ≈ ${(ch/SVG_UNITS_PER_CM).toFixed(2)} cm`]},'none',1300,null,'Đạt nếu CD ⊥ AB tại H và HC = HD = √(R² − OH²).','Hoàn thành bài đường kính vuông góc dây cung đi qua trung điểm của dây.')
  ]
 };
}
