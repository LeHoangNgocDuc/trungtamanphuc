/**
 * _helpers – hàm dùng chung cho 43 bài mô phỏng Toán 9 (KNTT GDPT 2018).
 * Bảo toàn 100% engine V4, labelLayout, gridSnap và constructMidpointWithCompass.
 */
import {
 SVG_UNITS_PER_CM,
 angle,
 polar,
 circleIntersections,
 selectBisectorIntersection,
 lineIntersection
} from '../../core/geometry.js';
import {constructMidpointWithCompass,verifyMidpointCompass} from '../../core/midpointCompass.js';

export {constructMidpointWithCompass,verifyMidpointCompass};

export const CH4='Chương IV · Hệ thức lượng trong tam giác vuông';
export const CH5='Chương V · Đường tròn';
export const CH6='Chương VI · Hàm số y = ax²';
export const CH9='Chương IX · Đường tròn ngoại tiếp và đường tròn nội tiếp';

export const SRC_CH4_11='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương IV, Bài 11: Tỉ số lượng giác của góc nhọn';
export const SRC_CH4_12='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương IV, Bài 12: Một số hệ thức giữa cạnh, góc trong tam giác vuông và ứng dụng';
export const SRC_CH5_13='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương V, Bài 13: Mở đầu về đường tròn';
export const SRC_CH5_14='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương V, Bài 14: Cung và dây của một đường tròn';
export const SRC_CH5_15='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương V, Bài 15: Độ dài của cung tròn. Diện tích hình quạt tròn và hình vành khuyên';
export const SRC_CH5_16='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương V, Bài 16: Vị trí tương đối của đường thẳng và đường tròn';
export const SRC_CH5_17='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 1 – Chương V, Bài 17: Vị trí tương đối của hai đường tròn';
export const SRC_CH6_18='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 2 – Chương VI, Bài 18: Hàm số y = ax² (a ≠ 0)';
export const SRC_CH9_27='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 27: Góc nội tiếp';
export const SRC_CH9_28='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 28: Đường tròn ngoại tiếp và đường tròn nội tiếp của một tam giác';
export const SRC_CH9_29='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 29: Tứ giác nội tiếp';
export const SRC_CH9_30='SGK Toán 9 – Kết nối tri thức với cuộc sống – Tập 2 – Chương IX, Bài 30: Đa giác đều';

export const NOTE_PRACTICE='Kịch bản thực hành thao tác dụng cụ theo SGK Toán 9 KNTT, không trích nguyên văn SGK.';
export const NOTE_SUPPORTED='Kịch bản dựng hình bổ trợ dựa trên kiến thức và hình vẽ SGK Toán 9 KNTT, không trích nguyên văn SGK.';
export const NOTE_EXTENSION='Kịch bản hoạt động mở rộng tương tác bổ trợ kiến thức Toán 9.';

export const fmtCm=v=>Number.isInteger(v)?String(v):Number(v.toFixed(2)).toString().replace('.',',');

