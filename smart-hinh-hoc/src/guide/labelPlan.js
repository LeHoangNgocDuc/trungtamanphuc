/**
 * labelPlan – kết nối bộ máy labelLayout với kịch bản từng bước V4 (engine.js).
 *
 * Đặc điểm V4.1:
 *  1. Tính phương án bố trí toàn bài (neo hướng tối ưu cuối cùng) + kiểm tra lại vật cản thực tế ở từng bước k,
 *     giúp nhãn mới sinh ra không đè nét đã có và tự dịch nhẹ mượt mà nếu xuất hiện nét/cung mới.
 *  2. Nhạy với mức phóng to (zoomScale) và chế độ cỡ chữ trình chiếu TV (fontScale), tính lại vùng va chạm
 *     theo kích thước hiển thị thực trên màn hình.
 *  3. Lưu cache xác định theo (lesson, stepCount, fontSize, showAux) – ổn định 100% khi tua/xem lại/dựng lại.
 */
import {polar,lerp,clamp} from '../core/geometry.js';
import {
 planLabels,labelKey,measureLabel,seg,curve,arcObstacle,circleObstacle,markRect,pointObstacle,cardRect,
 getLabelOverrides,LABEL_CONFIG,segRectDist
} from '../render/labelLayout.js';

const isPt=p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);

export const DEFAULT_SCREEN_FONT_SVG=20.5; // ~16 CSS px trên khung bảng vẽ tiêu chuẩn

export function computeEffectiveLabelFont({labelFont=null,zoomScale=1,fontScale=1}={}){
 if(Number.isFinite(labelFont)&&labelFont>0)return labelFont;
 const z=clamp(Number(zoomScale)||1,0.5,4);
 const f=clamp(Number(fontScale)||1,0.8,1.8);
 // Khi phóng to (viewBox thu nhỏ), giảm kích thước đơn vị SVG của chữ tương ứng để chữ giữ ~15-17 CSS px trên màn hình
 const raw=(DEFAULT_SCREEN_FONT_SVG*f)/Math.pow(z,0.75);
 return clamp(Math.round(raw*2)/2,10.5,32);
}

function dimensionObstacles(c,out){
 if(!c||!isPt(c.a)||!isPt(c.b))return;
 const off=c.offsetY??-42,th=Math.atan2(c.b[1]-c.a[1],c.b[0]-c.a[0])+(off<0?-Math.PI/2:Math.PI/2),d=Math.abs(off);
 const qA=polar(c.a,d,th),qB=polar(c.b,d,th),m=lerp(qA,qB,.5),w=Math.max(96,String(c.text||'').length*9.4+24);
 out.push(seg(qA,qB,true));
 out.push(markRect(m[0]-w/2,m[1]-14,w,28));
}

