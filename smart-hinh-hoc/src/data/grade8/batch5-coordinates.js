import {
 dist,
 dot2,
 cross2,
 lerp,
 unitVector,
 mathToSvg,
 svgToMath,
 lineIntersection
} from '../../core/geometry.js';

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

const sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const CH7='Chương VII · Phương trình bậc nhất và hàm số bậc nhất';
const SRC_B26='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương VII, Bài 26 (trang 40–43): Giải bài toán bằng cách lập phương trình & Mặt phẳng tọa độ';
const SRC_B28='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương VII, Bài 28 (trang 48–52): Hàm số bậc nhất và đồ thị của hàm số bậc nhất';
const SRC_B29='Toán 8 – Kết nối tri thức với cuộc sống – Tập 2 – Chương VII, Bài 29 (trang 53–56): Hệ số góc của đường thẳng';
const NOTE='Kịch bản mô phỏng thao tác dụng cụ trên mặt phẳng tọa độ Oxy theo kiến thức SGK Toán 8 KNTT, không trích nguyên văn SGK.';

const ORIGIN=[480,305];
const UNIT=40;
const X_MIN=-5,X_MAX=5,Y_MIN=-3,Y_MAX=4;

function clipLineToBox(aSlope,bIntercept,xMin=X_MIN-0.2,xMax=X_MAX+0.2,yMin=Y_MIN-0.2,yMax=Y_MAX+0.2){
 const pts=[];
 const addIf=(x,y)=>{
  if(x>=xMin-1e-6&&x<=xMax+1e-6&&y>=yMin-1e-6&&y<=yMax+1e-6){
   if(!pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<1e-4))pts.push([x,y]);
  }
 };
 addIf(xMin,aSlope*xMin+bIntercept);
 addIf(xMax,aSlope*xMax+bIntercept);
 if(Math.abs(aSlope)>1e-9){
  addIf((yMin-bIntercept)/aSlope,yMin);
  addIf((yMax-bIntercept)/aSlope,yMax);
 }
 pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
 return [pts[0],pts[pts.length-1]];
}

