import {dist,lerp,angle,polar,projectToLine,EPS} from '../core/geometry.js';
const uid=(shapes,prefix='P')=>{const occupied=new Set(shapes.filter(s=>s.k==='point').map(s=>s.name));let n=0;while(occupied.has(n===0?prefix:`${prefix}${n+1}`))n++;return n===0?prefix:`${prefix}${n+1}`;};
const unit=v=>{const d=Math.hypot(v[0],v[1]);if(d<EPS)throw new Error('Hai điểm phải phân biệt.');return[v[0]/d,v[1]/d];};
const plus=(a,v,scale=1)=>[a[0]+v[0]*scale,a[1]+v[1]*scale];
const newPoint=(shapes,p,name=uid(shapes,'M'))=>({k:'point',p:[...p],name,dx:10,dy:-12,id:`p-${Date.now().toString(36)}-${Math.round(Math.random()*1e9).toString(36)}`});
export function requiredPicks(tool){return ({midpoint:2,perp:2,parallel:2,bisector:2,anglebisector:3,anglemark:3})[tool]||0;}
export function pickMatches(tool,index,shapes,current=[]){if(index<0)return false;const s=shapes[index];if(tool==='perp'||tool==='parallel')return current.length===0?s.k==='point':s.k==='line';return s.k==='point';}
/** Pure geometry: all coordinates derive from selected entities, never arbitrary mouse offsets. */
export function construct(tool,picks,shapes){
 const selected=picks.map(i=>shapes[i]);if(selected.some(x=>!x))throw new Error('Đối tượng đã chọn không còn trên bảng.');
 if(tool==='midpoint'||tool==='bisector'){
  const [a,b]=selected;if(a.k!=='point'||b.k!=='point'||dist(a.p,b.p)<2)throw new Error('Chọn hai điểm phân biệt.');
  const mid=lerp(a.p,b.p,.5),out=[];
  if(tool==='bisector'){
   const v=unit([b.p[0]-a.p[0],b.p[1]-a.p[1]]),perp=[-v[1],v[0]],len=dist(a.p,b.p),r=len*.7;
   const h=Math.sqrt(r*r-len*len/4),P=plus(mid,perp,h),Q=plus(mid,perp,-h);
   out.push({k:'arc',c:a.p,r,a:angle(a.p,P)-.35,b:angle(a.p,Q)+.35,aux:true},{k:'arc',c:b.p,r,a:angle(b.p,Q)-.35,b:angle(b.p,P)+.35,aux:true});
   out.push({k:'line',a:plus(mid,perp,-225),b:plus(mid,perp,225),result:true});
   out.push({k:'right',p:mid,u:v,v:perp});
  }
  const p=newPoint(shapes,mid,uid(shapes,'M'));out.push(p);
  out.push({k:'ticks',a:a.p,b:mid},{k:'ticks',a:mid,b:b.p});return out;
 }
 if(tool==='perp'||tool==='parallel'){
  const [pt,l]=selected;if(pt.k!=='point'||l.k!=='line')throw new Error('Chọn một điểm rồi chọn một đoạn hoặc đường thẳng.');
  const u=unit([l.b[0]-l.a[0],l.b[1]-l.a[1]]),v=[-u[1],u[0]],foot=projectToLine(pt.p,l.a,l.b);
  if(tool==='parallel')return [{k:'line',a:plus(pt.p,u,-230),b:plus(pt.p,u,230),result:true}];
  const offset=dist(pt.p,foot),a=offset<2?plus(pt.p,v,-195):pt.p,b=offset<2?plus(pt.p,v,195):foot;
  return [{k:'line',a,b,result:true},{k:'right',p:foot,u,v}];
 }
 if(tool==='anglemark'){const [A,B,C]=selected;return[{k:'anglemark',p:B.p,r:35,a:angle(B.p,A.p),b:angle(B.p,C.p),count:1}];}
 if(tool==='anglebisector'){
  const [A,B,C]=selected;if(selected.some(x=>x.k!=='point'))throw new Error('Chọn lần lượt ba điểm A, B, C.');
  const u=unit([A.p[0]-B.p[0],A.p[1]-B.p[1]]),v=unit([C.p[0]-B.p[0],C.p[1]-B.p[1]]),dir=unit([u[0]+v[0],u[1]+v[1]]),r=90;
  return [{k:'arc',c:B.p,r,a:angle(B.p,A.p),b:angle(B.p,C.p),aux:true},{k:'line',a:[...B.p],b:plus(B.p,dir,220),result:true},{k:'anglemark',p:B.p,r:43,a:angle(B.p,A.p),b:angle(B.p,B.p.map((n,i)=>n+dir[i]))},{k:'anglemark',p:B.p,r:48,a:angle(B.p,B.p.map((n,i)=>n+dir[i])),b:angle(B.p,C.p)}];
 }
 throw new Error('Chưa hỗ trợ phép dựng này.');
}
/** Anchor references allow lines to follow points when a vertex is dragged. */
export function resolveAnchors(shapes){const points=new Map(shapes.filter(s=>s.k==='point'&&s.id).map(s=>[s.id,s.p]));return shapes.map(s=>{
 if(s.k==='line'&&(s.refA||s.refB))return{...s,a:points.get(s.refA)||s.a,b:points.get(s.refB)||s.b};
 return s;
});}
