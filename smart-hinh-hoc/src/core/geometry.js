/** @typedef {[number, number]} Point */
export const TAU=Math.PI*2;
export const EPS=1e-8;
export const mix=(a,b,t)=>a+(b-a)*t;
export const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
export const polar=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
export const ease=t=>t*t*(3-2*t);
export const xy=p=>p.map(n=>+n.toFixed(3)).join(',');
export const linePath=(a,b)=>`M${xy(a)}L${xy(b)}`;
export const escapeXml=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function projectToLine(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;if(d<EPS)throw new Error('Hai điểm của đường thẳng phải phân biệt.');const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d;return[a[0]+dx*t,a[1]+dy*t];}
export function pointSegmentDistance(p,a,b){const d=dist(a,b)**2;if(d<EPS)return dist(p,a);const t=clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/d,0,1);return dist(p,lerp(a,b,t));}
export function circleIntersections(a,ra,b,rb){const d=dist(a,b);if(d<EPS||d>ra+rb+EPS||d<Math.abs(ra-rb)-EPS)return[];const x=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-x*x)),m=lerp(a,b,x/d),nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;return h<EPS?[m]:[[m[0]+h*nx,m[1]+h*ny],[m[0]-h*nx,m[1]-h*ny]];}
export function lineIntersection(a,b,c,d){const den=(a[0]-b[0])*(c[1]-d[1])-(a[1]-b[1])*(c[0]-d[0]);if(Math.abs(den)<EPS)return null;const t=((a[0]-c[0])*(c[1]-d[1])-(a[1]-c[1])*(c[0]-d[0]))/den;return lerp(a,b,t);}

/** Time easing is applied once to both the tool tip and the stroke. */
export const easeInOutCubic=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const easeOutQuad=t=>1-(1-t)*(1-t);
export function shortestAngleLerp(a,b,t){
 const delta=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 return a+delta*t;
}
export const cross2=(u,v)=>u[0]*v[1]-u[1]*v[0];
export const dot2=(u,v)=>u[0]*v[0]+u[1]*v[1];
export function unitVector(a,b){
 const d=dist(a,b);
 if(d<EPS)throw new Error('Hai điểm xác định tia phải phân biệt.');
 return [(b[0]-a[0])/d,(b[1]-a[1])/d];
}
export function angleBetweenRaysDeg(vertex,rayA,rayB){
 const u=unitVector(vertex,rayA),v=unitVector(vertex,rayB);
 return Math.acos(clamp(dot2(u,v),-1,1))*180/Math.PI;
}
/**
 * Coordinate-system-independent test for whether point P lies strictly inside
 * convex angle ∠AOB (0° < ∠AOB < 180°) by decomposing OP = alpha*u + beta*v.
 */
export function isStrictlyInsideConvexAngle(point,vertex,rayA,rayB,eps=1e-7){
 if(dist(vertex,point)<=eps)return false;
 const u=unitVector(vertex,rayA),v=unitVector(vertex,rayB);
 const det=cross2(u,v);
 if(Math.abs(det)<=eps)return false;
 const w=[point[0]-vertex[0],point[1]-vertex[1]];
 const alpha=cross2(w,v)/det,beta=cross2(u,w)/det;
 return alpha>eps&&beta>eps;
}
/**
 * Selects the proper compass intersection P for angle bisector construction
 * purely via vector geometry (never using screen-coordinate thresholds):
 * 1) P must lie strictly inside convex angle ∠AOB and not coincide with vertex O.
 * 2) When two intersections exist inside ∠AOB (e.g. s < r), selects the one on
 *    the far side of chord MN away from O (maximum projection along u_A + u_B).
 */
