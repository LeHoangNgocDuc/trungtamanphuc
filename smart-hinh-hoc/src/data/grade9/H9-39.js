import {SVG_UNITS_PER_CM,dist,polar,angleBetweenRaysDeg} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_SUPPORTED,fmtCm,step,circleDrawSteps} from './_helpers.js';

function buildH939Variant({shape='pentagon',includeVariants=false}={}){
 let n,labelTag;
 if(shape==='pentagon'){n=5;labelTag='Ngũ giác đều (n = 5, 72°)';}
 else if(shape==='octagon'){n=8;labelTag='Bát giác đều (n = 8, 45°)';}
 else throw new Error('H9-39: Hình biểu diễn phải là pentagon hoặc octagon.');

 const rCm=3.2,O=[480,285],R=rCm*SVG_UNITS_PER_CM;
 const stepDeg=360/n,stepRad=(2*Math.PI)/n;
 const pts=Array.from({length:n},(_,i)=>polar(O,R,-Math.PI/2+i*stepRad));
 const sides=pts.map((p,i)=>dist(p,pts[(i+1)%n]));
 const allSidesEqual=sides.every(s=>Math.abs(s-sides[0])<1e-5);
 const cAngs=pts.map((p,i)=>angleBetweenRaysDeg(O,p,pts[(i+1)%n]));
 const allCentralOk=cAngs.every(a=>Math.abs(a-stepDeg)<1e-5);
 const verified=allSidesEqual&&allCentralOk&&pts.every(p=>Math.abs(dist(O,p)-R)<1e-6);
 const proof={shape,n,rCm,centralDeg:stepDeg,sideCm:sides[0]/SVG_UNITS_PER_CM,allSidesEqual,allCentralOk,verified};

 const labels=['A','B','C','D','E','F','G','H'].slice(0,n);
 const mark1=polar(O,210,-Math.PI/2+stepRad);
 const checkItems=[
  `${labelTag}: góc ở tâm chia đều ${stepDeg}° quanh tâm O của (O; ${fmtCm(rCm)} cm).`,
  `Tất cả ${n} đỉnh cùng nằm trên (O; R); ${n} cạnh bằng nhau ≈ ${proof.sideCm.toFixed(2)} cm.`,
  'Lưu ý: đây là cách biểu diễn bằng thước đo góc 360°/n (không phải thuật toán thước–compa thuần túy ở phần mở rộng W-11).'
 ];

 const steps=[
  ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
  step(`Chấm đỉnh ${labels[0]} và kẻ bán kính chuẩn O${labels[0]}`,`Chấm đỉnh ${labels[0]} ở đỉnh trên cùng đường tròn và nối bán kính O${labels[0]}.`,`Mỗi cung kế tiếp ứng với góc ở tâm ${stepDeg}°.`,{type:'point',p:pts[0],name:labels[0],smoothTouch:true},'pencil',650,null,'',`Chấm đỉnh đầu tiên ${labels[0]}.`),
  step(`Kẻ bán kính chuẩn O${labels[0]}`,`Nối O với ${labels[0]} làm cạnh chuẩn 0°.`,'Dùng để đặt thước đo góc tại tâm O.',{type:'line',a:O,b:pts[0],rulerSpan:[O,pts[0]],aux:true},'ruler',850,null,'',`Kẻ bán kính O ${labels[0]}.`),
  step(`Đặt thước đo góc đánh dấu góc ở tâm ${stepDeg}°`,`Đặt tâm thước đo góc tại O, vạch 0° dọc O${labels[0]} và chấm vạch ${stepDeg}°.`,`Góc 360°/${n} = ${stepDeg}°.`,{type:'protractorMark',center:O,degrees:stepDeg,rotation:-90,face:-1,markPoint:mark1,aux:true,focusPoints:[O,mark1]},'protractor',1250,{kind:'protractor',center:O,rotation:-90,face:-1,mark:stepDeg},'',`Đánh dấu góc ở tâm ${stepDeg} độ.`),
  step(`Nối bán kính O${labels[1]} và xác định lần lượt các đỉnh còn lại`,`Kẻ bán kính O${labels[1]} cắt đường tròn tại ${labels[1]}.`,'Tiếp tục đánh dấu đều mỗi góc '+stepDeg+'° vòng quanh tâm O.',{type:'line',a:O,b:pts[1],rulerSpan:[O,mark1],aux:true,focusPoints:[pts[1]]},'ruler',950,null,'',`Kẻ bán kính O ${labels[1]}.`),
  ...pts.slice(1).map((p,idx)=>step(`Đánh dấu đỉnh ${labels[idx+1]}`, `Chấm đỉnh ${labels[idx+1]} ở vị trí góc ${(idx+1)*stepDeg}° trên đường tròn.`,'Giữ bán kính cố định R.',{type:'point',p,name:labels[idx+1],smoothTouch:true,focusPoints:[p]},'pencil',550,null,'',`Chấm đỉnh ${labels[idx+1]}.`)),
  ...pts.map((p,i)=>{
   const q=pts[(i+1)%n],la=labels[i],lb=labels[(i+1)%n];
   return step(`Nối cạnh ${la}${lb}`,`Nối đỉnh ${la} với đỉnh kế tiếp ${lb}.`,`Độ dài cạnh ≈ ${proof.sideCm.toFixed(2)} cm.`,{type:'line',a:p,b:q,rulerSpan:[p,q],color:'#0c7866',width:3.4,focusPoints:[p,q]},'ruler',650,null,'',`Nối cạnh ${la} ${lb}.`);
  }),
  step('Kiểm tra và kết luận',`${labelTag} nội tiếp (O; ${fmtCm(rCm)} cm): ${n} cạnh đều ≈ ${proof.sideCm.toFixed(2)} cm, góc ở tâm ${stepDeg}°.`,'Thước đo góc giúp biểu diễn nhanh cả ngũ giác đều (72°) lẫn bát giác đều (45°).',{type:'finishSummary',conclusion:`${labelTag} nội tiếp (O; ${fmtCm(rCm)} cm)`,items:[`Chia góc tâm: ${stepDeg}° × ${n} = 360°`,`${n} cạnh bằng nhau ≈ ${proof.sideCm.toFixed(2)} cm`,'Phương pháp: chia góc bằng thước đo góc']},'none',1300,null,'Đạt nếu các đỉnh thuộc (O) và cách đều nhau góc ở tâm 360°/n.',`Hoàn thành biểu diễn ${shape==='pentagon'?'ngũ giác đều':'bát giác đều'} nội tiếp đường tròn.`)
 ];

 const lesson={
  id:'H9-39',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-supported',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Biểu diễn ngũ giác đều, bát giác đều nội tiếp · ${labelTag}`,sidebarTitle:'Ngũ giác, bát giác đều nội tiếp',
  subtitle:`Biểu diễn đa giác đều ${n} cạnh trên (O; ${fmtCm(rCm)} cm) bằng chia đều góc ở tâm ${stepDeg}°`,
  problem:'Cho đường tròn (O; R). Hãy biểu diễn ngũ giác đều (n = 5, góc 72°) và bát giác đều (n = 8, góc 45°) nội tiếp đường tròn (O).',
  parameters:{shape,n,rCm},tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_SUPPORTED,
  check:checkItems.join(' '),checkItems,geometry:{O,pts,R,n},proof,validation:proof,
  measure:{n,rCm,centralDeg:stepDeg,sideCm:proof.sideCm},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'pentagon',label:'Ngũ giác đều (72°)',lesson:{...lesson,variants:undefined}},
   {id:'octagon',label:'Bát giác đều (45°)',lesson:buildH939Variant({shape:'octagon',includeVariants:false})}
  ];
 }
 return lesson;
}

export function createH939Lesson(opts={}){
 return buildH939Variant({shape:opts.shape||'pentagon',includeVariants:opts.includeVariants!==false});
}
