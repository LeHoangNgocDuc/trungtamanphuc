import {mathToSvg} from '../../core/geometry.js';
import {CH6,SRC_CH6_18,NOTE_PRACTICE,step} from './_helpers.js';

function buildH941Variant({mode='pos',includeVariants=false}={}){
 let aCoeff,origin,yMin,yMax,labelTag;
 if(mode==='pos'){
  aCoeff=0.5;origin=[480,415];yMin=-1;yMax=7;
  labelTag='y = 0,5x² (a > 0, bề lõm lên trên)';
 }else if(mode==='neg'){
  aCoeff=-0.5;origin=[480,145];yMin=-7;yMax=1;
  labelTag='y = −0,5x² (a < 0, bề lõm xuống dưới)';
 }else{
  throw new Error('H9-41: Biến thể phải là pos hoặc neg.');
 }

 const unit=42,xMin=-4,xMax=4;
 const xs=[-3,-2,-1,0,1,2,3];
 const names=['A','B','C','M₀','D','E','F'];
 const pts=xs.map((x,i)=>({
  x,
  y:aCoeff*x*x,
  name:names[i],
  p:mathToSvg(origin,unit,x,aCoeff*x*x)
 }));
 const eqCheck=pts.every(pt=>{
  const xActual=(pt.p[0]-origin[0])/unit;
  const yActual=(origin[1]-pt.p[1])/unit;
  return Math.abs(yActual-aCoeff*xActual*xActual)<1e-8;
 });
 const symCheck=pts.every((pt,i)=>Math.abs(pt.y-pts[pts.length-1-i].y)<1e-8);
 const verified=eqCheck&&symCheck&&aCoeff!==0;
 const proof={mode,aCoeff,eqCheck,symCheck,pointCount:pts.length,verified};

 const xTwo=pts.find(q=>q.x===2);
 const xTwoProjX=mathToSvg(origin,unit,2,0);
 const xTwoProjY=mathToSvg(origin,unit,0,aCoeff*4);
 const checkItems=[
  `Hệ trục tọa độ vuông góc Oxy với O(${origin[0]}; ${origin[1]}), 1 đơn vị = ${unit} px.`,
  `7 điểm lập từ bảng giá trị đều thỏa mãn chính xác y = ${aCoeff}x² (x ∈ {−3..3}).`,
  'Các điểm đối xứng qua trục Oy có tung độ bằng nhau.'
 ];

 const steps=[
  step('Vẽ hệ trục tọa độ Oxy với trục hoành Ox, trục tung Oy và gốc O','Dựng hai trục vuông góc Ox (nằm ngang) và Oy (thẳng đứng) cắt nhau tại gốc tọa độ O, chia đều đơn vị trên hai trục.',aCoeff>0?'Với a > 0, đồ thị nằm hoàn toàn phía trên trục hoành (y ≥ 0) nên ta chừa nhiều phần trục tung dương.':'Với a < 0, đồ thị nằm phía dưới trục hoành (y ≤ 0) nên chừa phần trục tung âm rộng.',{type:'coordGrid',origin,unit,xMin,xMax,yMin,yMax,showSubGrid:true,focusPoints:[origin]},'ruler',1450,null,'','Dựng hệ trục tọa độ vuông góc O x y với các vạch chia đơn vị đều nhau.'),
  step('Chấm gốc tọa độ O(0; 0) thuộc đồ thị','Tại x = 0 thì y = 0 nên gốc tọa độ O(0; 0) là điểm thấp nhất hoặc cao nhất (đỉnh parabol).','Luôn chấm đúng giao điểm hai trục tại O.',{type:'point',p:pts[3].p,name:'',smoothTouch:true,color:'#c04b14',focusPoints:[pts[3].p]},'pencil',750,null,'','Chấm điểm gốc tọa độ O thuộc đồ thị.'),
  step(`Gióng tọa độ xác định điểm E(2; ${aCoeff*4})`,`Từ x = 2 trên trục Ox gióng thẳng đứng lên (hoặc xuống), từ y = ${aCoeff*4} trên Oy gióng ngang: giao điểm là điểm E(2; ${aCoeff*4}).`,'Dùng nét đứt mảnh để gióng vuông góc với hai trục.',{type:'line',a:xTwoProjX,b:xTwo.p,aux:true,focusPoints:[xTwo.p]},'ruler',900,null,'','Gióng vuông góc từ x bằng 2 trên trục hoành.'),
  step(`Gióng ngang từ tung độ y = ${aCoeff*4}`,`Kẻ đường gióng nằm ngang từ y = ${aCoeff*4} trên trục tung cắt đường gióng thẳng đứng tại điểm E.`,'Tọa độ đúng của điểm E là (2; '+(aCoeff*4)+').',{type:'line',a:xTwoProjY,b:xTwo.p,aux:true,focusPoints:[xTwo.p]},'ruler',900,null,'','Gióng ngang từ tung độ y để gặp nhau tại E.'),
  ...pts.filter(q=>q.x!==0).map(q=>step(`Chấm điểm ${q.name}(${q.x}; ${q.y})`,`Xác định điểm ${q.name} ứng với x = ${q.x}, y = ${aCoeff}·(${q.x})² = ${q.y} trên mặt phẳng tọa độ.`,'Các điểm có hoành độ đối nhau (−x và x) có cùng tung độ y.',{type:'point',p:q.p,name:q.name,smoothTouch:true,focusPoints:[q.p]},'pencil',650,null,'',`Chấm điểm ${q.name} có hoành độ ${q.x}.`)),
  step('Kiểm tra và kết luận',`Đã xác định đủ 7 điểm thuộc đồ thị hàm số ${labelTag}.`,'Tất cả điểm (x; y) đều nằm trên một đường cong parabol nhận Oy làm trục đối xứng.',{type:'finishSummary',conclusion:`Bảng giá trị & các điểm thuộc đồ thị ${labelTag}`,items:[`Gốc O(0; 0) là đỉnh parabol`,`7 điểm ứng với x ∈ {−3, −2, −1, 0, 1, 2, 3}`,aCoeff>0?'a > 0 ⇒ y ≥ 0 (nằm trên Ox)':'a < 0 ⇒ y ≤ 0 (nằm dưới Ox)']},'none',1300,null,'Đạt nếu mọi điểm đều thỏa mãn y = ax² với a ≠ 0.','Hoàn thành bài vẽ hệ trục và chấm các điểm thuộc đồ thị hàm số.')
 ];

 const lesson={
  id:'H9-41',grade:9,chapter:CH6,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ hệ trục và chấm các điểm thuộc đồ thị y = ax² · ${labelTag}`,sidebarTitle:'Hệ trục & điểm y = ax²',
  subtitle:'Lập hệ trục tọa độ Oxy, gióng tọa độ và chấm chính xác 7 điểm từ bảng giá trị x ∈ {−3..3}',
  problem:'Cho hàm số y = ax² (a ≠ 0). Hãy dựng hệ trục tọa độ Oxy, chấm các điểm thuộc đồ thị từ bảng giá trị cho hai trường hợp a = 0,5 và a = −0,5.',
  parameters:{mode,aCoeff},tools:['Thước thẳng','Bút chì'],source:SRC_CH6_18,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{origin,unit,pts,aCoeff},proof,validation:proof,
  measure:{aCoeff,pointCount:pts.length},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'pos',label:'a = 0,5 > 0 (y = 0,5x²)',lesson:{...lesson,variants:undefined}},
   {id:'neg',label:'a = −0,5 < 0 (y = −0,5x²)',lesson:buildH941Variant({mode:'neg',includeVariants:false})}
  ];
 }
 return lesson;
}

export function createH941Lesson(opts={}){
 if(opts.aCoeff===0)throw new Error('H9-41: Hệ số a trong hàm số y = ax² bắt buộc phải khác 0.');
 return buildH941Variant({mode:opts.mode||'pos',includeVariants:opts.includeVariants!==false});
}