export function selectBisectorIntersection(intersections,vertex,rayA,rayB,eps=1e-6){
 if(!Array.isArray(intersections)||!intersections.length)return null;
 const u=unitVector(vertex,rayA),v=unitVector(vertex,rayB);
 const bisectorDir=[u[0]+v[0],u[1]+v[1]];
 const valid=intersections.filter(p=>dist(vertex,p)>eps&&isStrictlyInsideConvexAngle(p,vertex,rayA,rayB,eps));
 if(!valid.length)return null;
 return valid.reduce((best,cand)=>{
  const projBest=dot2([best[0]-vertex[0],best[1]-vertex[1]],bisectorDir);
  const projCand=dot2([cand[0]-vertex[0],cand[1]-vertex[1]],bisectorDir);
  return projCand>projBest?cand:best;
 });
}
export function verifyAngleBisector({O,X,Y,M,N,P,r,s},tol=1e-6){
 const OM=dist(O,M),ON=dist(O,N),MN=dist(M,N),MP=dist(M,P),NP=dist(N,P),OP=dist(O,P);
 const angleXOY=angleBetweenRaysDeg(O,X,Y);
 const angleXOP=angleBetweenRaysDeg(O,X,P);
 const anglePOY=angleBetweenRaysDeg(O,P,Y);
 const insideAngle=isStrictlyInsideConvexAngle(P,O,X,Y,tol);
 const validRadius=s>MN/2+tol;
 const equalRadii=Math.abs(OM-r)<tol&&Math.abs(ON-r)<tol&&Math.abs(OM-ON)<tol;
 const equalSecondArcs=Math.abs(MP-s)<tol&&Math.abs(NP-s)<tol&&Math.abs(MP-NP)<tol;
 const distinctFromO=OP>tol;
 const equalHalfAngles=Math.abs(angleXOP-anglePOY)<1e-5&&Math.abs(angleXOP+anglePOY-angleXOY)<1e-5;
 return {
  OM,ON,MN,MP,NP,OP,angleXOY,angleXOP,anglePOY,
  insideAngle,validRadius,equalRadii,equalSecondArcs,distinctFromO,equalHalfAngles,
  verified:Boolean(insideAngle&&validRadius&&equalRadii&&equalSecondArcs&&distinctFromO&&equalHalfAngles)
 };
}
export function perpendicularFrame(target,lineA,lineB){
 const length=dist(lineA,lineB);
 if(length<EPS)throw new Error('Không thể đặt ê-ke trên đường thẳng suy biến.');
 const unit=[(lineB[0]-lineA[0])/length,(lineB[1]-lineA[1])/length];
 const foot=projectToLine(target,lineA,lineB);
 const delta=[target[0]-foot[0],target[1]-foot[1]];
 const altitude=dist(target,foot);
 // In an SVG coordinate system +Y points down. Local edge X follows B->C;
 // local edge Y is reflected so that the actual perpendicular edge points to A.
 const side=cross2(unit,delta)<-EPS?-1:1;
 const normal=[-unit[1]*side,unit[0]*side];
 return {foot,unit,normal,side,altitude,rotation:Math.atan2(unit[1],unit[0]),length};
}
/** Conventional drawing scale: 50 SVG units per 1 cm (not physical mm without screen calibration). */
export const SVG_UNITS_PER_CM=50;
export function segmentEndpoint(origin,lengthCm,angleRad=0,unitsPerCm=SVG_UNITS_PER_CM){
 if(!Array.isArray(origin)||origin.length!==2||!origin.every(Number.isFinite))throw new Error('Tọa độ điểm gốc không hợp lệ.');
 if(!Number.isFinite(lengthCm)||lengthCm<=0)throw new Error('Độ dài đoạn thẳng phải là số dương.');
 if(!Number.isFinite(angleRad)||!Number.isFinite(unitsPerCm)||unitsPerCm<=0)throw new Error('Hướng vẽ hoặc tỉ lệ đơn vị không hợp lệ.');
 const len=unitsPerCm*lengthCm;
 return [origin[0]+len*Math.cos(angleRad),origin[1]+len*Math.sin(angleRad)];
}
export function rulerMarkPoint(origin,angleRad,cm,unitsPerCm=SVG_UNITS_PER_CM){
 return polar(origin,cm*unitsPerCm,angleRad);
}
export function verifySegmentLength({A,B,lengthCm,angleRad=0,unitsPerCm=SVG_UNITS_PER_CM},tol=1e-6){
 const expectedUnits=unitsPerCm*lengthCm;
 const actualUnits=dist(A,B);
 const actualCm=actualUnits/unitsPerCm;
 const distinctEndpoints=actualUnits>tol;
 const lengthMatches=Math.abs(actualUnits-expectedUnits)<tol;
 const cmMatches=Math.abs(actualCm-lengthCm)<tol;
 const zeroMark=rulerMarkPoint(A,angleRad,0,unitsPerCm);
 const targetMark=rulerMarkPoint(A,angleRad,lengthCm,unitsPerCm);
 const zeroMarkMatchesA=dist(zeroMark,A)<tol;
 const targetMarkMatchesB=dist(targetMark,B)<tol;
 const expectedDir=[Math.cos(angleRad),Math.sin(angleRad)];
 const directionMatches=distinctEndpoints&&dot2(unitVector(A,B),expectedDir)>1-1e-9;
 return {
  expectedUnits,actualUnits,actualCm,
  distinctEndpoints,lengthMatches,cmMatches,directionMatches,zeroMarkMatchesA,targetMarkMatchesB,
  verified:Boolean(distinctEndpoints&&lengthMatches&&cmMatches&&directionMatches&&zeroMarkMatchesA&&targetMarkMatchesB)
 };
}
export function isCollinear(a,b,c,tol=1e-5){
 const area2=Math.abs(cross2([b[0]-a[0],b[1]-a[1]],[c[0]-a[0],c[1]-a[1]]));
 const scale=Math.max(1,dist(a,b),dist(b,c),dist(a,c));
 return area2/scale<tol;
}
export function reflectPointAcrossLine(p,a,b){
 const h=projectToLine(p,a,b);
 return [2*h[0]-p[0],2*h[1]-p[1]];
}
export function reflectPointAcrossPoint(p,center){
 return [2*center[0]-p[0],2*center[1]-p[1]];
}
export function regularPolygonVertices(center,radius,sides,startAngle=0){
 if(!Number.isInteger(sides)||sides<3)throw new Error('Số cạnh đa giác đều phải >= 3.');
 return Array.from({length:sides},(_,i)=>polar(center,radius,startAngle+(TAU*i)/sides));
}
export function verifyPerpendicularBisector({A,B,M,N,H,r},tol=1e-6){
 const AB=dist(A,B),MN=dist(M,N);
 const distinctAB=AB>tol,distinctMN=MN>tol;
 const validRadius=Number.isFinite(r)&&r>AB/2+tol;
 const MA=dist(M,A),MB=dist(M,B),NA=dist(N,A),NB=dist(N,B);
 const AH=dist(A,H),HB=dist(H,B);
 const equalM=Math.abs(MA-r)<tol&&Math.abs(MB-r)<tol&&Math.abs(MA-MB)<tol;
 const equalN=Math.abs(NA-r)<tol&&Math.abs(NB-r)<tol&&Math.abs(NA-NB)<tol;
 const u=distinctAB?unitVector(A,B):[0,0];
 const v=distinctMN?unitVector(M,N):[0,0];
 const dotUV=distinctAB&&distinctMN?dot2(u,v):NaN;
 const perpendicular=Number.isFinite(dotUV)&&Math.abs(dotUV)<1e-7;
 const distHtoAB=distinctAB?pointSegmentDistance(H,A,B):Infinity;
 const hOnSegment=distHtoAB<tol&&Math.abs(AH+HB-AB)<tol;
 const equalHalves=Math.abs(AH-HB)<tol&&Math.abs(AH-AB/2)<tol;
 return {
  AB,MN,r,MA,MB,NA,NB,AH,HB,u,v,dotUV,distHtoAB,
  distinctAB,distinctMN,validRadius,equalM,equalN,perpendicular,hOnSegment,equalHalves,
  verified:Boolean(distinctAB&&distinctMN&&validRadius&&equalM&&equalN&&perpendicular&&hOnSegment&&equalHalves)
 };
}
export function verifyVerticalAngles({O,X,Xp,Y,Yp,expectedDeg},tol=1e-6){
 const uX=unitVector(O,X),uXp=unitVector(O,Xp);
 const uY=unitVector(O,Y),uYp=unitVector(O,Yp);
 const dotX=dot2(uX,uXp),dotY=dot2(uY,uYp);
 const oppositeX=Math.abs(dotX+1)<1e-7&&pointSegmentDistance(O,X,Xp)<tol;
 const oppositeY=Math.abs(dotY+1)<1e-7&&pointSegmentDistance(O,Y,Yp)<tol;
 const angleXOY=angleBetweenRaysDeg(O,X,Y);
 const angleXpOYp=angleBetweenRaysDeg(O,Xp,Yp);
 const angleXOYp=angleBetweenRaysDeg(O,X,Yp);
 const angleXpOY=angleBetweenRaysDeg(O,Xp,Y);
 const nonDegenerate=angleXOY>1e-3&&angleXOY<180-1e-3;
 const equalVertical=Math.abs(angleXOY-angleXpOYp)<1e-5&&Math.abs(angleXOYp-angleXpOY)<1e-5;
 const supplementary=Math.abs(angleXOY+angleXOYp-180)<1e-5;
 const matchesExpected=expectedDeg===undefined||Math.abs(angleXOY-expectedDeg)<1e-5;
 return {
  dotX,dotY,angleXOY,angleXpOYp,angleXOYp,angleXpOY,
  oppositeX,oppositeY,nonDegenerate,equalVertical,supplementary,matchesExpected,
  verified:Boolean(oppositeX&&oppositeY&&nonDegenerate&&equalVertical&&supplementary&&matchesExpected)
 };
}
export function verifyParallelLines(a1,a2,b1,b2,tol=1e-6){
 const u=unitVector(a1,a2),v=unitVector(b1,b2);
 const cross=cross2(u,v);
 const parallel=Math.abs(cross)<1e-7;
 const foot=projectToLine(b1,a1,a2);
 const separation=dist(b1,foot);
 const distinct=separation>tol;
 return {u,v,cross,separation,parallel,distinct,verified:Boolean(parallel&&distinct)};
}
export function checkTriangleInequality(a,b,c,tol=1e-6){
 const valid=Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(c)&&a>tol&&b>tol&&c>tol&&(a+b>c+tol)&&(a+c>b+tol)&&(b+c>a+tol);
 return {a,b,c,valid};
}
export function triangleFromSSS(A,B,ac,bc,side=-1){
 const ab=dist(A,B);
 if(!checkTriangleInequality(ab,ac,bc).valid){
  throw new Error(`Ba độ dài (${ab.toFixed(1)}, ${ac.toFixed(1)}, ${bc.toFixed(1)}) không thỏa mãn bất đẳng thức tam giác.`);
 }
 const pts=circleIntersections(A,ac,B,bc);
 if(pts.length!==2)throw new Error('Hai cung tròn không cắt nhau tại hai giao điểm phân biệt.');
 const u=unitVector(A,B);
 const c0=cross2(u,[pts[0][0]-A[0],pts[0][1]-A[1]]);
 return (side<0?c0<0:c0>0)?pts[0]:pts[1];
}
export function triangleCentroid(A,B,C){
 return [(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
}
export function triangleIncenter(A,B,C){
 const a=dist(B,C),b=dist(C,A),c=dist(A,B),p=a+b+c;
 if(p<EPS)throw new Error('Tam giác suy biến.');
 return [(a*A[0]+b*B[0]+c*C[0])/p,(a*A[1]+b*B[1]+c*C[1])/p];
}
export function triangleCircumcenter(A,B,C){
 const mAB=lerp(A,B,.5),mAC=lerp(A,C,.5);
 const nAB=[-(B[1]-A[1]),B[0]-A[0]],nAC=[-(C[1]-A[1]),C[0]-A[0]];
 const O=lineIntersection(mAB,[mAB[0]+nAB[0],mAB[1]+nAB[1]],mAC,[mAC[0]+nAC[0],mAC[1]+nAC[1]]);
 if(!O)throw new Error('Ba đỉnh thẳng hàng, không xác định được tâm ngoại tiếp.');
 return O;
}
export function triangleOrthocenter(A,B,C){
 const hA=projectToLine(A,B,C),hB=projectToLine(B,A,C);
 const H=lineIntersection(A,hA,B,hB);
 if(!H)throw new Error('Ba đỉnh thẳng hàng, không xác định được trực tâm.');
 return H;
}
/** Strict segment-segment proper intersection test for simple-polygon validation. */
export function segmentsIntersectProperOrShared(a,b,c,d,tol=1e-7){
 const o1=cross2([b[0]-a[0],b[1]-a[1]],[c[0]-a[0],c[1]-a[1]]);
 const o2=cross2([b[0]-a[0],b[1]-a[1]],[d[0]-a[0],d[1]-a[1]]);
 const o3=cross2([d[0]-c[0],d[1]-c[1]],[a[0]-c[0],a[1]-c[1]]);
 const o4=cross2([d[0]-c[0],d[1]-c[1]],[b[0]-c[0],b[1]-c[1]]);
 if((o1>tol&&o2<-tol||o1<-tol&&o2>tol)&&(o3>tol&&o4<-tol||o3<-tol&&o4>tol))return true;
 if(Math.abs(o1)<=tol&&pointSegmentDistance(c,a,b)<=tol)return true;
 if(Math.abs(o2)<=tol&&pointSegmentDistance(d,a,b)<=tol)return true;
 if(Math.abs(o3)<=tol&&pointSegmentDistance(a,c,d)<=tol)return true;
 if(Math.abs(o4)<=tol&&pointSegmentDistance(b,c,d)<=tol)return true;
 return false;
}
export function verifySimpleQuad(A,B,C,D,tol=1e-5){
 const edges=[[A,B],[B,C],[C,D],[D,A]];
 const lengths=edges.map(([p,q])=>dist(p,q));
 const nonDegenerate=lengths.every(l=>l>tol)&&!isCollinear(A,B,C,tol)&&!isCollinear(B,C,D,tol)&&!isCollinear(C,D,A,tol)&&!isCollinear(D,A,B,tol);
 const selfCross=segmentsIntersectProperOrShared(A,B,C,D)||segmentsIntersectProperOrShared(B,C,D,A);
 const angA=angleBetweenRaysDeg(A,B,D),angB=angleBetweenRaysDeg(B,A,C),angC=angleBetweenRaysDeg(C,B,D),angD=angleBetweenRaysDeg(D,A,C);
 // Signed polygon area x2
 const area2=Math.abs((A[0]*B[1]-B[0]*A[1])+(B[0]*C[1]-C[0]*B[1])+(C[0]*D[1]-D[0]*C[1])+(D[0]*A[1]-A[0]*D[1]));
 return {lengths,angA,angB,angC,angD,area:area2/2,nonDegenerate,selfCross,verified:Boolean(nonDegenerate&&!selfCross&&area2>tol)};
}
export function mathToSvg(origin,unit,x,y){
 return [origin[0]+x*unit,origin[1]-y*unit];
}
export function svgToMath(origin,unit,p){
 return [(p[0]-origin[0])/unit,(origin[1]-p[1])/unit];
}
// 3D Euclidean helpers for Grade 8 regular pyramids (Z-up, right-handed)
export const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const scale3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
/**
 * Oblique axonometric projection from 3D (X right, Y depth-into-page, Z up)
 * onto 2D SVG (x right, y down). Preserves parallelism and vertical height axis.
 */
export function project3DTo2D(p3,origin2D=[480,365],{depthRatio=0.48,depthAngleRad=-Math.PI/5.2}={}){
 const [X,Y,Z]=p3;
 const sx=origin2D[0]+X+Y*depthRatio*Math.cos(depthAngleRad);
 const sy=origin2D[1]-Z+Y*depthRatio*Math.sin(depthAngleRad);
 return [sx,sy];
}
export function pointLineDistance(p,a,b){
 return dist(p,projectToLine(p,a,b));
}
export function lineCircleIntersections(a,b,center,radius,tol=EPS){
 if(!Number.isFinite(radius)||radius<=0)throw new Error('Bán kính đường tròn phải dương.');
 const dx=b[0]-a[0],dy=b[1]-a[1],len2=dx*dx+dy*dy;
 if(len2<EPS)throw new Error('Hai điểm xác định đường thẳng phải phân biệt.');
 const h=projectToLine(center,a,b),d=dist(center,h);
 if(d>radius+tol)return [];
 if(d>=radius-tol)return [h];
 const offset=Math.sqrt(Math.max(0,radius*radius-d*d));
 const u=[dx/Math.sqrt(len2),dy/Math.sqrt(len2)];
 return [[h[0]-u[0]*offset,h[1]-u[1]*offset],[h[0]+u[0]*offset,h[1]+u[1]*offset]];
}
export function tangentLineAtPoint(center,T,halfLen=180){
 const uRad=unitVector(center,T);
 const uTan=[-uRad[1],uRad[0]];
 return {
  p0:[T[0]-uTan[0]*halfLen,T[1]-uTan[1]*halfLen],
  p1:[T[0]+uTan[0]*halfLen,T[1]+uTan[1]*halfLen],
  uRad,
  uTan
 };
}
export function tangentPointsFromExternal(center,radius,P,tol=EPS){
 const dOP=dist(center,P);
 if(!(Number.isFinite(radius)&&radius>0))throw new Error('Bán kính đường tròn phải dương.');
 if(dOP<=radius+tol)throw new Error('Điểm phải nằm ngoài đường tròn (OP > R) mới dựng được hai tiếp tuyến.');
 const M=lerp(center,P,0.5),rM=dOP/2;
 const cuts=circleIntersections(center,radius,M,rM);
 if(cuts.length!==2)throw new Error('Không xác định được hai tiếp điểm phân biệt.');
 cuts.sort((u,v)=>(Math.abs(u[1]-v[1])>1e-5?u[1]-v[1]:u[0]-v[0]));
 return {M,rM,T1:cuts[0],T2:cuts[1]};
}
export function rotatePointAround(p,center,angleRad){
 const dx=p[0]-center[0],dy=p[1]-center[1],c=Math.cos(angleRad),s=Math.sin(angleRad);
 return [center[0]+dx*c-dy*s,center[1]+dx*s+dy*c];
}
export function sampleParabolaPoints(aCoeff,origin,unit,xMin,xMax,count=81){
 if(!Number.isFinite(aCoeff)||Math.abs(aCoeff)<EPS)throw new Error('Hệ số a của hàm số y = ax² phải khác 0.');
 const n=Math.max(3,Math.floor(count));
 return Array.from({length:n},(_,i)=>{
  const x=mix(xMin,xMax,i/(n-1));
  return mathToSvg(origin,unit,x,aCoeff*x*x);
 });
}
