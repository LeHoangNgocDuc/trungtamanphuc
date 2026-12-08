import {dist,pointSegmentDistance,lerp} from '../core/geometry.js';
import {snapToGrid} from '../core/gridSnap.js';
const clone=x=>structuredClone(x);
export class DrawingHistory{
 constructor(shapes=[]){this.present=clone(shapes);this.past=[];this.future=[];}
 commit(shapes){if(JSON.stringify(shapes)===JSON.stringify(this.present))return;this.past.push(clone(this.present));if(this.past.length>50)this.past.shift();this.present=clone(shapes);this.future=[];}
 undo(){if(!this.past.length)return;this.future.push(this.present);this.present=this.past.pop();}
 redo(){if(!this.future.length)return;this.past.push(this.present);this.present=this.future.pop();}
 replace(shapes){this.present=clone(shapes);this.past=[];this.future=[];}
}
export function hitTest(shapes,p,tolerance=12){for(let i=shapes.length-1;i>=0;i--){const s=shapes[i];if(s.k==='point'&&dist(p,s.p)<tolerance)return i;if(s.k==='line'&&pointSegmentDistance(p,s.a,s.b)<tolerance)return i;if(s.k==='arc'&&Math.abs(dist(p,s.c)-s.r)<tolerance)return i;if(s.k==='free'&&s.pts.some((q,j)=>j&&pointSegmentDistance(p,s.pts[j-1],q)<tolerance))return i;}return -1;}
export function translateShape(s,delta){const add=p=>[p[0]+delta[0],p[1]+delta[1]];const o=clone(s);if(o.k==='point')o.p=add(o.p);if(o.k==='line'){o.a=add(o.a);o.b=add(o.b);}if(o.k==='arc')o.c=add(o.c);if(o.k==='free')o.pts=o.pts.map(add);return o;}
export function snapPoint(p,shapes,grid=false,spacing=20){const candidates=shapes.flatMap(s=>s.k==='point'?[s.p]:s.k==='line'?[s.a,s.b]:s.k==='arc'?[s.c]:[]);let best=null,d=13;for(const q of candidates){const dd=dist(p,q);if(dd<d){best=q;d=dd;}}return best?[...best]:grid?snapToGrid(p,{g:spacing}):p;}
export function denseSegment(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/4));return Array.from({length:n},(_,i)=>lerp(a,b,(i+1)/n));}
export function eraseAt(shapes,p,radius=16){const out=[];for(const s of shapes){if(s.k==='free'){let part=[];const flush=()=>{if(part.length>1)out.push({...s,pts:part});part=[];};for(const q of s.pts){if(dist(q,p)<=radius)flush();else part.push(q);}flush();}else if(hitTest([s],p,radius)<0)out.push(s);}return out;}
