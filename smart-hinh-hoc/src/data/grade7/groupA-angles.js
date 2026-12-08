import {
 EPS,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 unitVector,
 projectToLine,
 lineIntersection,
 angleBetweenRaysDeg,
 isStrictlyInsideConvexAngle,
 verifyParallelLines
} from '../../core/geometry.js';

const step=(title,teacher,warning,action,instrument='none',duration=1300,afterTool=null,check='',speechText='')=>({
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

const SOURCE_B8='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 8: Góc ở vị trí đặc biệt. Tia phân giác của một góc';
const SOURCE_B9='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 9: Hai đường thẳng song song và dấu hiệu nhận biết';
const SOURCE_B10='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 10: Tiên đề Euclid. Tính chất của hai đường thẳng song song';
const NOTE_G7='Kịch bản mô phỏng theo kiến thức SGK Toán 7 KNTT, chia nhỏ từng thao tác dụng cụ, không phải trích nguyên văn SGK.';

/** H7-02 – Vẽ hai góc kề bù và kiểm tra tổng số đo 180°. */
export function createH702SupplementaryLesson({O=[480,350],angleDeg=65}={}){
 const deg=Number(angleDeg);
 if(!Number.isFinite(deg)||deg<=0||deg>=180)throw new Error('H7-02: Số đo góc thứ nhất phải thỏa 0° < α < 180°.');
 const rad=(deg*Math.PI)/180;
 const supp=180-deg;
 const X=polar(O,285,0),Y=polar(O,285,Math.PI);
 const markD=polar(O,215,-rad);
 const Z=polar(O,245,-rad);
 const rSpan=[Y,X],rLen=dist(Y,X);
 const rZLen=275,rZEnd=polar(O,rZLen,-rad);
 const dotXY=dot2(unitVector(O,X),unitVector(O,Y));
 const a1=angleBetweenRaysDeg(O,X,Z),a2=angleBetweenRaysDeg(O,Z,Y);
 const proof={
  oppositeXY:Math.abs(dotXY+1)<1e-7,
  angleXOZ:a1,angleZOY:a2,sum:a1+a2,
  sumIs180:Math.abs(a1+a2-180)<1e-5,
  verified:Math.abs(dotXY+1)<1e-7&&Math.abs(a1-deg)<1e-5&&Math.abs(a1+a2-180)<1e-5
 };
 if(!proof.verified)throw new Error('H7-02: Kiểm chứng hai góc kề bù không đạt.');
 const checkItems=[
  'Hai tia Ox và Oy đối nhau (cùng tạo thành đường thẳng xy đi qua O).',
  `∠xOz = ${deg}° và ∠zOy = ${supp}° (chung cạnh Oz).`,
  `Tổng hai góc kề bù: ∠xOz + ∠zOy = ${deg}° + ${supp}° = 180°.`
 ];
 return {
  id:'H7-02',grade:7,chapter:'Chương III · Góc và đường thẳng song song',template:'v4',
  sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hai góc kề bù và kiểm tra tổng số đo',
  sidebarTitle:'Vẽ hai góc kề bù',
  subtitle:`Đề bài mẫu: Vẽ hai góc kề bù ∠xOz (${deg}°) và ∠zOy (${supp}°), kiểm tra tổng bằng 180°`,
  problem:`Vẽ hai tia đối nhau Ox, Oy. Dựng tia Oz sao cho ∠xOz = ${deg}° rồi kiểm tra tổng hai góc kề bù ∠xOz và ∠zOy.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],
  source:SOURCE_B8,sourceNote:NOTE_G7,check:checkItems.join(' '),checkItems,
  geometry:{O,X,Y,Z,markD,angleDeg:deg,suppDeg:supp},proof,measure:{angleXOZ:a1,angleZOY:a2,sum:a1+a2},
  steps:[
   step('Chấm đỉnh chung O','Em chấm một điểm nhỏ ở giữa giấy và gọi là O.','Chấm nhỏ để hai tia đối nhau xuất phát đúng từ O.',{type:'point',p:O,name:'O',dx:0,dy:28,smoothTouch:true},'pencil',900,null,'','Em chấm một điểm nhỏ ở giữa giấy và gọi là O.'),
   step('Đặt thước qua O','Em đặt mép thước nằm ngang đi qua điểm O.','Thước phải dài về cả hai bên trái và phải của O.',{type:'rulerPlace',fromOrigin:[Y[0],Y[1]+120],fromAngle:.1,a:Y,b:X,length:rLen,focusPoints:[O]},'ruler',1200,{kind:'ruler',a:Y,b:X},'','Em đặt mép thước nằm ngang đi qua điểm O.'),
   step('Kẻ tia Ox sang phải','Từ O, em kẻ tia Ox sang bên phải dọc theo mép thước.','Bắt đầu đúng tại O.',{type:'line',a:O,b:X,rulerSpan:rSpan,lineLabel:{p:X,text:'x',dx:18,dy:6}},'ruler',1350,{kind:'ruler',a:Y,b:X},'','Từ O, em kẻ tia O x sang bên phải dọc theo mép thước.'),
   step('Kẻ tia đối Oy sang trái','Giữ nguyên thước, từ O em kẻ tia đối Oy sang bên trái.','Ox và Oy phải thẳng hàng để tạo thành góc bẹt 180 độ.',{type:'line',a:O,b:Y,rulerSpan:rSpan,lineLabel:{p:Y,text:'y',dx:-18,dy:6}},'ruler',1350,{kind:'ruler',a:Y,b:X},'','Giữ nguyên thước, từ O em kẻ tia đối O y sang bên trái.'),
   step('Nhấc thước thẳng','Em nhấc thước ra khỏi đường thẳng xy.','Giữ nguyên đường thẳng xy vừa vẽ.',{type:'rulerLift',a:Y,b:X,length:rLen,toOrigin:[Y[0]-20,Y[1]+135],toAngle:.08,liftPx:24,endOpacity:.08,focusPoints:[O]},'ruler',1050,null,'','Em nhấc thước thẳng ra khỏi đường thẳng x y.'),
   step('Đặt thước đo góc tại O','Em đặt tâm thước đo góc trùng đúng điểm O.','Tâm thước phải khớp đỉnh O.',{type:'protractorPlace',from:[O[0]+105,O[1]-100],center:O,fromRotation:-14,rotation:-10,face:1,focusPoints:[O]},'protractor',1200,{kind:'protractor',center:O,rotation:-10,face:1},'','Em đặt tâm thước đo góc trùng đúng điểm O.'),
   step('Căn vạch 0° trùng tia Ox','Em xoay nhẹ thước đo góc để vạch 0° trùng với tia Ox.','Kiểm tra đồng thời tâm tại O và vạch 0° trên Ox.',{type:'protractorAlign',center:O,fromRotation:-10,rotation:0,face:1,baselineEnd:X,focusPoints:[O]},'protractor',1150,{kind:'protractor',center:O,rotation:0,face:1},'','Em xoay nhẹ thước đo góc để vạch không độ trùng với tia O x.'),
   step(`Đánh dấu vạch ${deg}°`,`Đọc từ vạch 0° trên Ox, em tìm vạch ${deg}° và chấm điểm dấu.`,`Tránh đọc nhầm thang số ${supp}°.`,{type:'protractorMark',center:O,degrees:deg,rotation:0,face:1,markPoint:markD,aux:true,focusPoints:[markD]},'protractor',1300,{kind:'protractor',center:O,rotation:0,face:1,mark:deg},'',`Đọc từ vạch không độ trên O x, em tìm vạch ${deg} độ và chấm điểm dấu.`),
   step('Nhấc thước đo góc','Em nhấc thước đo góc ra để đặt thước thẳng.','Không làm mờ điểm vừa đánh dấu.',{type:'protractorLift',center:O,to:[O[0]+120,O[1]-105],rotation:0,face:1,focusPoints:[O,markD]},'protractor',1050,null,'','Em nhấc thước đo góc ra để đặt thước thẳng.'),
   step('Đặt thước qua O và điểm dấu','Em đặt mép thước thẳng đi qua điểm O và điểm đánh dấu.','Mép thước phải đi qua chính xác cả hai điểm.',{type:'rulerPlace',fromOrigin:[O[0]-80,O[1]+110],fromAngle:-rad+0.25,a:O,b:rZEnd,length:rZLen,focusPoints:[O,markD]},'ruler',1250,{kind:'ruler',a:O,b:rZEnd},'','Em đặt mép thước thẳng đi qua điểm O và điểm đánh dấu.'),
   step('Kẻ tia Oz','Giữ thước cố định, em kẻ tia Oz từ O đi qua điểm đánh dấu.','Tia Oz phải xuất phát từ đỉnh O.',{type:'line',a:O,b:Z,rulerSpan:[O,rZEnd],result:true,lineLabel:{p:Z,text:'z',dx:14,dy:-12}},'ruler',1400,{kind:'ruler',a:O,b:rZEnd},'','Giữ thước cố định, em kẻ tia O z từ O đi qua điểm đánh dấu.'),
   step('Nhấc thước thẳng','Em nhấc thước ra để quan sát hai góc kề nhau ∠xOz và ∠zOy.','Hai góc chung đỉnh O và chung cạnh Oz.',{type:'rulerLift',a:O,b:rZEnd,length:rZLen,toOrigin:[O[0]-90,O[1]+125],toAngle:-rad+0.15,liftPx:26,endOpacity:.08,focusPoints:[O]},'ruler',1050,null,'','Em nhấc thước thẳng ra để quan sát hai góc kề nhau x O z và z O y.'),
   step('Đánh dấu hai góc kề bù','Em đánh dấu cung cho góc ∠xOz và góc kề bù ∠zOy.','Hai góc kề bù có chung cạnh Oz và hai cạnh còn lại đối nhau.',{type:'angleMark',vertex:O,radius:62,start:-rad,end:0,tickCount:1,focusPoints:[O]},'pencil',1100,null,'','Em đánh dấu cung cho góc x O z.'),
   step('Đo góc ∠xOz bằng thước đo góc',`Đặt thước đo góc tại O, ta đo được góc thứ nhất ∠xOz = ${deg}°.`,'Đọc đúng thang bắt đầu từ 0° trên tia Ox.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:`∠xOz = ${deg}°`,focusPoints:[O]},'protractor',1400,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:deg,label:`∠xOz = ${deg}°`},'',`Đặt thước đo góc tại O, ta đo được góc x O z bằng ${deg} độ.`),
   step('Đo góc ∠zOy bằng thước đo góc',`Tiếp tục đo phần góc còn lại từ Oz đến Oy, ta được ∠zOy = ${supp}°.`,'Cộng hai số đo phải đúng bằng 180 độ.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:deg,toDeg:180,prevSector:[0,deg],label:`∠zOy = ${supp}°`,focusPoints:[O]},'protractor',1450,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:deg,toDeg:180,prevSector:[0,deg],label:`∠zOy = ${supp}°`},'',`Tiếp tục đo phần góc còn lại từ O z đến O y, ta được góc z O y bằng ${supp} độ.`),
   step('Kiểm tra và kết luận',`Ta có ∠xOz + ∠zOy = ${deg}° + ${supp}° = 180°. Vậy ∠xOz và ∠zOy là hai góc kề bù.`,'Hai góc kề nhau có tổng khác 180° thì không phải hai góc kề bù.',{type:'finishSummary',vertex:O,fadeFromTool:{kind:'protractor',center:O,rotation:0,face:1},conclusion:`∠xOz + ∠zOy = ${deg}° + ${supp}° = 180°`,angleLabels:[{p:polar(O,100,-rad/2),text:`${deg}°`},{p:polar(O,100,-(rad+Math.PI)/2),text:`${supp}°`}],items:[`∠xOz = ${deg}°`,`∠zOy = ${supp}°`,'Tổng = 180° (kề bù)']},'none',1350,null,'Đạt nếu Ox, Oy đối nhau và ∠xOz + ∠zOy = 180°.',`Ta có góc x O z cộng góc z O y bằng ${deg} độ cộng ${supp} độ bằng một trăm tám mươi độ. Vậy đây là hai góc kề bù.`)
  ]
 };
}

/** H7-04 – Kiểm tra tia phân giác bằng thước đo góc. */
export function createH704CheckBisectorLesson({O=[320,410],angleDeg=70,rayDeg=35}={}){
 if(!Number.isFinite(angleDeg)||angleDeg<=10||angleDeg>=170)throw new Error('H7-04: Góc mẫu phải trong khoảng (10°, 170°).');
 if(!Number.isFinite(rayDeg)||rayDeg<=0||rayDeg>=angleDeg)throw new Error('H7-04: Tia Oz phải nằm trong góc xOy.');
 const rad=(angleDeg*Math.PI)/180,radZ=(rayDeg*Math.PI)/180;
 const X=polar(O,360,0),Y=polar(O,350,-rad),Z=polar(O,355,-radZ);
 const a1=angleBetweenRaysDeg(O,X,Z),a2=angleBetweenRaysDeg(O,Z,Y);
 const inside=isStrictlyInsideConvexAngle(Z,O,X,Y);
 const isBisector=inside&&Math.abs(a1-a2)<1e-5;
 const proof={inside,angleXOZ:a1,angleZOY:a2,angleXOY:angleDeg,isBisector,verified:inside&&Math.abs(a1+a2-angleDeg)<1e-5};
 const checkItems=[
  'Tia Oz nằm trong góc xOy.',
  `Đo bằng thước đo góc: ∠xOz = ${rayDeg}° và ∠zOy = ${angleDeg-rayDeg}°.`,
  isBisector?`Vì ∠xOz = ∠zOy = ${rayDeg}° nên Oz là tia phân giác của góc xOy.`:`Vì ∠xOz ≠ ∠zOy nên Oz không phải tia phân giác của góc xOy.`
 ];
 return {
  id:'H7-04',grade:7,chapter:'Chương III · Góc và đường thẳng song song',template:'v4',
  sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Kiểm tra tia phân giác bằng thước đo góc',
  sidebarTitle:'Kiểm tra tia phân giác bằng thước đo góc',
  subtitle:`Đề bài mẫu: Cho ∠xOy = ${angleDeg}° và tia Oz bên trong góc. Dùng thước đo góc kiểm tra Oz`,
  problem:`Cho góc xOy = ${angleDeg}° và tia Oz nằm trong góc. Hãy dùng thước đo góc đo ∠xOz và ∠zOy để kiểm tra Oz có phải tia phân giác không.`,
  tools:['Thước thẳng','Thước đo góc','Bút chì'],
  source:SOURCE_B8,sourceNote:NOTE_G7,check:checkItems.join(' '),checkItems,
  geometry:{O,X,Y,Z,angleDeg,rayDeg},proof,measure:{angleXOZ:a1,angleZOY:a2,isBisector},
  steps:[
   step('Chấm đỉnh góc O','Em quan sát đỉnh góc O của góc xOy đã cho.','Xác định đúng đỉnh O trước khi đặt thước đo góc.',{type:'point',p:O,name:'O',dx:-20,dy:24,smoothTouch:true},'pencil',800,null,'','Em quan sát đỉnh O của góc x O y đã cho.'),
   step('Kẻ cạnh thứ nhất Ox','Cạnh thứ nhất của góc là tia Ox nằm ngang.','Tia Ox đóng vai trò cạnh chuẩn vạch 0 độ.',{type:'line',a:O,b:X,rulerSpan:[O,X],lineLabel:{p:X,text:'x',dx:16,dy:6}},'ruler',1050,null,'','Cạnh thứ nhất của góc là tia O x nằm ngang.'),
   step('Kẻ cạnh thứ hai Oy',`Cạnh thứ hai là tia Oy tạo với Ox góc ${angleDeg}°.`,'Quan sát miền trong góc xOy.',{type:'line',a:O,b:Y,rulerSpan:[O,Y],lineLabel:{p:Y,text:'y',dx:12,dy:-12}},'ruler',1050,null,'',`Cạnh thứ hai là tia O y tạo với O x góc ${angleDeg} độ.`),
   step('Vẽ tia cần kiểm tra Oz','Tia Oz nằm trong miền trong của góc xOy.','Cần đo chính xác bằng thước, không ước lượng bằng mắt.',{type:'line',a:O,b:Z,rulerSpan:[O,Z],result:true,lineLabel:{p:Z,text:'z',dx:14,dy:-8}},'ruler',1150,null,'','Tia O z nằm bên trong góc x O y. Ta cần đo để kiểm tra.'),
   step('Đặt tâm thước đo góc tại O','Em đưa thước đo góc lại gần và đặt tâm thước trùng đỉnh O.','Nếu tâm thước lệch khỏi O, số đo sẽ sai.',{type:'protractorPlace',from:[O[0]+120,O[1]-100],center:O,fromRotation:-15,rotation:-10,face:1,focusPoints:[O]},'protractor',1250,{kind:'protractor',center:O,rotation:-10,face:1},'','Em đưa thước đo góc lại gần và đặt tâm thước trùng đỉnh O.'),
   step('Căn vạch 0° trùng tia Ox','Em xoay nhẹ thước để vạch 0° trùng khít với tia Ox.','Giữ nguyên tâm thước tại O khi xoay.',{type:'protractorAlign',center:O,fromRotation:-10,rotation:0,face:1,baselineEnd:X,focusPoints:[O]},'protractor',1200,{kind:'protractor',center:O,rotation:0,face:1},'','Em xoay nhẹ thước để vạch không độ trùng khít với tia O x.'),
   step('Đo góc thứ nhất ∠xOz',`Đọc theo thang từ 0° trên Ox đến tia Oz, ta được ∠xOz = ${rayDeg}°.`,'Đọc đúng vòng chia bắt đầu từ 0° ở tia Ox.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:rayDeg,label:`∠xOz = ${rayDeg}°`,focusPoints:[O]},'protractor',1450,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:0,toDeg:rayDeg,label:`∠xOz = ${rayDeg}°`},'',`Đọc theo thang từ không độ trên O x đến tia O z, ta được góc x O z bằng ${rayDeg} độ.`),
   step('Đo góc thứ hai ∠zOy',`Tiếp tục đo từ tia Oz (${rayDeg}°) đến tia Oy (${angleDeg}°), hiệu là ∠zOy = ${angleDeg-rayDeg}°.`,'Lấy số đo tại Oy trừ số đo tại Oz để tìm ∠zOy.',{type:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:rayDeg,toDeg:angleDeg,prevSector:[0,rayDeg],label:`∠zOy = ${angleDeg-rayDeg}°`,focusPoints:[O]},'protractor',1500,{kind:'protractorMeasure',center:O,rotation:0,face:1,fromDeg:rayDeg,toDeg:angleDeg,prevSector:[0,rayDeg],label:`∠zOy = ${angleDeg-rayDeg}°`},'',`Tiếp tục đo từ tia O z đến tia O y, ta được góc z O y bằng ${angleDeg-rayDeg} độ.`),
   step('Nhấc thước đo góc','Em nhấc thước đo góc ra để đánh dấu hai góc vừa đo.','Ghi nhớ hai số đo vừa đọc.',{type:'protractorLift',center:O,to:[O[0]+130,O[1]-110],rotation:0,face:1,focusPoints:[O]},'protractor',1050,null,'','Em nhấc thước đo góc ra để đánh dấu hai góc vừa đo.'),
   step('Đánh dấu góc ∠xOz','Em vẽ ký hiệu cung một gạch cho góc xOz.','Hai góc bằng nhau dùng cùng một kiểu ký hiệu.',{type:'angleMark',vertex:O,radius:64,start:-radZ,end:0,tickCount:1,focusPoints:[O]},'pencil',1050,null,'','Em vẽ ký hiệu cung một gạch cho góc x O z.'),
   step('Đánh dấu góc ∠zOy','Em vẽ ký hiệu cung một gạch giống như vậy cho góc zOy.','Đặt ký hiệu rõ ràng giữa tia Oz và tia Oy.',{type:'angleMark',vertex:O,radius:64,start:-rad,end:-radZ,tickCount:1,focusPoints:[O]},'pencil',1050,null,'','Em vẽ ký hiệu cung một gạch giống như vậy cho góc z O y.'),
   step('So sánh và kết luận',isBisector?`Vì tia Oz nằm trong góc xOy và ∠xOz = ∠zOy = ${rayDeg}° nên Oz là tia phân giác của góc xOy.`:`Vì ∠xOz ≠ ∠zOy nên Oz không phải là tia phân giác của góc xOy.`,'Phải đủ cả hai điều kiện: nằm trong góc và chia thành hai góc bằng nhau.',{type:'finishSummary',vertex:O,conclusion:isBisector?`Oz là tia phân giác của ∠xOy (${rayDeg}° = ${rayDeg}°)`:'Oz không phải tia phân giác',angleLabels:[{p:polar(O,106,-radZ/2),text:`${rayDeg}°`},{p:polar(O,106,-(rad+radZ)/2),text:`${angleDeg-rayDeg}°`}],items:['Oz nằm trong ∠xOy',`∠xOz = ${rayDeg}°`,`∠zOy = ${angleDeg-rayDeg}°`]},'none',1350,null,'Đạt nếu đo đúng cả hai góc và so sánh chính xác.',isBisector?`Vì tia O z nằm trong góc x O y và góc x O z bằng góc z O y cùng bằng ${rayDeg} độ, nên O z là tia phân giác của góc x O y.`:'Hai góc không bằng nhau nên O z không phải tia phân giác.')
  ]
 };
}

/** Helper builder for parallel lines + transversal used by H7-05 and H7-06. */
function buildParallelWithTransversal({id,title,sidebarTitle,subtitle,problem,source,highlightMode='corresponding'}){
 const d1A=[180,380],d1B=[780,380];
 const d2A=[180,210],d2B=[780,210];
 const guideFoot=[300,380],guideTop=[300,210];
 const along=[240,0];
 const cRad=Math.PI/3; // 60°
 const cMid=[480,295];
 const cTop=polar(cMid,210,-cRad),cBot=polar(cMid,200,Math.PI-cRad);
 const M=lineIntersection(d1A,d1B,cBot,cTop);
 const N=lineIntersection(d2A,d2B,cBot,cTop);
 const parProof=verifyParallelLines(d1A,d1B,d2A,d2B);
 const angCorr1=angleBetweenRaysDeg(N,d2B,cTop);
 const angCorr2=angleBetweenRaysDeg(M,d1B,cTop);
 const angAlt=angleBetweenRaysDeg(N,d2A,cBot);
 const proof={
  ...parProof,
  angCorr1,angCorr2,angAlt,
  equalCorresponding:Math.abs(angCorr1-angCorr2)<1e-5,
  equalAlternate:Math.abs(angCorr2-angAlt)<1e-5,
  verified:parProof.verified&&Math.abs(angCorr1-angCorr2)<1e-5&&Math.abs(angCorr2-angAlt)<1e-5
 };
 if(!proof.verified)throw new Error(`${id}: Kiểm chứng hai đường thẳng song song và cát tuyến không đạt.`);

 const isAlt=highlightMode==='alternate';
 const degTxt=String(Math.round(angCorr1));
 const mark1=isAlt
  ?{type:'angleMark',vertex:N,radius:46,start:Math.PI-cRad,end:Math.PI,tickCount:1,focusPoints:[N]}
  :{type:'angleMark',vertex:N,radius:46,start:-cRad,end:0,tickCount:1,focusPoints:[N]};
 const mark2={type:'angleMark',vertex:M,radius:46,start:-cRad,end:0,tickCount:1,focusPoints:[M]};
 const label1=isAlt?polar(N,78,Math.PI-cRad/2):polar(N,78,-cRad/2);
 const label2=polar(M,78,-cRad/2);

 const checkItems=[
  "Hai đường thẳng d và d' song song (tích có hướng hai vectơ chỉ phương bằng 0).",
  `Cát tuyến c cắt d tại M và cắt d' tại N.`,
  isAlt?`Cặp góc so le trong bằng nhau: ∠N₃ = ∠M₁ = ${degTxt}°.`:`Cặp góc đồng vị bằng nhau: ∠N₁ = ∠M₁ = ${degTxt}°.`
 ];

 return {
  id,grade:7,chapter:'Chương III · Góc và đường thẳng song song',template:'v4',
  sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title,sidebarTitle,subtitle,problem,
  tools:['Thước thẳng','Ê-ke','Bút chì'],
  source,sourceNote:NOTE_G7,check:checkItems.join(' '),checkItems,
  geometry:{d1A,d1B,d2A,d2B,cBot,cTop,M,N,highlightMode},proof,
  measure:{separation:parProof.separation,cross:parProof.cross,angleDeg:angCorr1},
  steps:[
   step('Đặt thước kẻ đường thẳng d','Em đặt thước thẳng nằm ngang trên trang giấy để vẽ đường thẳng d.','Giữ thước thật chắc tay.',{type:'rulerPlace',fromOrigin:[d1A[0],d1A[1]+95],fromAngle:.08,a:d1A,b:d1B,length:600,focusPoints:[d1A,d1B]},'ruler',1100,{kind:'ruler',a:d1A,b:d1B},'','Em đặt thước thẳng nằm ngang để vẽ đường thẳng d.'),
   step('Kẻ đường thẳng d','Em kẻ đường thẳng d từ trái sang phải dọc theo mép thước.','Đường thẳng d làm đường chuẩn để dựng đường song song.',{type:'line',a:d1A,b:d1B,rulerSpan:[d1A,d1B],lineLabel:{p:d1B,text:'d',dx:16,dy:6}},'ruler',1350,{kind:'ruler',a:d1A,b:d1B},'','Em kẻ đường thẳng d từ trái sang phải dọc theo mép thước.'),
   step('Nhấc thước thẳng','Em nhấc thước ra khỏi đường thẳng d.','Chuẩn bị áp ê-ke lên đường thẳng d.',{type:'rulerLift',a:d1A,b:d1B,length:600,toOrigin:[d1A[0],d1A[1]+115],toAngle:.06,liftPx:24,endOpacity:.08,focusPoints:[]},'ruler',950,null,'','Em nhấc thước thẳng ra khỏi đường thẳng d.'),
   step('Áp cạnh góc vuông ê-ke lên d','Em đặt một cạnh góc vuông của ê-ke trùng khít với đường thẳng d.','Không dùng cạnh huyền của ê-ke để trượt song song.',{type:'setSquarePlace',at:guideFoot,along,side:-1,focusPoints:[guideFoot]},'setsquare',1300,{kind:'setsquare',at:guideFoot,along,side:-1},'','Em đặt một cạnh góc vuông của ê ke trùng khít với đường thẳng d.'),
   step('Đặt thước thẳng làm thước dẫn','Em đặt thước thẳng áp sát vào cạnh góc vuông còn lại của ê-ke rồi giữ cố định.','Tuyệt đối không làm xê dịch thước dẫn khi trượt ê-ke.',{type:'guideRuler',a:guideFoot,b:guideTop,along,focusPoints:[guideFoot,guideTop]},'ruler',1200,null,'','Em đặt thước thẳng áp sát vào cạnh góc vuông còn lại của ê ke rồi giữ cố định.'),
   step('Trượt ê-ke dọc theo thước dẫn',"Em trượt ê-ke thẳng lên trên dọc sát mép thước dẫn đến vị trí kẻ đường d'.",'Cạnh góc vuông của ê-ke luôn giữ nguyên phương song song với d.',{type:'setSquareSlide',from:guideFoot,to:guideTop,along,guide:[guideFoot,guideTop],side:-1,focusPoints:[guideTop]},'setsquare',1550,{kind:'setsquare',at:guideTop,along,side:-1},'','Em trượt ê ke thẳng lên trên dọc sát mép thước dẫn.'),
   step("Kẻ đường thẳng d' song song d","Giữ ê-ke ổn định, em kẻ đường thẳng d' song song với đường thẳng d.",'Không làm xoay lệch ê-ke khi kẻ nét.',{type:'line',a:d2A,b:d2B,rulerSpan:[d2A,d2B],result:true,lineLabel:{p:d2B,text:"d'",dx:16,dy:6}},'setsquare',1400,{kind:'setsquare',at:guideTop,along,side:-1},'','Giữ ê ke ổn định, em kẻ đường thẳng d phẩy song song với đường thẳng d.'),
   step('Nhấc ê-ke ra khỏi bảng vẽ',"Em nhấc ê-ke ra để quan sát hai đường thẳng song song d và d'.",'Hai đường thẳng song song không có điểm chung.',{type:'setSquareLift',at:guideTop,toAt:[guideTop[0]-90,guideTop[1]-70],along,side:-1,focusPoints:[]},'setsquare',1000,null,'','Em nhấc ê ke ra để quan sát hai đường thẳng song song d và d phẩy.'),
   step('Đặt thước vẽ cát tuyến c',"Em đặt thước thẳng chếch chéo cắt qua cả hai đường thẳng d và d'.",'Cát tuyến phải cắt rõ cả hai đường thẳng song song.',{type:'rulerPlace',fromOrigin:[cBot[0]-100,cBot[1]+40],fromAngle:angle(cBot,cTop)+0.2,a:cBot,b:cTop,length:dist(cBot,cTop),focusPoints:[M,N]},'ruler',1250,{kind:'ruler',a:cBot,b:cTop},'','Em đặt thước thẳng chếch chéo cắt qua cả hai đường thẳng d và d phẩy.'),
   step('Kẻ cát tuyến c',"Em kẻ đường thẳng c cắt d tại M và cắt d' tại N.",'Kéo thẳng dứt khoát qua cả hai đường song song.',{type:'line',a:cBot,b:cTop,rulerSpan:[cBot,cTop],lineLabel:{p:cTop,text:'c',dx:14,dy:-10}},'ruler',1400,{kind:'ruler',a:cBot,b:cTop},'','Em kẻ cát tuyến c cắt hai đường thẳng song song.'),
   step('Nhấc thước thẳng','Em nhấc thước ra để đánh dấu hai giao điểm và các góc tạo thành.','Quan sát bốn góc quanh M và bốn góc quanh N.',{type:'rulerLift',a:cBot,b:cTop,length:dist(cBot,cTop),toOrigin:[cBot[0]-120,cBot[1]+55],toAngle:angle(cBot,cTop)+0.1,liftPx:25,endOpacity:.08,focusPoints:[M,N]},'ruler',1000,null,'','Em nhấc thước thẳng ra để đánh dấu các giao điểm.'),
   step('Đánh dấu giao điểm M và N',"Em chấm giao điểm M trên d và giao điểm N trên d'.",'M là giao của c với d; N là giao của c với d phẩy.',{type:'point',p:M,name:'M',dx:-20,dy:26,smoothTouch:true,focusPoints:[M]},'pencil',900,null,'','Em đánh dấu giao điểm M của cát tuyến c với đường thẳng d.'),
   step("Đánh dấu giao điểm N trên d'","Em chấm tiếp giao điểm N của cát tuyến c với đường thẳng d'.",'Nằm đúng tại giao điểm hai đường thẳng.',{type:'point',p:N,name:'N',dx:-20,dy:-14,smoothTouch:true,focusPoints:[N]},'pencil',900,null,'','Em đánh dấu giao điểm N của cát tuyến c với đường thẳng d phẩy.'),
   step(isAlt?'Đánh dấu góc so le trong tại N':'Đánh dấu góc đồng vị tại N',isAlt?'Em đánh dấu góc nằm phía trong, bên trái cát tuyến tại đỉnh N.':'Em đánh dấu góc phía trên bên phải tại đỉnh N.',isAlt?'Cặp góc so le trong nằm ở hai phía khác nhau của cát tuyến và ở miền trong.':'Cặp góc đồng vị nằm cùng một phía đối với cát tuyến và cùng vị trí trên mỗi đường.',mark1,'pencil',1150,null,'',isAlt?'Em đánh dấu góc so le trong thứ nhất tại đỉnh N.':'Em đánh dấu góc đồng vị thứ nhất tại đỉnh N.'),
   step(isAlt?'Đánh dấu góc so le trong tương ứng tại M':'Đánh dấu góc đồng vị tương ứng tại M',isAlt?'Em đánh dấu góc tương ứng phía trong, bên phải cát tuyến tại đỉnh M.':'Em đánh dấu góc ở vị trí tương ứng phía trên bên phải tại đỉnh M.','Hai góc bằng nhau dùng cùng một kiểu cung ký hiệu.',mark2,'pencil',1150,null,'',isAlt?'Em đánh dấu góc so le trong tương ứng tại đỉnh M.':'Em đánh dấu góc đồng vị tương ứng tại đỉnh M.'),
   step('Kiểm tra và kết luận',isAlt?`Vì d ∥ d' nên cặp góc so le trong bằng nhau và cùng bằng ${degTxt}°.`:`Vì d ∥ d' nên cặp góc đồng vị bằng nhau và cùng bằng ${degTxt}°.`,'Chỉ kết luận bằng nhau khi hai đường thẳng thực sự song song.',{type:'finishSummary',vertex:M,conclusion:isAlt?`Hai góc so le trong bằng nhau (${degTxt}°)`:`Hai góc đồng vị bằng nhau (${degTxt}°)`,angleLabels:[{p:label1,text:`${degTxt}°`},{p:label2,text:`${degTxt}°`}],items:["d ∥ d' (tích có hướng = 0)",'Cát tuyến c cắt tại M, N',isAlt?`So le trong: ${degTxt}° = ${degTxt}°`:`Đồng vị: ${degTxt}° = ${degTxt}°`]},'none',1350,null,'Đạt nếu d ∥ d\' và cặp góc tương ứng có số đo bằng nhau.',isAlt?`Vì đường thẳng d song song d phẩy nên cặp góc so le trong bằng nhau và cùng bằng ${degTxt} độ.`:`Vì đường thẳng d song song d phẩy nên cặp góc đồng vị bằng nhau và cùng bằng ${degTxt} độ.`)
  ]
 };
}

/** H7-05 – Vẽ hai đường thẳng song song và cát tuyến. */
export function createH705ParallelTransversalLesson(){
 return buildParallelWithTransversal({
  id:'H7-05',
  title:'Vẽ hai đường thẳng song song và đường cắt chúng',
  sidebarTitle:'Vẽ hai đường thẳng song song và cát tuyến',
  subtitle:"Đề bài mẫu: Dùng thước thẳng và ê-ke trượt vẽ d' ∥ d, sau đó vẽ cát tuyến c",
  problem:"Vẽ đường thẳng d. Dùng thước thẳng và ê-ke trượt vẽ đường thẳng d' song song với d, rồi vẽ cát tuyến c cắt cả hai đường.",
  source:SOURCE_B9,
  highlightMode:'corresponding'
 });
}

/** H7-06 – Xác định góc đồng vị, so le trong (có chọn cặp góc tương ứng). */
export function createH706CorrespondingAlternateLesson(){
 const corr=buildParallelWithTransversal({
  id:'H7-06',
  title:'Đánh dấu cặp góc đồng vị và so le trong',
  sidebarTitle:'Đánh dấu góc đồng vị, so le trong',
  subtitle:"Chọn loại cặp góc (đồng vị hoặc so le trong) trên hai đường song song d ∥ d'",
  problem:"Cho hai đường thẳng song song d ∥ d' bị cắt bởi cát tuyến c. Chọn chế độ xem cặp góc đồng vị hoặc cặp góc so le trong bằng nhau.",
  source:SOURCE_B9,
  highlightMode:'corresponding'
 });
 const alt=buildParallelWithTransversal({
  id:'H7-06',
  title:'Đánh dấu cặp góc đồng vị và so le trong',
  sidebarTitle:'Đánh dấu góc đồng vị, so le trong',
  subtitle:"Đang xem: Cặp góc so le trong bằng nhau trên hai đường thẳng song song d ∥ d'",
  problem:"Cho hai đường thẳng song song d ∥ d' bị cắt bởi cát tuyến c. Quan sát cặp góc so le trong nằm ở hai phía cát tuyến trong miền giữa d và d'.",
  source:SOURCE_B9,
  highlightMode:'alternate'
 });
 return {
  ...corr,
  variants:[
   {id:'corresponding',label:'Cặp góc đồng vị',lesson:corr},
   {id:'alternate',label:'Cặp góc so le trong',lesson:alt}
  ]
 };
}

/** H7-07 – Dựng đường song song qua điểm ngoài đường thẳng (Tiên đề Euclid). */
export function createH707ParallelThroughPointLesson({dA=[185,405],dB=[775,405],A=[490,225]}={}){
 const H=projectToLine(A,dA,dB);
 if(dist(A,H)<=10)throw new Error('H7-07: Điểm A phải nằm ngoài đường thẳng d.');
 const u=unitVector(dA,dB);
 const pA=[A[0]-u[0]*305,A[1]-u[1]*305];
 const pB=[A[0]+u[0]*285,A[1]+u[1]*285];
 const along=[u[0]*240,u[1]*240];
 const proof=verifyParallelLines(dA,dB,pA,pB);
 const aOnLine=dist(A,projectToLine(A,pA,pB))<1e-6;
 if(!proof.verified||!aOnLine)throw new Error('H7-07: Kiểm chứng đường thẳng song song qua A không đạt.');
 const checkItems=[
  'Điểm A nằm ngoài đường thẳng d.',
  "Đường thẳng d' đi qua đúng điểm A.",
  "Hai vectơ chỉ phương của d và d' có tích có hướng bằng 0 (d' ∥ d) và là duy nhất (Tiên đề Euclid)."
 ];
 return {
  id:'H7-07',grade:7,chapter:'Chương III · Góc và đường thẳng song song',template:'v4',
  sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ đường thẳng song song đi qua điểm nằm ngoài (Tiên đề Euclid)',
  sidebarTitle:'Vẽ đường song song qua điểm ngoài đường thẳng',
  subtitle:"Đề bài mẫu: Cho đường thẳng d và điểm A nằm ngoài d. Dùng thước dẫn và ê-ke trượt vẽ d' qua A song song d",
  problem:"Cho đường thẳng d và điểm A không thuộc d. Dùng thước thẳng và ê-ke dựng đường thẳng d' đi qua A và song song với d.",
  tools:['Thước thẳng','Ê-ke','Bút chì'],
  source:SOURCE_B10,sourceNote:NOTE_G7,check:checkItems.join(' '),checkItems,
  geometry:{dA,dB,A,H,pA,pB},proof:{...proof,aOnLine,verified:proof.verified&&aOnLine},
  measure:{cross:proof.cross,separation:proof.separation},
  steps:[
   step('Đặt thước vẽ đường thẳng d','Em đặt thước thẳng nằm ngang trên trang giấy để kẻ đường thẳng d.','Đặt thước đủ dài về hai phía.',{type:'rulerPlace',fromOrigin:[dA[0],dA[1]+90],fromAngle:.08,a:dA,b:dB,length:dist(dA,dB),focusPoints:[dA,dB]},'ruler',1100,{kind:'ruler',a:dA,b:dB},'','Em đặt thước thẳng nằm ngang để kẻ đường thẳng d.'),
   step('Kẻ đường thẳng d','Em kẻ đường thẳng d dọc theo mép thước thẳng.','Giữ thước cố định khi kẻ.',{type:'line',a:dA,b:dB,rulerSpan:[dA,dB],lineLabel:{p:dB,text:'d',dx:16,dy:6}},'ruler',1350,{kind:'ruler',a:dA,b:dB},'','Em kẻ đường thẳng d dọc theo mép thước thẳng.'),
   step('Nhấc thước thẳng','Em nhấc thước ra khỏi đường thẳng d.','Chuẩn bị lấy điểm A nằm ngoài d.',{type:'rulerLift',a:dA,b:dB,length:dist(dA,dB),toOrigin:[dA[0],dA[1]+115],toAngle:.06,liftPx:24,endOpacity:.08,focusPoints:[]},'ruler',950,null,'','Em nhấc thước thẳng ra khỏi đường thẳng d.'),
   step('Chấm điểm A nằm ngoài d','Em chấm một điểm A nằm phía trên và không thuộc đường thẳng d.','Không chấm A nằm trên đường thẳng d.',{type:'point',p:A,name:'A',dx:0,dy:-16,smoothTouch:true,focusPoints:[A]},'pencil',950,null,'','Em chấm một điểm A nằm ngoài đường thẳng d.'),
   step('Áp cạnh góc vuông ê-ke trùng d','Em đặt một cạnh góc vuông của ê-ke trùng khít đường thẳng d (đỉnh góc vuông thẳng hàng với A).','Không dùng cạnh huyền của ê-ke để áp lên d.',{type:'setSquarePlace',at:H,along,side:-1,focusPoints:[H]},'setsquare',1300,{kind:'setsquare',at:H,along,side:-1},'','Em đặt một cạnh góc vuông của ê ke trùng khít đường thẳng d.'),
   step('Đặt thước thẳng làm thước dẫn','Em đặt thước thẳng áp sát vào cạnh góc vuông còn lại của ê-ke rồi giữ chặt cố định.','Trong suốt lúc trượt ê-ke, thước dẫn tuyệt đối không được dịch chuyển.',{type:'guideRuler',a:H,b:A,along,focusPoints:[H,A]},'ruler',1250,null,'','Em đặt thước thẳng áp sát vào cạnh góc vuông còn lại của ê ke rồi giữ chặt cố định.'),
   step('Trượt ê-ke đến đúng điểm A','Em trượt ê-ke dọc sát theo mép thước dẫn cho đến khi cạnh góc vuông kia đi qua điểm A.','Không làm hở khe giữa ê-ke và thước dẫn.',{type:'setSquareSlide',from:H,to:A,along,guide:[H,A],side:-1,focusPoints:[A]},'setsquare',1600,{kind:'setsquare',at:A,along,side:-1},'','Em trượt ê ke dọc sát theo mép thước dẫn cho đến khi cạnh góc vuông kia đi qua điểm A.'),
   step("Kẻ đường thẳng d' qua A","Giữ nguyên vị trí ê-ke tại A, em kẻ đường thẳng d' dọc theo cạnh góc vuông song song với d.",'Đường thẳng vừa kẻ phải đi qua đúng điểm A.',{type:'line',a:pA,b:pB,rulerSpan:[pA,pB],result:true,lineLabel:{p:pB,text:"d'",dx:16,dy:6}},'setsquare',1450,{kind:'setsquare',at:A,along,side:-1},'','Giữ nguyên vị trí ê ke tại A, em kẻ đường thẳng d phẩy đi qua A song song với d.'),
   step('Nhấc ê-ke và thước dẫn',"Em nhấc ê-ke và thước ra để quan sát đường thẳng d' đi qua A và song song với d.",'Theo Tiên đề Euclid, chỉ có duy nhất một đường thẳng như vậy.',{type:'setSquareLift',at:A,toAt:[A[0]-95,A[1]-70],along,side:-1,focusPoints:[A]},'setsquare',1050,null,'','Em nhấc ê ke và thước ra để quan sát đường thẳng d phẩy đi qua A và song song với d.'),
   step('Kiểm tra và kết luận',"Đường thẳng d' đi qua điểm A và có cùng phương với d (tích có hướng bằng 0). Vậy d' ∥ d.",'Hai đường chỉ trông gần song song nhưng lệch góc vẫn là sai.',{type:'finishSummary',vertex:A,conclusion:"d' đi qua A và d' ∥ d (duy nhất)",items:['A thuộc d\'','Tích có hướng u × v = 0',"d' ∥ d (Tiên đề Euclid)"]},'none',1350,null,"Đạt nếu A thuộc d' và tích có hướng của d, d' bằng 0.",'Đường thẳng d phẩy đi qua điểm A và có cùng phương với d. Vậy d phẩy song song với d, và theo Tiên đề Ơ clít, đường thẳng này là duy nhất.')
  ]
 };
}

export function createGroupALessons(){
 return [
  createH702SupplementaryLesson(),
  createH704CheckBisectorLesson(),
  createH705ParallelTransversalLesson(),
  createH706CorrespondingAlternateLesson(),
  createH707ParallelThroughPointLesson()
 ];
}
