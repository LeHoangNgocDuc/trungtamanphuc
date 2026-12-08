import {
 SVG_UNITS_PER_CM,
 dist,
 polar,
 angle,
 rotatePointAround,
 angleBetweenRaysDeg
} from '../../core/geometry.js';
import {CH9,SRC_CH9_30,NOTE_EXTENSION,fmtCm,step,circleDrawSteps} from './_helpers.js';

/** H9-40 – Quay các đỉnh đa giác đều quanh tâm O một góc cho trước (phép quay bảo toàn tính đều). */
export function createH940Lesson({rCm=3.1,rotateDeg=36}={}){
 if(!(rCm>1.5&&rCm<=4.2&&rotateDeg>0&&rotateDeg<90))throw new Error('H9-40: Góc quay phải nằm trong (0°; 90°) và 1,5 < R ≤ 4,2 cm.');
 const O=[480,285],R=rCm*SVG_UNITS_PER_CM,rotRad=(rotateDeg*Math.PI)/180;
 const basePts=Array.from({length:4},(_,i)=>polar(O,R,-Math.PI/2+i*(Math.PI/2)));
 const rotPts=basePts.map(p=>rotatePointAround(p,O,rotRad));
 const [A,B,C,D]=basePts;
 const [Ap,Bp,Cp,Dp]=rotPts;

 const radiiOk=rotPts.every((p,i)=>Math.abs(dist(O,p)-dist(O,basePts[i]))<1e-6);
 const anglesOk=rotPts.every((p,i)=>Math.abs(angleBetweenRaysDeg(O,basePts[i],p)-rotateDeg)<1e-5);
 const sidesOk=rotPts.every((p,i)=>Math.abs(dist(p,rotPts[(i+1)%4])-dist(basePts[i],basePts[(i+1)%4]))<1e-5);
 const verified=radiiOk&&anglesOk&&sidesOk;
 const proof={rCm,rotateDeg,sideCm:dist(A,B)/SVG_UNITS_PER_CM,radiiOk,anglesOk,sidesOk,verified};

 const markRot=polar(O,210,-Math.PI/2+rotRad);
 const checkItems=[
  `Phép quay tâm O góc ${rotateDeg}° giữ nguyên khoảng cách tới tâm: OA' = OA = R = ${fmtCm(rCm)} cm.`,
  `Góc quay mỗi đỉnh đều bằng ${rotateDeg}° theo cùng chiều quay: ∠AOA' = ∠BOB' = ∠COC' = ∠DOD' = ${rotateDeg}°.`,
  `Hình ảnh thu được A'B'C'D' vẫn là hình vuông đều nội tiếp (O; R) với độ dài cạnh không đổi.`
 ];

 return {
  id:'H9-40',grade:9,chapter:CH9,template:'v4',sourceType:'web-extension',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Quay các đỉnh đa giác đều quanh tâm theo một góc cho trước',sidebarTitle:'Phép quay đa giác đều',
  subtitle:`Quay bốn đỉnh hình vuông ABCD quanh tâm O theo chiều kim đồng hồ góc ${rotateDeg}° thu được hình vuông A'B'C'D'`,
  problem:`Cho hình vuông ABCD nội tiếp (O; ${fmtCm(rCm)} cm). Thực hiện phép quay quanh tâm O góc ${rotateDeg}° theo chiều kim đồng hồ biến A, B, C, D thành A', B', C', D'; kiểm chứng A'B'C'D' vẫn là đa giác đều nội tiếp (O).`,
  parameters:{rCm,rotateDeg},tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_CH9_30,sourceNote:NOTE_EXTENSION,
  check:checkItems.join(' '),checkItems,geometry:{O,basePts,rotPts,R,rotateDeg},proof,validation:proof,
  measure:{rCm,rotateDeg,sideCm:proof.sideCm},
  steps:[
   ...circleDrawSteps({center:O,radius:R,centerName:'O',rLabel:`${fmtCm(rCm)} cm`,aux:false,result:true}),
   step('Vẽ đa giác đều gốc ABCD nội tiếp (O)','Chấm bốn đỉnh A, B, C, D cách đều nhau 90° trên đường tròn (O).','Tâm quay chính là tâm O của đường tròn ngoại tiếp đa giác.',{type:'point',p:A,name:'A',smoothTouch:true},'pencil',550,null,'','Chấm đỉnh gốc A.'),
   step('Chấm các đỉnh B, C, D','Chấm điểm B ở góc phải.','Bốn đỉnh cách đều O đúng R.',{type:'point',p:B,name:'B',smoothTouch:true},'pencil',550,null,'','Chấm đỉnh B.'),
   step('Chấm đỉnh C và D','Chấm đỉnh C ở phía dưới.','Tiếp theo chấm D.',{type:'point',p:C,name:'C',smoothTouch:true},'pencil',550,null,'','Chấm đỉnh C.'),
   step('Chấm đỉnh D','Chấm đỉnh D bên trái.','Nối thành đa giác gốc ABCD.',{type:'point',p:D,name:'D',smoothTouch:true},'pencil',550,null,'','Chấm đỉnh D.'),
   step('Nối hình vuông gốc ABCD','Vẽ hình vuông gốc ABCD bằng nét xanh dương mảnh để đối chiếu sau phép quay.','Mỗi đỉnh sẽ quay quanh O đúng một góc ' + rotateDeg + '°.',{type:'line',a:A,b:B,rulerSpan:[A,B],color:'#155fa0',width:2.3},'ruler',750,null,'','Nối A B của hình gốc.'),
   step('Nối tiếp các cạnh BC, CD, DA của hình gốc','Nối B với C.','Chuẩn bị hoàn tất hình vuông gốc.',{type:'line',a:B,b:C,rulerSpan:[B,C],color:'#155fa0',width:2.3},'ruler',650,null,'','Nối cạnh B C của hình gốc.'),
   step('Nối CD và DA','Nối C với D.','Các cạnh nét xanh dương làm mốc so sánh.',{type:'line',a:C,b:D,rulerSpan:[C,D],color:'#155fa0',width:2.3},'ruler',650,null,'','Nối cạnh C D của hình gốc.'),
   step('Nối DA','Nối D với A khép kín hình gốc ABCD.','Bây giờ đặt thước đo góc đo góc quay từ tia OA.',{type:'line',a:D,b:A,rulerSpan:[D,A],color:'#155fa0',width:2.3},'ruler',650,null,'','Nối cạnh D A của hình gốc.'),
   step(`Kẻ bán kính gốc OA và đo góc quay ${rotateDeg}°`,`Kẻ tia gốc OA, đặt thước đo góc tại tâm O vạch 0° trùng OA rồi đánh dấu góc quay ${rotateDeg}° theo chiều kim đồng hồ.`,'Cả 4 đỉnh quay cùng chiều và cùng một số đo góc.',{type:'protractorMark',center:O,degrees:rotateDeg,rotation:-90,face:-1,markPoint:markRot,aux:true,focusPoints:[O,markRot]},'protractor',1250,{kind:'protractor',center:O,rotation:-90,face:-1,mark:rotateDeg},'',`Đặt thước đo góc tại O, đánh dấu góc quay ${rotateDeg} độ theo chiều kim đồng hồ.`),
   step(`Kẻ tia OA' cắt đường tròn tại A' và nối bán kính phụ`, `Nối O qua dấu góc cắt đường tròn tại ảnh A' (OA' = OA = R) và xoay tương tự cho B', C', D'.`,'Phép quay biến điểm trên đường tròn thành điểm nằm trên chính đường tròn đó.',{type:'line',a:O,b:Ap,rulerSpan:[O,markRot],aux:true,focusPoints:[O,Ap]},'ruler',950,null,'','Kẻ tia ảnh O A phẩy.'),
   step(`Đánh dấu các đỉnh ảnh A', B', C', D' sau phép quay ${rotateDeg}°`,`Chấm đỉnh ảnh A' trên đường tròn.`,`∠AOA' = ${rotateDeg}°.`,{type:'point',p:Ap,name:"A'",smoothTouch:true,color:'#c04b14',focusPoints:[Ap]},'pencil',600,null,'','Chấm đỉnh ảnh A phẩy.'),
   step(`Chấm đỉnh ảnh B', C', D'`,`Chấm B' cách B một góc ${rotateDeg}° thuận chiều kim đồng hồ.`,'Các ảnh cách đều nhau 90° như hình gốc.',{type:'point',p:Bp,name:"B'",smoothTouch:true,color:'#c04b14'},'pencil',550,null,'','Chấm B phẩy.'),
   step(`Chấm đỉnh ảnh C' và D'`,`Chấm C' sau phép quay ${rotateDeg}°.`,'Tương tự cho D\'.',{type:'point',p:Cp,name:"C'",smoothTouch:true,color:'#c04b14'},'pencil',550,null,'','Chấm C phẩy.'),
   step(`Chấm đỉnh ảnh D'`,`Chấm D' hoàn tất bốn đỉnh ảnh.`,'Chuẩn bị nối hình vuông ảnh A\'B\'C\'D\'.',{type:'point',p:Dp,name:"D'",smoothTouch:true,color:'#c04b14'},'pencil',550,null,'','Chấm D phẩy.'),
   step(`Nối hình vuông ảnh A'B'C'D'`,`Nối bốn cạnh hình vuông mới màu xanh lục.`,'Hình vuông quay bảo toàn đầy đủ hình dạng và kích thước.',{type:'line',a:Ap,b:Bp,rulerSpan:[Ap,Bp],color:'#0c7866',width:3.6},'ruler',700,null,'','Nối cạnh A phẩy B phẩy.'),
   step(`Nối B'C', C'D', D'A'`,`Nối B' với C'.`,'A\'B\' = B\'C\'.',{type:'line',a:Bp,b:Cp,rulerSpan:[Bp,Cp],color:'#0c7866',width:3.6},'ruler',700,null,'','Nối B phẩy C phẩy.'),
   step(`Nối C'D' và D'A'`,`Nối C' với D'.`,'Các góc vẫn bằng 90°.',{type:'line',a:Cp,b:Dp,rulerSpan:[Cp,Dp],color:'#0c7866',width:3.6},'ruler',700,null,'','Nối C phẩy D phẩy.'),
   step(`Nối D'A' khép kín ảnh sau phép quay`,`Nối D' với A'.`,'Ký hiệu góc quay ∠AOA\' = '+rotateDeg+'°.',{type:'line',a:Dp,b:Ap,rulerSpan:[Dp,Ap],color:'#0c7866',width:3.6},'ruler',700,null,'','Nối D phẩy A phẩy.'),
   step('Kiểm tra và kết luận',`Phép quay quanh tâm O góc ${rotateDeg}° giữ nguyên tâm O, bán kính R và biến hình vuông ABCD thành hình vuông A'B'C'D' nội tiếp (O).`,'Khi góc quay bằng bội của 90°, phép quay biến hình vuông thành chính nó!',{type:'finishSummary',conclusion:`Phép quay quanh O góc ${rotateDeg}° bảo toàn đa giác đều nội tiếp (O)`,items:[`OA' = OB' = OC' = OD' = ${fmtCm(rCm)} cm`,`Góc quay mỗi đỉnh = ${rotateDeg}°`,'A\'B\'C\'D\' vẫn là hình vuông đều']},'none',1300,null,'Đạt nếu OA\' = OA và góc định hướng mỗi đỉnh đều bằng góc quay.',`Hoàn thành bài quay đa giác đều quanh tâm góc ${rotateDeg} độ.`)
  ]
 };
}