/** Thu thập yêu cầu nhãn + vật cản từ danh sách bước `stepsSlice`. */
export function collectStepsGeometry(stepsSlice,{fontSize=DEFAULT_SCREEN_FONT_SVG,includeAux=true}={}){
 const requests=[],obstacles=[],seen=new Set();
 const addPoint=(p,name,dx,dy,aux=false)=>{
  if(!isPt(p))return;
  if(aux&&!includeAux)return;
  const key=name?labelKey(name,p):'';
  obstacles.push(pointObstacle(p,key,aux?4.8:LABEL_CONFIG.pointRadius));
  if(!name||seen.has(key))return;
  seen.add(key);
  const hint=(dx!==undefined||dy!==undefined)?Math.atan2((dy??0)-fontSize*0.85,dx??0):null;
  requests.push({key,p,text:String(name),hint,override:null});
 };
 let hasFinish=false;
 for(const step of stepsSlice||[]){
  const a=step?.action;
  if(!a||typeof a!=='object')continue;
  const aux=Boolean(a.aux);
  if(aux&&!includeAux&&a.type!=='point')continue;
  switch(a.type){
   case 'point':addPoint(a.p,a.name,a.dx,a.dy,aux);break;
   case 'protractorMark':if(isPt(a.markPoint))addPoint(a.markPoint,a.name,a.dx,a.dy,aux);break;
   case 'line':
    if(isPt(a.a)&&isPt(a.b))obstacles.push(seg(a.a,a.b,aux));
    if(a.lineLabel&&isPt(a.lineLabel.p)){
     const t=String(a.lineLabel.text||''),m=measureLabel(t,fontSize),cx=a.lineLabel.p[0]+(a.lineLabel.dx??0),cy=a.lineLabel.p[1]+(a.lineLabel.dy??0)-fontSize*.3;
     obstacles.push(markRect(cx-m.w/2,cy-m.h/2,m.w,m.h));
    }
    break;
   case 'arc':if(isPt(a.center))obstacles.push(arcObstacle(a.center,a.radius,a.start,a.end,aux));break;
   case 'circle':if(isPt(a.center))obstacles.push(circleObstacle(a.center,a.radius,aux));break;
   case 'curve':if(Array.isArray(a.pts)&&a.pts.length>1)obstacles.push(curve(a.pts,aux));break;
   case 'hatchSector':
    if(isPt(a.center)){
     obstacles.push(arcObstacle(a.center,a.radius,a.start,a.end,false));
     obstacles.push(seg(a.center,polar(a.center,a.radius,a.start),false));
     obstacles.push(seg(a.center,polar(a.center,a.radius,a.end),false));
    }
    break;
   case 'hatchAnnulus':
    if(isPt(a.center)){
     obstacles.push(circleObstacle(a.center,a.outerRadius,false));
     obstacles.push(circleObstacle(a.center,a.innerRadius,false));
    }
    break;
   case 'rightAngle':{
    const s=a.size||16,v=a.vertex;
    if(isPt(v)){
     const p1=[v[0]+a.u[0]*s,v[1]+a.u[1]*s],p3=[v[0]+a.v[0]*s,v[1]+a.v[1]*s],p2=[p1[0]+a.v[0]*s,p1[1]+a.v[1]*s];
     const xs=[v[0],p1[0],p2[0],p3[0]],ys=[v[1],p1[1],p2[1],p3[1]];
     obstacles.push(markRect(Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)));
    }
    break;
   }
   case 'angleMark':
    if(isPt(a.vertex)){
     obstacles.push(arcObstacle(a.vertex,a.radius,a.start,a.end,false));
     const mid=(a.start+a.end)/2;
     obstacles.push(markRect(a.vertex[0]+Math.cos(mid)*a.radius-9,a.vertex[1]+Math.sin(mid)*a.radius-9,18,18));
    }
    break;
   case 'ticks':case 'parallelMarks':{
    const list=Array.isArray(a.pairs)&&a.pairs.length?a.pairs:[{a:a.a,b:a.b,count:a.count}];
    for(const pr of list)if(isPt(pr.a)&&isPt(pr.b)){const m=lerp(pr.a,pr.b,.5),k=Math.max(1,pr.count||a.count||1),r=10+(k-1)*4;obstacles.push(markRect(m[0]-r,m[1]-r,2*r,2*r));}
    break;
   }
   case 'polygonFill':
    if(a.stroke&&a.stroke!=='none'&&Array.isArray(a.points))a.points.forEach((p,i)=>obstacles.push(seg(p,a.points[(i+1)%a.points.length],false)));
    break;
   case 'coordGrid':{
    const O=a.origin||[480,300],u=a.unit||42,xMin=a.xMin??-5,xMax=a.xMax??5,yMin=a.yMin??-3,yMax=a.yMax??4;
    obstacles.push(seg([O[0]+(xMin-.6)*u,O[1]],[O[0]+(xMax+.7)*u,O[1]]));
    obstacles.push(seg([O[0],O[1]-(yMin-.6)*u],[O[0],O[1]-(yMax+.7)*u]));
    for(let x=xMin;x<=xMax;x++)if(x)obstacles.push(markRect(O[0]+x*u-9,O[1]+4,18,17));
    for(let y=yMin;y<=yMax;y++)if(y)obstacles.push(markRect(O[0]-27,O[1]-y*u-8,19,16));
    obstacles.push(markRect(O[0]-24,O[1]+5,18,18));
    break;
   }
   case 'finishSummary':
    hasFinish=true;
    (a.dimensionCallouts||[]).forEach(c=>dimensionObstacles(c,obstacles));
    if(a.dimensionCallout)dimensionObstacles(a.dimensionCallout,obstacles);
    break;
   default:break;
  }
 }
 if(hasFinish)obstacles.push(cardRect(148,514,664,96));
 return {requests,obstacles};
}

export function collectLessonGeometry(lesson,{fontSize=DEFAULT_SCREEN_FONT_SVG}={}){
 return collectStepsGeometry(lesson.steps||[],{fontSize,includeAux:true});
}

const cache=new WeakMap();
export function invalidateLessonLayout(lesson){if(lesson)cache.delete(lesson);}

/** Bố trí nhãn toàn bài (có cache). */
export function getLessonLabelLayout(lesson,{fontSize=DEFAULT_SCREEN_FONT_SVG,bounds}={}){
 const fs=Math.round(fontSize*2)/2;
 let per=cache.get(lesson);
 if(!per){per=new Map();cache.set(lesson,per);}
 const ck=`full:${fs}`;
 if(per.has(ck))return per.get(ck);
 const geo=collectLessonGeometry(lesson,{fontSize:fs});
 const ov=getLabelOverrides(lesson.id);
 for(const rq of geo.requests){const o=ov.get(rq.key);if(o)rq.override=o;}
 const plan=planLabels(geo.requests,geo.obstacles,{fontSize:fs,...(bounds?{bounds}:{})});
 const result={...plan,geometry:geo};
 per.set(ck,result);
 return result;
}

/**
 * Bố trí nhãn tại bước `stepCount` (0..steps.length):
 *  - Nếu phương án toàn bài `full` không vướng bất kỳ nét phụ tạm thời nào đang hiện ở bước `k`,
 *    tái sử dụng ngay vị trí ổn định của `full` (0 ms, không nhảy nhãn).
 *  - Nếu có nét phụ đang hiện đi sát hộp chữ của `full`, tự động tính lại phương án tránh nét phụ ở bước `k`.
 */
