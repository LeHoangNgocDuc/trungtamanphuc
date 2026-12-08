import {dist,lerp,polar,angle,TAU,circleIntersections,projectToLine} from '../core/geometry.js';
import {point,line,arc,step,initial} from './helpers.js';

const N=(p,n)=>point(p,n,11,-13);
const rulerStroke=(a,b,label='Nối hai điểm',desc='Giữ cố định thước, đưa bút chì sát mép thước.')=>[
 step('ruler','Đặt thước thẳng','Căn mép thước qua hai điểm sẽ nối.','Thước thẳng giúp nét vẽ đi đúng qua hai điểm.',{a,b},[],1000),
 step('line',label,desc,'Đặt đầu chì tại điểm đầu, kẻ tới điểm cuối.',{obj:line(a,b,true)},[line(a,b,true)],1700)
];
const sqStrokeOne=(a,b,edge,desc='Căn cạnh góc vuông rồi kẻ nét mới.')=>{
 const far=p=>dist(p,projectToLine(p,...edge));
 const target=far(a)>=far(b)?a:b;
 const geometry={target,edge};
 return [
  step('setsquarePlace','Pha 1 · Đặt ê-ke lên đường gốc','Đưa cạnh góc vuông thứ nhất của ê-ke áp lên đường đã cho, cách chân H khoảng 75 đơn vị.','Cạnh huyền không được dùng làm mép dựng.',geometry,[],900),
  step('setsquareSlide','Pha 2 · Trượt ê-ke đến chân H','Giữ nguyên hướng ê-ke, trượt đúng dọc đường gốc đến khi cạnh vuông góc đi qua điểm cần dựng.','Từ điểm cần dựng đến H tạo với đường gốc một góc 90°.',geometry,[],1250),
  step('line','Pha 3 · Kẻ sát cạnh vuông góc',desc,'Đầu chì và nét vẽ phải chạy sát nhau, từ điểm đầu đến điểm cuối.',{obj:line(a,b,true),viaSetSquare:true,...geometry},[line(a,b,true)],2150),
  step('setsquareLift','Nhấc ê-ke khỏi hình','Giữ lại đường vuông góc đã dựng trên giấy.','Khi hoàn tất, dụng cụ không che đường chính.',geometry,[],650)
 ];
};
const sqStroke=(a,b,edge,desc='Căn cạnh góc vuông rồi kẻ nét mới.')=>{
 const h=projectToLine(a,...edge);
 const da=[a[0]-h[0],a[1]-h[1]],db=[b[0]-h[0],b[1]-h[1]];
 // A single triangular ruler cannot trace in both half-planes at the same pose.
 // Flip it and trace the two half-lines separately when the foot lies inside AB.
 if(dist(a,h)>1e-5&&dist(b,h)>1e-5&&da[0]*db[0]+da[1]*db[1]<-1e-5){
  return [...sqStrokeOne(a,h,edge,desc+' (nửa thứ nhất)'),...sqStrokeOne(h,b,edge,desc+' (đổi mặt ê-ke)')];
 }
 return sqStrokeOne(a,b,edge,desc);
};
const compassArc=(center,r,start,end,desc)=>[
 step('compass','Chọn tâm và mở compa',`Đặt chân kim đúng tâm, mở khẩu độ ${Math.round(r/50*10)/10} cm.`, 'Hai chân compa có cùng chiều dài; khẩu độ không đổi khi quay.',{from:[center[0]-40,center[1]-65],c:center,r,r0:60,a:start},[],1500),
 step('arc','Quay compa',desc,'Giữ nguyên kim và khẩu độ trong lúc vẽ.',{obj:arc(center,r,start,end)},[arc(center,r,start,end)],1800)
];
const finish=(title,desc,add=[])=>step('reveal',title,desc,'Đường, điểm và ký hiệu chính xác là kết quả cần giữ lại.',{},add,650);
const addPolygon=(coords,labels,closing=true)=>coords.flatMap((p,i)=>i===0?[]:[]).concat(coords.map((p,i)=>point(p,labels[i])),coords.slice(0,closing?coords.length:coords.length-1).map((p,i)=>line(p,coords[(i+1)%coords.length])));
function polygonLesson({title,sub,intro,vertices,labels,baseIndices=[0,1],equalSides=false}){
 const base=baseIndices.length===2?[line(vertices[baseIndices[0]],vertices[baseIndices[1]]),N(vertices[baseIndices[0]],labels[baseIndices[0]]),N(vertices[baseIndices[1]],labels[baseIndices[1]])]:[];
 const lesson=initial(base,title,sub,intro),used=new Set(baseIndices.map((_,i)=>`${baseIndices[i]}`));
 for(let i=0;i<vertices.length;i++)if(!used.has(String(i)))lesson.steps.push(finish(`Lấy đỉnh ${labels[i]}`,`Đánh dấu đúng vị trí đỉnh ${labels[i]} theo số đo hoặc giao điểm vừa dựng.`,[N(vertices[i],labels[i])]));
 for(let i=0;i<vertices.length;i++){const j=(i+1)%vertices.length;if(baseIndices.length===2&&i===baseIndices[0]&&j===baseIndices[1])continue;lesson.steps.push(...rulerStroke(vertices[i],vertices[j],`Kẻ cạnh ${labels[i]}${labels[j]}`));}
 lesson.steps.push(finish(`Hoàn thành ${title.toLowerCase()}`,equalSides?'Các cạnh được đánh dấu cùng một gạch khi có độ dài bằng nhau.':'Đối chiếu các cạnh và góc với tính chất của hình đã cho.',equalSides?vertices.map((p,i)=>({k:'ticks',a:p,b:vertices[(i+1)%vertices.length]})):[]));
 return lesson;
}
function circleLesson(){const O=[475,330],r=155;const l=initial([N(O,'O')],'Vẽ đường tròn bằng compa','Lớp 6 · Tâm O, bán kính 3,1 cm','Đặt kim tại O, điều chỉnh bán kính và quay trọn một vòng.');l.steps=[...compassArc(O,r,0,TAU,'Giữ chân kim tại O, quay đầu bút chì đủ 360°.'),finish('Đường tròn (O; 3,1 cm)','Mọi điểm trên đường tròn đều cách tâm O một khoảng 3,1 cm.',[{k:'label',p:[475,515],text:'R = 3,1 cm'}])];return l;}
function hexagon(){const O=[480,350],r=155,pts=Array.from({length:6},(_,i)=>polar(O,r,-Math.PI/2+i*Math.PI/3));const l=initial([N(O,'O')],'Dựng lục giác đều','Lớp 6 · Chia đường tròn thành 6 cung bằng nhau','Dùng compa giữ nguyên bán kính và đánh dấu 6 điểm liên tiếp trên đường tròn.');l.steps=[...compassArc(O,r,0,TAU,'Quay một vòng để dựng đường tròn ngoại tiếp.'),...pts.map((p,i)=>finish(`Đánh dấu ${'ABCDEF'[i]}`,`Dùng chính khẩu độ bằng bán kính, lần lượt lấy 6 điểm trên đường tròn.`,[N(p,'ABCDEF'[i])])),...pts.flatMap((p,i)=>rulerStroke(p,pts[(i+1)%6],`Nối cạnh ${'ABCDEF'[i]}${'ABCDEF'[(i+1)%6]}`)),finish('Lục giác đều','Sáu cạnh bằng nhau, sáu góc trong bằng nhau.',pts.map((p,i)=>({k:'ticks',a:p,b:pts[(i+1)%6]})))];return l;}
function isosceles(byAngle=false){const A=[480,220],B=[300,460],C=[660,460],r=dist(A,B),alpha=Math.atan2(B[1]-A[1],A[0]-B[0]),l=initial([line(B,C),N(B,'B'),N(C,'C')],byAngle?'Tam giác cân: biết góc ở đáy':'Tam giác cân: biết ba cạnh','Lớp 7 · Dựng tam giác cân ABC tại A',byAngle?'Dựng cùng một số đo góc ở B, C rồi lấy giao hai tia.':'Mở compa bằng chiều dài cạnh bên AB = AC và vẽ cung hai phía.');
 if(byAngle){l.steps=[step('protractor','Đo góc ở B','Đặt tâm thước tại B; đánh dấu góc 53,13° ở phía trên đáy.','Hai góc đáy phải bằng nhau.',{o:B,degrees:53},[],1400),step('protractor','Đo góc ở C','Đặt tâm tại C; đọc vạch 127° từ bên phải, tương ứng góc ở đáy 53,13° so với tia CB.','Đọc cùng số độ nhưng theo hướng ngược lại.',{o:C,degrees:127},[],1400),finish('Giao hai tia là A','Hai tia chứa BA và CA gặp nhau tại A.',[N(A,'A')])];}
 else l.steps=[...compassArc(B,r,-1.2,-.5,'Vẽ cung tâm B ở phía trên BC.'),...compassArc(C,r,-2.6,-1.9,'Không đổi khẩu độ khi chuyển tâm từ B sang C.'),finish('Hai cung cắt nhau tại A','Chọn giao điểm A ở phía trên BC.',[N(A,'A')])];
 l.steps.push(...rulerStroke(B,A,'Kẻ cạnh BA'),...rulerStroke(C,A,'Kẻ cạnh CA'),finish('ABC cân tại A','AB = AC, hai góc ABC và ACB bằng nhau.',[{k:'ticks',a:A,b:B},{k:'ticks',a:A,b:C},{k:'anglemark',p:B,r:34,a:angle(B,A),b:0},{k:'anglemark',p:C,r:34,a:-Math.PI,b:angle(C,A)}]));return l;}
