/**
 * gridAlign – chuẩn hóa vị trí hình lên nền ô vở khi tải bài (V4.1).
 *
 * Với mỗi bài, tìm MỘT phép tịnh tiến chung (dx, dy), |dx|,|dy| ≤ g/2, sao cho nhiều điểm có tên nhất
 * nằm đúng giao điểm lưới. Phép tịnh tiến là phép dời hình nên MỌI quan hệ hình học (độ dài, góc, song song,
 * vuông góc, giao điểm, trung điểm, tọa độ tương đối của điểm phụ thuộc) được bảo toàn tuyệt đối –
 * không điểm phụ thuộc nào bị làm tròn.
 *
 * Bài chứa biểu đồ (cột/quạt/đường) hoặc gấp giấy dùng tọa độ đại lượng riêng nên không bị tịnh tiến.
 */
import {GRID_MINOR,isOnGrid} from './gridSnap.js';

const isPt=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
const SKIP_TYPES=new Set(['chartAxes','chartBar','pieSector','chartLine','paperFold','coordGrid']);

// Khóa chứa TỌA ĐỘ ĐIỂM trong action/afterTool (vector hướng u, v, along và prevSector KHÔNG nằm trong danh sách)
const ACTION_POINT_KEYS=new Set(['A','B','a','b','at','baselineEnd','center','from','fromOrigin','guidePoint','markPoint','origin','p','pivot','to','toAt','toOrigin','vertex','pencilAt']);
const ACTION_POINT_ARRAYS=new Set(['focusPoints','guide','rulerSpan','points']);
// Khóa hình học KHÔNG phải điểm
const GEOMETRY_NON_POINT=new Set(['vector','depth','along','u','v']);

function tr(p,t){return [p[0]+t[0],p[1]+t[1]];}

function shiftAction(o,t,key=''){
 if(Array.isArray(o)){
  if(ACTION_POINT_ARRAYS.has(key))return o.map(p=>isPt(p)?tr(p,t):shiftAction(p,t,''));
  return o.map(x=>shiftAction(x,t,key));
 }
 if(o&&typeof o==='object'){
  const out={};
  for(const [k,v] of Object.entries(o)){
   if(k==='along'){out[k]=(o.type==='toolMove'&&isPt(v))?tr(v,t):v;continue;}
   if(k==='u'||k==='v'||k==='prevSector'||k==='sheet'){out[k]=v;continue;}
   if(isPt(v)&&ACTION_POINT_KEYS.has(k))out[k]=tr(v,t);
   else if(Array.isArray(v)&&ACTION_POINT_ARRAYS.has(k))out[k]=v.map(p=>isPt(p)?tr(p,t):p);
   else if(v&&typeof v==='object')out[k]=shiftAction(v,t,k);
   else out[k]=v;
  }
  return out;
 }
 return o;
}
function shiftGeometry(o,t,key=''){
 if(isPt(o))return GEOMETRY_NON_POINT.has(key)?o:tr(o,t);
 if(Array.isArray(o))return o.map(x=>shiftGeometry(x,t,key));
 if(o&&typeof o==='object'){const out={};for(const [k,v] of Object.entries(o))out[k]=shiftGeometry(v,t,k);return out;}
 return o;
}

export function lessonHasScalarLayout(lesson){
 return (lesson.steps||[]).some(s=>SKIP_TYPES.has(s.action?.type));
}

/** Điểm có tên, không phải nét phụ → ứng viên dữ kiện tự do. */
export function namedPoints(lesson){
 const seen=new Map();
 for(const s of lesson.steps||[]){
  const a=s.action;
  if(a?.type==='point'&&a.name&&!a.aux&&isPt(a.p))seen.set(`${a.name}|${a.p[0]}|${a.p[1]}`,a.p);
 }
 return [...seen.values()];
}

/** Chọn phép tịnh tiến (bước 0,5; |t| ≤ g/2) làm nhiều điểm nằm trên lưới nhất; hòa thì chọn dịch nhỏ nhất. */
export function chooseGridShift(points,{g=GRID_MINOR,step=.5}={}){
 const cand=[];
 for(let v=-g/2+step;v<=g/2+1e-9;v+=step)cand.push(Math.round(v*1000)/1000);
 const count=t=>points.reduce((n,p)=>n+(isOnGrid(tr(p,t),{g,tol:1e-6})?1:0),0);
 const before=count([0,0]);
 let best={t:[0,0],n:before};
 for(const tx of cand)for(const ty of cand){
  const n=count([tx,ty]);
  if(n>best.n||(n===best.n&&n>before&&Math.abs(tx)+Math.abs(ty)<Math.abs(best.t[0])+Math.abs(best.t[1])))best={t:[tx,ty],n};
 }
 return {shift:best.t,before,after:best.n,total:points.length};
}

/** Trả về bài đã tịnh tiến (đối tượng mới) kèm thông tin kiểm kê `gridAlign`. */
export function alignLessonToGrid(lesson,{g=GRID_MINOR}={}){
 const pts=namedPoints(lesson);
 if(lesson?.lockGrid)return {...lesson,gridAlign:{applied:false,reason:'khoa-toa-do',total:pts.length,before:0,after:0,shift:[0,0]}};
 if(lessonHasScalarLayout(lesson)||!pts.length)return {...lesson,gridAlign:{applied:false,reason:lessonHasScalarLayout(lesson)?'bieu-do/gap-giay':'khong-co-diem',total:pts.length,before:0,after:0,shift:[0,0]}};
 const {shift,before,after,total}=chooseGridShift(pts,{g});
 if(shift[0]===0&&shift[1]===0)return {...lesson,gridAlign:{applied:false,reason:'da-toi-uu',total,before,after,shift}};
 const out={
  ...lesson,
  steps:lesson.steps.map(s=>({...s,action:shiftAction(s.action,shift),afterTool:s.afterTool?shiftAction(s.afterTool,shift):s.afterTool})),
  geometry:lesson.geometry?shiftGeometry(lesson.geometry,shift):lesson.geometry,
  gridAlign:{applied:true,total,before,after,shift}
 };
 return out;
}

export function alignLessonWithVariants(lesson,opts={}){
 const out=alignLessonToGrid(lesson,opts);
 if(Array.isArray(lesson.variants)&&lesson.variants.length){
  out.variants=lesson.variants.map(v=>({...v,lesson:v.lesson===lesson?out:alignLessonToGrid(v.lesson,opts)}));
 }
 return out;
}