/** H8-17 – Vẽ hệ trục tọa độ vuông góc Oxy và chia đơn vị. */
export function createH817CoordinateAxesLesson(){
 const O=ORIGIN,u=UNIT;
 const xL=mathToSvg(O,u,X_MIN-0.6,0),xR=mathToSvg(O,u,X_MAX+0.7,0);
 const yB=mathToSvg(O,u,0,Y_MIN-0.6),yT=mathToSvg(O,u,0,Y_MAX+0.7);
 const I=mathToSvg(O,u,1,0),J=mathToSvg(O,u,0,1);
 const perpAxes=Math.abs(dot2(unitVector(O,xR),unitVector(O,yT)))<1e-8;
 const equalUnit=Math.abs(dist(O,I)-u)<1e-8&&Math.abs(dist(O,J)-u)<1e-8;
 const yUpOk=J[1]<O[1];
 const proof={unitPx:u,perpAxes,equalUnit,yUpOk,verified:perpAxes&&equalUnit&&yUpOk};
 const checkItems=[
  'Hai trục Ox và Oy vuông góc với nhau tại gốc tọa độ O(0; 0).',
  'Chiều dương trục hoành Ox hướng sang phải, chiều dương trục tung Oy hướng lên trên.',
  'Các vạch chia đơn vị trên cả hai trục cách đều nhau (OI = OJ = 1 đơn vị).'
 ];
 return {
  id:'H8-17',grade:8,chapter:CH7,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hệ trục tọa độ vuông góc Oxy và chia đơn vị',sidebarTitle:'Vẽ hệ trục tọa độ Oxy',
  subtitle:'Kẻ trục hoành Ox nằm ngang, dùng ê-ke dựng trục tung Oy ⊥ Ox tại O và chia vạch đơn vị đều nhau',
  problem:'Vẽ hệ trục tọa độ vuông góc Oxy trên mặt phẳng, đánh dấu chiều dương và chia các vạch đơn vị đều nhau trên hai trục.',
  parameters:{xMin:X_MIN,xMax:X_MAX,yMin:Y_MIN,yMax:Y_MAX},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B26,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,xL,xR,yB,yT,I,J,unit:u},proof,validation:proof,measure:{unitPx:u,angleAxes:90},
  steps:[
   step('Chấm gốc tọa độ O','Em chấm điểm O ở giữa trang giấy để làm gốc tọa độ chung của hai trục.','Đặt O ở vùng trung tâm để đủ chỗ cho cả bốn góc phần tư.',{type:'point',p:O,name:'O',dx:-16,dy:22,smoothTouch:true,focusPoints:[O]},'pencil',850,null,'','Em chấm gốc tọa độ O ở giữa bảng vẽ.'),
   step('Đặt thước thẳng đi qua gốc O','Đặt mép thước thẳng nằm ngang đi qua đúng điểm O.','Giữ thước thật ngang theo dòng kẻ vở.',{type:'rulerPlace',a:xL,b:xR,fromOrigin:[xL[0],xL[1]+80],focusPoints:[O]},'ruler',1050,{kind:'ruler',a:xL,b:xR},'','Em đặt thước thẳng nằm ngang đi qua gốc O.'),
   step('Kẻ trục hoành Ox','Kéo bút chì dọc mép thước qua O tạo thành trục nằm ngang Ox.','Kẻ đủ sang cả phía âm bên trái và phía dương bên phải O.',{type:'line',a:xL,b:xR,rulerSpan:[xL,xR]},'ruler',1200,null,'','Em kẻ đường thẳng nằm ngang đi qua O làm trục hoành O x.'),
   step('Đặt ê-ke vuông góc với Ox tại gốc O','Áp một cạnh góc vuông của ê-ke trùng trục Ox, đỉnh góc vuông đặt đúng tại O.','Không vẽ trục Oy bằng mắt thường dễ làm hai trục bị xiên.',{type:'setSquarePlace',at:O,along:[220,0],side:-1,focusPoints:[O]},'setsquare',1200,{kind:'setsquare',at:O,along:[220,0],side:-1},'','Em đặt đỉnh góc vuông của ê ke đúng tại điểm O, một cạnh trùng trục O x.'),
   step('Kẻ trục tung Oy vuông góc với Ox','Dùng thước thẳng đi qua O theo phương vuông góc vừa xác định, kẻ trục thẳng đứng Oy từ dưới lên trên.','Trục tung Oy phải đi đúng qua gốc O và vuông góc với Ox.',{type:'line',a:yB,b:yT,rulerSpan:[yB,yT]},'ruler',1250,null,'','Em kẻ đường thẳng đứng đi qua O vuông góc với O x làm trục tung O y.'),
   step('Đánh dấu góc vuông tại gốc O','Vẽ ký hiệu góc vuông tại O để khẳng định Ox ⊥ Oy.','Hệ trục tọa độ Đề-các luôn có hai trục vuông góc.',{type:'rightAngle',vertex:O,u:[1,0],v:[0,-1],size:15,focusPoints:[O]},'pencil',900,null,'','Em đánh dấu góc vuông tại gốc tọa độ O.'),
   step('Đánh dấu mũi tên chiều dương và chia vạch đơn vị đều nhau','Vẽ mũi tên chiều dương sang phải cho Ox, hướng lên cho Oy, rồi chia đều các vạch nguyên âm – dương trên cả hai trục.','Các độ dài đơn vị trên cùng một trục (và thường trên cả hai trục) phải bằng nhau.',{type:'coordGrid',origin:O,unit:u,xMin:X_MIN,xMax:X_MAX,yMin:Y_MIN,yMax:Y_MAX,showSubGrid:true},'ruler',1550,null,'','Em vẽ mũi tên chiều dương và chia đều các vạch đơn vị nguyên trên cả hai trục O x và O y.'),
   step('Chấm điểm đơn vị (1; 0) trên trục hoành Ox','Tại vạch số 1 bên phải gốc O trên trục Ox, ta có điểm biểu diễn 1 đơn vị dương trục hoành.','Bên phải O mang dấu dương (+), bên trái O mang dấu âm (−).',{type:'point',p:I,name:'',aux:true,smoothTouch:true,focusPoints:[I]},'pencil',850,null,'','Bên phải gốc O là chiều dương của trục hoành O x, bên trái là chiều âm.'),
   step('Chấm điểm đơn vị (0; 1) trên trục tung Oy','Tại vạch số 1 phía trên gốc O trên trục Oy, ta có điểm biểu diễn 1 đơn vị dương trục tung.','Phía trên O mang dấu dương (+), phía dưới O mang dấu âm (−).',{type:'point',p:J,name:'',aux:true,smoothTouch:true,focusPoints:[J]},'pencil',850,null,'','Phía trên gốc O là chiều dương của trục tung O y, phía dưới là chiều âm.'),
   step('Kiểm tra và kết luận','Hệ trục tọa độ Oxy hoàn chỉnh gồm hai trục Ox ⊥ Oy tại O, chiều dương rõ ràng và các đoạn đơn vị chia đều nhau.','Mặt phẳng có hệ trục Oxy được gọi là mặt phẳng tọa độ Oxy.',{type:'finishSummary',highlightRightAngle:{vertex:O,u:[1,0],v:[0,-1],size:15},conclusion:'Hệ trục tọa độ vuông góc Oxy chuẩn bốn góc phần tư',items:['Ox ⊥ Oy tại O(0; 0)','+Ox sang phải, +Oy lên trên','Vạch đơn vị cách đều nhau']},'none',1300,null,'Đạt nếu Ox ⊥ Oy tại O, đúng mũi tên chiều dương và các vạch đơn vị cách đều nhau.','Hoàn thành hệ trục tọa độ vuông góc O x y với bốn góc phần tư.')
  ]
 };
}