/** Real compass measurement (on the example) and equal-opening transport. */
const copiedSide=(A,B,A2,B2,srcName,destName)=>{
 const r=dist(A,B),theta=angle(A,B),destTheta=angle(A2,B2),auxArc=arc(A2,r,destTheta-.2,destTheta+.2);
 return [
  step('compassMeasure',`Đo ${srcName} trên hình gốc`,`Đặt mũi kim tại đầu đoạn ${srcName}, mở chân chì đến đầu còn lại.`,`Khẩu độ compa đúng bằng ${srcName}; không dùng số đo ước lượng.`,{c:A,target:B,r,r0:35,a:theta,label:`Đo R = ${srcName}`},[],1800),
  step('transfer',`Dời compa: ${srcName} → ${destName}`,`Nhấc compa khỏi hình gốc và đưa kim đến đầu đoạn ${destName}, giữ nguyên khẩu độ.`,`Hai chân compa KHÔNG khép hay mở trong lúc dời.`,{from:A,c:A2,r,a:destTheta,fromAngle:theta,label:`Giữ R = ${srcName}`},[],1900),
  step('arc',`Quay cung lấy ${destName}`,`Vẽ cung tâm tại đầu đoạn mới với bán kính bằng ${srcName}.`,`Điểm đích nằm trên cung đã đo bằng compa.`,{obj:auxArc},[auxArc],1500)
 ];
};
/** Measure the source angle, carry the protractor, mark it in its new position. */
const copiedAngle=(O,X,Y,O2,X2,sourceName,targetName)=>{
 const origin=angle(O,X),dir=angle(O,Y);
 const diff=Math.atan2(Math.sin(dir-origin),Math.cos(dir-origin));
 const measure=Math.abs(diff)*180/Math.PI;
 const face=diff<0?1:-1;
 const fromAngle=origin*180/Math.PI,toAngle=angle(O2,X2)*180/Math.PI;
 const mark=polar(O2,215,angle(O2,X2)+diff);
 return [
  step('protractorMeasure',`Đo góc ${sourceName} trên hình gốc`,`Đặt tâm tại ${sourceName[1]}, vạch 0° theo cạnh thứ nhất, quét đến cạnh thứ hai.`,`Đọc đúng số đo của góc mẫu trước khi dời thước.`,{o:O,degrees:measure,rotation:fromAngle,face},[],1750),
  step('protractorTransfer',`Dời thước sang góc ${targetName}`,`Dời tâm thước đến đỉnh mới và xoay vạch 0° trùng với cạnh tương ứng.`,`Giữ nguyên số đo ${Number(measure.toFixed(1))}° và chiều mở của góc.`,{from:O,to:O2,degrees:measure,fromAngle,toAngle,face},[],1700),
  step('protractorMark',`Chấm vạch ${Number(measure.toFixed(1))}°`,`Đánh dấu vị trí đúng số đo trên mép thước tại đỉnh mới.`,`Chỉ kẻ tia qua điểm đánh dấu sau khi cất thước.`,{o:O2,degrees:measure,rotation:toAngle,face},[{...point(mark,'',0,0),aux:true}],1000),
  step('protractorLift','Cất thước đo góc','Giữ điểm đánh dấu để dùng thước thẳng nối đỉnh với điểm đó.','Không đổi vị trí điểm vừa chấm.',{o:O2,degrees:measure,rotation:toAngle,face},[],650)
 ];
};
function copiedSegmentLesson(){
 const A=[215,335],B=[420,335],A2=[565,410],B2=[770,410];
 const auxRay=line(A2,[870,410],false,true);
 const l=initial([line(A,B),N(A,'A'),N(B,'B'),N(A2,'A′'),auxRay],
 'Dựng đoạn thẳng bằng đoạn cho trước', 'Lớp 6 · Đo và chuyển bằng compa',
 'Dựng A′B′ bằng AB: đo trên mẫu, nhấc compa dời tới A′, quay cung tìm B′.');
 l.steps=[...copiedSide(A,B,A2,B2,'AB','A′B′'),
  finish('Chấm B′','B′ là giao điểm giữa cung tâm A′ với tia cho trước.',[N(B2,'B′')]),
  ...rulerStroke(A2,B2,'Nối A′B′','Đưa thước và bút chì từ A′ đến B′ đã xác định.'),
  finish('Hai đoạn bằng nhau','AB = A′B′ vì cùng một khẩu độ compa.',[{k:'ticks',a:A,b:B},{k:'ticks',a:A2,b:B2}])];
 return l;
}
function triangleCongruence(kind){
 const A=[110,445],B=[325,445],C=[195,225],shift=[420,0],plus=p=>[p[0]+shift[0],p[1]+shift[1]],A2=plus(A),B2=plus(B),C2=plus(C),name={'sss':'c.c.c','sas':'c.g.c','asa':'g.c.g'}[kind];
 const base=[line(A,B),line(B,C),line(C,A),N(A,'A'),N(B,'B'),N(C,'C'),N(A2,'A′')];
 const l=initial(base,`Hai tam giác bằng nhau (${name})`,'Lớp 7 · Đo trên mẫu rồi dời dụng cụ',`Từ tam giác ABC cho trước, dựng tam giác A′B′C′ theo ${name}, không vẽ kết quả trước khi đo.`);
 l.steps.push(...copiedSide(A,B,A2,B2,'AB','A′B′'),finish('Lấy B′','Giao của cung với tia A′B′ cho điểm B′.',[N(B2,'B′')]),...rulerStroke(A2,B2,'Kẻ A′B′'),finish('Đánh dấu AB = A′B′','Hai đoạn bằng khẩu độ compa đã lấy.',[{k:'ticks',a:A,b:B},{k:'ticks',a:A2,b:B2}]));
 if(kind==='sss'){
  l.steps.push(...copiedSide(A,C,A2,C2,'AC','A′C′'),...copiedSide(B,C,B2,C2,'BC','B′C′'));
 }
 if(kind==='sas'){
  l.steps.push(...copiedAngle(A,B,C,A2,B2,'BAC','B′A′C′'),...copiedSide(A,C,A2,C2,'AC','A′C′'));
 }
 if(kind==='asa'){
  l.steps.push(...copiedAngle(A,B,C,A2,B2,'BAC','B′A′C′'),
    step('ruler','Căn tia từ A′','Đặt thước theo điểm vừa đánh dấu của góc A′.','Cạnh thứ hai đi theo hướng A′C′.',{a:A2,b:C2},[],950),
    step('line','Kẻ tia phụ từ A′','Kẻ tia phụ, chuẩn bị tìm giao với tia từ B′.','Tia đi qua C′ và được ẩn sau khi dựng hình chính.',{obj:line(A2,lerp(A2,C2,1.45),false,true)},[line(A2,lerp(A2,C2,1.45),false,true)],1550),
    ...copiedAngle(B,A,C,B2,A2,'ABC','A′B′C′'),
    step('ruler','Căn tia từ B′','Căn thước đúng theo vạch vừa đánh dấu tại B′.','Giao hai tia là C′.',{a:B2,b:C2},[],950),
    step('line','Kẻ tia phụ từ B′','Kẻ tia phụ tìm giao điểm với tia từ A′.','Tia phụ không phải cạnh cuối cùng.',{obj:line(B2,lerp(B2,C2,1.4),false,true)},[line(B2,lerp(B2,C2,1.4),false,true)],1550)
  );
 }
 l.steps.push(finish('Xác định C′','Giao hai cung hoặc hai tia tương ứng chính là đỉnh C′.',[N(C2,'C′')]),...rulerStroke(A2,C2,'Kẻ A′C′'),...rulerStroke(B2,C2,'Kẻ B′C′'),finish('Hai tam giác bằng nhau',`ΔABC = ΔA′B′C′ theo trường hợp ${name}.`,[{k:'ticks',a:A,b:C,count:2},{k:'ticks',a:A2,b:C2,count:2},{k:'ticks',a:B,b:C,count:3},{k:'ticks',a:B2,b:C2,count:3}]));
 return l;
}
function rightTriangle(type){const A=[395,235],B=[395,450],C=[705,450],l=initial([N(B,'B')],`Tam giác vuông: ${type}`,'Lớp 7 · Ê-ke + compa hoặc đo góc',`Dựng tam giác ABC vuông tại B theo trường hợp ${type}.`);
 l.steps.push(...sqStroke(B,A,[B,[700,450]],'Căn cạnh ê-ke theo BC để dựng đường qua B vuông góc BC.'),finish('Chân góc vuông B','Gắn dấu vuông tại đỉnh B.',[{k:'right',p:B,u:[1,0],v:[0,-1]}]));
 if(type==='cạnh huyền - góc nhọn')l.steps.push(step('protractorMark','Dựng góc nhọn đã cho','Đo góc C = 35° với tia CB (đọc 145° theo dãy đo từ phải) rồi kẻ tia CA.','Góc C kết hợp cạnh huyền xác định tam giác vuông.',{o:C,degrees:145},[],1500));
 else l.steps.push(...compassArc(C,dist(A,C),angle(C,A)-.25,angle(C,A)+.25,'Từ C, vẽ cung có bán kính bằng cạnh huyền CA, cắt đường vuông góc tại A.'));
 l.steps.push(finish('Đặt đỉnh A và C','Chọn A trên cạnh góc vuông, C trên đáy theo dữ kiện.',[N(A,'A'),N(C,'C')]),...rulerStroke(A,C,'Nối cạnh huyền AC'),...rulerStroke(B,C,'Kẻ BC'),finish('Tam giác vuông ABC','AB vuông góc BC tại B.',[{k:'right',p:B,u:[1,0],v:[0,-1]}]));return l;}
