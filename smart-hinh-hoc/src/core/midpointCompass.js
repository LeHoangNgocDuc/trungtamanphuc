/**
 * constructMidpointWithCompass – Bộ dựng trung điểm dùng chung bằng thước thẳng và compa (V4.1).
 *
 * Nguyên tắc bắt buộc:
 *  - KHÔNG dùng thước chia vạch đo độ dài rồi chia đôi.
 *  - Mở compa bán kính r > AB/2, giữ nguyên khẩu độ r khi dời tâm A → B.
 *  - Hai cung tâm A và B cùng bán kính r cắt nhau tại hai điểm phân biệt P, Q ở hai phía đường thẳng AB.
 *  - Đặt thước thẳng qua P, Q kẻ đường trung trực cắt AB tại trung điểm M.
 *  - Tuyệt đối không hiển thị điểm M trước khi hoàn thành bước kẻ đường PQ.
 */
import {
 SVG_UNITS_PER_CM,
 EPS,
 dist,
 lerp,
 angle,
 polar,
 dot2,
 unitVector,
 pointSegmentDistance,
 circleIntersections,
 lineIntersection
} from './geometry.js';

const mkStep=(title,teacher,warning,action,instrument='none',duration=1200,afterTool=null,check='',speechText='')=>({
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

function validPoint(p){
 return Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
}

function chooseSafeCompassRadius(A,B,{radius=null,radiusFactor=0.65,bounds={x0:28,y0:28,x1:932,y1:618}}={}){
 const L=dist(A,B);
 if(!(L>1e-5))throw new Error('Hai điểm đầu mút trùng nhau hoặc quá sát nhau, không thể dựng trung điểm.');
 if(radius!==null&&radius!==undefined){
  if(!Number.isFinite(radius)||radius<=L/2+1e-5){
   throw new Error(`Bán kính compa r (${radius}) phải lớn hơn một nửa đoạn thẳng (${(L/2).toFixed(2)}) để hai cung cắt nhau tại hai điểm phân biệt.`);
  }
  return radius;
 }
 if(!Number.isFinite(radiusFactor)||radiusFactor<=0.5001){
  throw new Error('Hệ số bán kính compa phải lớn hơn 0,5 lần độ dài đoạn thẳng.');
 }
 const M=lerp(A,B,0.5);
 const u=unitVector(A,B);
 const n=[-u[1],u[0]];
 const targetR=L*radiusFactor;
 const targetH=Math.sqrt(Math.max(0,targetR*targetR-(L*L)/4));

 // Kiểm tra khoảng không gian trên bảng SVG theo cả hai hướng ±n từ M
 let maxH=targetH;
 for(const sgn of [1,-1]){
  const nx=n[0]*sgn,ny=n[1]*sgn;
  if(Math.abs(nx)>1e-6){
   const limX=nx>0?(bounds.x1-M[0])/nx:(bounds.x0-M[0])/nx;
   if(limX>0)maxH=Math.min(maxH,limX);
  }
  if(Math.abs(ny)>1e-6){
   const limY=ny>0?(bounds.y1-M[1])/ny:(bounds.y0-M[1])/ny;
   if(limY>0)maxH=Math.min(maxH,limY);
  }
 }
 const minH=Math.max(18,L*0.24);
 const finalH=Math.max(minH,Math.min(targetH,maxH));
 return Math.hypot(L/2,finalH);
}

/**
 * Kiểm chứng bằng thuật toán kết quả dựng trung điểm bằng compa:
 *  - AP = BP = r, AQ = BQ = r
 *  - P và Q là hai điểm phân biệt
 *  - M thuộc đoạn thẳng AB và thuộc đường thẳng PQ
 *  - AM = MB = AB/2
 *  - PQ ⊥ AB
 */
export function verifyMidpointCompass({A,B,P,Q,M,r},tol=1e-5){
 if(![A,B,P,Q,M].every(validPoint)||!Number.isFinite(r)){
  return {verified:false,reason:'Tọa độ hoặc bán kính không hợp lệ.'};
 }
 const AB=dist(A,B),PQ=dist(P,Q);
 if(!(AB>tol&&PQ>tol&&r>AB/2+tol)){
  return {verified:false,AB,PQ,r,reason:'Đoạn thẳng suy biến hoặc bán kính không lớn hơn AB/2.'};
 }
 const AP=dist(A,P),BP=dist(B,P),AQ=dist(A,Q),BQ=dist(B,Q);
 const AM=dist(A,M),MB=dist(M,B);
 const equalRadiiP=Math.abs(AP-r)<tol&&Math.abs(BP-r)<tol&&Math.abs(AP-BP)<tol;
 const equalRadiiQ=Math.abs(AQ-r)<tol&&Math.abs(BQ-r)<tol&&Math.abs(AQ-BQ)<tol;
 const distinctPQ=PQ>tol;
 const mOnAB=pointSegmentDistance(M,A,B)<tol&&Math.abs((AM+MB)-AB)<tol;
 const mOnPQ=pointSegmentDistance(M,P,Q)<tol;
 const equalHalves=Math.abs(AM-MB)<tol&&Math.abs(AM-AB/2)<tol;
 const perpDot=Math.abs(dot2(unitVector(A,B),unitVector(P,Q)));
 const perpendicular=perpDot<1e-6;
 return {
  AB,PQ,r,AP,BP,AQ,BQ,AM,MB,perpDot,
  equalRadiiP,equalRadiiQ,distinctPQ,mOnAB,mOnPQ,equalHalves,perpendicular,
  verified:Boolean(equalRadiiP&&equalRadiiQ&&distinctPQ&&mOnAB&&mOnPQ&&equalHalves&&perpendicular)
 };
}

/**
 * Sinh quy trình dựng trung điểm bằng thước thẳng và compa.
 *
 * @param {object} opts
 * @param {[number,number]} opts.A - Đầu mút thứ nhất
 * @param {[number,number]} opts.B - Đầu mút thứ hai
 * @param {string} [opts.nameA='A'] - Nhãn đầu mút thứ nhất
 * @param {string} [opts.nameB='B'] - Nhãn đầu mút thứ hai
 * @param {string} [opts.midName='M'] - Nhãn trung điểm cần dựng
 * @param {string} [opts.pName='P'] - Nhãn giao điểm hai cung phía thứ nhất
 * @param {string} [opts.qName='Q'] - Nhãn giao điểm hai cung phía thứ hai
 * @param {number|null} [opts.radius=null] - Bán kính compa cụ thể (nếu truyền phải > AB/2)
 * @param {number} [opts.radiusFactor=0.65] - Tỉ lệ bán kính so với AB khi tự chọn
 * @param {number} [opts.scale=SVG_UNITS_PER_CM] - Tỉ lệ đơn vị bản vẽ / cm
 * @param {'full'|'sub'} [opts.mode='full'] - 'full' (20 bước chuẩn bài học trung điểm) | 'sub' (gọn cho bài phức hợp nhiều trung điểm, vẫn đủ mọi pha compa + thước)
 * @param {boolean} [opts.keepBisectorLine=false] - Giữ đường trung trực PQ làm nét chính thay vì nét phụ
 * @param {boolean} [opts.markTicks=true] - Đánh dấu hai nửa đoạn bằng nhau
 * @param {number} [opts.tickCount=1] - Số gạch ký hiệu bằng nhau trên hai nửa đoạn
 * @param {boolean} [opts.markRightAngle=true] - Đánh dấu góc vuông tại M
 * @param {boolean} [opts.includeConclusion=false] - Thêm bước kết luận riêng ở cuối chuỗi
 */
export function constructMidpointWithCompass({
 A,
 B,
 nameA='A',
 nameB='B',
 midName='M',
 pName='P',
 qName='Q',
 radius=null,
 radiusFactor=0.65,
 scale=SVG_UNITS_PER_CM,
 mode='full',
 keepBisectorLine=false,
 markTicks=true,
 tickCount=1,
 markRightAngle=true,
 includeConclusion=false,
 bounds
}={}){
 if(!validPoint(A)||!validPoint(B))throw new Error('Tọa độ hai điểm đầu mút A, B không hợp lệ.');
 const r=chooseSafeCompassRadius(A,B,{radius,radiusFactor,bounds});
 const cuts=circleIntersections(A,r,B,r);
 if(cuts.length!==2)throw new Error('Hai cung tròn tâm A và B không cắt nhau tại hai giao điểm phân biệt.');

 // Sắp xếp chuẩn: P ở phía trên (y nhỏ hơn; nếu ngang bằng y thì x nhỏ hơn), Q ở phía đối diện
 const sorted=[...cuts].sort((u,v)=>(Math.abs(u[1]-v[1])>1e-5?u[1]-v[1]:u[0]-v[0]));
 const [P,Q]=sorted;
 const M=lineIntersection(P,Q,A,B);
 if(!M)throw new Error('Không tìm được giao điểm của đường trung trực PQ với đoạn thẳng.');

 const validation=verifyMidpointCompass({A,B,P,Q,M,r});
 if(!validation.verified){
  throw new Error(`Kiểm chứng dựng trung điểm ${midName} thất bại: ${validation.reason||'sai lệch hình học'}.`);
 }

 const segName=`${nameA}${nameB}`;
 const bisName=`${pName}${qName}`;
 const isNearlyVertical=Math.abs(A[0]-B[0])<Math.abs(A[1]-B[1])*0.35;
 const sideWord1=isNearlyVertical?'bên trái':'phía trên';
 const sideWord2=isNearlyVertical?'bên phải':'phía dưới';

 const angAP=angle(A,P),angAQ=angle(A,Q),angBP=angle(B,P),angBQ=angle(B,Q);
 const span=0.34;
 const arcATop={center:A,radius:r,start:angAP-span,end:angAP+span};
 const arcABot={center:A,radius:r,start:angAQ-span,end:angAQ+span};
 const arcBTop={center:B,radius:r,start:angBP-span,end:angBP+span};
 const arcBBot={center:B,radius:r,start:angBQ-span,end:angBQ+span};

 // Đoạn kẻ trung trực PQ hơi nhô nhẹ qua P, Q để thấy rõ giao tuyến
 const uPQ=unitVector(P,Q);
 const lineStart=[P[0]-uPQ[0]*16,P[1]-uPQ[1]*16];
 const lineEnd=[Q[0]+uPQ[0]*16,Q[1]+uPQ[1]*16];
 const uAB=unitVector(A,B);
 const rCm=(r/scale).toFixed(1).replace('.',',');

 const steps=[];

 if(mode==='full'){
  const openFrom=Math.max(28,Math.min(r*0.52,dist(A,B)*0.36));
  const enterFrom=[A[0]-55,A[1]-75];
  steps.push(
   mkStep(
    `Xác định đoạn ${segName}`,
    `Các em quan sát đoạn thẳng ${segName}. Chúng ta sẽ dựng trung điểm ${midName} bằng thước thẳng và compa.`,
    'Không chọn trung điểm bằng cách ước lượng mắt hay chia đôi trên thước vạch.',
    {type:'highlight',p:M,label:`Dựng trung điểm đoạn ${segName} bằng compa`,focusPoints:[A,B]},
    'none',950,null,'',
    `Các em quan sát đoạn thẳng ${nameA} ${nameB}. Chúng ta sẽ tìm trung điểm bằng com pa và thước thẳng.`
   ),
   mkStep(
    `Đặt compa vào ${nameA}`,
    `Em đặt mũi nhọn compa đúng vào điểm ${nameA}.`,
    `Mũi kim phải trùng chính xác điểm ${nameA}.`,
    {type:'compassPlace',from:enterFrom,to:A,radius:openFrom,fromAngle:angAP-0.25,angle:angAP-span,fromLifted:true,focusPoints:[A]},
    'compass',1050,{kind:'compass',center:A,radius:openFrom,angle:angAP-span},'',
    `Em đặt mũi nhọn com pa đúng vào điểm ${nameA}.`
   ),
   mkStep(
    `Mở compa rộng hơn nửa ${segName}`,
    `Em mở compa rộng hơn một nửa đoạn ${segName} (khẩu độ r ≈ ${rCm} cm).`,
    'Không mở quá hẹp (≤ nửa đoạn thẳng) khiến hai cung không cắt nhau.',
    {type:'compassOpen',center:A,fromRadius:openFrom,radius:r,angle:angAP-span,badge:`r > ${segName}/2`,focusPoints:[A,B]},
    'compass',1100,{kind:'compass',center:A,radius:r,angle:angAP-span},'',
    `Em mở com pa rộng hơn một nửa đoạn ${nameA} ${nameB}.`
   ),
   mkStep(
    `Vẽ cung ${sideWord1} từ tâm ${nameA}`,
    `Em giữ mũi kim tại ${nameA} rồi quay một cung ${sideWord1} đoạn ${segName}.`,
    'Không nhấc mũi kim khi quay.',
    {type:'arc',...arcATop,aux:true,focusPoints:[A]},
    'compass',1200,{kind:'compass',center:A,radius:r,angle:arcATop.end},'',
    `Em giữ mũi kim tại ${nameA} rồi quay một cung ${sideWord1} đoạn ${nameA} ${nameB}.`
   ),
   mkStep(
    `Vẽ cung ${sideWord2} từ tâm ${nameA}`,
    `Em tiếp tục quay một cung ${sideWord2} đoạn ${segName}.`,
    'Giữ nguyên độ mở compa.',
    {type:'arc',...arcABot,aux:true,focusPoints:[A]},
    'compass',1200,{kind:'compass',center:A,radius:r,angle:arcABot.end},'',
    `Em tiếp tục quay một cung ${sideWord2} đoạn ${nameA} ${nameB}.`
   ),
   mkStep(
    `Nhấc compa khỏi ${nameA}`,
    `Em nhấc compa ra khỏi điểm ${nameA}.`,
    'Không khép hai chân compa khi nhấc.',
    {type:'compassLift',center:A,radius:r,angle:arcABot.end,liftPx:26,badge:'Giữ nguyên độ mở',focusPoints:[A]},
    'compass',850,{kind:'compass',center:A,radius:r,angle:arcABot.end,lift:26},'',
    `Em nhấc com pa ra khỏi điểm ${nameA}, giữ nguyên độ mở.`
   ),
   mkStep(
    `Dời compa sang ${nameB}`,
    `Giữ nguyên độ mở, em chuyển mũi kim compa đến điểm ${nameB}.`,
    `Độ mở ở ${nameB} phải giống hệt độ mở ở ${nameA}.`,
    {type:'compassTransfer',from:A,to:B,radius:r,fromAngle:arcABot.end,angle:arcBTop.start,startLift:26,badge:`Giữ r = ${rCm} cm`,focusPoints:[A,B]},
    'compass',1200,{kind:'compass',center:B,radius:r,angle:arcBTop.start},'',
    `Giữ nguyên độ mở, em chuyển mũi kim com pa đến điểm ${nameB}.`
   ),
   mkStep(
    `Vẽ cung ${sideWord1} từ tâm ${nameB}`,
    `Em quay một cung ${sideWord1} để cắt cung đã vẽ từ ${nameA}.`,
    'Phải dùng đúng cùng một bán kính.',
    {type:'arc',...arcBTop,aux:true,focusPoints:[P]},
    'compass',1200,{kind:'compass',center:B,radius:r,angle:arcBTop.end},'',
    `Em quay một cung ${sideWord1} từ tâm ${nameB} cắt cung đã vẽ.`
   ),
   mkStep(
    `Vẽ cung ${sideWord2} từ tâm ${nameB}`,
    `Em quay thêm một cung ${sideWord2} để tạo giao điểm thứ hai.`,
    'Không đổi khẩu độ khi quay.',
    {type:'arc',...arcBBot,aux:true,focusPoints:[Q]},
    'compass',1200,{kind:'compass',center:B,radius:r,angle:arcBBot.end},'',
    `Em quay thêm một cung ${sideWord2} để tạo giao điểm thứ hai.`
   ),
   mkStep(
    'Nhấc compa ra ngoài',
    'Em nhấc compa ra để nhìn rõ hai giao điểm của các cung tròn.',
    'Không làm xê dịch vị trí giao điểm.',
    {type:'compassRemove',from:B,to:[B[0]+110,B[1]-85],radius:r,angle:arcBBot.end},
    'compass',900,null,'',
    'Em nhấc com pa ra để nhìn rõ hai giao điểm.'
   ),
   mkStep(
    `Đánh dấu giao điểm ${pName}`,
    `Em đánh dấu giao điểm ${sideWord1} và gọi là ${pName}.`,
    `${pName} phải nằm đúng tại giao điểm của cả hai cung tròn.`,
    {type:'point',p:P,name:pName,aux:true,smoothTouch:true,focusPoints:[P]},
    'pencil',850,null,'',
    `Em đánh dấu giao điểm ${sideWord1} và gọi là ${pName}.`
   ),
   mkStep(
    `Đánh dấu giao điểm ${qName}`,
    `Em đánh dấu giao điểm ${sideWord2} và gọi là ${qName}.`,
    `${qName} phải nằm đúng tại giao điểm của cả hai cung tròn.`,
    {type:'point',p:Q,name:qName,aux:true,smoothTouch:true,focusPoints:[Q]},
    'pencil',850,null,'',
    `Em đánh dấu giao điểm ${sideWord2} và gọi là ${qName}.`
   ),
   mkStep(
    `Đặt thước qua ${pName} và ${qName}`,
    `Em đặt thước thẳng đi qua hai điểm ${pName} và ${qName}.`,
    'Không đặt thước lệch qua điểm bất kỳ khác.',
    {type:'rulerPlace',fromOrigin:[lineStart[0]-70,lineStart[1]+40],a:lineStart,b:lineEnd,focusPoints:[P,Q]},
    'ruler',1100,{kind:'ruler',a:lineStart,b:lineEnd},'',
    `Em đặt thước thẳng đi qua hai điểm ${pName} và ${qName}.`
   ),
   mkStep(
    `Kẻ đường thẳng ${bisName}`,
    `Em dùng bút chì kẻ đường thẳng đi qua ${pName} và ${qName} cắt ${segName}.`,
    `Nét kẻ phải đi qua chính xác ${pName} và ${qName}.`,
    {type:'line',a:lineStart,b:lineEnd,rulerSpan:[lineStart,lineEnd],aux:!keepBisectorLine,result:keepBisectorLine,focusPoints:[P,Q,M]},
    'ruler',1350,{kind:'ruler',a:lineStart,b:lineEnd},'',
    `Em dùng bút chì kẻ đường thẳng đi qua ${pName} và ${qName}.`
   ),
   mkStep(
    'Nhấc thước thẳng',
    `Em nhấc thước ra để quan sát rõ giao điểm với ${segName}.`,
    'Không kéo lem nét chì vừa vẽ.',
    {type:'rulerLift',a:lineStart,b:lineEnd,toOrigin:[lineStart[0]-85,lineStart[1]+75],liftPx:26,endOpacity:0},
    'ruler',850,null,'',
    `Em nhấc thước ra để quan sát giao điểm với đoạn ${nameA} ${nameB}.`
   ),
   mkStep(
    `Đánh dấu trung điểm ${midName}`,
    `Em đánh dấu giao điểm của ${bisName} với ${segName}, rồi gọi là ${midName}.`,
    `${midName} phải nằm đồng thời trên cả ${segName} và ${bisName}.`,
    {type:'point',p:M,name:midName,smoothTouch:true,focusPoints:[M]},
    'pencil',950,null,'',
    `Em đánh dấu giao điểm của ${pName} ${qName} với ${nameA} ${nameB}, rồi gọi là ${midName}.`
   )
  );
  if(markTicks){
   steps.push(
    mkStep(
     `Đánh dấu đoạn ${nameA}${midName}`,
     `Em đặt dấu gạch nhỏ trên đoạn ${nameA}${midName}.`,
     `Dấu gạch nằm gọn ở khoảng giữa ${nameA} và ${midName}.`,
     {type:'ticks',a:A,b:M,count:tickCount,focusPoints:[M]},
     'pencil',850,null,'',
     `Em đặt dấu gạch ký hiệu trên đoạn ${nameA} ${midName}.`
    ),
    mkStep(
     `Đánh dấu đoạn ${midName}${nameB}`,
     `Em đặt dấu gạch giống hệt trên đoạn ${midName}${nameB}.`,
     'Hai đoạn bằng nhau phải dùng cùng loại dấu gạch.',
     {type:'ticks',a:M,b:B,count:tickCount,focusPoints:[M]},
     'pencil',850,null,'',
     `Em đặt dấu gạch giống hệt trên đoạn ${midName} ${nameB}.`
    )
   );
  }
  if(markRightAngle){
   steps.push(
    mkStep(
     `Đánh dấu góc vuông tại ${midName}`,
     `Em đánh dấu góc vuông giữa ${bisName} và ${segName} tại ${midName}.`,
     `Đường thẳng ${bisName} là đường trung trực nên vuông góc với ${segName} tại ${midName}.`,
     {type:'rightAngle',vertex:M,u:uAB,v:[-uPQ[0],-uPQ[1]],size:14,aux:!keepBisectorLine,focusPoints:[M]},
     'pencil',900,null,'',
     `Em đánh dấu góc vuông giữa đường trung trực ${pName} ${qName} và đoạn ${nameA} ${nameB} tại ${midName}.`
    )
   );
  }
  if(includeConclusion){
   steps.push(
    mkStep(
     'Kết luận trung điểm',
     `Vì ${midName} nằm trên ${segName} và ${nameA}${midName} = ${midName}${nameB} nên ${midName} là trung điểm của ${segName}.`,
     'Có thể bật nút Nét phụ bất cứ lúc nào để quan sát lại các cung compa và đường trung trực.',
     {
      type:'finishSummary',
      vertex:M,
      conclusion:`${midName} là trung điểm của đoạn thẳng ${segName} (${nameA}${midName} = ${midName}${nameB})`,
      items:[`${midName} ∈ ${segName}`,`${nameA}${midName} = ${midName}${nameB}`,`${bisName} ⊥ ${segName} tại ${midName}`]
     },
     'none',1300,
     null,
     `Đạt nếu ${nameA}${pName}=${nameB}${pName}=${nameA}${qName}=${nameB}${qName}=r, ${bisName} ⊥ ${segName} và ${nameA}${midName}=${midName}${nameB}.`,
     `Vì ${midName} nằm trên ${nameA} ${nameB} và ${nameA} ${midName} bằng ${midName} ${nameB} nên ${midName} là trung điểm của ${nameA} ${nameB}.`
    )
   );
  }
 }else{
  // Chế độ 'sub' dùng cho bài phức hợp (trung tuyến, trọng tâm, đường trung bình, hai đường chéo):
  // ĐẦY ĐỦ 100% nguyên lý compa + thước thẳng, không bao giờ chia đôi bằng thước đo vạch!
  steps.push(
   mkStep(
    `Mở compa hơn nửa ${segName} tại tâm ${nameA}`,
    `Để dựng trung điểm ${midName} của ${segName}, em đặt kim compa tại ${nameA}, mở rộng hơn nửa ${segName} và quay cung ${sideWord1}.`,
    `Không đo chia đôi bằng thước; khẩu độ phải lớn hơn ${segName}/2.`,
    {type:'arc',...arcATop,aux:true,focusPoints:[A,P]},
    'compass',1050,{kind:'compass',center:A,radius:r,angle:arcATop.end},'',
    `Đặt kim com pa tại ${nameA}, mở rộng hơn nửa ${nameA} ${nameB} và quay cung ${sideWord1}.`
   ),
   mkStep(
    `Quay tiếp cung ${sideWord2} từ tâm ${nameA}`,
    `Giữ kim tại ${nameA} và nguyên khẩu độ, quay tiếp cung ${sideWord2} đoạn ${segName}.`,
    'Giữ nguyên khẩu độ compa.',
    {type:'arc',...arcABot,aux:true,focusPoints:[A,Q]},
    'compass',1000,{kind:'compass',center:A,radius:r,angle:arcABot.end},'',
    `Giữ nguyên khẩu độ tại ${nameA}, quay tiếp cung ${sideWord2}.`
   ),
   mkStep(
    `Dời compa sang ${nameB} giữ nguyên khẩu độ`,
    `Nhấc compa khỏi ${nameA} và chuyển mũi kim sang ${nameB}, tuyệt đối giữ nguyên độ mở.`,
    `Độ mở ở ${nameB} phải bằng đúng độ mở ở ${nameA}.`,
    {type:'compassTransfer',from:A,to:B,radius:r,fromAngle:arcABot.end,angle:arcBTop.start,startLift:22,badge:`Giữ nguyên r`,focusPoints:[A,B]},
    'compass',1000,{kind:'compass',center:B,radius:r,angle:arcBTop.start},'',
    `Giữ nguyên độ mở, em dời mũi kim com pa từ ${nameA} sang ${nameB}.`
   ),
   mkStep(
    `Quay cung ${sideWord1} từ ${nameB} cắt tại ${pName}`,
    `Từ tâm ${nameB}, quay cung ${sideWord1} cắt cung tâm ${nameA} tại ${pName}.`,
    'Dùng đúng cùng bán kính r.',
    {type:'arc',...arcBTop,aux:true,focusPoints:[P]},
    'compass',1050,{kind:'compass',center:B,radius:r,angle:arcBTop.end},'',
    `Từ tâm ${nameB}, quay cung ${sideWord1} cắt cung trước tại ${pName}.`
   ),
   mkStep(
    `Quay cung ${sideWord2} từ ${nameB} cắt tại ${qName}`,
    `Tiếp tục quay cung ${sideWord2} từ tâm ${nameB} cắt cung tâm ${nameA} tại ${qName}.`,
    'Hai cung giao nhau tạo điểm thứ hai của đường trung trực.',
    {type:'arc',...arcBBot,aux:true,focusPoints:[Q]},
    'compass',1050,null,'',
    `Quay tiếp cung ${sideWord2} từ tâm ${nameB} cắt cung trước tại ${qName}.`
   ),
   mkStep(
    `Đánh dấu hai giao điểm phụ ${pName}, ${qName}`,
    `Chấm nhẹ hai giao điểm ${pName} và ${qName} của hai cặp cung tròn.`,
    `${pName} và ${qName} cách đều ${nameA} và ${nameB}.`,
    {type:'point',p:P,name:pName,aux:true,smoothTouch:true,focusPoints:[P,Q]},
    'pencil',750,null,'',
    `Đánh dấu giao điểm phụ ${pName} và ${qName}.`
   ),
   mkStep(
    `Chấm giao điểm phụ ${qName}`,
    `Đánh dấu giao điểm phụ ${qName} ở phía đối diện.`,
    `Chuẩn bị đặt thước qua ${pName} và ${qName}.`,
    {type:'point',p:Q,name:qName,aux:true,smoothTouch:true,focusPoints:[Q]},
    'pencil',700,null,'',
    `Đánh dấu giao điểm phụ ${qName}.`
   ),
   mkStep(
    `Đặt thước qua ${pName}, ${qName} kẻ trung trực cắt ${segName}`,
    `Đặt thước thẳng đi qua ${pName} và ${qName}, kẻ đường trung trực cắt ${segName} đúng tại trung điểm ${midName}.`,
    `Mép thước phải đi chính xác qua ${pName} và ${qName}.`,
    {type:'line',a:lineStart,b:lineEnd,rulerSpan:[lineStart,lineEnd],aux:!keepBisectorLine,result:keepBisectorLine,focusPoints:[P,Q,M]},
    'ruler',1150,null,'',
    `Đặt thước thẳng qua ${pName} và ${qName}, kẻ đường trung trực cắt ${nameA} ${nameB} tại trung điểm ${midName}.`
   ),
   mkStep(
    `Đánh dấu trung điểm ${midName} của ${segName}`,
    `Chấm điểm ${midName} tại giao điểm của đường trung trực ${bisName} với đoạn ${segName}.`,
    `${midName} thuộc ${segName} và ${nameA}${midName} = ${midName}${nameB}.`,
    {type:'point',p:M,name:midName,smoothTouch:true,focusPoints:[M]},
    'pencil',850,null,'',
    `Em chấm trung điểm ${midName} tại giao điểm với đoạn ${nameA} ${nameB}.`
   )
  );
  if(markTicks){
   steps.push(
    mkStep(
     `Ký hiệu ${nameA}${midName} = ${midName}${nameB}`,
     `Gạch ký hiệu bằng nhau trên hai nửa đoạn ${nameA}${midName} và ${midName}${nameB}.`,
     'Hai đoạn bằng nhau dùng cùng số vạch ký hiệu.',
     {type:'ticks',pairs:[{a:A,b:M,count:tickCount},{a:M,b:B,count:tickCount}],count:tickCount,focusPoints:[M]},
     'pencil',850,null,'',
     `Em đánh dấu hai đoạn ${nameA} ${midName} và ${midName} ${nameB} bằng nhau.`
    )
   );
  }
  if(markRightAngle){
   steps.push(
    mkStep(
     `Đánh dấu ${bisName} ⊥ ${segName} tại ${midName}`,
     `Vẽ ký hiệu góc vuông tại ${midName}.`,
     `${bisName} vuông góc với ${segName} tại trung điểm ${midName}.`,
     {type:'rightAngle',vertex:M,u:uAB,v:[-uPQ[0],-uPQ[1]],size:13,aux:!keepBisectorLine,focusPoints:[M]},
     'pencil',800,null,'',
     `Đánh dấu góc vuông tại trung điểm ${midName}.`
    )
   );
  }
 }

 return {
  A,B,P,Q,M,r,
  arcs:{arcATop,arcABot,arcBTop,arcBBot},
  bisectorLine:{a:lineStart,b:lineEnd},
  steps,
  validation,
  checkSummary:`${nameA}${pName} = ${nameB}${pName} = ${nameA}${qName} = ${nameB}${qName} = r; ${bisName} ⊥ ${segName} tại ${midName}; ${nameA}${midName} = ${midName}${nameB}.`
 };
}