export const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='',speechText='')=>({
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

/**
 * Chuỗi dựng đường tròn chuẩn compa quay thật 360°:
 *  (chấm tâm) -> đặt compa -> mở bán kính R -> quay 360° -> nhấc compa.
 */
export function circleDrawSteps({
 center,
 radius,
 centerName='O',
 rLabel=null,
 startAngle=-Math.PI/2,
 aux=false,
 result=false,
 includeCenterPoint=true,
 fromPoint=null
}={}){
 const rCm=rLabel||`${fmtCm(radius/SVG_UNITS_PER_CM)} cm`;
 const enterFrom=fromPoint||[center[0]-65,center[1]-75];
 const openFrom=Math.max(24,Math.min(radius*0.48,55));
 const steps=[];
 if(includeCenterPoint){
  steps.push(step(
   `Chấm tâm ${centerName}`,
   `Em chấm một điểm nhỏ làm tâm ${centerName} tại giao điểm ô vở phù hợp.`,
   `Chừa khoảng trống xung quanh tâm ${centerName} lớn hơn bán kính ${rCm}.`,
   {type:'point',p:center,name:centerName,aux,smoothTouch:true,focusPoints:[center]},
   'pencil',850,null,'',
   `Em chấm một điểm nhỏ làm tâm ${centerName}.`
  ));
 }
 steps.push(
  step(
   `Đặt compa tại tâm ${centerName}`,
   `Đưa compa vào bảng và đặt mũi kim nhọn trùng chính xác tâm ${centerName}.`,
   'Mũi kim không được đặt lệch khỏi tâm.',
   {type:'compassPlace',from:enterFrom,to:center,radius:openFrom,fromAngle:startAngle-0.3,angle:startAngle,fromLifted:true,focusPoints:[center]},
   'compass',1050,{kind:'compass',center,radius:openFrom,angle:startAngle},'',
   `Đưa com pa vào bảng và đặt mũi kim nhọn đúng tâm ${centerName}.`
  ),
  step(
   `Mở compa bán kính ${rCm}`,
   `Giữ kim tại ${centerName}, mở compa đúng bằng bán kính ${rCm}.`,
   'Giữ cố định độ mở compa trước khi quay.',
   {type:'compassOpen',center,fromRadius:openFrom,radius,angle:startAngle,badge:`R = ${rCm}`,focusPoints:[center]},
   'compass',1100,{kind:'compass',center,radius,angle:startAngle},'',
   `Mở com pa đúng bằng bán kính ${rCm}.`
  ),
  step(
   `Quay đường tròn (${centerName}; ${rCm})`,
   `Giữ mũi kim cố định tại ${centerName}, quay compa trọn 360° tạo thành đường tròn (${centerName}; ${rCm}).`,
   'Không để mũi kim trượt khỏi tâm hoặc đổi khẩu độ khi đang quay.',
   {type:'circle',center,radius,startAngle,aux,result,focusPoints:[center]},
   'compass',2100,{kind:'compass',center,radius,angle:startAngle},'',
   `Giữ mũi kim cố định tại ${centerName}, quay com pa trọn một vòng 360 độ tạo đường tròn tâm ${centerName}.`
  ),
  step(
   'Nhấc compa ra khỏi hình',
   `Nhấc compa ra ngoài để quan sát rõ đường tròn tâm ${centerName}.`,
   'Không làm xê dịch bản vẽ.',
   {type:'compassRemove',from:center,to:[center[0]+120,center[1]-95],radius,angle:startAngle},
   'compass',850,null,'',
   `Em nhấc com pa ra khỏi đường tròn tâm ${centerName}.`
  )
 );
 return steps;
}

/**
 * Chuỗi dựng tiếp tuyến tại điểm T thuộc (O; R) bằng ê-ke chuẩn V4:
 *  áp cạnh góc vuông thứ 1 theo OT -> trượt đến T -> kẻ tiếp tuyến theo cạnh góc vuông thứ 2 -> nhấc ê-ke -> đánh dấu góc vuông.
 */
export function tangentAtPointSteps({
 O,
 T,
 tName='T',
 oName='O',
 p0,
 p1,
 side=1,
 result=true,
 lineLabel=null
}={}){
 const along=[T[0]-O[0],T[1]-O[1]];
 const uRad=[along[0]/Math.hypot(...along),along[1]/Math.hypot(...along)];
 const tanDir=p1[0]-p0[0]||p1[1]-p0[1]?[(p1[0]-p0[0])/Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),(p1[1]-p0[1])/Math.hypot(p1[0]-p0[0],p1[1]-p0[1])]:[-uRad[1],uRad[0]];
 return [
  step(
   `Đặt cạnh góc vuông ê-ke dọc bán kính ${oName}${tName}`,
   `Áp sát một cạnh góc vuông của ê-ke trùng với bán kính ${oName}${tName}.`,
   'Tuyệt đối không dùng cạnh huyền của ê-ke để dựng góc vuông.',
   {type:'setSquarePlace',at:O,along,side,focusPoints:[O,T]},
   'setsquare',1150,{kind:'setsquare',at:O,along,side,size:260},'',
   `Áp sát một cạnh góc vuông của ê ke trùng với bán kính ${oName} ${tName}.`
  ),
  step(
   `Trượt ê-ke đến tiếp điểm ${tName}`,
   `Trượt ê-ke dọc theo ${oName}${tName} cho đỉnh góc vuông đặt chính xác tại điểm ${tName}.`,
   `Cạnh góc vuông thứ nhất vẫn phải nằm trên tia ${oName}${tName}.`,
   {type:'setSquareSlide',from:O,to:T,along,guide:[O,T],side,focusPoints:[T]},
   'setsquare',1300,{kind:'setsquare',at:T,along,side,size:260},'',
   `Trượt ê ke dọc theo bán kính đến khi đỉnh góc vuông chạm đúng điểm ${tName}.`
  ),
  step(
   `Kẻ tiếp tuyến qua ${tName}`,
   `Giữ chặt ê-ke tại ${tName}, dùng bút chì kẻ theo cạnh góc vuông còn lại đường thẳng đi qua ${tName}.`,
   `Tiếp tuyến phải vuông góc với bán kính ${oName}${tName} tại ${tName}.`,
   {type:'line',a:p0,b:p1,withSetSquare:true,setSquareAt:T,along,side,result,lineLabel,focusPoints:[T]},
   'setsquare',1350,{kind:'setsquare',at:T,along,side,size:260},'',
   `Giữ chặt ê ke tại ${tName}, kẻ đường thẳng qua ${tName} dọc theo cạnh góc vuông còn lại.`
  ),
  step(
   'Nhấc ê-ke khỏi bảng vẽ',
   'Nhấc ê-ke ra ngoài để quan sát rõ tiếp tuyến và bán kính.',
   'Kiểm tra lại góc giữa bán kính và tiếp tuyến.',
   {type:'setSquareLift',at:T,along,side,size:260,toAt:[T[0]+95,T[1]-85],focusPoints:[]},
   'setsquare',850,null,'',
   'Em nhấc ê ke ra khỏi bảng vẽ.'
  ),
  step(
   `Đánh dấu góc vuông tại tiếp điểm ${tName}`,
   `Vẽ ký hiệu góc vuông tại ${tName} khẳng định ${oName}${tName} vuông góc với tiếp tuyến.`,
   `Mọi tiếp tuyến tại ${tName} đều vuông góc với bán kính đi qua tiếp điểm ${tName}.`,
   {type:'rightAngle',vertex:T,u:[-uRad[0],-uRad[1]],v:tanDir,size:15,focusPoints:[T]},
   'pencil',900,null,'',
   `Vẽ ký hiệu góc vuông tại tiếp điểm ${tName}.`
  )
 ];
}

/**
 * Chuỗi dựng tia phân giác của góc tại đỉnh `vertex` (hai cạnh qua `rayA`, `rayB`) bằng compa:
 *  quay cung tâm vertex cắt tại P, Q -> quay 2 cung bằng nhau từ P và Q cắt tại K -> kẻ tia phân giác qua vertex và K.
 */
export function angleBisectorSteps({
 vertex,
 rayA,
 rayB,
 vName='A',
 r1=75,
 r2=65,
 pName='P',
 qName='Q',
 kName='K',
 endPoint=null,
 oppA=null,
 oppB=null,
 aux=true,
 result=false
}={}){
 const a1=angle(vertex,rayA),a2=angle(vertex,rayB);
 const P=polar(vertex,r1,a1),Q=polar(vertex,r1,a2);
 const cuts=circleIntersections(P,r2,Q,r2);
 const K=selectBisectorIntersection(cuts,vertex,rayA,rayB);
 if(!K)throw new Error(`Không dựng được phân giác tại đỉnh ${vName}.`);
 const startA=Math.min(a1,a2),endA=Math.max(a1,a2);
 const arcS=Math.abs(endA-startA)>Math.PI?endA-0.08:startA-0.08;
 const arcE=Math.abs(endA-startA)>Math.PI?startA+Math.PI*2+0.08:endA+0.08;
 const tip=(oppA&&oppB)?(lineIntersection(vertex,K,oppA,oppB)||endPoint||polar(vertex,180,angle(vertex,K))):(endPoint||polar(vertex,180,angle(vertex,K)));
 const span=0.35,aPK=angle(P,K),aQK=angle(Q,K);
 const steps=[
  step(
   `Quay cung tâm ${vName} cắt hai cạnh`,
   `Đặt kim compa tại đỉnh ${vName}, mở bán kính vừa phải quay cung cắt hai cạnh góc tại ${pName} và ${qName}.`,
   `Giữ nguyên bán kính để ${vName}${pName} = ${vName}${qName}.`,
   {type:'arc',center:vertex,radius:r1,start:arcS,end:arcE,aux:true,focusPoints:[P,Q]},
   'compass',1150,{kind:'compass',center:vertex,radius:r1,angle:arcE},'',
   `Đặt kim tại đỉnh ${vName}, quay cung tròn cắt hai cạnh góc tại ${pName} và ${qName}.`
  ),
  step(
   `Quay cung tâm ${pName} và ${qName} dựng điểm ${kName}`,
   `Đặt kim tại ${pName}, quay một cung tròn bên trong góc tại đỉnh ${vName}.`,
   'Giữ nguyên độ mở compa khi chuyển sang điểm đối diện.',
   {type:'arc',center:P,radius:r2,start:aPK-span,end:aPK+span,aux:true,focusPoints:[K]},
   'compass',1050,{kind:'compass',center:P,radius:r2,angle:aPK+span},'',
   `Đặt kim tại ${pName}, quay một cung bên trong góc.`
  ),
  step(
   `Dời compa sang ${qName} giữ nguyên khẩu độ`,
   `Chuyển kim sang ${qName} giữ nguyên khẩu độ, quay cung cắt cung trước tại ${kName}.`,
   'Đổi khẩu độ giữa hai cung sẽ làm tia phân giác bị lệch.',
   {type:'compassTransfer',from:P,to:Q,radius:r2,fromAngle:aPK+span,angle:aQK-span,startLift:22,badge:'Giữ nguyên độ mở',focusPoints:[Q]},
   'compass',1000,{kind:'compass',center:Q,radius:r2,angle:aQK-span},'',
   `Giữ nguyên độ mở com pa, dời mũi kim từ ${pName} sang ${qName}.`
  ),
  step(
   `Quay cung tâm ${qName} cắt tại ${kName}`,
   `Giữ kim tại ${qName}, quay cung cắt cung trước tại điểm ${kName}.`,
   `${kName} nằm bên trong góc đỉnh ${vName}.`,
   {type:'arc',center:Q,radius:r2,start:aQK-span,end:aQK+span,aux:true,focusPoints:[K]},
   'compass',1050,null,'',
   `Từ tâm ${qName}, quay cung cắt cung trước tại ${kName}.`
  ),
  step(
   `Đánh dấu giao điểm phụ ${kName}`,
   `Chấm giao điểm ${kName} vừa tìm được bên trong góc ${vName}.`,
   `Tia ${vName}${kName} là tia phân giác của góc ${vName}.`,
   {type:'point',p:K,name:kName,aux:true,smoothTouch:true,focusPoints:[K]},
   'pencil',750,null,'',
   `Em đánh dấu giao điểm phụ ${kName}.`
  ),
  step(
   `Kẻ tia phân giác góc ${vName}`,
   `Đặt thước qua ${vName} và ${kName}, kẻ tia phân giác của góc ${vName}.`,
   `Mép thước phải đi qua chính xác đỉnh ${vName} và điểm ${kName}.`,
   {type:'line',a:vertex,b:tip,rulerSpan:[vertex,tip],aux,result,focusPoints:[vertex,K]},
   'ruler',1200,null,'',
   `Đặt thước đi qua ${vName} và ${kName}, kẻ tia phân giác của góc ${vName}.`
  )
 ];
 return {P,Q,K,tip,steps};
}
