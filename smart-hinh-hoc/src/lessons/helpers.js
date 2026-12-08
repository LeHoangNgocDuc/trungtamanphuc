import {mix,lerp,dist,angle,polar,TAU} from '../core/geometry.js';
export const point=(p,name,dx=10,dy=-12)=>({k:'point',p,name,dx,dy});
export const line=(a,b,result=false,aux=false)=>({k:'line',a,b,result,aux});
export const arc=(c,r,a,b)=>({k:'arc',c,r,a,b,aux:true});
export const step=(kind,title,desc,why,data={},add=[],duration=1700)=>({kind,title,desc,why,...data,add,duration});
export const initial=(base,title,sub,intro)=>({base,title,sub,intro,steps:[]});
export function midpointSteps(A,B,Mname='M',names=['P','Q']){
 let d=dist(A,B),r=d*.68,mid=lerp(A,B,.5),ang=angle(A,B),h=Math.sqrt(r*r-d*d/4),P=polar(mid,h,ang-Math.PI/2),Q=polar(mid,h,ang+Math.PI/2), aa=ang-1.08,ab=ang+1.08,ba=ang+Math.PI-1.08,bb=ang+Math.PI+1.08;
 let extA=polar(P,42,ang-Math.PI/2),extB=polar(Q,42,ang+Math.PI/2);
 let ar1=arc(A,r,aa,ab),ar2=arc(B,r,ba,bb);
 return [
 step('compass','Đặt compa tại đầu đoạn','Đặt chân kim vào đầu thứ nhất; mở bán kính lớn hơn nửa đoạn thẳng.','Chân kim là điểm tựa. Đầu chì quyết định bán kính.',{c:A,r,a:aa,from:[A[0]-65,A[1]-55],r0:65}),
 step('arc','Quay compa, vẽ cung thứ nhất','Giữ chân kim cố định, quay đầu chì vẽ cung qua hai phía của đoạn thẳng.','Bán kính giữ nguyên trong suốt quá trình quay.',{obj:ar1},[ar1],2500),
 step('transfer','Chuyển tâm, giữ nguyên khẩu độ','Nhấc compa sang đầu thứ hai, giữ nguyên độ mở hai chân.','Hai cung có cùng bán kính.',{from:A,c:B,r,a:ba,fromAngle:ab},[],2000),
 step('arc','Vẽ cung thứ hai','Quay compa để cung thứ hai cắt cung trước ở hai điểm.','Mỗi giao điểm cách đều hai đầu đoạn thẳng.',{obj:ar2},[ar2],2500),
 step('reveal','Đánh dấu hai giao điểm',`Gọi hai giao điểm của các cung là ${names[0]} và ${names[1]}.`,'Đây là hai điểm để đặt thước.',{},[{...point(P,names[0],12,-8),aux:true},{...point(Q,names[1],12,23),aux:true}],700),
 step('ruler',`Đặt thước qua ${names.join(', ')}`,`Căn đúng mép thước đi qua cả ${names[0]} và ${names[1]}.`,'Chưa kẻ khi mép thước chưa đi qua đủ hai điểm.',{a:extA,b:extB},[],1500),
 step('line','Kẻ đường trung trực','Giữ thước yên, đưa đầu chì dọc theo mép thước.','Đường qua hai giao điểm là đường trung trực của đoạn đã cho.',{obj:line(extA,extB,false,true)},[line(extA,extB,false,true)],2300),
 step('reveal',`Xác định trung điểm ${Mname}`,`Giao điểm với đoạn ban đầu là ${Mname}. Hai đoạn vừa chia có độ dài bằng nhau.`,'Nét phụ được giữ lại để học sinh giải thích cách dựng.',{},[point(mid,Mname,-22,27),{k:'ticks',a:A,b:mid},{k:'ticks',a:mid,b:B},{k:'right',aux:true,p:mid,u:[Math.cos(ang),Math.sin(ang)],v:[Math.sin(ang),-Math.cos(ang)]}],900)
 ];
}
