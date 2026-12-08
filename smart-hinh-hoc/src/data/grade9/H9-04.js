import {
 SVG_UNITS_PER_CM,
 dist,
 polar
} from '../../core/geometry.js';
import {CH5,SRC_CH5_13,NOTE_PRACTICE,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-04 – Vẽ đường tròn tâm O, bán kính R bằng compa quay thật 360°. */
export function createH904Lesson({rCm=3.2}={}){
 if(!(rCm>0&&rCm<=4.5))throw new Error('H9-04: Bán kính đường tròn phải nằm trong (0; 4,5] cm để vừa khung bảng vẽ.');
 const O=[480,290]; // Giao điểm lưới ô vở trung tâm
 const R=rCm*SVG_UNITS_PER_CM;
 const A=polar(O,R,-Math.PI/6);
 // Kiểm tra nhiều điểm mẫu trên đường tròn đều cách O một khoảng đúng bằng R
 const sampleCheck=[0,1,2,3,4,5,6,7].every(i=>Math.abs(dist(O,polar(O,R,(i*Math.PI)/4))-R)<1e-6);
 const verified=Math.abs(dist(O,A)-R)<1e-6&&sampleCheck;
 const proof={rCm,radiusPx:R,oaCm:dist(O,A)/SVG_UNITS_PER_CM,sampleCheck,verified};
 const checkItems=[
  `Tâm O cố định tại (${O[0]}; ${O[1]}), mũi kim không trượt trong suốt 360°.`,
  `Độ mở compa giữ nguyên đúng bán kính R = ${fmtCm(rCm)} cm.`,
  `Mọi điểm A trên đường tròn đều thỏa mãn OA = R = ${fmtCm(rCm)} cm.`
 ];
 return {
  id:'H9-04',grade:9,chapter:CH5,template:'v4',sourceType:'sgk-practice',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường tròn biết tâm và bán kính bằng compa',sidebarTitle:'Vẽ đường tròn tâm O, bán kính R',
  subtitle:`Đặt mũi kim cố định tại O, mở khẩu độ R = ${fmtCm(rCm)} cm và quay compa đủ 360°`,
  problem:`Cho điểm O cố định. Hãy dùng compa vẽ đường tròn (O; ${fmtCm(rCm)} cm), lấy điểm A thuộc đường tròn và kẻ bán kính OA.`,
  parameters:{rCm},tools:['Compa','Thước thẳng','Bút chì'],source:SRC_CH5_13,sourceNote:NOTE_PRACTICE,
  check:checkItems.join(' '),checkItems,geometry:{O,A,R},proof,validation:proof,
  measure:{rCm,oaCm:proof.oaCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Đánh dấu một điểm A nằm trên đường tròn','Chấm một điểm A tùy ý nằm ngay trên nét cong của đường tròn tâm O.','Điểm nằm trên đường tròn khi và chỉ khi cách tâm O đúng bằng R.',{type:'point',p:A,name:'A',smoothTouch:true,focusPoints:[A]},'pencil',850,null,'','Em chấm một điểm A nằm trên đường tròn tâm O.'),
   step('Đặt thước thẳng đi qua tâm O và điểm A','Đặt mép thước thẳng đi qua chính xác hai điểm O và A.','Chuẩn bị nối bán kính OA.',{type:'rulerPlace',fromOrigin:[390,430],a:O,b:A,focusPoints:[O,A]},'ruler',1050,{kind:'ruler',a:O,b:A},'','Đặt thước thẳng đi qua tâm O và điểm A.'),
   step(`Kẻ bán kính OA = ${fmtCm(rCm)} cm`,`Giữ thước và kẻ đoạn thẳng OA nối từ tâm O ra điểm A trên đường tròn.`,'Bán kính luôn nối tâm O với một điểm thuộc đường tròn.',{type:'line',a:O,b:A,rulerSpan:[O,A],lineLabel:{p:[(O[0]+A[0])/2,(O[1]+A[1])/2],dx:-12,dy:-18,text:`R = ${fmtCm(rCm)} cm`},focusPoints:[O,A]},'ruler',1150,null,'',`Em kẻ bán kính O A dài ${fmtCm(rCm)} xăng-ti-mét.`),
   step('Nhấc thước thẳng','Nhấc thước thẳng ra để quan sát trọn vẹn đường tròn (O; R) và bán kính OA.','Mũi kim không trượt giúp vòng tròn khép kín mượt mà tại điểm xuất phát.',{type:'rulerLift',a:O,b:A,toOrigin:[360,440],liftPx:24,endOpacity:0},'ruler',800,null,'','Em nhấc thước ra khỏi hình vẽ.'),
   step('Kiểm tra và kết luận',`Đường tròn tâm O bán kính R = ${fmtCm(rCm)} cm gồm tất cả các điểm cách O đúng một khoảng ${fmtCm(rCm)} cm (ví dụ OA = ${fmtCm(rCm)} cm).`,'Điểm có khoảng cách < R nằm trong đường tròn; > R nằm ngoài đường tròn.',{type:'finishSummary',highlightSegments:[{a:O,b:A}],conclusion:`Đường tròn (O; ${fmtCm(rCm)} cm) · Mọi điểm A trên đường tròn có OA = R`,items:[`Tâm O, bán kính R = ${fmtCm(rCm)} cm`,'Quay compa đủ 360°','OA = R (bán kính)']},'none',1300,null,`Đạt nếu OA = R = ${fmtCm(rCm)} cm và đường tròn khép kín trọn 360°.`,`Hoàn thành dựng đường tròn tâm O bán kính ${fmtCm(rCm)} xăng-ti-mét.`)
  ]
 };
}