function triangleCentres(type){let A=[480,185],B=[270,485],C=[710,485],G=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3],P=lerp(B,C,.5),Q=lerp(A,C,.5),R=lerp(A,B,.5);
 const l=initial([line(A,B),line(B,C),line(C,A),N(A,'A'),N(B,'B'),N(C,'C')],`Ba đường ${type}`,'Lớp 7 · Dựng theo từng bước',`Dựng ba đường ${type} trong tam giác ABC và xác định giao điểm đặc trưng.`);
 if(type==='trung tuyến'){for(const [name,p,from] of [['M',P,A],['N',Q,B],['P',R,C]])l.steps.push(finish(`Lấy trung điểm ${name}`,'Dùng compa dựng trung điểm cạnh đối diện.',[N(p,name)]),...rulerStroke(from,p,`Kẻ trung tuyến qua ${name}`));l.steps.push(finish('Trọng tâm G','Ba trung tuyến đồng quy tại trọng tâm G.',[N(G,'G')]));return l;}
 if(type==='đường cao'){for(const [v,e1,e2,n] of [[A,B,C,'H'],[B,A,C,'K'],[C,A,B,'I']]){const foot=projectToLine(v,e1,e2);l.steps.push(...sqStroke(v,foot,[e1,e2],`Trượt ê-ke để đường vuông góc đi qua đỉnh ${n==='H'?'A':n==='K'?'B':'C'}.`),finish(`Chân đường cao ${n}`,'Đánh dấu chân vuông góc.',[N(foot,n),{k:'right',p:foot,u:[(e2[0]-e1[0])/dist(e1,e2),(e2[1]-e1[1])/dist(e1,e2)],v:[(v[0]-foot[0])/dist(v,foot),(v[1]-foot[1])/dist(v,foot)]}]));}l.steps.push(finish('Trực tâm','Ba đường cao đồng quy tại trực tâm.'));return l;}
 if(type==='trung trực'){for(const [a,b,n] of [[A,B,'AB'],[B,C,'BC'],[C,A,'CA']]){const m=lerp(a,b,.5),theta=angle(a,b)+Math.PI/2,u=polar(m,210,theta),v=polar(m,210,theta+Math.PI);l.steps.push(finish(`Dựng trung điểm ${n}`,'Lấy hai cung tròn bằng nhau từ hai đầu đoạn.',[N(m,'')]),...sqStroke(u,v,[a,b],`Dựng đường trung trực của cạnh ${n}.`));}l.steps.push(finish('Tâm đường tròn ngoại tiếp','Ba đường trung trực đồng quy tại một điểm cách đều ba đỉnh.'));return l;}
 const I=[475,369];for(const [v,name] of [[A,'A'],[B,'B'],[C,'C']])l.steps.push(...compassArc(v,90,-.6,.6,`Vẽ cung lấy hai giao điểm trên hai cạnh của góc ${name}.`),...rulerStroke(v,I,`Kẻ tia phân giác đỉnh ${name}`));l.steps.push(finish('Tâm đường tròn nội tiếp','Ba tia phân giác đồng quy tại tâm đường tròn nội tiếp.'));return l;
}
function derivedLesson(type){const A=[265,435],B=[665,435],C=[370,225],D=[750,225],M=lerp(A,C,.5),N=lerp(B,C,.5),l=initial([line(A,B),line(B,C),line(C,A),NPoint(A,'A'),NPoint(B,'B'),NPoint(C,'C')],type, 'Lớp 8 · Định lí Thalès và hình đồng dạng',`Quan sát các phép dựng hình của ${type.toLowerCase()}.`);
 if(type==='Đường trung bình tam giác'){l.steps.push(finish('Dựng trung điểm M và N','Xác định trung điểm AB và AC bằng thước hoặc compa.',[NPoint(lerp(A,B,.5),'M'),NPoint(lerp(A,C,.5),'N')]),...rulerStroke(lerp(A,B,.5),lerp(A,C,.5),'Kẻ đường trung bình MN'),finish('Đường trung bình','MN song song BC và MN = BC/2.'));return l;}
 if(type==='Đường trung bình hình thang'){const E=[335,225],F=[585,225],P=lerp(A,E,.5),Q=lerp(B,F,.5);l.base=[line(A,B),line(B,F),line(F,E),line(E,A),NPoint(A,'A'),NPoint(B,'B'),NPoint(F,'C'),NPoint(E,'D')];l.steps=[finish('Lấy trung điểm M, N','Xác định trung điểm hai cạnh bên.',[NPoint(P,'M'),NPoint(Q,'N')]),...rulerStroke(P,Q,'Nối M và N'),finish('Đường trung bình hình thang','MN song song hai đáy và có độ dài bằng nửa tổng hai đáy.')];return l;}
 if(type==='Dựng đoạn thẳng tỉ lệ (Thalès)'){
 const O=[205,445],B=[805,445],P1=[285,385],P2=[365,325],P3=[445,265],X=[605,445];
 l.base=[line(O,B),NPoint(O,'O'),NPoint(B,'B')];
 l.steps=[...rulerStroke(O,P3,'Kẻ tia phụ qua O'),finish('Chia tia phụ thành 3 phần bằng nhau','Dùng compa lấy OP₁ = P₁P₂ = P₂P₃.',[NPoint(P1,'P₁'),NPoint(P2,'P₂'),NPoint(P3,'P₃')]),...rulerStroke(P3,B,'Nối P₃ với B'),...rulerStroke(P2,X,'Dựng đường song song qua P₂','Dùng ê-ke trượt dọc thước để đường P₂X song song P₃B.'),finish('Nhận đoạn theo tỉ số 2 : 3','Theo định lí Thalès, OX/OB = OP₂/OP₃ = 2/3.',[NPoint(X,'X')])];return l;}
 if(type==='Dựng tam giác đồng dạng'){const D=[650,315],E=[850,315],F=[702.5,210];l.steps=[finish('Chọn tỉ số đồng dạng k = 1/2','Lấy tam giác nhỏ có các cạnh tương ứng bằng nửa tam giác đã cho.',[NPoint(D,'D'),NPoint(E,'E'),NPoint(F,'F')]),...rulerStroke(D,E,'Kẻ cạnh DE'),...rulerStroke(E,F,'Kẻ cạnh EF'),...rulerStroke(F,D,'Kẻ cạnh FD'),finish('Hai tam giác đồng dạng','Kiểm tra các góc tương ứng bằng nhau và cạnh tỉ lệ.')];return l;}
 return l;
}
function NPoint(p,n){return point(p,n,10,-12)}
function tangentLesson(two=false){const O=[480,340],r=120,T=[600,340],P=[780,340],l=initial([N(O,'O'),{k:'arc',c:O,r,a:0,b:TAU,result:true},N(P,'P')],two?'Hai tiếp tuyến từ một điểm':'Tiếp tuyến đường tròn tại T','Lớp 9 · Bán kính vuông góc tiếp tuyến',two?'Từ P ngoài đường tròn, dựng hai tiếp điểm và kẻ hai tiếp tuyến.':'Qua điểm T của đường tròn, kẻ đường vuông góc OT bằng ê-ke.');
 if(two){const mid=lerp(O,P,.5),R=dist(O,P)/2,xx=(r*r+dist(O,mid)**2-R*R)/(2*dist(O,mid)),h=Math.sqrt(r*r-xx*xx),T1=[O[0]+xx,O[1]-h],T2=[O[0]+xx,O[1]+h];l.steps=[...rulerStroke(O,P,'Nối OP'),...compassArc(mid,R,0,TAU,'Vẽ đường tròn đường kính OP, cắt (O) tại hai tiếp điểm.'),finish('Xác định T₁ và T₂','Lấy hai giao điểm.',[N(T1,'T₁'),N(T2,'T₂')]),...rulerStroke(P,T1,'Kẻ PT₁'),...rulerStroke(P,T2,'Kẻ PT₂'),finish('Hai tiếp tuyến bằng nhau','PT₁ = PT₂, các bán kính tới tiếp điểm vuông góc tiếp tuyến.',[{k:'ticks',a:P,b:T1},{k:'ticks',a:P,b:T2}])];return l;}
 l.base.push(N(T,'T'),line(O,T));l.steps=[...sqStroke([600,155],[600,525],[O,T],'Đặt cạnh ê-ke trùng bán kính OT, kẻ đường vuông góc tại T.'),finish('Tiếp tuyến tại T','Đường thẳng tại T vuông góc với bán kính OT.',[{k:'right',p:T,u:[-1,0],v:[0,-1]}])];return l;}
