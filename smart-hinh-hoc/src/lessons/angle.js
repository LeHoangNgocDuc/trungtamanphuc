import {polar} from '../core/geometry.js';
import {point,line,arc,step,initial} from './helpers.js';
export function createAngleLesson(degrees=60){
 if(!Number.isInteger(degrees)||degrees<1||degrees>180)throw new Error('Nhập số đo nguyên từ 1° đến 180°.');
 const O=[380,440],a=-degrees*Math.PI/180,P=polar(O,215,a),Y=polar(O,300,a),X=[800,440];
 const l=initial([line(O,X),point(O,'O',-24,27),point(X,'x',10,23)],`Vẽ góc ${degrees}°`,'Thước đo góc + thước thẳng + bút chì',`Vẽ góc xOy có số đo ${degrees}°. Tia Ox đã cho nằm ngang, hướng sang phải.`);
 l.steps=[
  step('protractor','Đặt tâm thước đo góc','Đặt tâm thước trùng O, vạch 0° bên phải trùng hướng tia Ox.','Đọc dãy số bắt đầu từ 0° trên tia Ox.',{o:O},[],1900),
  step('protractorMark',`Tìm vạch ${degrees}°`,`Đọc từ 0° ở bên phải đến vạch ${degrees}°.`,`Không đọc nhầm dãy số ngược chiều.`,{o:O,degrees},[],1800),
  step('protractorMark','Đánh dấu điểm P',`Chấm điểm P trên mép thước, đúng vạch ${degrees}°.`,`OP xác định hướng của tia Oy.`,{o:O,degrees},[point(P,'P',-28,-12)],900),
  step('protractorLift','Nhấc thước đo góc','Giữ lại dấu P và chuyển sang thước thẳng.','Thước đo góc dùng xác định hướng; thước thẳng dùng kẻ tia.',{o:O,degrees},[],1200),
  step('ruler','Đặt thước thẳng qua O và P','Căn mép thước đi qua O, P và kéo dài theo hướng đó.','Giữ thước cố định trước khi đặt bút.',{a:O,b:Y},[],1600),
  step('line','Kẻ tia Oy','Đưa đầu chì từ O qua P, kéo dài đến y.','Nét vẽ xuất hiện đúng theo chuyển động đầu bút.',{obj:line(O,Y,true)},[line(O,Y,true),point(Y,'y',12,-12)],2300),
  step('reveal',`Góc xOy bằng ${degrees}°`,degrees===90?'Hai tia Ox và Oy vuông góc.':degrees===180?'Ox và Oy là hai tia đối nhau: góc bẹt.':`Đã dựng góc xOy có số đo ${degrees}°.`,degrees<90?'Đây là góc nhọn.':degrees===90?'Đây là góc vuông.':degrees<180?'Đây là góc tù.':'Đây là góc bẹt.',{},degrees===90?[{k:'right',p:O,u:[1,0],v:[0,-1]}]:[{...arc(O,55,0,a),aux:false,result:true}],800)
 ];return l;
}