/** H8-18 – Biểu diễn điểm có tọa độ cho trước trên mặt phẳng Oxy. */
export function createH818PlotPointsLesson({variant='set1',includeVariants=true}={}){
 const O=ORIGIN,u=UNIT;
 const cfg=variant==='set2'
  ?{
    label:'M(-4; 3), N(4; -2), D(-3; 0)',
    p1:{name:'M',x:-4,y:3,dx:-26,dy:-10},
    p2:{name:'N',x:4,y:-2,dx:26,dy:18},
    pAxis:{name:'D',x:-3,y:0,dx:0,dy:-16,axisName:'Ox'}
   }
  :{
    label:'A(3; 2), B(-3; -2), C(0; 3)',
    p1:{name:'A',x:3,y:2,dx:28,dy:-10},
    p2:{name:'B',x:-3,y:-2,dx:-32,dy:20},
    pAxis:{name:'C',x:0,y:3,dx:28,dy:-4,axisName:'Oy'}
   };
 const P1=mathToSvg(O,u,cfg.p1.x,cfg.p1.y),P1x=mathToSvg(O,u,cfg.p1.x,0),P1y=mathToSvg(O,u,0,cfg.p1.y);
 const P2=mathToSvg(O,u,cfg.p2.x,cfg.p2.y),P2x=mathToSvg(O,u,cfg.p2.x,0),P2y=mathToSvg(O,u,0,cfg.p2.y);
 const PA=mathToSvg(O,u,cfg.pAxis.x,cfg.pAxis.y);
 const back1=svgToMath(O,u,P1),back2=svgToMath(O,u,P2),backA=svgToMath(O,u,PA);
 const ok1=Math.hypot(back1[0]-cfg.p1.x,back1[1]-cfg.p1.y)<1e-8;
 const ok2=Math.hypot(back2[0]-cfg.p2.x,back2[1]-cfg.p2.y)<1e-8;
 const okA=Math.hypot(backA[0]-cfg.pAxis.x,backA[1]-cfg.pAxis.y)<1e-8;
 const proof={p1:cfg.p1,p2:cfg.p2,pAxis:cfg.pAxis,ok1,ok2,okA,verified:ok1&&ok2&&okA};
 const checkItems=[
  `Điểm ${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y}): hoành độ ${cfg.p1.x} trên Ox, tung độ ${cfg.p1.y} trên Oy.`,
  `Điểm ${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y}): gióng vuông góc chính xác ở miền tọa độ âm.`,
  `Điểm ${cfg.pAxis.name}(${cfg.pAxis.x}; ${cfg.pAxis.y}) có một tọa độ bằng 0 nên nằm ngay trên trục ${cfg.pAxis.axisName}.`
 ];
 const base={
  id:'H8-18',grade:8,chapter:CH7,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Biểu diễn điểm có tọa độ cho trước trên mặt phẳng Oxy',sidebarTitle:'Biểu diễn điểm trên mặt phẳng Oxy',
  subtitle:`Vẽ đường gióng nét đứt vuông góc với hai trục để xác định ${cfg.label}`,
  problem:`Trên mặt phẳng tọa độ Oxy, hãy biểu diễn các điểm ${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y}), ${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y}) và điểm nằm trên trục ${cfg.pAxis.name}(${cfg.pAxis.x}; ${cfg.pAxis.y}).`,
  parameters:{variant},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B26,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,P1,P2,PA,P1x,P1y,P2x,P2y},proof,validation:proof,measure:{points:[cfg.p1,cfg.p2,cfg.pAxis]},
  steps:[
   step('Hiển thị hệ trục tọa độ vuông góc Oxy','Em dựng hệ trục tọa độ Oxy với các vạch đơn vị đều nhau trên hai trục.','Luôn đọc hoành độ x trên trục Ox trước, tung độ y trên trục Oy sau.',{type:'coordGrid',origin:O,unit:u,xMin:X_MIN,xMax:X_MAX,yMin:Y_MIN,yMax:Y_MAX,showSubGrid:true},'ruler',1250,null,'','Em chuẩn bị mặt phẳng tọa độ O x y với các vạch chia đơn vị đều nhau.'),
   step(`Xác định hoành độ x = ${cfg.p1.x} trên trục Ox`,`Để vẽ ${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y}), em tìm vạch ${cfg.p1.x} trên trục hoành Ox rồi kẻ đường gióng nét đứt vuông góc với Ox (song song Oy).`,'Không nhầm hoành độ sang trục tung Oy.',{type:'line',a:P1x,b:P1,rulerSpan:[P1x,P1],aux:true,focusPoints:[P1x,P1]},'setsquare',1150,{kind:'setsquare',at:P1x,along:[180,0],side:cfg.p1.y>=0?-1:1},'',`Từ vạch ${cfg.p1.x} trên trục hoành O x, em kẻ đường gióng nét đứt song song với trục O y.`),
   step(`Từ tung độ y = ${cfg.p1.y} trên Oy kẻ đường gióng nét đứt`,`Tại vạch ${cfg.p1.y} trên trục tung Oy, em kẻ đường gióng nét đứt vuông góc với Oy (song song Ox) cắt đường gióng trước.`,'Đường gióng phải vẽ bằng nét đứt mảnh, không vẽ nét liền đậm.',{type:'line',a:P1y,b:P1,rulerSpan:[P1y,P1],aux:true,focusPoints:[P1y,P1]},'setsquare',1150,null,'',`Từ vạch ${cfg.p1.y} trên trục tung O y, em kẻ đường gióng nét đứt song song với trục O x.`),
   step(`Chấm điểm ${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y})`,`Giao điểm của hai đường gióng chính là vị trí điểm ${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y}).`,'Viết hoành độ trước, tung độ sau cách nhau dấu chấm phẩy.',{type:'point',p:P1,name:`${cfg.p1.name}(${cfg.p1.x};${cfg.p1.y})`,dx:cfg.p1.dx,dy:cfg.p1.dy,smoothTouch:true,focusPoints:[P1]},'pencil',950,null,'',`Giao điểm hai đường gióng cho ta điểm ${cfg.p1.name} có tọa độ ${cfg.p1.x}; ${cfg.p1.y}.`),
   step(`Kẻ đường gióng từ hoành độ x = ${cfg.p2.x} trên Ox`,`Tiếp theo với điểm ${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y}), từ vạch ${cfg.p2.x} trên trục Ox em kẻ đường gióng nét đứt song song Oy.`,'Chú ý dấu âm/dương để gióng đúng phía trên hay dưới trục Ox.',{type:'line',a:P2x,b:P2,rulerSpan:[P2x,P2],aux:true,focusPoints:[P2x,P2]},'setsquare',1150,null,'',`Tiếp theo, từ vạch ${cfg.p2.x} trên trục O x, em kẻ đường gióng nét đứt song song O y.`),
   step(`Kẻ đường gióng từ tung độ y = ${cfg.p2.y} trên Oy`,`Từ vạch ${cfg.p2.y} trên trục Oy, kẻ đường gióng nét đứt song song Ox cắt đường gióng trước.`,'Gióng vuông góc thật thẳng theo ô lưới.',{type:'line',a:P2y,b:P2,rulerSpan:[P2y,P2],aux:true,focusPoints:[P2y,P2]},'setsquare',1150,null,'',`Từ vạch ${cfg.p2.y} trên trục O y, em kẻ đường gióng nét đứt song song O x.`),
   step(`Chấm điểm ${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y})`,`Em chấm giao điểm và gắn nhãn ${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y}).`,'Kiểm tra lại dấu của cả hoành độ lẫn tung độ.',{type:'point',p:P2,name:`${cfg.p2.name}(${cfg.p2.x};${cfg.p2.y})`,dx:cfg.p2.dx,dy:cfg.p2.dy,smoothTouch:true,focusPoints:[P2]},'pencil',950,null,'',`Em chấm giao điểm ${cfg.p2.name} tọa độ ${cfg.p2.x}; ${cfg.p2.y}.`),
   step(`Xác định điểm ${cfg.pAxis.name}(${cfg.pAxis.x}; ${cfg.pAxis.y}) nằm trên trục tọa độ`,`Vì điểm ${cfg.pAxis.name} có một tọa độ bằng 0 nên điểm nằm ngay trên trục ${cfg.pAxis.axisName}, không cần kẻ hai đường gióng bên ngoài.`,'Điểm (x₀; 0) nằm trên Ox; điểm (0; y₀) nằm trên Oy.',{type:'point',p:PA,name:`${cfg.pAxis.name}(${cfg.pAxis.x};${cfg.pAxis.y})`,dx:cfg.pAxis.dx,dy:cfg.pAxis.dy,smoothTouch:true,focusPoints:[PA]},'pencil',1000,null,'',`Điểm ${cfg.pAxis.name} tọa độ ${cfg.pAxis.x}; ${cfg.pAxis.y} nằm ngay trên trục ${cfg.pAxis.axisName}.`),
   step('Kiểm tra tọa độ bằng cách gióng ngược về hai trục','Từ mỗi điểm vừa chấm, gióng vuông góc xuống Ox được đúng hoành độ và sang Oy được đúng tung độ.','Mỗi cặp số (x₀; y₀) xác định duy nhất một điểm trên mặt phẳng Oxy.',{type:'highlight',p:P1,label:`${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y})`},'none',900,null,'','Mỗi cặp số hoành độ, tung độ xác định duy nhất một điểm trên mặt phẳng tọa độ.'),
   step('Hoàn thành và kết luận',`Đã biểu diễn chính xác ba điểm ${cfg.label} trên mặt phẳng tọa độ Oxy.`,'Nhớ quy tắc vàng: Hoành độ (Ox) viết trước – Tung độ (Oy) viết sau.',{type:'finishSummary',conclusion:`Đã biểu diễn chuẩn xác ${cfg.label}`,items:[`${cfg.p1.name}(${cfg.p1.x}; ${cfg.p1.y})`,`${cfg.p2.name}(${cfg.p2.x}; ${cfg.p2.y})`,`${cfg.pAxis.name}(${cfg.pAxis.x}; ${cfg.pAxis.y}) ∈ ${cfg.pAxis.axisName}`]},'none',1300,null,'Đạt nếu mọi điểm khớp đúng hoành độ trên Ox và tung độ trên Oy.','Hoàn thành bài biểu diễn điểm trên mặt phẳng tọa độ O x y.')
  ]
 };
 if(includeVariants){
  base.variants=[
   {id:'set1',label:'A(3; 2), B(-3; -2), C(0; 3)',lesson:{...base,variants:undefined}},
   {id:'set2',label:'M(-4; 3), N(4; -2), D(-3; 0)',lesson:createH818PlotPointsLesson({variant:'set2',includeVariants:false})}
  ];
 }
 return base;
}