function circleCentre(inside=false){const O=[470,335],r=155,A=polar(O,r,-Math.PI/2),B=polar(O,r,Math.PI/6),C=polar(O,r,Math.PI*5/6),l=initial([line(A,B),line(B,C),line(C,A),N(A,'A'),N(B,'B'),N(C,'C')],inside?'Dựng đường tròn nội tiếp':'Dựng đường tròn ngoại tiếp','Lớp 9 · Tâm đường tròn đặc biệt',inside?'Giao ba đường phân giác là tâm đường tròn nội tiếp.':'Giao ba đường trung trực là tâm đường tròn ngoại tiếp.');
 let center=inside?[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3]:O;
 if(inside){const a=dist(B,C),b=dist(A,C),c=dist(A,B),sum=a+b+c;center=[(a*A[0]+b*B[0]+c*C[0])/sum,(a*A[1]+b*B[1]+c*C[1])/sum];}
 const rad=inside?dist(center,projectToLine(center,B,C)):r;
 l.steps=[finish('Dựng các đường xác định tâm',inside?'Dựng hai tia phân giác của góc tam giác.':'Dựng hai đường trung trực của các cạnh.',[N(center,'I')]),...compassArc(center,rad,0,TAU,inside?'Vẽ đường tròn tiếp xúc ba cạnh.':'Vẽ đường tròn đi qua ba đỉnh.'),finish(inside?'Đường tròn nội tiếp':'Đường tròn ngoại tiếp',inside?'Đường tròn tiếp xúc cả ba cạnh.':'Đường tròn đi qua ba đỉnh của tam giác.')];return l;}