/** Two independent, fully narrated methods of copying a given angle. */
export function createCopiedAngleLesson(method='protractor'){
 if(!['protractor','compass'].includes(method))throw new Error('Dụng cụ sao chép góc không hợp lệ.');
 const O=[235,415],O2=[595,415],rad=-50*Math.PI/180,alpha=50,r=110;
 const X=[475,415],Y=polar(O,235,rad),X2=[825,415],N2=polar(O2,r,rad);
 const M=polar(O,r,0),N=polar(O,r,rad),M2=polar(O2,r,0),chord=Math.hypot(N[0]-M[0],N[1]-M[1]);
 const l=initial([line(O,X),line(O,Y),line(O2,X2),point(O,'O',-20,23),point(O2,'O′',-18,26),point(X,'x',8,16),point(Y,'y',12,-10),point(X2,'x′',6,20)],
 method==='compass'?'Dựng góc bằng nhau: compa':'Dựng góc bằng nhau: thước đo góc',
 'Lớp 7 · Lấy góc mẫu ∠xOy sang ∠x′O′y′',`Góc mẫu bằng ${alpha}°. Phải đo trên hình gốc và giữ nguyên số đo khi chuyển sang vị trí mới.`);
 if(method==='protractor'){
  const P=polar(O2,215,rad);
  l.steps=[
   step('protractorMeasure','Đo góc mẫu xOy','Đặt tâm thước đo tại O, vạch 0° theo Ox, đọc đến Oy.','Đo trước, không vẽ hình mới ngay.',{o:O,degrees:alpha,rotation:0,face:1},[],1700),
   step('protractorTransfer','Dời thước sang O′','Nhấc thước, giữ số đo 50°, đặt tâm tại O′ và chỉnh 0° theo O′x′.','Dời dụng cụ mà không làm thay đổi góc cần sao chép.',{from:O,to:O2,degrees:alpha,fromAngle:0,toAngle:0,face:1},[],1650),
   step('protractorMark','Đánh dấu vạch 50° ở O′','Chấm P trên đúng mép vạch góc 50° của thước.','Điểm P xác định tia O′y′ cần dựng.',{o:O2,degrees:alpha,rotation:0,face:1},[{...point(P,'P',5,-10),aux:true}],1200),
   step('protractorLift','Nhấc thước đo góc','Không xê dịch dấu P vừa đánh.','Dùng thước thẳng thay cho thước đo góc để kẻ tia.',{o:O2,degrees:alpha,rotation:0,face:1},[],700),
   step('ruler','Căn thước qua O′ và P','Đặt mép thước đi qua đỉnh O′ và dấu P.','Hai điểm xác định hướng tia.',{a:O2,b:polar(O2,230,rad)},[],1050),
   step('line','Kẻ tia O′y′','Đưa bút chì từ O′ qua P để tạo tia mới.','Góc x′O′y′ bằng góc mẫu xOy.',{obj:line(O2,polar(O2,240,rad),true)},[line(O2,polar(O2,240,rad),true)],2000),
   step('reveal','Hai góc bằng nhau','Hai góc được dựng bằng cùng một số đo 50°.','Kiểm chứng bằng thước đo góc.',{},[{k:'anglemark',p:O,a:rad,b:0},{k:'anglemark',p:O2,a:rad,b:0}],700)
  ];
 }else{
  const srcArc=arc(O,r,rad-.16,.16),dstArc=arc(O2,r,rad-.16,.16);
  const chordArc=arc(M2,chord,Math.atan2(N2[1]-M2[1],N2[0]-M2[0])-.32,Math.atan2(N2[1]-M2[1],N2[0]-M2[0])+.32);
  l.steps=[
   step('compass','Mở compa tại O','Chọn khẩu độ r, cắm kim vào đỉnh O.','Khẩu độ r phải được giữ nguyên khi dời compa.',{c:O,r,r0:30,a:rad,from:[O[0]-45,O[1]-75]},[],1200),
   step('arc','Lấy hai giao điểm M, N','Quay một cung bán kính r cắt hai tia Ox, Oy.','OM = ON = r.',{obj:srcArc},[srcArc],1750),
   step('reveal','Chấm M và N','M trên tia Ox; N trên tia Oy.','MN là dây cung chứa thông tin về góc xOy.',{},[{...point(M,'M',10,17),aux:true},{...point(N,'N',-20,-12),aux:true}],700),
   step('transfer','Dời compa từ O sang O′','Giữ nguyên khẩu độ r, đặt mũi kim vào O′.','Hai cung có cùng bán kính r.',{from:O,c:O2,r,fromAngle:rad,a:rad,label:'Giữ r = OM'},[],1800),
   step('arc','Quay cung tâm O′','Cung mới cắt tia O′x′ tại M′.','O′M′ = OM = r.',{obj:dstArc},[dstArc],1800),
   step('reveal','Chấm M′','Đặt M′ tại giao của cung r và tia O′x′.','Chưa đổi khẩu độ đo dây cung MN.',{},[{...point(M2,'M′',8,18),aux:true}],700),
   step('compassMeasure','Quay lại đo dây MN','Đặt kim tại M, mở chân chì đúng tới N trên hình mẫu.','Độ mở mới là MN, khác bán kính r.',{c:M,r:chord,r0:24,a:Math.atan2(N[1]-M[1],N[0]-M[0]),target:N,label:'Đo dây cung MN'},[],1800),
   step('transfer','Dời compa từ M đến M′','Giữ nguyên khẩu độ bằng MN để lấy dây cung M′N′.','MN = M′N′ là dữ kiện quyết định hai góc bằng nhau.',{from:M,c:M2,r:chord,fromAngle:Math.atan2(N[1]-M[1],N[0]-M[0]),a:Math.atan2(N2[1]-M2[1],N2[0]-M2[0]),label:'Giữ MN = M′N′'},[],1700),
   step('arc','Vẽ cung nhỏ lấy N′','Cung tâm M′ bán kính MN cắt cung tâm O′ tại N′.','Hai tam giác OMN và O′M′N′ bằng nhau (c.c.c).',{obj:chordArc},[chordArc],1750),
   step('reveal','Đánh dấu N′','Lấy đúng giao điểm N′ nằm phía trên tia O′x′.','O′N′ = r, M′N′ = MN.',{},[point(N2,'N′',8,-12)],700),
   step('ruler','Đặt thước qua O′, N′','Căn mép thước đi qua đỉnh và giao điểm mới.','Nét dựng cuối cùng là tia O′N′.',{a:O2,b:polar(O2,240,rad)},[],1050),
   step('line','Kẻ tia O′y′','Kẻ tia từ O′ qua N′.','Góc mới bằng góc mẫu vì ba cặp cạnh trong hai tam giác tương ứng bằng nhau.',{obj:line(O2,polar(O2,240,rad),true)},[line(O2,polar(O2,240,rad),true)],1900),
   step('reveal','Hoàn thành sao chép góc','∠x′O′y′ = ∠xOy.','Bật xem nét phụ để ôn lại hai cặp cung.',{},[{k:'anglemark',p:O,a:rad,b:0},{k:'anglemark',p:O2,a:rad,b:0}],650)
  ];
 }
 return l;
}