/** H8-19 – Vẽ đồ thị hàm số bậc nhất y = ax + b (a ≠ 0). */
export function createH819LinearFunctionGraphLesson({a=2,b=-2}={}){
 if(!Number.isFinite(a)||Math.abs(a)<1e-9||!Number.isFinite(b)){
  throw new Error('H8-19: Hàm số bậc nhất y = ax + b bắt buộc có hệ số a ≠ 0.');
 }
 const O=ORIGIN,u=UNIT;
 const xA=0,yA=b;
 const xB=b===0?2:-b/a;
 const yB=a*xB+b;
 // Nếu xB nằm quá sát 0 hoặc ngoài khung, lấy xB = 2
 const useAlt=Math.abs(xB)<0.6||xB<X_MIN+0.5||xB>X_MAX-0.5||yB<Y_MIN+0.5||yB>Y_MAX-0.5;
 const x2=useAlt?1:xB,y2=a*x2+b;
 const A=mathToSvg(O,u,xA,yA),B=mathToSvg(O,u,x2,y2);
 const Bx=mathToSvg(O,u,x2,0),By=mathToSvg(O,u,0,y2);
 const [mP0,mP1]=clipLineToBox(a,b);
 const L0=mathToSvg(O,u,mP0[0],mP0[1]),L1=mathToSvg(O,u,mP1[0],mP1[1]);
 // Kiểm tra một điểm trung gian trên đường thẳng SVG
 const midMath=svgToMath(O,u,lerp(L0,L1,0.37));
 const eqA=Math.abs(yA-(a*xA+b))<1e-8;
 const eqB=Math.abs(y2-(a*x2+b))<1e-8;
 const eqMid=Math.abs(midMath[1]-(a*midMath[0]+b))<1e-8;
 const eqLabel=`y = ${a===1?'':a===-1?'-':a}x ${b===0?'':b>0?`+ ${b}`:`- ${Math.abs(b)}`}`.trim();
 const proof={a,b,pointA:[xA,yA],pointB:[x2,y2],eqA,eqB,eqMid,verified:eqA&&eqB&&eqMid};
 const checkItems=[
  `Điểm A(${xA}; ${yA}) thuộc đồ thị vì ${yA} = ${a}·${xA} + (${b}).`,
  `Điểm B(${x2}; ${y2}) thuộc đồ thị vì ${y2} = ${a}·${x2} + (${b}).`,
  `Đường thẳng đi qua hai điểm phân biệt A, B chính là đồ thị của hàm số ${eqLabel}.`
 ];
 return {
  id:'H8-19',grade:8,chapter:CH7,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ đồ thị hàm số bậc nhất ${eqLabel}`,sidebarTitle:'Đồ thị hàm số bậc nhất y = ax + b',
  subtitle:`Xác định hai điểm thuộc đồ thị A(${xA}; ${yA}) và B(${x2}; ${y2}) trên Oxy rồi kẻ đường thẳng qua hai điểm`,
  problem:`Vẽ đồ thị của hàm số bậc nhất ${eqLabel} trên mặt phẳng tọa độ Oxy.`,
  parameters:{a,b},tools:['Thước thẳng','Ê-ke','Bút chì'],source:SRC_B28,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,B,L0,L1,unit:u},proof,validation:proof,measure:{a,b,points:[[xA,yA],[x2,y2]]},
  steps:[
   step('Dựng hệ trục tọa độ vuông góc Oxy','Em chuẩn bị mặt phẳng tọa độ Oxy với các vạch chia đơn vị đều nhau trên hai trục.','Đồ thị hàm số y = ax + b (a ≠ 0) luôn là một đường thẳng.',{type:'coordGrid',origin:O,unit:u,xMin:X_MIN,xMax:X_MAX,yMin:Y_MIN,yMax:Y_MAX,showSubGrid:true},'ruler',1200,null,'','Em dựng hệ trục tọa độ vuông góc O x y.'),
   step(`Tính điểm thứ nhất A(${xA}; ${yA}) khi cho x = 0`,`Cho x = 0 thì y = ${a}·0 + (${b}) = ${yA}. Ta được giao điểm với trục tung là A(0; ${yA}).`,'Cho x = 0 luôn giúp tìm nhanh giao điểm với trục tung Oy.',{type:'highlight',p:A,label:`x = 0 ⇒ y = ${yA}`},'none',950,null,'',`Cho x bằng không, ta tính được y bằng ${yA}, thu được điểm A tọa độ không; ${yA}.`),
   step(`Chấm điểm A(0; ${yA}) trên trục tung Oy`,`Tại vạch ${yA} trên trục tung Oy, em chấm điểm A(0; ${yA}).`,'Điểm có hoành độ bằng 0 nằm ngay trên trục Oy.',{type:'point',p:A,name:`A(0;${yA})`,dx:34,dy:6,smoothTouch:true,focusPoints:[A]},'pencil',950,null,'',`Em chấm điểm A tọa độ không; ${yA} trên trục tung O y.`),
   step(`Tính điểm thứ hai B(${x2}; ${y2})`,`Chọn x = ${x2}, thay vào công thức được y = ${a}·${x2} + (${b}) = ${y2}. Ta được điểm B(${x2}; ${y2}).`,'Nên chọn giá trị x để y cũng là số nguyên giúp chấm điểm thật chính xác.',{type:'highlight',p:B,label:`x = ${x2} ⇒ y = ${y2}`},'none',950,null,'',`Chọn x bằng ${x2}, ta tính được y bằng ${y2}, thu được điểm B tọa độ ${x2}; ${y2}.`),
   step(`Gióng tọa độ xác định điểm B(${x2}; ${y2})`,`Nếu B không nằm trên trục, ta gióng nét đứt từ (${x2}; 0) và (0; ${y2}) để xác định vị trí B.`,'Nếu điểm B có tung độ y = 0 thì B nằm ngay trên trục hoành Ox.',y2===0?{type:'highlight',p:B,label:`B(${x2}; 0) ∈ Ox`}:{type:'line',a:Bx,b:B,rulerSpan:[Bx,B],aux:true,focusPoints:[Bx,B]},'setsquare',950,null,'',`Em xác định vị trí điểm B tọa độ ${x2}; ${y2} trên mặt phẳng tọa độ.`),
   step(`Chấm điểm B(${x2}; ${y2})`,`Em chấm điểm B(${x2}; ${y2}) làm điểm thứ hai của đồ thị.`,'Hai điểm A và B phải phân biệt mới xác định duy nhất một đường thẳng.',{type:'point',p:B,name:`B(${x2};${y2})`,dx:32,dy:y2===0?-14:-8,smoothTouch:true,focusPoints:[B]},'pencil',950,null,'',`Em chấm điểm B tọa độ ${x2}; ${y2}.`),
   step('Đặt thước thẳng đi qua hai điểm A và B','Đặt mép thước thẳng đi qua chính xác cả hai điểm A và B, kéo dài về hai phía trên mặt phẳng tọa độ.','Đồ thị hàm số bậc nhất là đường thẳng kéo dài vô hạn chứ không chỉ là đoạn thẳng AB!',{type:'rulerPlace',a:L0,b:L1,fromOrigin:[L0[0]+40,L0[1]+60],focusPoints:[A,B]},'ruler',1200,{kind:'ruler',a:L0,b:L1},'','Em đặt thước thẳng đi qua cả hai điểm A và B.'),
   step(`Kẻ đường thẳng đồ thị ${eqLabel}`,`Giữ chắc thước, kéo một đường thẳng xuyên suốt qua A và B và ghi tên đồ thị ${eqLabel}.`,'Không dừng nét vẽ tại A và B như vẽ đoạn thẳng.',{type:'line',a:L0,b:L1,rulerSpan:[L0,L1],result:true,lineLabel:{p:lerp(L0,L1,.84),dx:54,dy:-8,text:eqLabel},focusPoints:[A,B]},'ruler',1400,null,'',`Em kẻ đường thẳng đi qua A và B, đó chính là đồ thị hàm số ${eqLabel}.`),
   step('Kiểm tra thêm điểm thứ ba trên đường thẳng',`Chọn thử x = 2 ⇒ y = ${a*2+b}; điểm (2; ${a*2+b}) nằm hoàn toàn khít trên đường thẳng vừa vẽ.`,'Kiểm tra điểm thứ ba giúp phát hiện ngay nếu tính nhầm tọa độ A hoặc B.',{type:'point',p:mathToSvg(O,u,2,a*2+b),name:'',aux:true,smoothTouch:true,focusPoints:[mathToSvg(O,u,2,a*2+b)]},'pencil',900,null,'',`Kiểm tra với x bằng 2, điểm tọa độ 2; ${a*2+b} cũng nằm đúng trên đường thẳng.`),
   step('Hoàn thành và kết luận',`Đường thẳng đi qua A(${xA}; ${yA}) và B(${x2}; ${y2}) là đồ thị của hàm số bậc nhất ${eqLabel}.`,'Chỉ cần xác định đúng 2 điểm thuộc đồ thị rồi kẻ đường thẳng đi qua chúng.',{type:'finishSummary',highlightSegments:[{a:L0,b:L1}],conclusion:`Đồ thị ${eqLabel} đi qua A(${xA}; ${yA}) và B(${x2}; ${y2})`,items:[`Hệ số góc a = ${a} ≠ 0`,`Qua A(${xA}; ${yA})`,`Qua B(${x2}; ${y2})`]},'none',1300,null,'Đạt nếu cả hai điểm A, B thỏa y = ax + b và đường thẳng kéo dài qua đúng A, B.',`Hoàn thành đồ thị hàm số bậc nhất ${eqLabel}.`)
  ]
 };
}

/** H8-20 – Vẽ hai đường thẳng và so sánh vị trí tương đối (Cắt nhau / Song song / Trùng nhau). */
export function createH820TwoLinesPositionLesson({mode='intersect',includeVariants=true}={}){
 const O=ORIGIN,u=UNIT;
 const presets={
  intersect:{
   label:'Cắt nhau (a₁ ≠ a₂)',
   a1:1,b1:1,eq1:'d₁: y = x + 1',A1:[0,1],B1:[-1,0],
   a2:-1,b2:3,eq2:'d₂: y = -x + 3',A2:[0,3],B2:[3,0],
   relation:'cắt nhau tại I(1; 2)',
   rule:'Hai đường thẳng có hệ số góc khác nhau (a₁ ≠ a₂) thì cắt nhau.'
  },
  parallel:{
   label:'Song song (a₁ = a₂, b₁ ≠ b₂)',
   a1:1,b1:2,eq1:'d₁: y = x + 2',A1:[0,2],B1:[-2,0],
   a2:1,b2:-1,eq2:'d₂: y = x - 1',A2:[0,-1],B2:[1,0],
   relation:'song song với nhau (d₁ ∥ d₂)',
   rule:'Hai đường thẳng có a₁ = a₂ và b₁ ≠ b₂ thì song song với nhau.'
  },
  coincident:{
   label:'Trùng nhau (a₁ = a₂, b₁ = b₂)',
   a1:0.5,b1:1,eq1:'d₁: y = 0,5x + 1',A1:[0,1],B1:[-2,0],
   a2:0.5,b2:1,eq2:'d₂: 2y - x = 2',A2:[2,2],B2:[4,3],
   relation:'trùng nhau hoàn toàn (d₁ ≡ d₂)',
   rule:'Hai đường thẳng có a₁ = a₂ và b₁ = b₂ thì trùng nhau.'
  }
 };
 const cfg=presets[mode];
 if(!cfg)throw new Error('H8-20: Chế độ vị trí tương đối không hợp lệ.');
 const pA1=mathToSvg(O,u,cfg.A1[0],cfg.A1[1]),pB1=mathToSvg(O,u,cfg.B1[0],cfg.B1[1]);
 const pA2=mathToSvg(O,u,cfg.A2[0],cfg.A2[1]),pB2=mathToSvg(O,u,cfg.B2[0],cfg.B2[1]);
 const [m10,m11]=clipLineToBox(cfg.a1,cfg.b1);
 const [m20,m21]=clipLineToBox(cfg.a2,cfg.b2);
 const L10=mathToSvg(O,u,m10[0],m10[1]),L11=mathToSvg(O,u,m11[0],m11[1]);
 const L20=mathToSvg(O,u,m20[0],m20[1]),L21=mathToSvg(O,u,m21[0],m21[1]);
 const interSvg=lineIntersection(L10,L11,L20,L21);
 const cr=Math.abs(cross2(unitVector(L10,L11),unitVector(L20,L21)));
 let verified=false;
 if(mode==='intersect'){
  const mI=svgToMath(O,u,interSvg);
  verified=Math.abs(cfg.a1-cfg.a2)>1e-6&&Boolean(interSvg)&&Math.hypot(mI[0]-1,mI[1]-2)<1e-6;
 }else if(mode==='parallel'){
  verified=Math.abs(cfg.a1-cfg.a2)<1e-8&&Math.abs(cfg.b1-cfg.b2)>1e-6&&cr<1e-8;
 }else{
  verified=Math.abs(cfg.a1-cfg.a2)<1e-8&&Math.abs(cfg.b1-cfg.b2)<1e-8&&cr<1e-8;
 }
 const proof={mode,a1:cfg.a1,b1:cfg.b1,a2:cfg.a2,b2:cfg.b2,cross:cr,interSvg,verified};
 const checkItems=[
  `Đường thẳng thứ nhất (${cfg.eq1}) có hệ số góc a₁ = ${cfg.a1}, tung độ gốc b₁ = ${cfg.b1}.`,
  `Đường thẳng thứ hai (${cfg.eq2}) có hệ số góc a₂ = ${cfg.a2}, tung độ gốc b₂ = ${cfg.b2}.`,
  cfg.rule
 ];
 const base={
  id:'H8-20',grade:8,chapter:CH7,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ hai đường thẳng và nhận xét vị trí tương đối · ${cfg.label}`,sidebarTitle:'Vị trí tương đối hai đường thẳng',
  subtitle:`So sánh hệ số góc (a₁ = ${cfg.a1}, a₂ = ${cfg.a2}) và tung độ gốc (b₁ = ${cfg.b1}, b₂ = ${cfg.b2})`,
  problem:`Trên cùng mặt phẳng tọa độ Oxy, vẽ hai đường thẳng ${cfg.eq1} và ${cfg.eq2}, từ đó nhận xét vị trí tương đối của chúng.`,
  parameters:{mode,a1:cfg.a1,b1:cfg.b1,a2:cfg.a2,b2:cfg.b2},tools:['Thước thẳng','Bút chì'],source:SRC_B29,sourceNote:NOTE,
  check:checkItems.join(' '),checkItems,geometry:{O,pA1,pB1,pA2,pB2,L10,L11,L20,L21,interSvg},proof,validation:proof,measure:{a1:cfg.a1,a2:cfg.a2,b1:cfg.b1,b2:cfg.b2,mode},
  steps:[
   step('Chuẩn bị mặt phẳng tọa độ Oxy','Em dựng hệ trục tọa độ vuông góc Oxy để vẽ cả hai đường thẳng trên cùng một hệ trục.','Vẽ trên cùng một hệ trục Oxy mới so sánh trực tiếp được vị trí tương đối.',{type:'coordGrid',origin:O,unit:u,xMin:X_MIN,xMax:X_MAX,yMin:Y_MIN,yMax:Y_MAX,showSubGrid:true},'ruler',1150,null,'','Em chuẩn bị mặt phẳng tọa độ O x y.'),
   step(`Chấm điểm thứ nhất (${cfg.A1[0]}; ${cfg.A1[1]}) của đường thẳng d₁`,`Với ${cfg.eq1}, ta lấy điểm thứ nhất (${cfg.A1[0]}; ${cfg.A1[1]}).`,'Kiểm tra tọa độ thỏa phương trình d₁.',{type:'point',p:pA1,name:'',smoothTouch:true,focusPoints:[pA1]},'pencil',850,null,'',`Với đường thẳng d 1, em chấm điểm thứ nhất tọa độ ${cfg.A1[0]}; ${cfg.A1[1]}.`),
   step(`Chấm điểm thứ hai (${cfg.B1[0]}; ${cfg.B1[1]}) của đường thẳng d₁`,`Lấy tiếp điểm thứ hai (${cfg.B1[0]}; ${cfg.B1[1]}) thuộc d₁.`,'Hai điểm phân biệt xác định duy nhất đường thẳng d₁.',{type:'point',p:pB1,name:'',smoothTouch:true,focusPoints:[pB1]},'pencil',850,null,'',`Em chấm điểm thứ hai tọa độ ${cfg.B1[0]}; ${cfg.B1[1]} của đường thẳng d 1.`),
   step(`Kẻ đường thẳng thứ nhất (${cfg.eq1})`,`Đặt thước qua hai điểm vừa chấm và kẻ đường thẳng d₁ trên mặt phẳng Oxy.`,'Kéo dài đường thẳng qua toàn vùng lưới tọa độ.',{type:'line',a:L10,b:L11,rulerSpan:[L10,L11],color:'#1b5e7a',width:3.2,lineLabel:{p:lerp(L10,L11,.82),dx:-55,dy:-10,text:'d₁'},focusPoints:[pA1,pB1]},'ruler',1300,null,'','Em đặt thước kẻ đường thẳng thứ nhất d 1.'),
   step(`Chấm điểm thứ nhất (${cfg.A2[0]}; ${cfg.A2[1]}) của đường thẳng d₂`,`Chuyển sang ${cfg.eq2}, ta xác định điểm (${cfg.A2[0]}; ${cfg.A2[1]}).`,'Nếu phương trình chưa ở dạng y = ax + b, hãy rút y theo x trước khi so sánh hệ số góc.',{type:'point',p:pA2,name:'',smoothTouch:true,focusPoints:[pA2]},'pencil',850,null,'',`Chuyển sang đường thẳng d 2, em chấm điểm tọa độ ${cfg.A2[0]}; ${cfg.A2[1]}.`),
   step(`Chấm điểm thứ hai (${cfg.B2[0]}; ${cfg.B2[1]}) của đường thẳng d₂`,`Chấm tiếp điểm (${cfg.B2[0]}; ${cfg.B2[1]}) thuộc đường thẳng d₂.`,'Kiểm tra tọa độ thỏa phương trình d₂.',{type:'point',p:pB2,name:'',smoothTouch:true,focusPoints:[pB2]},'pencil',850,null,'',`Em chấm tiếp điểm tọa độ ${cfg.B2[0]}; ${cfg.B2[1]} của d 2.`),
   step(`Kẻ đường thẳng thứ hai (${cfg.eq2})`,`Đặt thước đi qua hai điểm của d₂ và kẻ đường thẳng thứ hai để đối chiếu với d₁.`,'Quan sát ngay giao điểm hoặc hướng song song giữa d₁ và d₂.',{type:'line',a:L20,b:L21,rulerSpan:[L20,L21],result:true,lineLabel:{p:lerp(L20,L21,.22),dx:52,dy:-10,text:'d₂'},focusPoints:[pA2,pB2]},'ruler',1300,null,'','Em đặt thước kẻ đường thẳng thứ hai d 2.'),
   mode==='intersect'
    ?step('Đánh dấu giao điểm I(1; 2) của hai đường thẳng','Hai đường thẳng d₁ và d₂ cắt nhau tại đúng một điểm duy nhất I(1; 2).','Tại giao điểm I(1; 2), tọa độ thỏa mãn đồng thời cả hai phương trình.',{type:'point',p:interSvg,name:'I(1;2)',dx:34,dy:-8,smoothTouch:true,focusPoints:[interSvg]},'pencil',950,null,'','Hai đường thẳng cắt nhau tại điểm duy nhất I tọa độ 1; 2.')
    :mode==='parallel'
    ?step('Đánh dấu ký hiệu song song d₁ ∥ d₂','Vì cùng hệ số góc a₁ = a₂ = 1 nhưng b₁ ≠ b₂ nên d₁ và d₂ song song, không có điểm chung nào.','Hai đường thẳng song song tạo với trục Ox những góc bằng nhau.',{type:'parallelMarks',pairs:[{a:L10,b:L11,count:1},{a:L20,b:L21,count:1}],count:1},'pencil',950,null,'','Hai đường thẳng có cùng hệ số góc nhưng khác tung độ gốc nên song song với nhau.')
    :step('Quan sát hai đường thẳng chồng khít lên nhau','Sau khi rút gọn 2y - x = 2 ⇔ y = 0,5x + 1, hai đường thẳng có cùng a và cùng b nên trùng khít nhau.','Mọi điểm thuộc d₁ cũng thuộc d₂.',{type:'highlight',p:pA2,label:'d₁ ≡ d₂ (cùng phương trình)'},'none',950,null,'','Sau khi biến đổi về dạng chuẩn, hai đường thẳng có cùng hệ số a và b nên trùng nhau hoàn toàn.'),
   step('Đối chiếu đại số hệ số góc a₁ và a₂',`Ta có a₁ = ${cfg.a1}, a₂ = ${cfg.a2}; b₁ = ${cfg.b1}, b₂ = ${cfg.b2} ⇒ hai đường thẳng ${cfg.relation}.`,'Chỉ nhìn hệ số a, b sau khi đã đưa về dạng chuẩn y = ax + b.',{type:'highlight',p:O,label:`a₁ = ${cfg.a1}, a₂ = ${cfg.a2}`},'none',900,null,'',`Đối chiếu hệ số góc a 1 bằng ${cfg.a1} và a 2 bằng ${cfg.a2}, hai đường thẳng ${cfg.relation}.`),
   step('Kết luận vị trí tương đối',cfg.rule,'Ghi nhớ ba trường hợp: cắt nhau (a₁ ≠ a₂), song song (a₁ = a₂, b₁ ≠ b₂), trùng nhau (a₁ = a₂, b₁ = b₂).',{type:'finishSummary',highlightSegments:[{a:L10,b:L11},{a:L20,b:L21}],conclusion:`d₁ và d₂ ${cfg.relation}`,items:[`a₁ = ${cfg.a1}, b₁ = ${cfg.b1}`,`a₂ = ${cfg.a2}, b₂ = ${cfg.b2}`,cfg.label]},'none',1300,null,`Đạt nếu xác định đúng ${cfg.label}.`,cfg.rule)
  ]
 };
 if(includeVariants){
  base.variants=[
   {id:'intersect',label:'Cắt nhau (a₁ ≠ a₂)',lesson:{...base,variants:undefined}},
   {id:'parallel',label:'Song song (a₁ = a₂, b₁ ≠ b₂)',lesson:createH820TwoLinesPositionLesson({mode:'parallel',includeVariants:false})},
   {id:'coincident',label:'Trùng nhau (a₁ = a₂, b₁ = b₂)',lesson:createH820TwoLinesPositionLesson({mode:'coincident',includeVariants:false})}
  ];
 }
 return base;
}

export function createBatch5Lessons(){
 return [
  createH817CoordinateAxesLesson(),
  createH818PlotPointsLesson(),
  createH819LinearFunctionGraphLesson(),
  createH820TwoLinesPositionLesson()
 ];
}