export function getStepLabelLayout(lesson,stepCount,{fontSize=DEFAULT_SCREEN_FONT_SVG,auxVisible=true,bounds}={}){
 const fs=Math.round(fontSize*2)/2;
 const total=lesson.steps?.length||0;
 const k=clamp(Math.floor(stepCount),0,total);
 const full=getLessonLabelLayout(lesson,{fontSize:fs,bounds});
 if(!auxVisible||k===0)return full;
 let per=cache.get(lesson);
 const ck=`step:${k}:${fs}:1`;
 if(per.has(ck))return per.get(ck);
 // Tiền tính vật cản theo từng bước 1 lần duy nhất cho mỗi cỡ chữ
 const stepKey=`byStep:${fs}`;
 let byStep=per.get(stepKey);
 if(!byStep){
  byStep=(lesson.steps||[]).map(st=>collectStepsGeometry([st],{fontSize:fs,includeAux:true}));
  per.set(stepKey,byStep);
 }
 const activeReqs=[],activeObs=[],seen=new Set();
 let hasAuxNearFull=false;
 const margin=LABEL_CONFIG.safeFactor*fs;
 for(let i=0;i<k;i++){
  for(const rq of byStep[i].requests){
   if(!seen.has(rq.key)){seen.add(rq.key);activeReqs.push({...rq});}
  }
  for(const o of byStep[i].obstacles){
   activeObs.push(o);
   if(!hasAuxNearFull&&o.wt<900&&(o.t==='seg'||o.t==='curve')){
    for(const rq of activeReqs){
     const fl=full.labels.get(rq.key);
     if(!fl||fl.manual)continue;
     const R=fl.rect;
     const hit=o.t==='seg'?segRectDist(o.a,o.b,R)<margin:o.pts.some(q=>Math.hypot(Math.max(R.x-q[0],0,q[0]-(R.x+R.w)),Math.max(R.y-q[1],0,q[1]-(R.y+R.h)))<margin);
     if(hit){hasAuxNearFull=true;break;}
    }
   }
  }
 }
 if(!hasAuxNearFull){per.set(ck,full);return full;}
 const ov=getLabelOverrides(lesson.id);
 for(const rq of activeReqs){
  const o=ov.get(rq.key);
  if(o){rq.override=o;continue;}
  const anchor=full.labels.get(rq.key);
  if(anchor)rq.hint=anchor.dir;
 }
 const plan=planLabels(activeReqs,activeObs,{fontSize:fs,...(bounds?{bounds}:{})});
 const res={...plan,geometry:{requests:activeReqs,obstacles:activeObs}};
 per.set(ck,res);
 return res;
}

/** Kiểm tra độc lập sau bố trí: trả về mọi vi phạm va chạm nét chính, cung, ký hiệu, nhãn khác hoặc vượt khung. */
export function verifyLabelLayout(layout,{tolerance=1.5,includeAux=false,bounds=LABEL_CONFIG.bounds}={}){
 const violations=[];
 const labels=[...layout.labels.values()];
 const rectDist=(a,b)=>Math.hypot(Math.max(b.x-(a.x+a.w),a.x-(b.x+b.w),0),Math.max(b.y-(a.y+a.h),a.y-(b.y+a.h),0));
 for(const l of labels){
  if(l.manual)continue;
  const R=l.rect;
  if(R.x<bounds.x0-.01||R.y<bounds.y0-.01||R.x+R.w>bounds.x1+.01||R.y+R.h>bounds.y1+.01)violations.push({key:l.key,type:'outside'});
  for(const o of layout.geometry.obstacles){
   let d=Infinity;
   if(o.t==='seg'){if(o.wt<900&&!includeAux)continue;d=segRectDist(o.a,o.b,R);}
   else if(o.t==='curve'){
    if(o.wt<900&&!includeAux)continue;
    for(const q of o.pts){d=Math.min(d,Math.hypot(Math.max(R.x-q[0],0,q[0]-(R.x+R.w)),Math.max(R.y-q[1],0,q[1]-(R.y+R.h))));if(d<tolerance)break;}
   }else if(o.t==='rect')d=rectDist(R,o);
   else if(o.t==='pt'){if(o.key===l.key)continue;d=Math.max(0,Math.hypot(Math.max(R.x-o.p[0],0,o.p[0]-(R.x+R.w)),Math.max(R.y-o.p[1],0,o.p[1]-(R.y+R.h)))-o.r);}
   if(d<tolerance)violations.push({key:l.key,type:o.t==='rect'?'mark':o.t==='pt'?'point':o.t,distance:d});
  }
 }
 for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){
  if(labels[i].manual||labels[j].manual)continue;
  if(rectDist(labels[i].rect,labels[j].rect)<tolerance)violations.push({key:labels[i].key,type:'label',other:labels[j].key});
 }
 return violations;
}

export {labelKey};
