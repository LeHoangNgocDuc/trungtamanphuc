import {DrawingHistory,hitTest,translateShape,snapPoint,denseSegment,eraseAt} from './model.js';
import {construct,requiredPicks,pickMatches,resolveAnchors} from './constructions.js';
import {renderBoard} from '../render/scene.js';
import {pencil,compass,ruler,eraser,setSquare} from '../instruments/index.js';
import {clamp,dist,angle,TAU,polar,lerp} from '../core/geometry.js';
import {clientToSvg} from '../core/gridSnap.js';
const quickNames={midpoint:'trung điểm',bisector:'đường trung trực',perp:'đường vuông góc',parallel:'đường song song',anglebisector:'tia phân giác',anglemark:'ký hiệu góc'};
export class FreeBoard{
 constructor(svg,{onChange=()=>{},onHint=()=>{}}={}){
  this.svg=svg;this.onChange=onChange;this.onHint=onHint;this.history=new DrawingHistory();
  this.tool='point';this.grid='dots';this.showAux=false;this.snap=true;this.lineLength=6;this.useFixedLength=false;this.enabled=false;
  this.anchor=null;this.gesture=null;this.hover=null;this.picks=[];this.anim=null;this.quickAnim=null;this.frame=null;this.lastTap=null;this.counter=0;
  svg.addEventListener('pointerdown',e=>this.down(e));svg.addEventListener('pointermove',e=>this.move(e));
  svg.addEventListener('pointerup',e=>this.up(e));svg.addEventListener('pointercancel',()=>this.cancel());
  svg.addEventListener('lostpointercapture',()=>{if(this.gesture)this.cancel()});
  svg.addEventListener('dblclick',e=>{if(this.enabled)this.renameAt(e)});
 }
 get shapes(){return this.history.present;}
 get resolved(){return resolveAnchors(this.shapes);}
 setTool(tool){this.cancel();this.tool=tool;this.render();if(quickNames[tool])this.onHint(`Dựng ${quickNames[tool]}: chọn ${tool==='perp'||tool==='parallel'?'một điểm rồi một đoạn thẳng':tool==='anglebisector'?'ba điểm A, B, C':'hai điểm phân biệt'}.`);}
 pos(e){
  if(this.svg?.getScreenCTM&&typeof DOMPoint!=='undefined'){
   const matrix=this.svg.getScreenCTM();if(!matrix)return[0,0];
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
   return[clamp(p.x,30,930),clamp(p.y,70,620)];
  }
  const [x,y]=clientToSvg(this.svg,e.clientX,e.clientY);
  return[clamp(x,30,930),clamp(y,70,620)];
 }
 target(e){const p=this.pos(e);return ['point','line','circle'].includes(this.tool)?snapPoint(p,this.resolved,this.snap,this.grid==='notebook'?10:20):p;}
 newId(){return `point-${++this.counter}-${Date.now().toString(36)}`;}
 nearestPoint(p,tolerance=13){return this.shapes.find(s=>s.k==='point'&&dist(s.p,p)<tolerance)||null;}
 commit(shapes){if(shapes.length>200||shapes.reduce((n,s)=>n+(s.pts?.length||0),0)>16000){this.onHint('Bảng đã đạt giới hạn 200 đối tượng hoặc 16.000 điểm nét chì. Hãy lưu bài và tạo bảng mới.');return;}this.history.commit(shapes);this.onChange();}
 stopAnimation(){if(this.frame!==null){cancelAnimationFrame(this.frame);this.frame=null;}this.anim=null;this.quickAnim=null;}
 animateQuick(tool,start,created,reference){
  this.stopAnimation();if(matchMedia('(prefers-reduced-motion: reduce)').matches||!created.length)return;
  this.quickAnim={tool,start,created,reference,progress:0,time:null};const tick=t=>{const a=this.quickAnim;if(!a)return;if(a.time===null)a.time=t;a.progress=Math.min(1,(t-a.time)/(Math.max(1,created.length)*480));this.render();if(a.progress<1)this.frame=requestAnimationFrame(tick);else{this.quickAnim=null;this.frame=null;this.render();}};
  this.frame=requestAnimationFrame(tick);
 }
 animateCircle(c,r){this.stopAnimation();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  this.anim={c,r,progress:0,start:null};const tick=t=>{if(!this.anim)return;const a=this.anim;if(a.start===null)a.start=t;a.progress=Math.min(1,(t-a.start)/1900);this.render();if(a.progress<1)this.frame=requestAnimationFrame(tick);else{this.anim=null;this.quickAnim=null;this.frame=null;this.render();}};this.frame=requestAnimationFrame(tick);
 }
 down(e){if(!this.enabled||e.button!==0)return;e.preventDefault();const p=this.target(e);this.hover=p;const raw=this.pos(e);
  if(requiredPicks(this.tool)){
   const idx=hitTest(this.resolved,raw,15);
   if(!pickMatches(this.tool,idx,this.resolved,this.picks)){this.onHint(this.tool==='perp'||this.tool==='parallel'?'Hãy chọn điểm trước, sau đó nhấn vào đoạn thẳng.':'Hãy nhấn chính xác vào các điểm đã tạo.');return;}
   if(this.picks.includes(idx)){this.onHint('Điểm hoặc đối tượng này đã chọn. Hãy chọn đối tượng khác.');return;}
   this.picks.push(idx);if(this.picks.length>=requiredPicks(this.tool)){
    try{const additional=construct(this.tool,this.picks,this.resolved),start=this.shapes.length,reference=this.resolved[this.picks[1]];this.commit([...this.shapes,...additional]);if(this.shapes.length>start)this.animateQuick(this.tool,start,additional,reference);this.onHint(`Đã dựng ${quickNames[this.tool]}. Chọn các đối tượng khác để tiếp tục.`);}catch(err){this.onHint(err.message);}this.picks=[];
   }else this.onHint(`Đã chọn ${this.picks.length}/${requiredPicks(this.tool)}. Chọn tiếp đối tượng.`);this.render();return;
  }
  if(this.tool==='mark'){
   const index=hitTest(this.resolved,raw,13);const s=this.resolved[index];if(s?.k==='line'){
    const old=this.shapes.filter(x=>x.k==='ticks'&&x.markerFor===index);const count=old.length?Math.min(3,(old[0].count||1)+1):1;
    this.commit([...this.shapes.filter(x=>!(x.k==='ticks'&&x.markerFor===index)),{k:'ticks',a:s.a,b:s.b,count,markerFor:index}]);this.onHint(`Đã gắn ${count} gạch lên đoạn thẳng.`);
   }else if(s?.k==='point'){this.commit([...this.shapes,{k:'right',p:s.p,u:[1,0],v:[0,-1]}]);this.onHint('Đã gắn ký hiệu góc vuông.');}else this.onHint('Chọn đoạn thẳng để gắn gạch bằng nhau, hoặc một điểm để đánh dấu vuông.');this.render();return;
  }
  if(this.tool==='point'){
   const near=this.nearestPoint(raw);
   if(near){const now=Date.now();if(this.lastTap?.id===near.id&&now-this.lastTap.time<380)this.renameAt(e);this.lastTap={id:near.id,time:now};return;}
   const existing=new Set(this.shapes.filter(s=>s.k==='point').map(s=>s.name));let i=0;while(existing.has(i<26?String.fromCharCode(65+i):'P'+(i+1)))i++;
   this.commit([...this.shapes,{k:'point',id:this.newId(),p,name:i<26?String.fromCharCode(65+i):'P'+(i+1),dx:10,dy:-12}]);this.render();return;
  }
  if(['line','circle'].includes(this.tool)){
   if(!this.anchor){this.anchor={p,ref:this.nearestPoint(p)?.id||null};this.onHint(this.tool==='line'?'Chọn hướng/khoảng cách đến điểm thứ hai để kẻ đoạn.':'Chọn vị trí chân bút chì để xác định bán kính.');}
   else if(dist(p,this.anchor.p)>=2){const a=this.anchor.p;let b=p;
    if(this.tool==='line'){
     if(this.useFixedLength){const theta=angle(a,p);b=polar(a,this.lineLength*50,theta);}
     const shape={k:'line',a,b,refA:this.anchor.ref||undefined,refB:!this.useFixedLength?this.nearestPoint(p)?.id||undefined:undefined};
     this.commit([...this.shapes,shape,...(this.useFixedLength?[{k:'label',p:lerp(a,b,.5).map((x,i)=>x+(i===1?-16:0)),text:`${this.lineLength} cm`}]:[])]);
    }else{const r=Math.min(400,dist(a,b));this.commit([...this.shapes,{k:'arc',c:a,r,a:0,b:TAU}]);this.animateCircle(a,r);}
    this.anchor=null;this.onHint(this.tool==='line'?'Đã kẻ đoạn thẳng. Chọn điểm đầu của đoạn mới.':'Đã vẽ đường tròn. Có thể chọn tâm mới.');
   }this.render();return;
  }
  let index=hitTest(this.resolved,p);let movingLabel=false;if(this.tool==='select'&&index<0){index=this.shapes.findIndex(s=>s.k==='point'&&Math.abs(p[0]-(s.p[0]+(s.dx??10)))<17&&Math.abs(p[1]-(s.p[1]+(s.dy??-12)-7))<18);movingLabel=index>=0;}if(this.tool==='select'&&index<0)return;
  this.gesture={start:p,last:p,index,source:structuredClone(this.shapes),working:structuredClone(this.shapes),pts:[p],pointer:e.pointerId,movingLabel};this.svg.setPointerCapture(e.pointerId);
  if(this.tool==='eraser')this.gesture.working=eraseAt(this.shapes,p);this.render();
 }
 move(e){if(!this.enabled)return;const p=this.target(e);this.hover=p;const g=this.gesture;
  if(g){if(this.tool==='pencil')g.pts.push(...denseSegment(g.last,p));if(this.tool==='eraser')for(const q of denseSegment(g.last,p))g.working=eraseAt(g.working,q);
   if(this.tool==='select'&&g.index>=0){g.working=[...g.source];g.working[g.index]=g.movingLabel?{...g.source[g.index],dx:(g.source[g.index].dx??10)+p[0]-g.start[0],dy:(g.source[g.index].dy??-12)+p[1]-g.start[1]}:translateShape(g.source[g.index],[p[0]-g.start[0],p[1]-g.start[1]]);}g.last=p;}
  this.render();
 }
 up(e){if(!this.enabled||!this.gesture)return;this.move(e);const g=this.gesture;this.gesture=null;if(this.tool==='pencil'){if(g.pts.length>1)this.commit([...g.source,{k:'free',pts:g.pts}]);}else this.commit(g.working);if(this.svg.hasPointerCapture(e.pointerId))this.svg.releasePointerCapture(e.pointerId);this.render();}
 renameAt(e){const p=this.pos(e);let i=hitTest(this.resolved,p,17);if(i<0)i=this.shapes.findIndex(s=>s.k==='point'&&Math.abs(p[0]-(s.p[0]+(s.dx??10)))<22&&Math.abs(p[1]-(s.p[1]+(s.dy??-12)-7))<21);const s=this.shapes[i];if(s?.k!=='point')return;
  const field=document.createElement('input');field.value=s.name;field.maxLength=20;field.className='point-rename';field.setAttribute('aria-label','Đổi tên điểm');field.style.position='fixed';field.style.left=`${e.clientX+12}px`;field.style.top=`${e.clientY-18}px`;field.style.zIndex='100';field.style.width='85px';document.body.appendChild(field);field.select();
  let closed=false;const finish=save=>{if(closed)return;closed=true;const value=field.value.trim();field.remove();if(!save)return;
   if(!/^[\p{L}][\p{L}\p{N}'′₁₂₃₄₅₆₇₈₉₀-]{0,19}$/u.test(value)){this.onHint('Tên điểm chỉ gồm chữ cái, chữ số hoặc dấu phẩy trên.');return;}
   if(this.shapes.some((x,j)=>j!==i&&x.k==='point'&&x.name===value)){this.onHint('Tên điểm đã được sử dụng.');return;}
   const out=structuredClone(this.shapes);out[i].name=value;this.commit(out);this.render();this.onHint(`Đã đổi tên điểm ${s.name} thành ${value}.`);};
  field.addEventListener('keydown',ev=>{if(ev.key==='Enter')finish(true);if(ev.key==='Escape')finish(false);});field.addEventListener('blur',()=>finish(true));
 }
 cancel(){const g=this.gesture;this.gesture=null;this.anchor=null;this.picks=[];this.stopAnimation();if(g&&this.svg.hasPointerCapture(g.pointer))this.svg.releasePointerCapture(g.pointer);this.render();}
 undo(){this.cancel();this.history.undo();this.render();this.onChange();}
 redo(){this.cancel();this.history.redo();this.render();this.onChange();}
 replace(shapes){this.cancel();this.counter=shapes.length;this.history.replace(shapes);this.render();this.onChange();}
 render(){if(!this.enabled)return;let shapes=this.gesture?.working||this.shapes,tool='';const p=this.hover;
  if(this.gesture&&this.tool==='pencil')shapes=[...shapes,{k:'free',pts:this.gesture.pts}];
  if(p&&this.tool==='pencil')tool=pencil(p,-45,.85);
  if(p&&this.tool==='eraser')tool=eraser(p);
  if(this.anchor&&p){const a=this.anchor.p;
   if(this.tool==='line'){const b=this.useFixedLength?polar(a,this.lineLength*50,angle(a,p)):p;tool=ruler(a,b)+pencil(b,-45,.85);shapes=[...shapes,{k:'line',a,b,aux:true}];}
   else{const r=Math.max(1,Math.min(400,dist(a,p)));tool=compass(a,r,angle(a,p));shapes=[...shapes,{k:'arc',c:a,r,a:0,b:TAU,aux:true}];}
  }
  if(this.quickAnim){
   const {created,start,progress,tool:kind,reference}=this.quickAnim;
   const x=progress*created.length,index=Math.min(created.length-1,Math.floor(x)),fraction=x-index;
   shapes=[...shapes.slice(0,start),...created.slice(0,index)];
   const s=created[index];if(s){let part=s;if(s.k==='line')part={...s,b:lerp(s.a,s.b,fraction)};if(s.k==='arc')part={...s,b:s.a+(s.b-s.a)*fraction};shapes.push({...part,aux:false});
    if(s.k==='arc')tool=compass(s.c,s.r,s.a+(s.b-s.a)*fraction);
    if(s.k==='line')tool=(['perp','parallel'].includes(kind)&&reference?.k==='line'?setSquare(reference.a,reference.b):ruler(s.a,s.b))+pencil(lerp(s.a,s.b,fraction),-45,.85);
   }
  }
  if(this.anim){const {c,r,progress}=this.anim;shapes=shapes.filter((s,i)=>!(i===shapes.length-1&&s.k==='arc'&&dist(s.c,c)<.01&&Math.abs(s.r-r)<.01));shapes=[...shapes,{k:'arc',c,r,a:0,b:TAU*progress,result:true}];tool=compass(c,r,TAU*progress);}
  for(const index of this.picks){const s=shapes[index];const q=s?.p||s?.a;if(q)tool+=`<circle cx="${q[0]}" cy="${q[1]}" r="13" fill="none" stroke="#e29b29" stroke-width="3"/>`;}
  this.svg.innerHTML='<title>Bảng vẽ tự do</title>'+renderBoard(resolveAnchors(shapes),{grid:this.grid,tool,showAux:this.showAux||!!this.quickAnim});
 }
}
