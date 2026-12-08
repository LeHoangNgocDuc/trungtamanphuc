import {
 dist,
 polar,
 cross2,
 unitVector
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

const CH5='Chương V · Thu thập và biểu diễn dữ liệu';
const CH10='Chương X · Một số hình khối trong thực tiễn';
const SRC_B18='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 18: Biểu đồ hình quạt tròn';
const SRC_B19='Toán 7 – Kết nối tri thức với cuộc sống – Tập 1 – Bài 19: Biểu đồ đoạn thẳng';
const SRC_B36='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 36: Hình hộp chữ nhật và hình lập phương';
const SRC_B37='Toán 7 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 37: Hình lăng trụ đứng tam giác và hình lăng trụ đứng tứ giác';
const NOTE='Kịch bản mô phỏng thao tác vẽ theo kiến thức SGK Toán 7 KNTT, không phải phần trích nguyên văn SGK.';

/** H7-34 – Vẽ biểu đồ hình quạt tròn bằng thước đo góc và compa. */
export function createH734PieChartLesson({
 data=[
  {label:'Bóng đá',value:16,fill:'#2ea38d'},
  {label:'Cầu lông',value:10,fill:'#4e91c9'},
  {label:'Bơi lội',value:8,fill:'#e8a23c'},
  {label:'Bóng bàn',value:6,fill:'#d97062'}
 ]
}={}){
 const total=data.reduce((s,d)=>s+d.value,0);
 if(!(total>0)||data.some(d=>!(d.value>0)))throw new Error('H7-34: Số liệu biểu đồ hình quạt tròn phải là các số dương.');
 const O=[480,295],R=175;
 let curAngle=-Math.PI/2;
 const sectors=data.map(d=>{
  const ratio=d.value/total;
  const pct=ratio*100;
  const deg=ratio*360;
  const start=curAngle;
  const end=curAngle+(deg*Math.PI)/180;
  curAngle=end;
  return {...d,ratio,pct,deg,start,end,pStart:polar(O,R,start),pEnd:polar(O,R,end)};
 });
 const sumDeg=sectors.reduce((s,x)=>s+x.deg,0);
 const sumPct=sectors.reduce((s,x)=>s+x.pct,0);
 const proof={
  total,sumDeg,sumPct,
  sumIs360:Math.abs(sumDeg-360)<1e-6,
  sumIs100:Math.abs(sumPct-100)<1e-6,
  verified:Math.abs(sumDeg-360)<1e-6&&Math.abs(sumPct-100)<1e-6
 };
 const checkItems=[
  `Tổng số học sinh = ${total} (100%).`,
  sectors.map(s=>`${s.label}: ${s.pct.toFixed(0)}% (${s.deg.toFixed(0)}°)`).join(' · '),
  `Tổng các góc ở tâm = ${sumDeg.toFixed(0)}° (khép kín đúng 1 đường tròn).`
 ];
 const steps=[
  step('Tính tổng và đổi số liệu sang góc ở tâm',`Tổng số liệu là ${total}. Mỗi tỉ lệ nhân với 360° cho góc ở tâm: ${sectors.map(s=>`${s.label} ${s.deg.toFixed(0)}°`).join(', ')}.`,'Tổng tất cả các góc ở tâm phải đúng bằng 360 độ.',{type:'point',p:O,name:'O',dx:-16,dy:6,smoothTouch:true},'pencil',1100,null,'',`Tổng số liệu là ${total}. Ta nhân mỗi tỉ lệ với ba trăm sáu mươi độ để tìm góc ở tâm từng quạt tròn.`),
  step('Mở compa bán kính R và quay đường tròn','Em đặt mũi kim compa tại tâm O, mở bán kính R rồi quay một đường tròn tròn đều.','Giữ mũi kim cố định tại tâm O khi quay.',{type:'circle',center:O,radius:R,aux:false,focusPoints:[O]},'compass',1550,null,'','Em đặt mũi kim com pa tại tâm O rồi quay một đường tròn hoàn chỉnh.'),
  step('Kẻ bán kính gốc hướng 12 giờ','Em dùng thước nối tâm O thẳng lên điểm đầu trên đường tròn làm mốc 0°.','Bán kính gốc là cạnh xuất phát để đặt vạch 0° của thước đo góc.',{type:'line',a:O,b:sectors[0].pStart,rulerSpan:[O,sectors[0].pStart]},'ruler',1100,null,'','Em kẻ bán kính gốc thẳng đứng hướng mười hai giờ làm mốc không độ.')
 ];
 for(let i=0;i<sectors.length;i++){
  const s=sectors[i];
  steps.push(
   step(`Đo góc ${s.deg.toFixed(0)}° cho mục "${s.label}"`,`Đặt tâm thước đo góc tại O, đo góc ở tâm ${s.deg.toFixed(0)}° ứng với ${s.pct.toFixed(0)}% của mục ${s.label}.`,'Đặt tâm thước đo góc trùng tâm O và vạch 0° trùng bán kính vừa dựng.',{type:'line',a:O,b:s.pEnd,rulerSpan:[O,s.pEnd]},'protractor',1150,null,'',`Đo góc ở tâm ${s.deg.toFixed(0)} độ ứng với ${s.pct.toFixed(0)} phần trăm cho mục ${s.label}.`),
   step(`Hoàn thiện hình quạt "${s.label}" (${s.pct.toFixed(0)}%)`,`Tô màu và ghi nhãn "${s.label} – ${s.pct.toFixed(0)}%" vào đúng hình quạt ${s.deg.toFixed(0)}°.`,'Ghi rõ cả tên đối tượng và tỉ lệ phần trăm.',{type:'pieSector',center:O,radius:R,start:s.start,end:s.end,fill:s.fill,label:s.label,percentText:`${s.pct.toFixed(0)}% (${s.deg.toFixed(0)}°)`},'pencil',1250,null,'',`Em tô màu và ghi nhãn ${s.label}, ${s.pct.toFixed(0)} phần trăm vào hình quạt vừa dựng.`)
  );
 }
 steps.push(
  step('Kiểm tra và kết luận',`Tổng tỉ lệ bằng ${sumPct.toFixed(0)}% và tổng bốn góc ở tâm bằng ${sumDeg.toFixed(0)}°. Biểu đồ hình quạt tròn đã hoàn chỉnh.`,'Luôn kiểm tra tổng phần trăm bằng 100% và tổng góc ở tâm bằng 360°.',{type:'finishSummary',vertex:O,conclusion:`Biểu đồ hình quạt tròn (tổng = ${sumPct.toFixed(0)}% · ${sumDeg.toFixed(0)}°)`,items:[`Tổng số liệu: ${total}`,`Tổng tỉ lệ: ${sumPct.toFixed(0)}%`,`Tổng góc: ${sumDeg.toFixed(0)}°`]},'none',1300,null,'Đạt nếu tổng tỉ lệ = 100% và tổng các góc ở tâm = 360°.',`Tổng tỉ lệ bằng một trăm phần trăm và tổng bốn góc ở tâm bằng ba trăm sáu mươi độ. Biểu đồ hình quạt tròn đã hoàn chỉnh.`)
 );
 return {
  id:'H7-34',grade:7,chapter:CH5,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ biểu đồ hình quạt tròn bằng thước đo góc',sidebarTitle:'Vẽ biểu đồ hình quạt tròn',
  subtitle:'Tính tỉ lệ phần trăm và góc ở tâm (× 360°), quay đường tròn và dựng lần lượt các hình quạt',
  problem:`Biểu diễn bảng số liệu sở thích thể thao lớp 7A (${data.map(d=>`${d.label}: ${d.value}`).join(', ')}) bằng biểu đồ hình quạt tròn.`,
  tools:['Compa','Thước đo góc','Thước thẳng','Bút chì'],source:SRC_B18,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{O,R,sectors},proof,measure:{total,sumDeg,sumPct},steps
 };
}

/** H7-35 – Vẽ biểu đồ đoạn thẳng theo số liệu. */
export function createH735LineChartLesson({
 pointsData=[
  {label:'Thứ 2',value:24},
  {label:'Thứ 3',value:27},
  {label:'Thứ 4',value:26},
  {label:'Thứ 5',value:29},
  {label:'Thứ 6',value:25}
 ],
 yMin=20,yMax=30,yStep=2
}={}){
 if(!Array.isArray(pointsData)||pointsData.length<2)throw new Error('H7-35: Cần tối thiểu 2 mốc dữ liệu cho biểu đồ đoạn thẳng.');
 const origin=[190,445],xLen=590,yLen=300;
 const spanY=yMax-yMin;
 const yTicks=[];
 for(let v=yMin;v<=yMax;v+=yStep){
  yTicks.push({value:v,label:`${v}`,y:origin[1]-((v-yMin)/spanY)*yLen});
 }
 const stepX=xLen/(pointsData.length+0.6);
 const plotted=pointsData.map((d,i)=>{
  const x=origin[0]+stepX*(i+0.8);
  const y=origin[1]-((d.value-yMin)/spanY)*yLen;
  return {...d,x,y,p:[x,y]};
 });
 const categories=plotted.map(d=>({label:d.label,x:d.x}));
 const coordsValid=plotted.every(d=>Math.abs((origin[1]-d.y)/yLen*spanY+yMin-d.value)<1e-6);
 const proof={count:plotted.length,coordsValid,verified:coordsValid};
 const checkItems=[
  'Trục nằm ngang biểu diễn các ngày (Thứ 2 → Thứ 6); trục thẳng đứng biểu diễn nhiệt độ (°C) chia vạch đều.',
  `Tọa độ cả ${plotted.length} điểm dữ liệu khớp chính xác bảng số liệu.`,
  'Các điểm được nối liên tiếp theo đúng thứ tự thời gian.'
 ];
 const steps=[
  step('Dựng hệ trục tọa độ và chia vạch đều','Em vẽ trục thẳng đứng (Nhiệt độ °C, chia vạch đều từ 20 đến 30) và trục nằm ngang (Thứ 2 đến Thứ 6).','Khoảng cách giữa các vạch chia liên tiếp trên trục tung phải thật đều nhau.',{type:'chartAxes',origin,xLen,yLen,yTicks,categories,yLabel:'Nhiệt độ (°C)',xLabel:'Ngày',title:'Nhiệt độ trung bình các ngày trong tuần'},'ruler',1600,null,'','Em dựng hệ trục tọa độ, chia vạch đều trên trục đứng nhiệt độ và ghi các ngày trên trục ngang.'),
  step(`Đánh dấu điểm đầu tiên (${plotted[0].label}: ${plotted[0].value}°C)`,`Từ mốc ${plotted[0].label} gióng thẳng lên, từ vạch ${plotted[0].value}°C gióng ngang sang để chấm điểm dữ liệu thứ nhất.`,'Gióng vuông góc với cả hai trục để chấm đúng tọa độ.',{type:'point',p:plotted[0].p,name:`${plotted[0].value}°C`,dx:0,dy:-14,smoothTouch:true,focusPoints:[plotted[0].p]},'pencil',1050,null,'',`Từ mốc ${plotted[0].label} và vạch ${plotted[0].value} độ C, em chấm điểm dữ liệu thứ nhất.`)
 ];
 for(let i=1;i<plotted.length;i++){
  const prev=plotted[i-1],cur=plotted[i];
  steps.push(
   step(`Chấm điểm ${cur.label} (${cur.value}°C)`,`Từ mốc ${cur.label} gióng lên gặp mức ${cur.value}°C, em chấm điểm dữ liệu tiếp theo.`,'Đọc đúng độ cao tương ứng trên trục tung.',{type:'point',p:cur.p,name:'',smoothTouch:true,focusPoints:[cur.p]},'pencil',900,null,'',`Em chấm điểm dữ liệu của ${cur.label} ở mức ${cur.value} độ C.`),
   step(`Nối đoạn thẳng ${prev.label} → ${cur.label}`,`Em đặt thước nối điểm ${prev.label} (${prev.value}°C) với điểm ${cur.label} (${cur.value}°C).`,'Chỉ nối các mốc thời gian liền kề theo đúng thứ tự từ trái sang phải.',{type:'chartLine',a:prev.p,b:cur.p,valueLabel:`${cur.value}°C`,yAxisX:origin[0],xAxisY:origin[1],focusPoints:[cur.p]},'ruler',1150,null,'',`Em đặt thước nối điểm ${prev.label} với điểm ${cur.label}.`)
  );
 }
 steps.push(
  step('Kiểm tra và kết luận','Biểu đồ đoạn thẳng đã hoàn thiện đầy đủ trục, đơn vị, số liệu và đường gấp khúc nối đúng thứ tự các ngày.','Kiểm tra lại từng điểm xem có đúng vạch chia trên trục tung hay không.',{type:'finishSummary',vertex:origin,conclusion:'Biểu đồ đoạn thẳng thể hiện xu hướng nhiệt độ theo ngày',items:[`${plotted.length} điểm dữ liệu chính xác`,'Chia vạch trục đều nhau','Nối đúng thứ tự thời gian']},'none',1300,null,'Đạt nếu tọa độ mọi điểm khớp bảng số liệu.', 'Biểu đồ đoạn thẳng đã hoàn thiện đầy đủ trục, đơn vị và tọa độ từng điểm dữ liệu.')
 );
 return {
  id:'H7-35',grade:7,chapter:CH5,template:'v4',sourceType:'SGK – Thực hành',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ biểu đồ đoạn thẳng theo số liệu',sidebarTitle:'Vẽ biểu đồ đoạn thẳng',
  subtitle:'Dựng hệ trục chia vạch đều, chấm từng điểm dữ liệu và nối theo thứ tự thời gian',
  problem:`Vẽ biểu đồ đoạn thẳng biểu diễn nhiệt độ trung bình 5 ngày (${pointsData.map(d=>`${d.label}: ${d.value}°C`).join(', ')}).`,
  tools:['Thước thẳng','Bút chì'],source:SRC_B19,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{origin,xLen,yLen,plotted},proof,measure:{count:plotted.length},steps
 };
}

/** Helper builder for rectangular box / cube (H7-36). */
function buildBoxVariant(kind){
 const isCube=kind==='cube';
 const label=isCube?'Hình lập phương':'Hình hộp chữ nhật';
 const w=isCube?210:290,h=isCube?210:175;
 const depth=[108,-74];
 const x0=isCube?315:270,y0=isCube?430:425;
 // Mặt trước ABCD (A góc trái dưới, B phải dưới, C phải trên, D trái trên)
 const A=[x0,y0],B=[x0+w,y0],C=[x0+w,y0-h],D=[x0,y0-h];
 // Mặt sau A'B'C'D' dịch chuyển theo vectơ chiều sâu song song
 const A2=[A[0]+depth[0],A[1]+depth[1]];
 const B2=[B[0]+depth[0],B[1]+depth[1]];
 const C2=[C[0]+depth[0],C[1]+depth[1]];
 const D2=[D[0]+depth[0],D[1]+depth[1]];
 // Kiểm chứng tính nhất quán: 4 cạnh chiều sâu song song bằng nhau; cạnh đối song song
 const dVec=unitVector(A,A2);
 const parallelDepth=[ [B,B2],[C,C2],[D,D2] ].every(([p,q])=>Math.abs(cross2(dVec,unitVector(p,q)))<1e-8&&Math.abs(dist(p,q)-dist(A,A2))<1e-6);
 const frontRect=Math.abs(dist(A,B)-dist(D,C))<1e-6&&Math.abs(dist(A,D)-dist(B,C))<1e-6;
 const cubeCheck=!isCube||Math.abs(dist(A,B)-dist(A,D))<1e-6;
 const proof={kind,parallelDepth,frontRect,cubeCheck,hiddenEdges:3,visibleEdges:9,verified:parallelDepth&&frontRect&&cubeCheck};
 const checkItems=[
  `${label} ABCD.A'B'C'D' có 8 đỉnh, 12 cạnh và 6 mặt.`,
  'Các cạnh song song trong không gian được vẽ song song và bằng nhau trên hình biểu diễn.',
  "Ba cạnh khuất AA', A'B', A'D' được vẽ bằng nét đứt; 9 cạnh nhìn thấy vẽ nét liền."
 ];
 return {
  id:'H7-36',grade:7,chapter:CH10,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình hộp chữ nhật, hình lập phương',sidebarTitle:'Vẽ hình hộp chữ nhật, hình lập phương',
  subtitle:`Đang xem: ${label} · Phân biệt rõ 9 cạnh nhìn thấy (nét liền) và 3 cạnh khuất (nét đứt)`,
  problem:`Chọn ${label.toLowerCase()} hoặc hình còn lại và thực hành vẽ hình biểu diễn trên giấy (cạnh thấy nét liền, cạnh khuất nét đứt).`,
  tools:['Thước thẳng','Bút chì'],source:SRC_B36,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{kind,A,B,C,D,A2,B2,C2,D2,depth},proof,measure:{visibleEdges:9,hiddenEdges:3},
  steps:[
   step('Vẽ cạnh đáy dưới AB của mặt trước',`Em kẻ cạnh nằm ngang AB làm cạnh đáy của mặt trước ${label.toLowerCase()}.`,'Kẻ thật ngang để mặt trước vuông vắn.',{type:'line',a:A,b:B,rulerSpan:[A,B]},'ruler',1100,null,'',`Em kẻ cạnh nằm ngang A B làm đáy của mặt trước ${label.toLowerCase()}.`),
   step('Vẽ hai cạnh đứng AD và BC của mặt trước',`Em kẻ cạnh thẳng đứng AD và cạnh BC song song, bằng nhau (${isCube?'bằng đúng cạnh AB':'chiều cao hình hộp'}).`,'Hai cạnh đứng phải song song và bằng nhau.',{type:'line',a:A,b:D,rulerSpan:[A,D]},'ruler',1050,null,'','Em kẻ cạnh thẳng đứng A D của mặt trước.'),
   step('Kẻ cạnh đứng BC và cạnh trên DC','Em kẻ cạnh đứng BC rồi nối D với C để khép kín mặt trước ABCD.','Mặt trước là hình nhìn thấy hoàn toàn nên vẽ nét liền.',{type:'line',a:B,b:C,rulerSpan:[B,C]},'ruler',1050,null,'','Em kẻ cạnh đứng B C.'),
   step('Khép kín mặt trước ABCD','Em nối D với C hoàn thiện mặt trước hình chữ nhật (hoặc hình vuông).','Kiểm tra bốn góc vuông của mặt trước.',{type:'line',a:D,b:C,rulerSpan:[D,C]},'ruler',1050,null,'','Em nối D với C khép kín mặt trước A B C D.'),
   step("Kẻ cạnh chiều sâu nhìn thấy DD'","Từ đỉnh D, em kẻ cạnh xiên DD' lên trên sang phải theo phương biểu diễn chiều sâu.",'Ghi nhớ phương và độ dài của cạnh chiều sâu để kẻ các cạnh còn lại song song bằng nhau.',{type:'line',a:D,b:D2,rulerSpan:[D,D2],result:true},'ruler',1150,null,'','Từ đỉnh D, em kẻ cạnh chiều sâu D D phẩy hướng lên sang phải.'),
   step("Kẻ cạnh chiều sâu CC' và BB'","Từ đỉnh C và đỉnh B, em kẻ hai cạnh CC' và BB' song song và bằng đúng cạnh DD'.",'Tuyệt đối không để các cạnh chiều sâu chụm hoặc choãi lệch hướng.',{type:'line',a:C,b:C2,rulerSpan:[C,C2],result:true},'ruler',1100,null,'','Em kẻ cạnh chiều sâu C C phẩy song song và bằng D D phẩy.'),
   step("Kẻ cạnh chiều sâu BB'","Tiếp tục kẻ cạnh BB' song song và bằng DD'.",'Cả ba cạnh DD\', CC\', BB\' đều nhìn thấy nên vẽ nét liền.',{type:'line',a:B,b:B2,rulerSpan:[B,B2],result:true},'ruler',1100,null,'','Em kẻ cạnh chiều sâu B B phẩy song song và bằng D D phẩy.'),
   step("Nối hai cạnh nhìn thấy D'C' và C'B' ở mặt sau","Em nối D' với C' và C' với B' bằng nét liền để tạo mặt trên và mặt bên phải.",'Hai cạnh này nằm ở phía ngoài nên nhìn thấy rõ.',{type:'line',a:D2,b:C2,rulerSpan:[D2,C2],result:true},'ruler',1100,null,'','Em nối D phẩy C phẩy bằng nét liền.'),
   step("Nối cạnh nhìn thấy C'B'","Em nối C' với B' bằng nét liền.",'Ta đã hoàn thành đủ 9 cạnh nhìn thấy.',{type:'line',a:C2,b:B2,rulerSpan:[C2,B2],result:true},'ruler',1100,null,'','Em nối C phẩy B phẩy bằng nét liền.'),
   step("Kẻ cạnh khuất AA' bằng nét đứt","Từ đỉnh A, em kẻ cạnh chiều sâu AA' song song bằng DD' nhưng bằng NÉT ĐỨT vì bị che khuất phía sau.",'Cạnh khuất bắt buộc phải vẽ nét đứt, không vẽ nét liền.',{type:'line',a:A,b:A2,rulerSpan:[A,A2],hidden:true,focusPoints:[A2]},'ruler',1200,null,'','Từ đỉnh A, em kẻ cạnh khuất A A phẩy bằng nét đứt.'),
   step("Kẻ hai cạnh khuất A'B' và A'D' bằng nét đứt","Từ A', em nối A' với B' và A' với D' đều bằng nét đứt để hoàn chỉnh mặt sau.",'Đủ đúng 3 cạnh khuất chụm tại đỉnh trong A phẩy.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2],hidden:true},'ruler',1150,null,'','Em nối cạnh khuất A phẩy B phẩy bằng nét đứt.'),
   step("Kẻ cạnh khuất đứng A'D'","Em nối A' với D' bằng nét đứt.",'Cả 3 cạnh khuất đều nằm phía sau hình khối.',{type:'line',a:A2,b:D2,rulerSpan:[A2,D2],hidden:true},'ruler',1150,null,'','Em nối cạnh khuất A phẩy D phẩy bằng nét đứt.'),
   step('Đặt tên 8 đỉnh rõ ràng','Em ghi tên 4 đỉnh mặt trước A, B, C, D và 4 đỉnh tương ứng mặt sau A\', B\', C\', D\'.','Đặt tên đỉnh không đè lên các cạnh của hình.',{type:'point',p:A,name:'A',dx:-18,dy:14},'pencil',650,null,'','Em đặt tên đỉnh A ở góc trái dưới mặt trước.'),
   step('Ghi tên B, C, D và A\', B\', C\', D\'','Tiếp tục ghi tên B, C, D ở mặt trước.', 'Đỉnh tương ứng phải khớp tên.',{type:'point',p:B,name:'B',dx:18,dy:14},'pencil',550,null,'','Ghi tên đỉnh B.'),
   step('Ghi tên C và D','Ghi tên hai đỉnh trên C và D.','Chuẩn bị ghi tên mặt sau.',{type:'point',p:C,name:'C',dx:-14,dy:-12},'pencil',550,null,'','Ghi tên đỉnh C.'),
   step('Ghi tên D','Ghi tên đỉnh D.','Chuyển sang 4 đỉnh mặt sau.',{type:'point',p:D,name:'D',dx:-18,dy:-10},'pencil',550,null,'','Ghi tên đỉnh D.'),
   step("Ghi tên các đỉnh mặt sau A', B', C', D'","Ghi tên đỉnh khuất A' và các đỉnh B', C', D'.",'Các đỉnh tương ứng theo đúng cặp A–A\', B–B\', C–C\', D–D\'.',{type:'point',p:A2,name:"A'",dx:18,dy:14},'pencil',550,null,'','Ghi tên đỉnh A phẩy.'),
   step("Ghi tên B', C', D'","Ghi tên B'.",'Tiếp tục C phẩy và D phẩy.',{type:'point',p:B2,name:"B'",dx:20,dy:8},'pencil',500,null,'','Ghi tên đỉnh B phẩy.'),
   step("Ghi tên C' và D'","Ghi tên C'.",'Ghi tiếp D phẩy.',{type:'point',p:C2,name:"C'",dx:18,dy:-10},'pencil',500,null,'','Ghi tên đỉnh C phẩy.'),
   step("Ghi tên D'","Ghi tên đỉnh D' hoàn tất 8 đỉnh.",'Sẵn sàng kiểm tra kết quả.',{type:'point',p:D2,name:"D'",dx:-14,dy:-14},'pencil',500,null,'','Ghi tên đỉnh D phẩy.'),
   step('Kiểm tra và kết luận',`${label} ABCD.A'B'C'D' có 8 đỉnh, 9 cạnh thấy (nét liền), 3 cạnh khuất (nét đứt) và các nhóm cạnh song song bằng nhau.`,'Kiểm tra xem có vẽ nhầm cạnh khuất thành nét liền không.',{type:'finishSummary',vertex:C,conclusion:`${label} ABCD.A'B'C'D' (9 nét liền · 3 nét đứt)`,items:['8 đỉnh · 6 mặt · 12 cạnh','9 cạnh thấy (nét liền)','3 cạnh khuất (nét đứt)']},'none',1300,null,'Đạt nếu các nhóm cạnh song song nhất quán và đúng 3 cạnh khuất nét đứt.',`${label} đã hoàn chỉnh với tám đỉnh, chín cạnh nhìn thấy vẽ nét liền và ba cạnh khuất vẽ nét đứt.`)
  ]
 };
}

/** H7-36 – Hình hộp chữ nhật & Hình lập phương (2 biến thể). */
export function createH736BoxCubeLesson(){
 const box=buildBoxVariant('box');
 const cube=buildBoxVariant('cube');
 return {
  ...box,
  variants:[
   {id:'box',label:'Hình hộp chữ nhật',lesson:box},
   {id:'cube',label:'Hình lập phương',lesson:cube}
  ]
 };
}

/** Helper builder for triangular / quadrilateral right prism (H7-37). */
function buildPrismVariant(kind){
 const isTri=kind==='triangular';
 const label=isTri?'Hình lăng trụ đứng tam giác':'Hình lăng trụ đứng tứ giác';
 const h=215;
 if(isTri){
  const A=[305,405],B=[455,455],C=[650,395];
  const A2=[A[0],A[1]-h],B2=[B[0],B[1]-h],C2=[C[0],C[1]-h];
  const verticalOk=Math.abs(A[0]-A2[0])<1e-6&&Math.abs(B[0]-B2[0])<1e-6&&Math.abs(C[0]-C2[0])<1e-6&&Math.abs(dist(A,A2)-dist(B,B2))<1e-6;
  const proof={kind,verticalOk,hiddenEdges:1,visibleEdges:8,verified:verticalOk};
  const checkItems=["Hai mặt đáy ABC và A'B'C' là hai tam giác song song và bằng nhau.","Ba cạnh bên AA', BB', CC' song song, thẳng đứng và bằng nhau.","Cạnh đáy khuất AC vẽ bằng nét đứt; 8 cạnh còn lại vẽ nét liền."];
  return {
   id:'H7-37',grade:7,chapter:CH10,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
   title:'Vẽ hình lăng trụ đứng tam giác, lăng trụ đứng tứ giác',sidebarTitle:'Vẽ hình lăng trụ đứng tam giác, tứ giác',
   subtitle:`Đang xem: ${label} ABC.A'B'C' · Ba cạnh bên song song thẳng đứng, cạnh AC khuất nét đứt`,
   problem:'Chọn hình lăng trụ đứng tam giác hoặc lăng trụ đứng tứ giác và thực hành vẽ hình biểu diễn trên giấy.',
   tools:['Thước thẳng','Bút chì'],source:SRC_B37,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
   geometry:{kind,A,B,C,A2,B2,C2,h},proof,measure:{visibleEdges:8,hiddenEdges:1},
   steps:[
    step("Vẽ mặt đáy trên A'B'C'","Em vẽ tam giác mặt đáy trên A'B'C' bằng ba đoạn thẳng nét liền.",'Mặt đáy trên nhìn thấy toàn bộ nên vẽ nét liền.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2]},'ruler',1100,null,'','Em vẽ cạnh A phẩy B phẩy của mặt đáy trên.'),
    step("Hoàn thiện cạnh B'C' và C'A'","Nối tiếp B'C' và C'A' để khép kín tam giác đáy trên.",'Giữ kích thước vừa phải trong khung giấy.',{type:'line',a:B2,b:C2,rulerSpan:[B2,C2]},'ruler',1050,null,'','Em nối cạnh B phẩy C phẩy của đáy trên.'),
    step("Khép kín tam giác đáy trên A'B'C'","Nối C' với A' hoàn thiện mặt đáy trên.",'Chuẩn bị dựng ba cạnh bên thẳng đứng.',{type:'line',a:C2,b:A2,rulerSpan:[C2,A2]},'ruler',1050,null,'','Em nối C phẩy A phẩy khép kín mặt đáy trên.'),
    step("Kẻ cạnh bên thẳng đứng AA'","Từ A', em kẻ cạnh bên AA' thẳng đứng xuống dưới một đoạn bằng chiều cao lăng trụ.",'Các cạnh bên của lăng trụ đứng phải song song thẳng đứng và dài bằng nhau.',{type:'line',a:A2,b:A,rulerSpan:[A2,A],result:true},'ruler',1150,null,'','Từ A phẩy, em kẻ cạnh bên A A phẩy thẳng đứng xuống dưới.'),
    step("Kẻ cạnh bên thẳng đứng BB'","Từ B', em kẻ cạnh bên BB' song song và dài bằng đúng AA'.",'Kiểm tra BB\' thẳng đứng song song với AA\'.',{type:'line',a:B2,b:B,rulerSpan:[B2,B],result:true},'ruler',1150,null,'','Từ B phẩy, em kẻ cạnh bên B B phẩy song song và bằng A A phẩy.'),
    step("Kẻ cạnh bên thẳng đứng CC'","Từ C', em kẻ cạnh bên CC' song song và bằng đúng AA'.",'Ba cạnh bên đều nhìn thấy nên vẽ nét liền.',{type:'line',a:C2,b:C,rulerSpan:[C2,C],result:true},'ruler',1150,null,'','Từ C phẩy, em kẻ cạnh bên C C phẩy song song và bằng A A phẩy.'),
    step('Nối hai cạnh đáy dưới nhìn thấy AB và BC','Em nối A với B và B với C bằng nét liền.','Hai cạnh này nằm ở phía trước nên nhìn thấy rõ.',{type:'line',a:A,b:B,rulerSpan:[A,B],result:true},'ruler',1100,null,'','Em nối cạnh đáy dưới A B bằng nét liền.'),
    step('Nối cạnh đáy dưới BC','Em nối tiếp B với C bằng nét liền.','Chỉ còn cạnh đáy phía sau AC bị che khuất.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1100,null,'','Em nối cạnh đáy dưới B C bằng nét liền.'),
    step('Kẻ cạnh đáy khuất AC bằng nét đứt','Em nối A với C bằng NÉT ĐỨT vì cạnh AC nằm ở mặt sau bị che khuất.','Cạnh khuất phải dùng nét đứt để phân biệt không gian.',{type:'line',a:A,b:C,rulerSpan:[A,C],hidden:true,focusPoints:[A,C]},'ruler',1200,null,'','Em nối cạnh đáy khuất A C bằng nét đứt.'),
    step('Đặt tên 6 đỉnh của lăng trụ đứng tam giác',"Em ghi rõ tên ba đỉnh đáy dưới A, B, C và ba đỉnh tương ứng đáy trên A', B', C'.",'Tên đỉnh tương ứng từng cạnh bên AA\', BB\', CC\'.',{type:'point',p:A,name:'A',dx:-20,dy:12},'pencil',600,null,'','Em ghi tên sáu đỉnh của hình lăng trụ đứng tam giác.'),
    step('Ghi tên B và C','Ghi tên B và C ở đáy dưới.','Đặt nhãn bên ngoài cạnh.',{type:'point',p:B,name:'B',dx:0,dy:26},'pencil',550,null,'','Ghi tên đỉnh B.'),
    step('Ghi tên C','Ghi tên đỉnh C.','Tiếp tục ghi tên ba đỉnh đáy trên.',{type:'point',p:C,name:'C',dx:20,dy:10},'pencil',500,null,'','Ghi tên đỉnh C.'),
    step("Ghi tên A', B', C'","Ghi tên đỉnh A' ở đáy trên.",'Tương ứng thẳng đứng trên A.',{type:'point',p:A2,name:"A'",dx:-20,dy:-8},'pencil',500,null,'','Ghi tên đỉnh A phẩy.'),
    step("Ghi tên B' và C'","Ghi tên đỉnh B' ở đáy trên.",'Ghi tiếp C phẩy.',{type:'point',p:B2,name:"B'",dx:-14,dy:-14},'pencil',500,null,'','Ghi tên đỉnh B phẩy.'),
    step("Ghi tên C'","Ghi tên đỉnh C' hoàn tất 6 đỉnh.",'Kiểm tra lại toàn bộ hình.',{type:'point',p:C2,name:"C'",dx:20,dy:-8},'pencil',500,null,'','Ghi tên đỉnh C phẩy.'),
    step('Kiểm tra và kết luận',"Hình lăng trụ đứng tam giác ABC.A'B'C' có 2 đáy tam giác bằng nhau, 3 cạnh bên thẳng đứng song song bằng nhau và cạnh khuất AC vẽ nét đứt.",'Mỗi mặt bên của lăng trụ đứng đều là hình chữ nhật.',{type:'finishSummary',vertex:B,conclusion:"Lăng trụ đứng tam giác ABC.A'B'C' (8 nét liền · 1 nét đứt)",items:['2 đáy tam giác bằng nhau',"AA' ∥ BB' ∥ CC'",'Cạnh khuất AC nét đứt']},'none',1300,null,'Đạt nếu ba cạnh bên thẳng đứng bằng nhau và cạnh khuất AC vẽ nét đứt.', 'Hình lăng trụ đứng tam giác đã hoàn chỉnh với hai đáy tam giác bằng nhau, ba cạnh bên thẳng đứng song song và cạnh khuất A C vẽ nét đứt.')
   ]
  };
 }

 // Lăng trụ đứng tứ giác (đáy hình thang ABCD.A'B'C'D')
 const A=[345,380],B=[275,445],C=[625,445],D=[670,380];
 const A2=[A[0],A[1]-h],B2=[B[0],B[1]-h],C2=[C[0],C[1]-h],D2=[D[0],D[1]-h];
 const verticalOk=[ [A,A2],[B,B2],[C,C2],[D,D2] ].every(([p,q])=>Math.abs(p[0]-q[0])<1e-6&&Math.abs(dist(p,q)-h)<1e-6);
 const proof={kind,verticalOk,hiddenEdges:3,visibleEdges:9,verified:verticalOk};
 const checkItems=["Hai mặt đáy ABCD và A'B'C'D' là hai tứ giác song song bằng nhau.","Bốn cạnh bên AA', BB', CC', DD' thẳng đứng song song và bằng nhau.","Ba cạnh khuất AA', AB, AD được vẽ bằng nét đứt; 9 cạnh thấy vẽ nét liền."];
 return {
  id:'H7-37',grade:7,chapter:CH10,template:'v4',sourceType:'SGK – Kiến thức',status:'approved',reviewStatus:'Đã nghiệm thu',
  title:'Vẽ hình lăng trụ đứng tam giác, lăng trụ đứng tứ giác',sidebarTitle:'Vẽ hình lăng trụ đứng tam giác, tứ giác',
  subtitle:`Đang xem: ${label} ABCD.A'B'C'D' · Bốn cạnh bên thẳng đứng, 3 cạnh khuất nét đứt`,
  problem:'Chọn hình lăng trụ đứng tam giác hoặc lăng trụ đứng tứ giác và thực hành vẽ hình biểu diễn trên giấy.',
  tools:['Thước thẳng','Bút chì'],source:SRC_B37,sourceNote:NOTE,check:checkItems.join(' '),checkItems,
  geometry:{kind,A,B,C,D,A2,B2,C2,D2,h},proof,measure:{visibleEdges:9,hiddenEdges:3},
  steps:[
   step("Vẽ mặt đáy trên A'B'C'D'","Em vẽ tứ giác mặt đáy trên A'B'C'D' bằng nét liền.",'Mặt đáy trên nhìn thấy toàn bộ.',{type:'line',a:A2,b:B2,rulerSpan:[A2,B2]},'ruler',1050,null,'','Em vẽ cạnh A phẩy B phẩy của tứ giác đáy trên.'),
   step("Hoàn thiện mặt đáy trên","Nối B'C', C'D' và D'A' để khép kín tứ giác đáy trên.",'Đảm bảo các đỉnh rõ ràng.',{type:'line',a:B2,b:C2,rulerSpan:[B2,C2]},'ruler',1000,null,'','Em nối cạnh B phẩy C phẩy.'),
   step("Nối cạnh C'D'","Tiếp tục nối C' với D'.",'Chuẩn bị khép kín mặt đáy trên.',{type:'line',a:C2,b:D2,rulerSpan:[C2,D2]},'ruler',1000,null,'','Em nối cạnh C phẩy D phẩy.'),
   step("Khép kín mặt đáy trên","Nối D' với A' hoàn thành tứ giác đáy trên.",'Chuẩn bị hạ các cạnh bên thẳng đứng.',{type:'line',a:D2,b:A2,rulerSpan:[D2,A2]},'ruler',1000,null,'','Em nối D phẩy A phẩy khép kín mặt đáy trên.'),
   step("Kẻ ba cạnh bên nhìn thấy BB', CC', DD'","Kẻ thẳng đứng xuống dưới ba cạnh bên nhìn thấy BB', CC', DD' bằng nhau.",'Các cạnh bên đều thẳng đứng và có cùng chiều cao.',{type:'line',a:B2,b:B,rulerSpan:[B2,B],result:true},'ruler',1100,null,'','Em kẻ cạnh bên thẳng đứng B B phẩy.'),
   step("Kẻ cạnh bên CC'","Kẻ tiếp cạnh bên CC' song song và bằng BB'.",'Thẳng đứng đều nhau.',{type:'line',a:C2,b:C,rulerSpan:[C2,C],result:true},'ruler',1100,null,'','Em kẻ cạnh bên thẳng đứng C C phẩy.'),
   step("Kẻ cạnh bên DD'","Kẻ cạnh bên DD' song song và bằng BB'.",'Cả ba cạnh BB\', CC\', DD\' đều nhìn thấy.',{type:'line',a:D2,b:D,rulerSpan:[D2,D],result:true},'ruler',1100,null,'','Em kẻ cạnh bên thẳng đứng D D phẩy.'),
   step('Nối hai cạnh đáy dưới nhìn thấy BC và CD','Em nối B với C và C với D bằng nét liền.','Hai cạnh phía trước nhìn thấy rõ.',{type:'line',a:B,b:C,rulerSpan:[B,C],result:true},'ruler',1100,null,'','Em nối cạnh đáy dưới B C bằng nét liền.'),
   step('Nối cạnh đáy dưới CD','Nối C với D bằng nét liền.','Chuẩn bị vẽ 3 cạnh khuất bằng nét đứt.',{type:'line',a:C,b:D,rulerSpan:[C,D],result:true},'ruler',1100,null,'','Em nối cạnh đáy dưới C D bằng nét liền.'),
   step("Kẻ ba cạnh khuất AA', AB, AD bằng nét đứt","Kẻ cạnh bên khuất AA' thẳng đứng bằng nét đứt.",'Cạnh khuất nằm sau mặt trước nên vẽ nét đứt.',{type:'line',a:A2,b:A,rulerSpan:[A2,A],hidden:true},'ruler',1150,null,'','Em kẻ cạnh bên khuất A A phẩy bằng nét đứt.'),
   step('Kẻ hai cạnh đáy khuất AB và AD bằng nét đứt','Nối A với B và A với D bằng nét đứt để khép kín đáy dưới.','Đủ 3 cạnh khuất chụm tại đỉnh trong A.',{type:'line',a:A,b:B,rulerSpan:[A,B],hidden:true},'ruler',1100,null,'','Em nối cạnh đáy khuất A B bằng nét đứt.'),
   step('Kẻ cạnh đáy khuất AD','Nối A với D bằng nét đứt.','Hoàn thành đủ 12 cạnh lăng trụ.',{type:'line',a:A,b:D,rulerSpan:[A,D],hidden:true},'ruler',1100,null,'','Em nối cạnh đáy khuất A D bằng nét đứt.'),
   step('Đặt tên 8 đỉnh','Ghi tên A, B, C, D ở đáy dưới và A\', B\', C\', D\' ở đáy trên.','Đỉnh trên và đỉnh dưới khớp tên nhau.',{type:'point',p:A,name:'A',dx:18,dy:-6},'pencil',550,null,'','Em ghi tên các đỉnh của hình lăng trụ đứng tứ giác.'),
   step('Ghi tên B, C, D','Ghi tên B.', 'Tiếp tục C và D.',{type:'point',p:B,name:'B',dx:-20,dy:12},'pencil',450,null,'','Ghi tên đỉnh B.'),
   step('Ghi tên C','Ghi tên C.', 'Tiếp tục D.',{type:'point',p:C,name:'C',dx:16,dy:16},'pencil',450,null,'','Ghi tên đỉnh C.'),
   step('Ghi tên D','Ghi tên D.', 'Tiếp tục đáy trên.',{type:'point',p:D,name:'D',dx:20,dy:8},'pencil',450,null,'','Ghi tên đỉnh D.'),
   step("Ghi tên A', B', C', D'","Ghi tên A' ở đáy trên.",'Khớp thẳng trên A.',{type:'point',p:A2,name:"A'",dx:-14,dy:-14},'pencil',450,null,'','Ghi tên đỉnh A phẩy.'),
   step("Ghi tên B'","Ghi tên B'.",'Tiếp tục C phẩy và D phẩy.',{type:'point',p:B2,name:"B'",dx:-20,dy:4},'pencil',450,null,'','Ghi tên đỉnh B phẩy.'),
   step("Ghi tên C'","Ghi tên C'.",'Ghi tiếp D phẩy.',{type:'point',p:C2,name:"C'",dx:14,dy:14},'pencil',450,null,'','Ghi tên đỉnh C phẩy.'),
   step("Ghi tên D'","Ghi tên D' hoàn tất 8 đỉnh.",'Sẵn sàng kết luận.',{type:'point',p:D2,name:"D'",dx:20,dy:-8},'pencil',450,null,'','Ghi tên đỉnh D phẩy.'),
   step('Kiểm tra và kết luận',"Hình lăng trụ đứng tứ giác ABCD.A'B'C'D' có 2 đáy tứ giác bằng nhau, 4 cạnh bên song song thẳng đứng bằng nhau và 3 cạnh khuất vẽ nét đứt.",'Các mặt bên của lăng trụ đứng đều là hình chữ nhật.',{type:'finishSummary',vertex:C,conclusion:"Lăng trụ đứng tứ giác ABCD.A'B'C'D' (9 nét liền · 3 nét đứt)",items:['2 đáy tứ giác bằng nhau',"4 cạnh bên thẳng đứng bằng nhau",'3 cạnh khuất nét đứt']},'none',1300,null,'Đạt nếu 4 cạnh bên song song bằng nhau và đúng 3 cạnh khuất nét đứt.', 'Hình lăng trụ đứng tứ giác đã hoàn chỉnh với hai đáy bằng nhau, bốn cạnh bên thẳng đứng song song và ba cạnh khuất vẽ nét đứt.')
  ]
 };
}

/** H7-37 – Lăng trụ đứng tam giác & tứ giác (2 biến thể). */
export function createH737RightPrismLesson(){
 const tri=buildPrismVariant('triangular');
 const quad=buildPrismVariant('quadrilateral');
 return {
  ...tri,
  variants:[
   {id:'triangular',label:'Lăng trụ đứng tam giác',lesson:tri},
   {id:'quadrilateral',label:'Lăng trụ đứng tứ giác',lesson:quad}
  ]
 };
}

export function createGroupELessons(){
 return [
  createH734PieChartLesson(),
  createH735LineChartLesson(),
  createH736BoxCubeLesson(),
  createH737RightPrismLesson()
 ];
}
