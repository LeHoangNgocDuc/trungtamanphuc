import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 angle,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-38 – Vẽ lục giác đều nội tiếp đường tròn bằng 6 bước đặt dây cung bằng đúng bán kính R. */
export function createH938Lesson({rCm=3.2}={}){
 if(!(rCm>1.5&&rCm<=4.2))throw new Error('H9-38: Bán kính phải nằm trong (1,5; 4,2] cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const pts=Array.from({length:6},(_,i)=>polar(O,R,-Math.PI/2+i*(Math.PI/3)));
 const [A,B,C,D,E,F]=pts;
 const sideLens=pts.map((p,i)=>dist(p,pts[(i+1)%6]));
 const allSidesR=sideLens.every(s=>Math.abs(s-R)<1e-5);
 const intAngs=pts.map((p,i)=>angleBetweenRaysDeg(p,pts[(i+5)%6],pts[(i+1)%6]));
 const allInt120=intAngs.every(a=>Math.abs(a-120)<1e-4);
 const verified=allSidesR&&allInt120&&pts.every(p=>Math.abs(dist(O,p)-R)<1e-6);
 const proof={rCm,sideCm:sideLens[0]/SVG_UNITS_PER_CM,intDeg:intAngs[0],allSidesR,allInt120,verified};

 const labels=['A','B','C','D','E','F'];
 const stepArc=(from,to,la,lb,prevAng)=>([
  step(`Dời kim compa giữ nguyên bán kính R sang ${la}`,`Nhấc mũi kim chuyển sang ${la}, giữ tuyệt đối độ mở compa đúng bằng R = ${fmtCm(rCm)} cm.`,'Không làm thay đổi khẩu độ compa giữa các bước chia.',{type:'compassTransfer',from:prevAng?from:O,to:from,radius:R,fromAngle:prevAng??angle(O,from),angle:angle(from,to)-0.25,startLift:20,badge:`Giữ R = ${fmtCm(rCm)} cm`,focusPoints:[from]},'compass',850,{kind:'compass',center:from,radius:R,angle:angle(from,to)-0.25},'',`Giữ nguyên độ mở bằng bán kính R, đặt kim tại ${la}.`),
  step(`Quay cung tâm ${la} bán kính R cắt đường tròn tại ${lb}`,`Giữ kim tại ${la}, quay cung bán kính R cắt đường tròn tại đỉnh kế tiếp ${lb}.`,`Dây cung ${la}${lb} đúng bằng bán kính R nên chắn cung 60°.`,{type:'arc',center:from,radius:R,start:angle(from,to)-0.25,end:angle(from,to)+0.25,aux:true,focusPoints:[to]},'compass',950,null,'',`Quay cung tâm ${la} cắt đường tròn tại đỉnh ${lb}.`),
  step(`Chấm đỉnh ${lb}`,`Đánh dấu giao điểm ${lb} trên đường tròn.`,`O${la}${lb} là một tam giác đều cạnh R.`,{type:'point',p:to,name:lb,smoothTouch:true,focusPoints:[to]},'pencil',600,null,'',`Đánh dấu đỉnh ${lb}.`)
 ]);

 const checkItems=[
  `Giữ nguyên khẩu độ compa đúng bằng bán kính R = ${fmtCm(rCm)} cm bước liên tiếp 6 lần trên đường tròn.`,
  `Sáu cạnh bằng đúng bán kính: AB = BC = CD = DE = EF = FA = R = ${fmtCm(rCm)} cm.`,
  'Sáu góc trong của lục giác đều đều bằng 120°; lục giác đều gồm 6 tam giác đều ghép lại.'
 ];

 return {
  id:'H9-38',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ lục giác đều nội tiếp đường tròn',sidebarTitle:'Lục giác đều nội tiếp',
  subtitle:`Quay đường tròn (O; ${fmtCm(rCm)} cm), giữ nguyên khẩu độ R bước liên tiếp 6 cung chia vòng tròn tại A, B, C, D, E, F rồi nối`,
  problem:`Vẽ đường tròn (O; ${fmtCm(rCm)} cm). Bằng compa (giữ nguyên khẩu độ bằng bán kính R) và thước thẳng, hãy dựng lục giác đều ABCDEF nội tiếp đường tròn (O).`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,C,D,E,F,R},proof,validation:proof,
  measure:{rCm,sideCm:proof.sideCm,intDeg:proof.intDeg},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Chấm đỉnh đầu tiên A và giữ nguyên độ mở compa đúng bằng R','Chấm đỉnh A trên đường tròn (O) làm điểm xuất phát.','Vì R là cạnh lục giác đều nội tiếp (ΔOAB đều có cạnh = R, góc tâm = 60°), ta giữ nguyên đúng khẩu độ R.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',750,null,'','Chấm đỉnh xuất phát A trên đường tròn.'),
   ...stepArc(A,B,'A','B',null),
   ...stepArc(B,C,'B','C',angle(A,B)+0.25),
   ...stepArc(C,D,'C','D',angle(B,C)+0.25),
   ...stepArc(D,E,'D','E',angle(C,D)+0.25),
   ...stepArc(E,F,'E','F',angle(D,E)+0.25),
   ...pts.map((p,i)=>{
    const q=pts[(i+1)%6],la=labels[i],lb=labels[(i+1)%6];
    return step(`Nối cạnh ${la}${lb}`,`Đặt thước nối hai đỉnh liền kề ${la} và ${lb}.`,`Mỗi cạnh bằng đúng R = ${fmtCm(rCm)} cm.`,{type:'line',a:p,b:q,rulerSpan:[p,q],color:'#0c7866',width:3.6,focusPoints:[p,q]},'ruler',750,null,'',`Nối cạnh ${la} ${lb}.`);
   }),
   step('Minh họa tam giác đều OAB kiểm chứng FA = R','Kẻ bán kính OA và OB để thấy ΔOAB đều cạnh R và góc ở tâm 60°.', 'Chính xác nhờ giữ khẩu độ compa = R, bước cuối từ F về A khép kín vừa vặn đúng R.',{type:'line',a:O,b:A,rulerSpan:[O,A],color:'#155fa0',width:2.2},'ruler',750,null,'','Kẻ bán kính phụ O A.'),
   step('Kẻ bán kính OB','Nối O với B hoàn chỉnh ΔOAB đều cạnh R.','Tổng 6 góc 60° = 360° vừa tròn 1 vòng.',{type:'line',a:O,b:B,rulerSpan:[O,B],color:'#155fa0',width:2.2},'ruler',750,null,'','Kẻ bán kính phụ O B.'),
   step('Kiểm tra và kết luận',`Lục giác đều ABCDEF nội tiếp (O; ${fmtCm(rCm)} cm) có 6 cạnh = R = ${fmtCm(rCm)} cm và 6 góc đều = 120°.`,'Kiểm chứng sai số: đoạn cuối FA phải khớp đúng độ mở compa R ban đầu.',{type:'finishSummary',conclusion:`Lục giác đều ABCDEF nội tiếp (O; ${fmtCm(rCm)} cm) · cạnh = R`,items:[`Khẩu độ compa giữ nguyên R = ${fmtCm(rCm)} cm`,'6 góc ở tâm bằng nhau = 60°','6 góc trong = 120°, 6 cạnh = R']},'none',1300,null,'Đạt nếu 6 đỉnh thuộc (O), mọi cạnh bằng R và mọi góc bằng 120°.','Hoàn thành bài dựng lục giác đều nội tiếp đường tròn.')
  ]
 };
}
