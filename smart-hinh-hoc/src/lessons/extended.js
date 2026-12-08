import {lerp,polar,angle,dist,lineIntersection} from '../core/geometry.js';
import {point,line,arc,step,initial,midpointSteps} from './helpers.js';
const setCompass=(c,r,a,from=c,r0=70)=>step('compass','Đặt và mở compa','Đặt chân kim đúng điểm, mở compa theo bán kính đã chọn.','Chân kim giữ cố định khi quay đầu chì.',{c,r,a,from,r0});
const drawArc=(obj,title,desc)=>step('arc',title,desc,'Giữ nguyên khẩu độ trong suốt nét vẽ.',{obj},[obj],2400);
const drawLine=(a,b,title,desc)=>[step('ruler','Căn thước',`Đặt mép thước qua hai điểm cần nối.`,'Quan sát hai điểm qua thân thước trong suốt.',{a,b}),step('line',title,desc,'Giữ thước đứng yên, đưa bút sát mép thước.',{obj:line(a,b,true)},[line(a,b,true)],2200)];
export function perpendicularAt(A=[480,340],direction=[1,0],labels=['D','E','U','V']){
 const ang=Math.atan2(direction[1],direction[0]),r=110,D=polar(A,r,ang),E=polar(A,r,ang+Math.PI),o=arc(A,r,ang-.15,ang+Math.PI+.15);
 const mid=midpointSteps(D,E,'A',[labels[2],labels[3]]);
 // The center A already exists; final recognition adds the right-angle marker only.
 mid[mid.length-1].add=mid[mid.length-1].add.filter(s=>s.k==='right');
 mid[mid.length-1].add.forEach(o=>o.aux=false);
 mid[mid.length-1].title='Đường vuông góc qua A';mid[mid.length-1].desc='Đường trung trực của DE đi qua A và vuông góc với đường ban đầu.';
 const stroke=mid.find(s=>s.kind==='line');stroke.obj.result=true;stroke.obj.aux=false;stroke.add=[stroke.obj];
 return [setCompass(A,r,ang-.15),drawArc(o,'Lấy hai điểm cách đều A','Cung tâm A cắt đường đã cho tại D và E.'),step('reveal','Đánh dấu D và E','D và E nằm trên đường ban đầu, AD = AE.','A là trung điểm của DE.',{},[{...point(D,labels[0]),aux:true},{...point(E,labels[1]),aux:true}],650),...mid];
}
export function extendLessons(base){
 const out={...base};
 out.bisector={...base.midpoint,title:'Dựng đường trung trực',sub:'Hai cung cùng bán kính → nối hai giao điểm',intro:'Dựng đường thẳng vuông góc AB tại trung điểm của AB.',steps:base.midpoint.steps.map(s=>({...s,add:[...s.add]}))};
 const bis=out.bisector.steps.find(s=>s.kind==='line');bis.obj={...bis.obj,result:true,aux:false};bis.add=[bis.obj];
 out.bisector.steps.at(-1).desc='Đường thẳng PQ là đường trung trực của AB: vuông góc AB tại trung điểm M.';
 // Preserve endpoint labels P,Q as they name the requested result line.
 out.bisector.steps[4].add=out.bisector.steps[4].add.map(p=>({...p,aux:false}));
 const A=[350,440],B=[610,440],C=[480,440-Math.sqrt(3)*130],r=260,ca=arc(A,r,-1.4,.1),cb=arc(B,r,Math.PI-.1,Math.PI+1.4);
 const eq=initial([line(A,B),point(A,'A',-24,25),point(B,'B',12,25)],'Dựng tam giác đều','Cạnh AB cho trước · Hai cung bán kính AB','Dựng tam giác đều ABC bằng thước và compa.');
 eq.steps=[setCompass(A,r,-1.4),drawArc(ca,'Vẽ cung tâm A','Mở compa bằng độ dài AB và vẽ cung phía trên AB.'),step('transfer','Chuyển tâm sang B','Giữ nguyên khẩu độ AB và đặt chân kim tại B.','Hai cung có cùng bán kính AB.',{from:A,c:B,r,a:Math.PI-.1,fromAngle:.1}),drawArc(cb,'Vẽ cung tâm B','Vẽ cung bán kính BA, cắt cung trước tại C.'),step('reveal','Lấy giao điểm C','Chọn giao điểm ở phía trên đoạn AB.','AC = BC = AB vì cùng bằng bán kính.',{},[point(C,'C',12,-15)],650),...drawLine(A,C,'Nối A với C','Kẻ cạnh AC của tam giác.'),...drawLine(B,C,'Nối B với C','Kẻ cạnh BC của tam giác.'),step('reveal','Tam giác đều ABC','Ba cạnh AB, AC, BC bằng nhau.','Một giao điểm đối xứng qua AB cũng cho tam giác đều.',{},[{k:'ticks',a:A,b:B},{k:'ticks',a:A,b:C},{k:'ticks',a:B,b:C}],650)];out.equilateral=eq;
 const O=[300,370],ray1=polar(O,410,-.55),ray2=polar(O,410,.55),P=polar(O,160,-.55),Q=polar(O,160,.55),X=[(P[0]+Q[0])/2+Math.sqrt(150**2-(dist(P,Q)/2)**2),370],rr=160;
 const first=arc(O,rr,-.7,.7),a1=angle(P,X),a2=angle(Q,X),pArc=arc(P,150,a1-.4,a1+.4),qArc=arc(Q,150,a2-.4,a2+.4);
 const ag=initial([line(O,ray1),line(O,ray2),point(O,'O',-25,8),point(ray1,'x',12,-5),point(ray2,'y',12,20)],'Dựng tia phân giác','Hai điểm trên hai cạnh góc → hai cung bằng nhau','Dựng tia phân giác của góc xOy.');
 ag.steps=[setCompass(O,160,-.7),drawArc(first,'Vẽ cung tâm O','Vẽ một cung cắt hai cạnh góc tại P và Q.'),step('reveal','Đánh dấu P và Q','P, Q nằm trên hai cạnh góc và OP = OQ.','Cùng thuộc cung tâm O.',{},[{...point(P,'P',6,-15),aux:true},{...point(Q,'Q',6,25),aux:true}],650),setCompass(P,150,a1-.4,O,160),drawArc(pArc,'Vẽ cung tâm P','Vẽ cung phía trong góc xOy.'),step('transfer','Chuyển compa sang Q','Giữ bán kính của cung tâm P.','Hai cung phụ có cùng bán kính.',{from:P,c:Q,r:150,a:a2-.4,fromAngle:a1+.4}),drawArc(qArc,'Vẽ cung tâm Q','Cho cung tâm Q cắt cung tâm P tại M.'),step('reveal','Đánh dấu giao điểm M','M nằm bên trong góc và cách đều P, Q.','Hai tam giác OPM và OQM bằng nhau theo c.c.c.',{},[point(X,'M',8,-13)],650),...drawLine(O,[740,370],'Kẻ tia OM','Tia OM là tia phân giác của góc xOy.'),step('reveal','Hai góc bằng nhau','Góc xOM bằng góc MOy.','OM là cạnh chung; OP = OQ và MP = MQ.',{},[],600)];out.anglebisector=ag;
 const at=initial([line([200,340],[760,340]),point([480,340],'A',-22,27)],'Vuông góc tại một điểm','Dùng thước ê-ke · góc 90°','Đặt ê-ke trùng đường đã cho và trượt tới A.');
 at.steps=[
 step('setsquarePlace','Pha 1 · Đặt ê-ke lên d','Đặt cạnh vuông góc thứ nhất trùng d, cách chân A khoảng 75 đơn vị.','Phép chiếu vuông góc xác định chính xác vị trí A.',{target:[480,120],edge:[[200,340],[760,340]]},[],850),
 step('setsquareSlide','Pha 2 · Trượt ê-ke đến A','Trượt ê-ke dọc theo d để cạnh thứ hai đi qua A.','Không đặt cạnh huyền vào nét dựng.',{target:[480,120],edge:[[200,340],[760,340]]},[],1350),
 step('line','Pha 3 · Kẻ nửa đường vuông góc','Đặt bút phía trên, kẻ từ mép ê-ke xuống điểm A.','Đầu bút đi sát cạnh vuông góc từ phía trên.',{obj:line([480,120],[480,340],true),viaSetSquare:true,target:[480,120],edge:[[200,340],[760,340]]},[line([480,120],[480,340],true)],2100),
 step('setsquareLift','Nhấc ê-ke','Nhấc dụng cụ để lật mặt sang phía đối diện.','Đường thẳng cần kéo dài qua cả hai phía điểm A.',{target:[480,120],edge:[[200,340],[760,340]]},[],550),
 step('setsquarePlace','Lật ê-ke xuống dưới d','Đặt cạnh đáy trùng d và góc vuông hướng xuống dưới.','Đổi dấu pháp tuyến, không đổi chỉ phương đường d.',{target:[480,555],edge:[[200,340],[760,340]]},[],800),
 step('setsquareSlide','Trượt về A','Căn góc vuông tại A, hướng ê-ke tới nửa đường dưới.','Đỉnh góc vuông trùng với A.',{target:[480,555],edge:[[200,340],[760,340]]},[],1050),
 step('line','Kẻ nửa đường vuông góc còn lại','Đặt bút tại A và kẻ về phía dưới d.','Hai nửa cùng nằm trên một đường thẳng.',{obj:line([480,340],[480,555],true),viaSetSquare:true,target:[480,555],edge:[[200,340],[760,340]]},[line([480,340],[480,555],true)],1900),
 step('setsquareLift','Cất ê-ke','Nhấc ê-ke ra khỏi hình.','Toàn bộ đường vuông góc được nhìn rõ.',{target:[480,555],edge:[[200,340],[760,340]]},[],550),
 step('reveal','Góc vuông tại A','Thêm dấu vuông tại A để xác nhận kết quả.','Đường vừa dựng vuông góc d.',{},[{k:'right',p:[480,340],u:[1,0],v:[0,-1]}],700)
 ];out.perpendicular=at;
 const par=initial([line([180,440],[770,440]),point([415,250],'A',-23,-15)],'Dựng đường song song','Ê-ke + thước thẳng · Trượt ê-ke','Qua A, dựng đường song song với đường BC.');
 par.steps=[step('parallelSlide','Giữ thước, trượt ê-ke','Đặt thước thẳng làm đường dẫn, tịnh tiến ê-ke đến điểm A mà không xoay ê-ke.','Tịnh tiến bảo toàn phương của cạnh đang đặt.',{a:[390,165],b:[390,570],from:[410,440],to:[410,250]},[],2100),step('line','Kẻ đường qua A song song BC','Giữ dụng cụ cố định và kẻ theo cạnh cùng phương với BC.','Đường mới và BC có cùng hướng, do đó song song.',{obj:line([180,250],[770,250],true),viaParallel:true,edge:[[390,165],[390,570]]},[line([180,250],[770,250],true)],2600),step('reveal','Hai đường thẳng song song','Hai đường thẳng không có điểm chung và cùng phương.','Khi dựng, ê-ke chỉ được tịnh tiến, không quay.',{},[],600)];out.parallel=par;
 const med=base.median,T=[420,215],L=[290,400],R=[660,400],N=lerp(T,L,.5),M=lerp(L,R,.5),G=lineIntersection(T,M,R,N);
 const second=midpointSteps(T,L,'N',['U','V']);second.at(-1).add.filter(o=>o.k==='ticks').forEach(o=>o.count=2);
 const cg=initial(med.base,'Dựng trọng tâm','Hai trung tuyến → giao điểm G','Dựng hai trung tuyến để xác định trọng tâm tam giác ABC.');
 cg.steps=[...med.steps,...second,...drawLine(R,N,'Kẻ trung tuyến CN','Nối đỉnh C với trung điểm N của AB.'),step('reveal','G là trọng tâm','Giao điểm hai trung tuyến AM và CN là trọng tâm G.','AG = 2GM; CG = 2GN.',{},[point(G,'G',12,5)],800)];out.centroid=cg;
 return out;
}
