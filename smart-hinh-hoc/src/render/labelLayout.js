/**
 * labelLayout – bộ máy tự bố trí tên điểm (V4.1).
 *
 * Mỗi điểm hình học gồm HAI thành phần độc lập:
 *   1. điểm toán học P(x, y) – tọa độ chính xác, không bao giờ bị dịch;
 *   2. nhãn tên (A, B, M…) – hộp chữ được đặt lệch khỏi P theo 16 hướng × nhiều bán kính.
 *
 * Mô-đun thuần (không dùng DOM) nên chạy được trong Node để kiểm thử.
 * Va chạm được xét trên HÌNH DẠNG THỰC của nét (đoạn thẳng, cung/đường tròn lấy mẫu theo đường cong),
 * không dùng bounding box của cung tròn.
 *
 * Kết quả được tính MỘT LẦN cho mỗi bài (theo toàn bộ nét của bài) và lưu cache,
 * nên vị trí nhãn ổn định, tái lập được khi tua bước / xem lại / dựng lại.
 */
import {dist,pointSegmentDistance,TAU} from '../core/geometry.js';

export const LABEL_CONFIG={
 fontSize:23,
 pointRadius:6,
 gapFactor:.28,       // khoảng cách từ mép điểm tới hộp chữ = gapFactor × cỡ chữ
 safeFactor:.22,      // vùng an toàn quanh nét = safeFactor × cỡ chữ
 directions:16,
 radial:[0,.35,.75,1.2,1.8], // bước tăng bán kính (× cỡ chữ) khi mật độ nhãn cao
 bounds:{x0:6,y0:6,x1:954,y1:644},
 leaderFrom:.7        // từ bước bán kính này trở đi vẽ đường dẫn chú thích nhỏ
};

const W_MAIN=1000,W_AUX=450,W_POINT=900,W_LABEL=1200,W_MARK=700,W_CARD=800,W_OUT=5000;

export const labelKey=(name,p)=>`${name}|${p[0].toFixed(1)}|${p[1].toFixed(1)}`;