export function buildCurriculumLessons(){const out={};out.copySegment=copiedSegmentLesson();
 out.circle=circleLesson();out.square=polygonLesson({title:'Dựng hình vuông',sub:'Lớp 6 · 4 cạnh bằng nhau, 4 góc vuông',intro:'Kẻ AB, dựng hai đường vuông góc rồi lấy AD = BC = AB.',vertices:[[310,450],[600,450],[600,160],[310,160]],labels:['A','B','C','D'],equalSides:true});
 out.rectangle=polygonLesson({title:'Dựng hình chữ nhật',sub:'Lớp 6 · Ê-ke và thước',intro:'Dựng hai đường vuông góc với đáy, xác định chiều cao.',vertices:[[260,450],[690,450],[690,210],[260,210]],labels:['A','B','C','D']});
 out.rhombus=polygonLesson({title:'Dựng hình thoi',sub:'Lớp 6 · Bốn cạnh bằng nhau',intro:'Dùng compa lấy bốn cạnh cùng độ dài.',vertices:[[480,170],[680,345],[480,520],[280,345]],labels:['A','B','C','D'],equalSides:true});
 out.parallelogram=polygonLesson({title:'Dựng hình bình hành',sub:'Lớp 6 · Hai cặp cạnh song song',intro:'Dùng thước kết hợp ê-ke dựng hai cặp cạnh đối song song.',vertices:[[260,445],[610,445],[720,245],[370,245]],labels:['A','B','C','D']});out.hexagon=hexagon();
 out.isosceles=isosceles();out.isoscelesAngle=isosceles(true);out.congruentSSS=triangleCongruence('sss');out.congruentSAS=triangleCongruence('sas');out.congruentASA=triangleCongruence('asa');out.rightHypAngle=rightTriangle('cạnh huyền - góc nhọn');out.rightHypLeg=rightTriangle('cạnh huyền - cạnh góc vuông');
 out.tripleMedians=triangleCentres('trung tuyến');out.tripleAltitudes=triangleCentres('đường cao');out.tripleBisectors=triangleCentres('phân giác');out.triplePerpendiculars=triangleCentres('trung trực');
 out.isoscelesTrapezoid=polygonLesson({title:'Hình thang cân',sub:'Lớp 8 · Hai góc kề một đáy bằng nhau',intro:'Hai đáy song song, hai cạnh bên bằng nhau.',vertices:[[250,440],[710,440],[600,230],[360,230]],labels:['A','B','C','D']});
 out.midlineTriangle=derivedLesson('Đường trung bình tam giác');out.midlineTrapezoid=derivedLesson('Đường trung bình hình thang');out.thales=derivedLesson('Dựng đoạn thẳng tỉ lệ (Thalès)');out.similar=derivedLesson('Dựng tam giác đồng dạng');
 out.tangent=tangentLesson();out.doubleTangent=tangentLesson(true);out.circumcircle=circleCentre();out.incircle=circleCentre(true);
 return out;
}
