import {SVG_UNITS_PER_CM,dist,circleIntersections} from '../../core/geometry.js';
import {CH5,SRC_CH5_17,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-24 – Vẽ hai đường tròn không cắt nhau, một đường tròn chứa đường tròn kia (0 < d < R - r). */
export function createH924Lesson({rCm=3.4,r2Cm=1.5,dCm=1.0}={}){
 const R=rCm*SVG_UNITS_PER_CM,r=r2Cm*SVG_UNITS_PER_CM,d=dCm*SVG_UNITS_PER_CM;
 if(!(rCm>r2Cm&&r2Cm>=0.6&&rCm<=4.2&&dCm>0&&dCm<rCm-r2Cm-1e-4)){
  throw new Error('H9-24: Đường tròn (O; R) đựng đường tròn (O\'; r) lệch tâm đòi hỏi 0 < d < R − r.');
 }
 const O=[460,285],Op=[O[0]+d,O[1]];
 const A=[Op[0]+r,O[1]],B=[O[0]+R,O[1]];
 const cuts=circleIntersections(O,R,Op,r);
 const verified=dist(O,Op)<R-r&&cuts.length===0&&dist(O,A)<R;
 const proof={rCm,r2Cm,dCm,diffCm:rCm-r2Cm,gapMinCm:rCm-r2Cm-dCm,intersectionCount:cuts.length,verified};

 const checkItems=[
  `Khoảng cách hai tâm thỏa 0 < OO' = d = ${fmtCm(dCm)} cm < R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm.`,
  `Số điểm chung của hai đường tròn bằng 0.`,
  `Mọi điểm của đường tròn nhỏ (O'; r) đều nằm hoàn toàn bên trong đường tròn lớn (O; R).`
 ];

 return {
  id:'H9-24',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai đường tròn không cắt nhau, một đường tròn chứa đường tròn kia',sidebarTitle:'Đường tròn này đựng đường tròn kia',
  subtitle:`Chọn khoảng cách tâm d = ${fmtCm(dCm)} cm < R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm và vẽ (O'; r) nằm lọt hẳn bên trong (O; R)`,
  problem:`Cho R = ${fmtCm(rCm)} cm, r = ${fmtCm(r2Cm)} cm và OO' = ${fmtCm(dCm)} cm < R − r. Vẽ hai đường tròn (O; R) và (O'; r), kiểm chứng (O) đựng (O') và không có điểm chung.`,
  parameters:{rCm,r2Cm,dCm},tools:['Thước thẳng','Compa','Bút chì'],source:SRC_CH5_17,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,Op,A,B,R,r},proof,validation:proof,
  measure:{rCm,r2Cm,dCm,gapMinCm:proof.gapMinCm,intersections:0},
  steps:[
   step(`Chấm hai tâm O, O' cách nhau OO' = ${fmtCm(dCm)} cm < R − r`,`Chấm tâm O của đường tròn lớn tại giao điểm lưới ô vở.`,'Cần khoảng cách tâm d < R − r để đường tròn nhỏ không chạm đường tròn lớn.',{type:'point',p:O,name:'O',smoothTouch:true,focusPoints:[O]},'pencil',750,null,'','Chấm tâm O của đường tròn lớn.'),
   step(`Kẻ đoạn nối tâm OO' = ${fmtCm(dCm)} cm`,`Đo từ O sang phải đúng ${fmtCm(dCm)} cm và kẻ đoạn OO'.`,'Đoạn OO\' phải ngắn hơn hiệu hai bán kính R − r.',{type:'line',a:O,b:Op,rulerSpan:[O,Op],aux:true,focusPoints:[O,Op]},'ruler',1000,null,'',`Kẻ đoạn nối tâm O O phẩy dài ${fmtCm(dCm)} xăng-ti-mét.`),
   step(`Đánh dấu tâm O' bên trong`,`Chấm tâm O' ở đầu mút bên phải của đoạn vừa đo.`,'O\' nằm trong (O; R).',{type:'point',p:Op,name:"O'",smoothTouch:true,focusPoints:[Op]},'pencil',750,null,'','Đánh dấu tâm O phẩy.'),
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,includeCenterPoint:false,aux:false,result:true}),
   ...circleDrawSteps({center:Op,radius:r,centerName:"O'",rLabel:`${fmtCm(r2Cm)} cm`,includeCenterPoint:false,aux:false,result:true,fromPoint:[Op[0]+65,Op[1]-70]}),
   step('Đánh dấu khoảng cách hẹp nhất AB giữa hai đường tròn','Chấm điểm A trên (O\'; r) và B trên (O; R) ở phía bên phải tia OO\'.','Khoảng hở nhỏ nhất AB = R − (d + r) > 0.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',650,null,'','Chấm điểm A trên đường tròn trong.'),
   step('Chấm điểm B trên đường tròn ngoài','Chấm điểm B trên (O; R) thẳng hàng bên phải A.','Vì AB > 0 nên hai đường tròn không thể chạm nhau.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',650,null,'','Chấm điểm B trên đường tròn ngoài.'),
   step('Tô đậm đoạn khoảng hở AB','Tô đoạn AB để thấy (O\'; r) nằm lọt hoàn toàn bên trong (O; R).','0 điểm chung và (O) chứa hoàn toàn (O\').',{type:'line',a:A,b:B,color:'#c04b14',width:3.6,focusPoints:[A,B]},'ruler',950,null,'','Quan sát khoảng hở A B chứng tỏ hai đường tròn không cắt nhau.'),
   step('Kiểm tra và kết luận',`OO' = ${fmtCm(dCm)} cm < R − r = ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm ⇒ (O) đựng (O') và có 0 điểm chung.`,'Tổng hợp 5 vị trí tương đối: rời ngoài (d > R+r), tiếp xúc ngoài (d = R+r), cắt nhau (|R−r| < d < R+r), tiếp xúc trong (d = |R−r|), đựng nhau (d < |R−r|).',{type:'finishSummary',conclusion:`d = ${fmtCm(dCm)} cm < R − r ⇒ (O; R) đựng (O'; r), 0 điểm chung`,items:[`d < R − r (${fmtCm(dCm)} < ${fmtCm(Number((rCm-r2Cm).toFixed(2)))} cm)`,'Số giao điểm: 0',`Khoảng hở nhỏ nhất: ${fmtCm(Number(proof.gapMinCm.toFixed(2)))} cm`]},'none',1300,null,'Đạt nếu 0 ≤ d < R − r và số giao điểm bằng 0.','Hoàn thành bài hai đường tròn đựng nhau.')
  ]
 };
}
