import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 dot2,
 unitVector,
 lineIntersection,
 angle
} from '../../core/geometry.js';
import {
 CH9,
 SRC_CH9_28,
 NOTE_PRACTICE,
 fmtCm,
 step,
 constructMidpointWithCompass
} from './_helpers.js';

function buildH928Variant({mode='acute',includeVariants=false}={}){
 let A,B,C,labelTag;
 if(mode==='acute'){
  A=[310,370];B=[630,370];C=[430,170];
  labelTag='Tam giác nhọn (O nằm trong ΔABC)';
 }else if(mode==='obtuse'){
  A=[360,220];B=[600,220];C=[480,160];
  labelTag='Tam giác tù (O nằm ngoài ΔABC)';
 }else{
  throw new Error('H9-28: Biến thể phải là acute hoặc obtuse.');
 }

 const bounds={x0:70,y0:45,x1:890,y1:495};
 const bis1=constructMidpointWithCompass({
  A,B,nameA:'A',nameB:'B',midName:'M',pName:'P',qName:'Q',
  radiusFactor:0.65,mode:'sub',keepBisectorLine:true,markTicks:false,markRightAngle:true,bounds
 });
 const bis2=constructMidpointWithCompass({
  A,B:C,nameA:'A',nameB:'C',midName:'N',pName:'E',qName:'F',
  radiusFactor:0.68,mode:'sub',keepBisectorLine:true,markTicks:false,markRightAngle:true,bounds
 });

 const O=lineIntersection(bis1.bisectorLine.a,bis1.bisectorLine.b,bis2.bisectorLine.a,bis2.bisectorLine.b);
 if(!O)throw new Error('H9-28: Hai đường trung trực không cắt nhau (A, B, C thẳng hàng).');
 const R=dist(O,A);
 const oa=dist(O,A),ob=dist(O,B),oc=dist(O,C);
 const equalRadii=Math.abs(oa-ob)<1e-5&&Math.abs(oa-oc)<1e-5;
 const perp1=Math.abs(dot2(unitVector(A,B),unitVector(bis1.M,O)))<1e-6;
 const perp2=Math.abs(dot2(unitVector(A,C),unitVector(bis2.M,O)))<1e-6;
 const verified=equalRadii&&perp1&&perp2;
 const proof={mode,rCm:R/SVG_UNITS_PER_CM,oaCm:oa/SVG_UNITS_PER_CM,obCm:ob/SVG_UNITS_PER_CM,ocCm:oc/SVG_UNITS_PER_CM,equalRadii,perp1,perp2,verified};

 const ext1=polar(bis1.M,Math.max(dist(bis1.M,O)+32,120),angle(bis1.M,O));
 const ext2=polar(bis2.M,Math.max(dist(bis2.M,O)+32,120),angle(bis2.M,O));
 const startA=angle(O,A);
 const rCmTxt=fmtCm(Number((R/SVG_UNITS_PER_CM).toFixed(2)));
 const checkItems=[
  `Dựng trung trực của cạnh AB (qua M) và AC (qua N) bằng compa – thước thẳng.`,
  `Giao điểm O cách đều 3 đỉnh: OA = OB = OC = R ≈ ${rCmTxt} cm.`,
  mode==='obtuse'?'Với tam giác tù ∠C > 90°, tâm ngoại tiếp O nằm NGOÀI tam giác ABC.':'Đường tròn (O; OA) đi qua cả ba đỉnh A, B, C.'
 ];

 const steps=[
  step('Vẽ tam giác ABC cho trước','Chấm các đỉnh A, B, C và vẽ rõ tam giác ABC cần dựng đường tròn ngoại tiếp.',mode==='obtuse'?'Với tam giác tù, tâm ngoại tiếp nằm ngoài tam giác – chừa không gian phía cạnh huyền/đối diện góc tù.':'Đường tròn ngoại tiếp đi qua cả ba đỉnh A, B, C.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',700,null,'','Chấm đỉnh A của tam giác.'),
  step('Chấm đỉnh B và kẻ cạnh AB','Chấm điểm B bên phải.','Tọa độ A, B nằm trên giao điểm ô vở.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',700,null,'','Chấm đỉnh B.'),
  step('Chấm đỉnh C','Chấm điểm C tạo đỉnh thứ ba của tam giác.','Chuẩn bị nối ba cạnh của tam giác ABC.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',700,null,'','Chấm đỉnh C.'),
  step('Kẻ ba cạnh AB, BC, CA của tam giác ABC','Đặt thước nối A với B.','Tam giác có 3 cạnh rõ nét.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',900,null,'','Nối cạnh A B.'),
  step('Kẻ cạnh BC và cạnh CA','Nối B với C hoàn thiện cạnh thứ hai.','Giữ nét đều.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',900,null,'','Nối cạnh B C.'),
  step('Kẻ cạnh CA','Nối C với A hoàn thành tam giác ABC.','Ta sẽ tìm tâm O là giao hai đường trung trực của AB và AC.',{type:'line',a:C,b:A,rulerSpan:[C,A],result:true},'ruler',900,null,'','Nối cạnh C A.'),
  ...bis1.steps,
  step('Kéo dài đường trung trực cạnh AB','Kéo dài đường trung trực của AB về phía chứa tâm O.','Mọi điểm trên đường này đều cách đều A và B.',{type:'line',a:bis1.M,b:ext1,rulerSpan:[bis1.P,ext1],color:'#0c7866',width:2.3},'ruler',900,null,'','Kéo dài trung trực cạnh A B.'),
  ...bis2.steps,
  step('Kéo dài đường trung trực cạnh AC cắt trung trực thứ nhất tại O','Kéo dài trung trực AC để cắt trung trực AB.','Giao điểm O duy nhất cách đều A, B, C (OA = OB = OC).',{type:'line',a:bis2.M,b:ext2,rulerSpan:[bis2.P,ext2],color:'#0c7866',width:2.3},'ruler',900,null,'','Kéo dài trung trực cạnh A C để tìm giao điểm O.'),
  step('Đánh dấu tâm đường tròn ngoại tiếp O','Chấm giao điểm O của hai đường trung trực.',mode==='obtuse'?'Chú ý: tâm O nằm hẳn ở BÊN NGOÀI tam giác tù ABC!':'Điểm O chính là tâm đường tròn ngoại tiếp tam giác ABC.',{type:'point',p:O,name:'O',smoothTouch:true,color:'#c04b14',focusPoints:[O]},'pencil',900,null,'','Chấm tâm đường tròn ngoại tiếp O.'),
  step('Đặt compa tại O và mở bán kính OA','Đặt mũi kim tại tâm O và mở đầu bút chạm chính xác đỉnh A.',`Bán kính ngoại tiếp R = OA = OB = OC ≈ ${rCmTxt} cm.`,{type:'compassOpen',center:O,fromRadius:Math.max(40,R*0.5),radius:R,angle:startA,badge:`R = OA ≈ ${rCmTxt} cm`,focusPoints:[O,A]},'compass',1150,{kind:'compass',center:O,radius:R,angle:startA},'','Đặt mũi kim tại O, mở com pa đúng bằng bán kính O A.'),
  step('Quay đường tròn ngoại tiếp (O; OA) qua cả 3 đỉnh A, B, C','Quay compa tròn 360° qua A, kiểm tra nét cong đi chính xác qua đỉnh B và đỉnh C!','Nếu đường tròn không chạm đủ 3 đỉnh, hãy kiểm tra lại các bước dựng hai đường trung trực.',{type:'circle',center:O,radius:R,startAngle:startA,color:'#155fa0',width:3.4,focusPoints:[A,B,C]},'compass',2050,{kind:'compass',center:O,radius:R,angle:startA},'','Quay com pa trọn 360 độ tạo đường tròn ngoại tiếp đi qua cả ba đỉnh A, B, C.'),
  step('Nhấc compa và nối bán kính OA, OB, OC kiểm chứng','Nhấc compa ra khỏi bảng vẽ.','Nhấn mạnh tính chất OA = OB = OC.',{type:'compassRemove',from:O,to:[O[0]+120,O[1]-85],radius:R,angle:startA},'compass',750,null,'','Nhấc com pa ra khỏi hình vẽ.'),
  step('Kiểm tra và kết luận',`OA = OB = OC ≈ ${rCmTxt} cm ⇒ Đường tròn (O; OA) đi qua A, B, C là đường tròn ngoại tiếp ΔABC (${labelTag}).`,'Ghi nhớ vị trí tâm ngoại tiếp: tam giác nhọn (trong), tam giác vuông (trung điểm cạnh huyền), tam giác tù (ngoài).',{type:'finishSummary',conclusion:`Đường tròn ngoại tiếp (O; OA) đi qua A, B, C · R ≈ ${rCmTxt} cm`,items:[`Giao hai trung trực AB, AC tại O`,`OA = OB = OC ≈ ${rCmTxt} cm`,labelTag]},'none',1300,null,'Đạt nếu O là giao hai trung trực dựng bằng compa và OA = OB = OC.','Hoàn thành dựng đường tròn ngoại tiếp tam giác A B C.')
 ];

 const lesson={
  id:'H9-28',grade:9,chapter:CH9,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:`Vẽ đường tròn ngoại tiếp một tam giác · ${labelTag}`,sidebarTitle:'Đường tròn ngoại tiếp tam giác',
  subtitle:'Dựng hai đường trung trực cạnh AB, AC bằng compa tìm tâm O và quay đường tròn (O; OA) qua A, B, C',
  problem:'Cho tam giác ABC. Hãy dùng thước thẳng và compa dựng đường tròn ngoại tiếp tam giác ABC (gồm trường hợp tam giác nhọn và tam giác tù).',
  parameters:{mode},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH9_28,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{A,B,C,M:bis1.M,N:bis2.M,O,R},proof,validation:proof,
  measure:{OA:oa/SVG_UNITS_PER_CM,OB:ob/SVG_UNITS_PER_CM,OC:oc/SVG_UNITS_PER_CM,center:O,radius:R},steps
 };
 if(includeVariants){
  lesson.variants=[
   {id:'acute',label:'Tam giác nhọn (O ở trong)',lesson:{...lesson,variants:undefined}},
   {id:'obtuse',label:'Tam giác tù (O ở ngoài)',lesson:buildH928Variant({mode:'obtuse',includeVariants:false})}
  ];
 }
 return lesson;
}

/** H9-28 – Vẽ đường tròn ngoại tiếp tam giác (nâng cấp V4.1 thay thế bản mẫu V3 cũ). */
export function createH928Lesson(opts={}){
 return buildH928Variant({mode:opts.mode||'acute',includeVariants:opts.includeVariants!==false});
}
