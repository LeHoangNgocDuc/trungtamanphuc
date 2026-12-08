import {mathToSvg,sampleParabolaPoints} from '../../core/geometry.js';
import {CH6,SRC_CH6_18,NOTE_PRACTICE,step} from './_helpers.js';

function buildH942Variant({mode='pos',includeVariants=false}={}){
 let aCoeff,origin,yMin,yMax,labelTag;
 if(mode==='pos'){
  aCoeff=0.5;origin=[480,415];yMin=-1;yMax=7;
  labelTag='y = 0,5x² (a > 0)';
 }else if(mode==='neg'){
  aCoeff=-0.5;origin=[480,145];yMin=-7;yMax=1;
  labelTag='y = −0,5x² (a < 0)';
 }else{
  throw new Error('H9-42: Biến thể phải là pos hoặc neg.');
 }

 const unit=42,xMin=-4,xMax=4;
 const xs=[-3,-2,-1,0,1,2,3];
 const names=['A','B','C','','D','E','F'];
 const keyPts=xs.map((x,i)=>({x,y:aCoeff*x*x,name:names[i],p:mathToSvg(origin,unit,x,aCoeff*x*x)}));
 const curvePts=sampleParabolaPoints(aCoeff,origin,unit,-3.6,3.6,91);
 const curveOk=curvePts.length===91&&curvePts.every(p=>{
  const xActual=(p[0]-origin[0])/unit,yActual=(origin[1]-p[1])/unit;
  return Math.abs(yActual-aCoeff*xActual*xActual)<1e-8;
 });
 const verified=curveOk&&aCoeff!==0;
 const proof={mode,aCoeff,sampleCount:curvePts.length,curveOk,verified};

 const checkItems=[
  `Đồ thị hàm số ${labelTag} là đường cong parabol trơn nối qua đỉnh O(0; 0) và các điểm bảng giá trị.`,
  aCoeff>0?'Với a > 0, đồ thị nằm phía trên trục hoành và O là điểm thấp nhất.':'Với a < 0, đồ thị nằm phía dưới trục hoành và O là điểm cao nhất.',
  'Đồ thị nhận trục tung Oy làm trục đối xứng.'
 ];

 const steps=[
  step('Vẽ hệ trục tọa độ Oxy','Dựng hai trục vuông góc Ox, Oy cắt nhau tại gốc O(0; 0) với đơn vị chia đều trên hai trục.',aCoeff>0?'Đồ thị y = 0,5x² hướng bề lõm lên trên.':'Đồ thị y = −0,5x² hướng bề lõm xuống dưới.',{type:'coordGrid',origin,unit,xMin,xMax,yMin,yMax,showSubGrid:true,focusPoints:[origin]},'ruler',1400,null,'','Dựng hệ trục tọa độ vuông góc O x y.'),
  step('Gióng nét đứt minh họa điểm đối xứng (−2; '+(aCoeff*4)+') và (2; '+(aCoeff*4)+')','Kẻ đường gióng từ x = −2 và x = 2 tới tung độ y = '+(aCoeff*4)+'.','Hai điểm đối xứng qua trục Oy có cùng tung độ.',{type:'line',a:mathToSvg(origin,unit,-2,0),b:keyPts[1].p,aux:true},'ruler',750,null,'','Gióng tọa độ x bằng trừ 2.'),
  step('Kẻ đường gióng từ điểm đối xứng bên phải x = 2','Kẻ nét đứt từ x = 2 lên/xuống tới tung độ y = '+(aCoeff*4)+'.','Tương tự chấm đủ 7 điểm trong bảng giá trị.',{type:'line',a:mathToSvg(origin,unit,2,0),b:keyPts[5].p,aux:true},'ruler',750,null,'','Gióng tọa độ x bằng 2.'),
  ...keyPts.map(q=>step(q.x===0?'Chấm đỉnh parabol O(0; 0)':`Chấm điểm ${q.name}(${q.x}; ${q.y})`,q.x===0?'Chấm đỉnh parabol tại gốc tọa độ O(0; 0).':`Chấm điểm ${q.name}(${q.x}; ${q.y}) thuộc bảng giá trị.`,'Không nối các điểm bằng các đoạn thẳng gấp khúc.',{type:'point',p:q.p,name:q.name,smoothTouch:true,color:q.x===0?'#c04b14':undefined,focusPoints:[q.p]},'pencil',600,null,'',q.x===0?'Chấm đỉnh parabol tại gốc O.':`Chấm điểm ${q.name}.`)),
  step(`Nối trơn đường cong parabol ${labelTag}`,'Dùng bút chì nối trơn tru liên tiếp từ nhánh trái qua đỉnh O sang nhánh phải để tạo đường cong parabol mượt mà.', 'Tuyệt đối không dùng thước thẳng nối từng đoạn gấp khúc, đặc biệt tại đỉnh O parabol tiếp xúc mượt với trục Ox!',{type:'curve',pts:curvePts,color:'#0c7866',width:3.8,result:true,focusPoints:[origin]},'pencil',1750,null,'','Nối trơn các điểm tạo thành đường cong parabol đi qua gốc O.'),
  step('Kiểm tra và kết luận',`Đồ thị ${labelTag} là một đường parabol đỉnh O(0; 0), nhận Oy làm trục đối xứng.`,aCoeff>0?'O là điểm thấp nhất của đồ thị khi a > 0.':'O là điểm cao nhất của đồ thị khi a < 0.',{type:'finishSummary',conclusion:`Đồ thị parabol ${labelTag} · đỉnh O(0; 0), nhận Oy làm trục đối xứng`,items:[`7 điểm bảng giá trị x ∈ {−3..3}`,'Nối cong trơn qua gốc O (không nhọn)',aCoeff>0?'a > 0: nằm trên Ox, O thấp nhất':'a < 0: nằm dưới Ox, O cao nhất']},'none',1300,null,'Đạt nếu parabol đi qua O(0; 0) và mọi điểm mẫu đều thỏa mãn y = ax².','Hoàn thành bài vẽ đường parabol từ bảng giá trị.')
 ];

 const lesson={
  id:'H9-42',grade:9,chapter:CH6,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ đường parabol y = ax² đi qua các điểm từ bảng giá trị · ${labelTag}`,sidebarTitle:'Vẽ đồ thị parabol y = ax²',
  subtitle:'Chấm các điểm bảng giá trị và nối cong trơn mượt qua đỉnh O(0; 0) cho cả trường hợp a > 0 và a < 0',
  problem:'Vẽ đồ thị của hàm số y = 0,5x² và y = −0,5x² trên hệ trục tọa độ Oxy.',
  parameters:{mode,aCoeff},tools:['Thước thẳng','Bút chì'],source:SRC_CH6_18,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{origin,unit,keyPts,curvePts,aCoeff},proof,validation:proof,
  measure:{aCoeff,sampleCount:curvePts.length},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'pos',label:'Parabol a = 0,5 > 0 (ngửa)',lesson:{...lesson,variants:undefined}},
   {id:'neg',label:'Parabol a = −0,5 < 0 (úp)',lesson:buildH942Variant({mode:'neg',includeVariants:false})}
  ];
 }
 return lesson;
}

export function createH942Lesson(opts={}){
 if(opts.aCoeff===0)throw new Error('H9-42: Hệ số a của parabol phải khác 0.');
 return buildH942Variant({mode:opts.mode||'pos',includeVariants:opts.includeVariants!==false});
}