/** Ước lượng kích thước hộp chữ (Georgia nghiêng đậm). Có thể thay bằng getBBox() khi chạy trong trình duyệt. */
export function measureLabel(text,fontSize=LABEL_CONFIG.fontSize){
 let w=0;
 for(const ch of String(text)){
  if(/[A-ZĐ]/.test(ch))w+=.74;
  else if(/[0-9]/.test(ch))w+=.58;
  else if(/[′'’]/.test(ch))w+=.28;
  else if(/[(),;:.]/.test(ch))w+=.34;
  else if(ch===' ')w+=.28;
  else if(/[mwMW]/.test(ch))w+=.86;
  else w+=.56;
 }
 return {w:Math.max(fontSize*.72,w*fontSize),h:fontSize*.92};
}

/* ---------- hình học va chạm ---------- */
const rectOf=(cx,cy,w,h)=>({x:cx-w/2,y:cy-h/2,w,h});
function pointRectDist(px,py,r){
 const dx=Math.max(r.x-px,0,px-(r.x+r.w)),dy=Math.max(r.y-py,0,py-(r.y+r.h));
 return Math.hypot(dx,dy);
}
function segIntersectsRect(a,b,r){
 let t0=0,t1=1;
 const dx=b[0]-a[0],dy=b[1]-a[1];
 const clip=(p,q)=>{
  if(Math.abs(p)<1e-12)return q>=0;
  const t=q/p;
  if(p<0){if(t>t1)return false;if(t>t0)t0=t;}
  else{if(t<t0)return false;if(t<t1)t1=t;}
  return true;
 };
 return clip(-dx,a[0]-r.x)&&clip(dx,r.x+r.w-a[0])&&clip(-dy,a[1]-r.y)&&clip(dy,r.y+r.h-a[1]);
}
export function segRectDist(a,b,r){
 if(segIntersectsRect(a,b,r))return 0;
 let d=Math.min(pointRectDist(a[0],a[1],r),pointRectDist(b[0],b[1],r));
 for(const c of [[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]])d=Math.min(d,pointSegmentDistance(c,a,b));
 return d;
}
function rectRectDist(a,b){
 const dx=Math.max(b.x-(a.x+a.w),a.x-(b.x+b.w),0),dy=Math.max(b.y-(a.y+a.h),a.y-(b.y+b.h),0);
 return Math.hypot(dx,dy);
}
/** Lấy mẫu đường cong thực của cung/đường tròn (không dùng bounding box). */
export function sampleArc(c,r,start,end,step=5){
 const n=Math.max(8,Math.min(480,Math.ceil(Math.abs(end-start)*r/step)));
 return Array.from({length:n+1},(_,i)=>{const t=start+(end-start)*i/n;return [c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)];});
}

/* ---------- obstacles ---------- */
export const seg=(a,b,aux=false)=>({t:'seg',a,b,wt:aux?W_AUX:W_MAIN});
export const curve=(pts,aux=false)=>({t:'curve',pts,wt:aux?W_AUX:W_MAIN});
export const arcObstacle=(c,r,start,end,aux=false)=>curve(sampleArc(c,r,start,end),aux);
export const circleObstacle=(c,r,aux=false)=>curve(sampleArc(c,r,-Math.PI/2,-Math.PI/2+TAU),aux);
export const markRect=(x,y,w,h,wt=W_MARK)=>({t:'rect',x,y,w,h,wt});
export const pointObstacle=(p,key='',r=LABEL_CONFIG.pointRadius)=>({t:'pt',p,r,wt:W_POINT,key});
export const cardRect=(x,y,w,h)=>markRect(x,y,w,h,W_CARD);

function penaltyOf(R,obstacles,margin,ownKey){
 let pen=0,hits=0;
 for(const o of obstacles){
  let d;
  if(o.t==='seg')d=segRectDist(o.a,o.b,R);
  else if(o.t==='curve'){d=Infinity;for(const q of o.pts){const dd=pointRectDist(q[0],q[1],R);if(dd<d){d=dd;if(d<=0)break;}}}
  else if(o.t==='rect'||o.t==='label')d=rectRectDist(R,o);
  else if(o.t==='pt'){if(o.key===ownKey)continue;d=Math.max(0,pointRectDist(o.p[0],o.p[1],R)-o.r);}
  else continue;
  if(d<margin){pen+=o.wt*(1+(margin-d)/margin);hits++;}
 }
 return {pen,hits};
}
function outsidePenalty(R,b){
 const ox=Math.max(b.x0-R.x,0,R.x+R.w-b.x1),oy=Math.max(b.y0-R.y,0,R.y+R.h-b.y1);
 return ox+oy>0?W_OUT+10*(ox+oy):0;
}
const angDiff=(a,b)=>Math.abs(((a-b+Math.PI)%TAU+TAU)%TAU-Math.PI);

/**
 * Bố trí nhãn.
 * @param {{key:string,p:number[],text:string,hint?:number|null,override?:{ox:number,oy:number}|null}[]} requests
 * @param {object[]} obstacles
 * @returns {{labels:Map<string,object>,problems:object[],fontSize:number}}
 */
export function planLabels(requests,obstacles=[],opts={}){
 const cfg={...LABEL_CONFIG,...opts};
 const fs=cfg.fontSize,margin=cfg.safeFactor*fs,gap=cfg.gapFactor*fs,pr=cfg.pointRadius;
 const b=cfg.bounds;
 const items=requests.map((rq,i)=>({...rq,i,box:measureLabel(rq.text,fs)}));
 // thứ tự: điểm nằm ở nơi đông đúc được xử lý trước (kết quả xác định, không ngẫu nhiên)
 const crowd=it=>obstacles.reduce((s,o)=>{
  if(o.t==='seg')return s+(pointSegmentDistance(it.p,o.a,o.b)<70?1:0);
  if(o.t==='curve')return s+(o.pts.some((q,j)=>j%6===0&&dist(q,it.p)<70)?1:0);
  if(o.t==='pt')return s+(o.key!==it.key&&dist(o.p,it.p)<90?1:0);
  return s;
 },0);
 const order=[...items].sort((a,c)=>crowd(c)-crowd(a)||a.i-c.i);
 const placed=new Map();
 const staticObs=obstacles;
 const placedRects=()=>[...placed.values()].map(v=>({t:'label',x:v.rect.x,y:v.rect.y,w:v.rect.w,h:v.rect.h,wt:W_LABEL,key:v.key}));

 const candidatesFor=it=>{
  const out=[];
  const N=cfg.directions;
  for(let k=0;k<N;k++){
   const th=-Math.PI/2+k*TAU/N,c=Math.cos(th),s=Math.sin(th);
   const ext=Math.abs(c)*it.box.w/2+Math.abs(s)*it.box.h/2;
   cfg.radial.forEach((rs,ri)=>{
    const d=pr+gap+ext+rs*fs;
    out.push({th,k,ri,extra:rs*fs,cx:it.p[0]+c*d,cy:it.p[1]+s*d});
   });
  }
  return out;
 };
 const choose=it=>{
  if(it.override){
   const cx=it.p[0]+it.override.ox,cy=it.p[1]+it.override.oy;
   return {cx,cy,th:Math.atan2(it.override.oy,it.override.ox),ri:0,extra:0,pen:0,hits:0,manual:true};
  }
  const others=[...staticObs,...placedRects().filter(r=>r.key!==it.key)];
  let best=null;
  for(const cd of candidatesFor(it)){
   const R=rectOf(cd.cx,cd.cy,it.box.w,it.box.h);
   const {pen,hits}=penaltyOf(R,others,margin,it.key);
   const out=outsidePenalty(R,b);
   const hintCost=it.hint==null?.8*angDiff(cd.th,-Math.PI/4):2.5*angDiff(cd.th,it.hint);
   const score=pen+out+cd.extra*1.1+hintCost+cd.k*.01;
   if(!best||score<best.score-1e-9)best={...cd,pen:pen+out,hits:hits+(out?1:0),score};
  }
  return best;
 };
 const store=(it,ch)=>{
  const rect=rectOf(ch.cx,ch.cy,it.box.w,it.box.h);
  placed.set(it.key,{key:it.key,cx:ch.cx,cy:ch.cy,w:it.box.w,h:it.box.h,rect,dir:ch.th,penalty:ch.pen,collided:ch.pen>=W_AUX*.9,
   leader:ch.extra>=cfg.leaderFrom*fs,manual:Boolean(ch.manual),fontSize:fs,text:it.text});
 };
 for(const it of order)store(it,choose(it));
 // vòng tinh chỉnh: đặt lại từng nhãn khi đã biết vị trí các nhãn khác
 for(let pass=0;pass<2;pass++)for(const it of order){placed.delete(it.key);store(it,choose(it));}
 const problems=[...placed.values()].filter(v=>v.collided).map(v=>({key:v.key,text:v.text,penalty:v.penalty}));
 return {labels:placed,problems,fontSize:fs};
}

/* ---------- ghi đè thủ công (giáo viên kéo nhãn) ---------- */
const overrides=new Map();
export function setLabelOverride(scope,key,ox,oy){
 if(!overrides.has(scope))overrides.set(scope,new Map());
 overrides.get(scope).set(key,{ox,oy});
}
export function clearLabelOverride(scope,key=null){
 if(!overrides.has(scope))return;
 if(key==null)overrides.delete(scope);else overrides.get(scope).delete(key);
}
export const getLabelOverrides=scope=>overrides.get(scope)||new Map();

/* ---------- bố trí cho bảng/shape (bảng vẽ tự do & cảnh cũ) ---------- */
export function layoutFromShapes(shapes,opts={}){
 const obstacles=[],requests=[];
 for(const s of shapes){
  const aux=Boolean(s.aux);
  if(s.k==='line')obstacles.push(seg(s.a,s.b,aux));
  else if(s.k==='arc'){
   const a0=s.a0??s.start??0,a1=s.a1??s.end??TAU;
   obstacles.push(arcObstacle(s.c,s.r,a0,a1<a0?a1+TAU:a1,aux));
  }else if(s.k==='free'&&Array.isArray(s.pts))for(let j=1;j<s.pts.length;j++)obstacles.push(seg(s.pts[j-1],s.pts[j],aux));
  else if(s.k==='point'){
   obstacles.push(pointObstacle(s.p,s.name?labelKey(s.name,s.p):''));
   if(s.name)requests.push({key:labelKey(s.name,s.p),p:s.p,text:s.name,hint:null,override:null});
  }
 }
 return planLabels(requests,obstacles,opts);
}
