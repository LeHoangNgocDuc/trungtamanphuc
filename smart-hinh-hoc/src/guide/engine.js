import {defs,ruler,compass,setSquare,protractor,pencil} from '../instruments/index.js';
import {compassPose} from '../instruments/compass.js';
import {dist,lerp,mix,polar,angle,clamp,easeInOutCubic,easeOutQuad,shortestAngleLerp,escapeXml,TAU,SVG_UNITS_PER_CM,rulerMarkPoint} from '../core/geometry.js';
import {computeEffectiveLabelFont,getStepLabelLayout,labelKey} from './labelPlan.js';

/* Bố trí nhãn tự động từng bước (V4.1): không dùng hộp nền trắng che nét, tự trượt mượt khi thêm nét mới. */
let ACTIVE_LAYOUT_PREV=null,ACTIVE_LAYOUT_NEXT=null,ACTIVE_LAYOUT_BLEND=1;
function textAt(cx,cy,text,fs=20.5,key=''){
  const content=escapeXml(text),x=Number(cx.toFixed(2)),y=Number((cy+fs*.34).toFixed(2));
  const dataKey=key?` data-label-key="${escapeXml(key)}"`:'';
  const at=`x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="${fs}" font-style="italic" font-weight="700" class="point-name"${dataKey}`;
  return `<text ${at} fill="none" stroke="#fff" stroke-opacity=".82" stroke-width="2.4" stroke-linejoin="round">${content}</text><text ${at} fill="#1d4352" stroke="none">${content}</text>`;
}
/** Tên điểm: tách khỏi tọa độ điểm; vị trí do labelLayout quyết định (ổn định, không che nét). */
function pointLabel(p,name,dx,dy){
  if(!name)return '';
  const key=labelKey(name,p);
  const next=ACTIVE_LAYOUT_NEXT?.labels.get(key);
  const prev=ACTIVE_LAYOUT_PREV?.labels.get(key);
  const lay=next||prev;
  if(!lay)return textLabel([p[0]+(dx??0),p[1]+(dy??0)],name);
  const cx=(prev&&next)?mix(prev.cx,next.cx,ACTIVE_LAYOUT_BLEND):lay.cx;
  const cy=(prev&&next)?mix(prev.cy,next.cy,ACTIVE_LAYOUT_BLEND):lay.cy;
  let leader='';
  if(lay.leader){
    const hw=lay.w/2,hh=lay.h/2;
    const q=[clamp(p[0],cx-hw,cx+hw),clamp(p[1],cy-hh,cy+hh)];
    const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=[p[0]+(q[0]-p[0])/d*7,p[1]+(q[1]-p[1])/d*7];
    leader=`<path d="${line(s,q)}" stroke="#6a8a99" stroke-width="1" fill="none" data-leader="true"/>`;
  }
  return leader+textAt(cx,cy,name,lay.fontSize,key);
}

const coords=p=>`${Number(p[0].toFixed(3))} ${Number(p[1].toFixed(3))}`;
const line=(a,b)=>`M${coords(a)} L${coords(b)}`;
const stroke=(d,{aux=false,result=false,axis=false,hidden=false,color=null,width=null}={})=>{
 const col=color||(axis?'#c95b2b':hidden?'#456a7d':aux?'#6996a6':result?'#0c7866':'#1e384d');
 const w=width||(axis?2.6:hidden?2.1:aux?1.75:result?4:3.2);
 const dash=axis?'stroke-dasharray="10 5 2 5"':hidden?'stroke-dasharray="8 6"':aux?'stroke-dasharray="6 5"':'';
 return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${dash}/>`;
};

function arcPath(c,r,a,b,t=1){
 const u=clamp(t,0,1);
 const count=Math.max(2,Math.ceil(Math.abs(b-a)*36*Math.max(u,.05)));
 let output='';
 for(let i=0;i<count;i++){
  const theta=a+(b-a)*u*i/(count-1);
  output+=`${i?' L':'M'}${coords(polar(c,r,theta))}`;
 }
 return output;
}

function textLabel(p,text,dy=-20,extraClass=''){
 const content=escapeXml(text);
 const x=Number(p[0].toFixed(3)),y=Number((p[1]+dy).toFixed(3));
 const at=`x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="23" font-style="italic" font-weight="700"${extraClass?` class="${extraClass}"`:''}`;
 return `<text ${at} fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round">${content}</text><text ${at} fill="#1d4352" stroke="none">${content}</text>`;
}

function drawAngleMark(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const uArc=clamp(progress/.78,0,1);
 const uTick=clamp((progress-.78)/.22,0,1);
 const endNow=mix(a.start,a.end,uArc);
 const pStart=polar(a.vertex,a.radius,a.start),pEnd=polar(a.vertex,a.radius,endNow);
 const sweep=endNow>=a.start?1:0,large=Math.abs(endNow-a.start)>Math.PI?1:0;
 const sector=`<path d="M${coords(a.vertex)} L${coords(pStart)} A${a.radius} ${a.radius} 0 ${large} ${sweep} ${coords(pEnd)} Z" fill="#0c7866" fill-opacity="${(.09*uArc).toFixed(3)}"/>`;
 const arc=`<path d="${arcPath(a.vertex,a.radius,a.start,a.end,uArc)}" fill="none" stroke="#0c7866" stroke-width="2.6" stroke-linecap="round"/>`;
 let ticks='';
 if(uTick>0){
  const count=Math.max(1,a.tickCount||1),mid=(a.start+a.end)/2;
  for(let i=0;i<count;i++){
   const theta=mid+(i-(count-1)/2)*.075;
   const t0=polar(a.vertex,a.radius-7,theta),t1=polar(a.vertex,a.radius+7,theta);
   ticks+=`<path d="${line(t0,lerp(t0,t1,uTick))}" fill="none" stroke="#0c7866" stroke-width="2.4" stroke-linecap="round"/>`;
  }
 }
 return `<g data-shape="angle-mark">${sector}${arc}${ticks}</g>`;
}

function drawDimensionCallout(c,u){
 if(!c||u<=0)return '';
 const alpha=clamp(u,0,1),pA=c.a,pB=c.b,offsetY=c.offsetY??-42;
 const theta=angle(pA,pB),nAngle=theta+(offsetY<0?-Math.PI/2:Math.PI/2),dOff=Math.abs(offsetY);
 const qA=polar(pA,dOff,nAngle),qB=polar(pB,dOff,nAngle);
 const extA0=polar(pA,8,nAngle),extA1=polar(pA,dOff+7,nAngle);
 const extB0=polar(pB,8,nAngle),extB1=polar(pB,dOff+7,nAngle);
 const mid=lerp(qA,qB,.5),txt=String(c.text||'');
 const w=Math.max(96,txt.length*9.4+24);
 return `<g opacity="${alpha.toFixed(3)}" data-dimension="callout"><path d="${line(extA0,extA1)} ${line(extB0,extB1)}" stroke="#0c7866" stroke-width="1.6" opacity=".75"/><path d="${line(qA,qB)}" stroke="#0c7866" stroke-width="1.8" stroke-dasharray="4 3" opacity=".8"/><rect x="${(mid[0]-w/2).toFixed(2)}" y="${(mid[1]-14).toFixed(2)}" width="${w.toFixed(2)}" height="28" rx="9" fill="#ffffff" fill-opacity=".96" stroke="#5fb39a" stroke-width="1.5"/><text x="${mid[0].toFixed(2)}" y="${(mid[1]+5).toFixed(2)}" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0b6b59">${escapeXml(txt)}</text></g>`;
}

function drawFinishSummary(a,u){
 const alpha=clamp(u,0,1);
 if(alpha<=0)return '';
 const hlSegs=(a.highlightSegments||[]).map(seg=>`<path d="${line(seg.a,seg.b)}" fill="none" stroke="#10a683" stroke-width="8" stroke-linecap="round" opacity="${(.24*alpha).toFixed(3)}" data-highlight="segment"/>`).join('');
 const hlRight=a.highlightRightAngle?(()=>{
  const ra=a.highlightRightAngle,s=ra.size||18,v=ra.vertex;
  const p1=[v[0]+ra.u[0]*s,v[1]+ra.u[1]*s],p2=[p1[0]+ra.v[0]*s,p1[1]+ra.v[1]*s],p3=[v[0]+ra.v[0]*s,v[1]+ra.v[1]*s];
  return `<polygon points="${coords(v)} ${coords(p1)} ${coords(p2)} ${coords(p3)}" fill="#f59e0b" fill-opacity="${(.22*alpha).toFixed(3)}" stroke="#d97706" stroke-width="2" opacity="${alpha.toFixed(3)}" data-highlight="right-angle"/>`;
 })():'';
 const labels=(a.angleLabels||[]).map(item=>{
  const p=item.p;
  return `<g opacity="${alpha.toFixed(3)}"><rect x="${(p[0]-24).toFixed(2)}" y="${(p[1]-15).toFixed(2)}" width="48" height="24" rx="8" fill="#ffffff" fill-opacity=".92" stroke="#85ccb8" stroke-width="1.2"/><text x="${p[0].toFixed(2)}" y="${(p[1]+2).toFixed(2)}" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0b6b59">${escapeXml(item.text)}</text></g>`;
 }).join('');
 const dim=(a.dimensionCallout?drawDimensionCallout(a.dimensionCallout,alpha):'')+(a.dimensionCallouts||[]).map(c=>drawDimensionCallout(c,alpha)).join('');
 const items=a.items||[];
 const conclusion=a.conclusion||items[items.length-1]||'OP là tia phân giác của góc xOy.';
 const pillItems=a.conclusion?items:items.slice(0,-1);
 const nPills=pillItems.length;
 const pillW=nPills===2?240:184;
 const stepX=nPills===2?270:210;
 const startX=480-((nPills-1)*stepX)/2;
 const pills=pillItems.map((txt,idx)=>{
  const cx=startX+idx*stepX;
  return `<g><rect x="${cx-pillW/2}" y="566" width="${pillW}" height="30" rx="9" fill="#ffffff" stroke="#9ad5c3" stroke-width="1.2"/><text x="${cx}" y="586" text-anchor="middle" font-size="14.5" font-weight="700" fill="#135d4e">${escapeXml(txt)}</text></g>`;
 }).join('');
 return `${hlSegs}${hlRight}${labels}${dim}<g opacity="${alpha.toFixed(3)}" data-summary="finish"><rect x="148" y="514" width="664" height="96" rx="16" fill="#eaf8f3" stroke="#5fb39a" stroke-width="1.6"/><text x="480" y="542" text-anchor="middle" font-size="17.5" font-weight="800" fill="#0d5c4d">Đã hoàn thành bài dựng · ${escapeXml(conclusion)}</text>${pills}</g>`;
}

function drawRightAngle(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const s=a.size||16,v=a.vertex;
 const p1=[v[0]+a.u[0]*s,v[1]+a.u[1]*s];
 const p2=[p1[0]+a.v[0]*s,p1[1]+a.v[1]*s];
 const p3=[v[0]+a.v[0]*s,v[1]+a.v[1]*s];
 const t1=clamp(progress*2,0,1),t2=clamp(progress*2-1,0,1);
 let d=line(p1,lerp(p1,p2,t1));
 if(t2>0)d+=` ${line(p2,lerp(p2,p3,t2))}`;
 return `<path d="${d}" fill="none" stroke="#0c7866" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" data-shape="right-angle"/>`;
}

function drawChartAxes(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const o=a.origin,xEnd=[o[0]+a.xLen,o[1]],yEnd=[o[0],o[1]-a.yLen];
 const uY=clamp(progress/.48,0,1),uX=clamp((progress-.48)/.52,0,1);
 const yCur=lerp(o,yEnd,uY),xCur=lerp(o,xEnd,uX);
 let out='';
 if(uY>.2&&Array.isArray(a.yTicks)){
  const tickAlpha=clamp((uY-.2)/.8,0,1);
  for(const tk of a.yTicks){
   out+=`<g opacity="${tickAlpha.toFixed(3)}"><path d="${line([o[0],tk.y],[xEnd[0]-14,tk.y])}" stroke="#dce9ef" stroke-width="1" stroke-dasharray="4 4"/><path d="${line([o[0]-5,tk.y],[o[0]+5,tk.y])}" stroke="#31576b" stroke-width="1.6"/><text x="${o[0]-12}" y="${tk.y+4}" text-anchor="end" font-size="13" font-weight="700" fill="#31576b">${escapeXml(tk.label??String(tk.value))}</text></g>`;
  }
 }
 out+=`<path d="${line(o,yCur)}" stroke="#1e384d" stroke-width="2.8" stroke-linecap="round"/>`;
 if(uY>.92)out+=`<path d="M${yEnd[0]-5} ${yEnd[1]+10} L${yEnd[0]} ${yEnd[1]} L${yEnd[0]+5} ${yEnd[1]+10}" fill="none" stroke="#1e384d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(uX>0)out+=`<path d="${line(o,xCur)}" stroke="#1e384d" stroke-width="2.8" stroke-linecap="round"/>`;
 if(uX>.92)out+=`<path d="M${xEnd[0]-10} ${xEnd[1]-5} L${xEnd[0]} ${xEnd[1]} L${xEnd[0]-10} ${xEnd[1]+5}" fill="none" stroke="#1e384d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(uY>.85&&a.yLabel)out+=`<text x="${o[0]-14}" y="${yEnd[1]-14}" text-anchor="start" font-size="13.5" font-weight="800" fill="#1b4d5f">${escapeXml(a.yLabel)}</text>`;
 if(uX>.85&&a.xLabel)out+=`<text x="${xEnd[0]+4}" y="${o[1]+26}" text-anchor="end" font-size="13.5" font-weight="800" fill="#1b4d5f">${escapeXml(a.xLabel)}</text>`;
 if(uX>.6&&Array.isArray(a.categories)){
  const cAlpha=clamp((uX-.6)/.4,0,1);
  for(const cat of a.categories){
   out+=`<text x="${cat.x}" y="${o[1]+24}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#23485a" opacity="${cAlpha.toFixed(3)}">${escapeXml(cat.label)}</text>`;
  }
 }
 if(uX>.7&&a.title)out+=`<text x="${o[0]+a.xLen/2}" y="${yEnd[1]-28}" text-anchor="middle" font-size="17" font-weight="800" fill="#133d4f">${escapeXml(a.title)}</text>`;
 if(uX>.7&&Array.isArray(a.legend)){
  const lx=xEnd[0]-160,ly=yEnd[1]-6;
  out+=a.legend.map((lg,i)=>`<g><rect x="${lx}" y="${ly+i*24}" width="16" height="14" rx="3" fill="${lg.fill}" stroke="${lg.stroke||'#1e384d'}" stroke-width="1.2"/><text x="${lx+23}" y="${ly+i*24+12}" font-size="12.5" font-weight="700" fill="#23485a">${escapeXml(lg.label)}</text></g>`).join('');
 }
 return `<g data-shape="chart-axes">${out}</g>`;
}

function drawChartBar(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const h=a.height*progress,y=a.yBase-h;
 const valAlpha=clamp((progress-.55)/.45,0,1);
 const label=a.valueLabel&&valAlpha>0?`<text x="${(a.x+a.width/2).toFixed(2)}" y="${(y-8).toFixed(2)}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#143b4d" opacity="${valAlpha.toFixed(3)}">${escapeXml(a.valueLabel)}</text>`:'';
 return `<g data-shape="chart-bar"><rect x="${a.x.toFixed(2)}" y="${y.toFixed(2)}" width="${a.width.toFixed(2)}" height="${h.toFixed(2)}" rx="4" fill="${a.fill||'#2fa890'}" stroke="${a.stroke||'#0f6b5a'}" stroke-width="1.8"/>${label}</g>`;
}

function drawPieSector(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const curEnd=mix(a.start,a.end,progress);
 const delta=Math.abs(curEnd-a.start);
 const p0=polar(a.center,a.radius,a.start),p1=polar(a.center,a.radius,curEnd);
 const large=delta>Math.PI?1:0,sweep=curEnd>=a.start?1:0;
 const sector=`<path d="M${coords(a.center)} L${coords(p0)} A${a.radius} ${a.radius} 0 ${large} ${sweep} ${coords(p1)} Z" fill="${a.fill||'#2fa890'}" fill-opacity="${a.opacity??.86}" stroke="#ffffff" stroke-width="2.2"/>`;
 let lbl='';
 if(progress>.55&&(a.label||a.percentText)){
  const alpha=clamp((progress-.55)/.45,0,1);
  const mid=(a.start+a.end)/2;
  const lp=polar(a.center,a.radius*(a.labelRatio??.62),mid);
  lbl=`<g opacity="${alpha.toFixed(3)}"><text x="${lp[0].toFixed(2)}" y="${(lp[1]-4).toFixed(2)}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#133544">${escapeXml(a.label||'')}</text>${a.percentText?`<text x="${lp[0].toFixed(2)}" y="${(lp[1]+14).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="700" fill="#0d4f43">${escapeXml(a.percentText)}</text>`:''}</g>`;
 }
 return `<g data-shape="pie-sector">${sector}${lbl}</g>`;
}

function drawChartLine(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const cur=lerp(a.a,a.b,progress);
 let out=`<path d="${line(a.a,cur)}" fill="none" stroke="${a.color||'#0c7866'}" stroke-width="3.2" stroke-linecap="round" data-shape="chart-line"/>`;
 if(progress>.6){
  const alpha=clamp((progress-.6)/.4,0,1);
  const guides=(Number.isFinite(a.yAxisX)?`<path d="${line([a.yAxisX,a.b[1]],a.b)}" stroke="#9ab5c2" stroke-width="1.2" stroke-dasharray="4 4" opacity="${(.65*alpha).toFixed(3)}"/>`:'')+(Number.isFinite(a.xAxisY)?`<path d="${line([a.b[0],a.xAxisY],a.b)}" stroke="#9ab5c2" stroke-width="1.2" stroke-dasharray="4 4" opacity="${(.65*alpha).toFixed(3)}"/>`:'');
  const dot=`<circle cx="${a.b[0].toFixed(2)}" cy="${a.b[1].toFixed(2)}" r="5.4" fill="#0c7866" stroke="#fff" stroke-width="1.8" opacity="${alpha.toFixed(3)}"/>`;
  const val=a.valueLabel?`<text x="${a.b[0].toFixed(2)}" y="${(a.b[1]-12).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="800" fill="#133d4f" opacity="${alpha.toFixed(3)}">${escapeXml(a.valueLabel)}</text>`:'';
  out+=guides+dot+val;
 }
 return out;
}

function drawPaperFold(a,u){
 const progress=clamp(u,0,1);
 const s=a.sheet||{x:190,y:150,width:580,height:330};
 const cx=a.axisX??(s.x+s.width/2);
 const halfRight=s.x+s.width-cx;
 if(a.phase==='sheet'){
  return `<g opacity="${progress.toFixed(3)}" data-shape="paper-sheet"><rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" rx="8" fill="#fffdf6" stroke="#b9cfc7" stroke-width="2" filter="url(#gshadow)"/></g>`;
 }
 if(a.phase==='fold'){
  const wSigned=mix(halfRight,-halfRight,easeInOutCubic(progress));
  const fx=wSigned>=0?cx:cx+wSigned,fw=Math.abs(wSigned);
  const fill=wSigned>=0?'#fffdf6':'#eef7f4';
  const movedB=a.B?[cx+(a.B[0]-cx)*(wSigned/halfRight),a.B[1]]:null;
  const dotB=movedB?`<circle cx="${movedB[0].toFixed(2)}" cy="${movedB[1].toFixed(2)}" r="5" fill="#d97706" stroke="#fff" stroke-width="1.5"/>`:'';
  return `<g data-shape="paper-fold"><rect x="${s.x}" y="${s.y}" width="${cx-s.x}" height="${s.height}" rx="6" fill="#fffdf6" stroke="#b9cfc7" stroke-width="1.8"/><rect x="${fx.toFixed(2)}" y="${s.y}" width="${fw.toFixed(2)}" height="${s.height}" rx="4" fill="${fill}" fill-opacity=".92" stroke="#6aa595" stroke-width="1.8"/><path d="M${cx} ${s.y} V${s.y+s.height}" stroke="#c95b2b" stroke-width="2.4" stroke-dasharray="8 5"/>${dotB}</g>`;
 }
 if(a.phase==='crease'){
  return `<g data-shape="paper-crease"><rect x="${s.x}" y="${s.y}" width="${cx-s.x}" height="${s.height}" rx="6" fill="#eef7f4" stroke="#6aa595" stroke-width="2"/><path d="M${cx} ${s.y} V${mix(s.y,s.y+s.height,progress).toFixed(2)}" stroke="#c95b2b" stroke-width="4" stroke-linecap="round"/></g>`;
 }
 if(a.phase==='unfold'){
  const wSigned=mix(-halfRight,halfRight,easeInOutCubic(progress));
  const fx=wSigned>=0?cx:cx+wSigned,fw=Math.abs(wSigned);
  const fill=wSigned>=0?'#fffdf6':'#eef7f4';
  return `<g data-shape="paper-unfold"><rect x="${s.x}" y="${s.y}" width="${cx-s.x}" height="${s.height}" rx="6" fill="#fffdf6" stroke="#b9cfc7" stroke-width="1.8"/><rect x="${fx.toFixed(2)}" y="${s.y}" width="${fw.toFixed(2)}" height="${s.height}" rx="4" fill="${fill}" fill-opacity=".95" stroke="#b9cfc7" stroke-width="1.8"/><path d="M${cx} ${s.y+10} V${s.y+s.height-10}" stroke="#0c7866" stroke-width="3" stroke-dasharray="10 6"/></g>`;
 }
 return '';
}

function drawParallelMarks(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const drawOne=(pa,pb,count,prog)=>{
  if(prog<=0)return '';
  const mid=lerp(pa,pb,.5),theta=angle(pa,pb),drawn=Math.max(1,count||1);
  return Array.from({length:drawn},(_,i)=>{
   const tip=polar(mid,(i-(drawn-1)/2)*9+3,theta);
   const wing1=polar(tip,8.5*prog,theta+Math.PI*0.76);
   const wing2=polar(tip,8.5*prog,theta-Math.PI*0.76);
   return `<path d="${line(wing1,tip)} ${line(wing2,tip)}" fill="none" stroke="#0c7866" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-shape="parallel-mark"/>`;
  }).join('');
 };
 const list=Array.isArray(a.pairs)&&a.pairs.length?a.pairs:[{a:a.a,b:a.b,count:a.count||1}];
 const n=list.length;
 return list.map((p,idx)=>drawOne(p.a,p.b,p.count??a.count??1,clamp(progress*n-idx,0,1))).join('');
}

function drawCoordGrid(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const O=a.origin||[480,300],unit=a.unit||42;
 const xMin=a.xMin??-5,xMax=a.xMax??5,yMin=a.yMin??-3,yMax=a.yMax??4;
 const xL=[O[0]+(xMin-0.6)*unit,O[1]],xR=[O[0]+(xMax+0.7)*unit,O[1]];
 const yB=[O[0],O[1]-(yMin-0.6)*unit],yT=[O[0],O[1]-(yMax+0.7)*unit];
 const uX=clamp(progress/.45,0,1),uY=clamp((progress-.35)/.45,0,1),uT=clamp((progress-.65)/.35,0,1);
 let grid='',ticks='';
 if(uT>0){
  for(let x=xMin;x<=xMax;x++){
   if(x===0)continue;
   const px=O[0]+x*unit;
   if(a.showSubGrid!==false)grid+=`<path d="M${px.toFixed(1)} ${yT[1].toFixed(1)}V${yB[1].toFixed(1)}" stroke="#e3eef2" stroke-width="1" opacity="${uT.toFixed(3)}"/>`;
   ticks+=`<g opacity="${uT.toFixed(3)}"><path d="M${px.toFixed(1)} ${(O[1]-4.5).toFixed(1)}V${(O[1]+4.5).toFixed(1)}" stroke="#23485a" stroke-width="1.6"/><text x="${px.toFixed(1)}" y="${(O[1]+19).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#23485a">${x}</text></g>`;
  }
  for(let y=yMin;y<=yMax;y++){
   if(y===0)continue;
   const py=O[1]-y*unit;
   if(a.showSubGrid!==false)grid+=`<path d="M${xL[0].toFixed(1)} ${py.toFixed(1)}H${xR[0].toFixed(1)}" stroke="#e3eef2" stroke-width="1" opacity="${uT.toFixed(3)}"/>`;
   ticks+=`<g opacity="${uT.toFixed(3)}"><path d="M${(O[0]-4.5).toFixed(1)} ${py.toFixed(1)}H${(O[0]+4.5).toFixed(1)}" stroke="#23485a" stroke-width="1.6"/><text x="${(O[0]-10).toFixed(1)}" y="${(py+4).toFixed(1)}" text-anchor="end" font-size="12.5" font-weight="700" fill="#23485a">${y}</text></g>`;
  }
 }
 const curXR=lerp(xL,xR,uX),curYT=lerp(yB,yT,uY);
 const ox=`<path d="${line(xL,curXR)}" stroke="#1b3a4b" stroke-width="2.6" stroke-linecap="round"/>`+(uX>.9?`<path d="M${(xR[0]-9).toFixed(1)} ${(xR[1]-4.5).toFixed(1)}L${xR[0].toFixed(1)} ${xR[1].toFixed(1)}L${(xR[0]-9).toFixed(1)} ${(xR[1]+4.5).toFixed(1)}" fill="none" stroke="#1b3a4b" stroke-width="2.4"/><text x="${(xR[0]+12).toFixed(1)}" y="${(xR[1]+5).toFixed(1)}" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="19" fill="#1b3a4b">x</text>`:'');
 const oy=uY>0?`<path d="${line(yB,curYT)}" stroke="#1b3a4b" stroke-width="2.6" stroke-linecap="round"/>`+(uY>.9?`<path d="M${(yT[0]-4.5).toFixed(1)} ${(yT[1]+9).toFixed(1)}L${yT[0].toFixed(1)} ${yT[1].toFixed(1)}L${(yT[0]+4.5).toFixed(1)} ${(yT[1]+9).toFixed(1)}" fill="none" stroke="#1b3a4b" stroke-width="2.4"/><text x="${(yT[0]+14).toFixed(1)}" y="${(yT[1]+6).toFixed(1)}" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="19" fill="#1b3a4b">y</text>`:''):'';
 const oLbl=uT>.2?`<text x="${(O[0]-12).toFixed(1)}" y="${(O[1]+19).toFixed(1)}" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="17" fill="#1b3a4b">O</text>`:'';
 return `<g data-shape="coord-grid">${grid}${ox}${oy}${ticks}${oLbl}</g>`;
}

function curvePartialPoints(pts,u){
 if(!Array.isArray(pts)||pts.length<2)return [];
 const progress=clamp(u,0,1);
 if(progress<=0)return [pts[0]];
 if(progress>=1)return pts;
 const pos=(pts.length-1)*progress,idx=Math.floor(pos),frac=pos-idx;
 return frac>1e-6&&idx<pts.length-1?[...pts.slice(0,idx+1),lerp(pts[idx],pts[idx+1],frac)]:pts.slice(0,idx+1);
}

function drawCurve(a,u){
 const pts=curvePartialPoints(a.pts,u);
 if(pts.length<2)return '';
 const d='M'+pts.map(coords).join(' L');
 return stroke(d,{...a,color:a.color||(a.result?'#0c7866':'#1e384d'),width:a.width||(a.result?3.4:2.8)});
}

function drawHatchSector(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const curEnd=mix(a.start,a.end,progress),delta=Math.abs(curEnd-a.start);
 if(delta<1e-4)return '';
 const p0=polar(a.center,a.radius,a.start),p1=polar(a.center,a.radius,curEnd);
 const large=delta>Math.PI?1:0,sweep=curEnd>=a.start?1:0;
 const d=`M${coords(a.center)} L${coords(p0)} A${a.radius} ${a.radius} 0 ${large} ${sweep} ${coords(p1)} Z`;
 return `<path d="${d}" fill="url(#ghatch)" stroke="${a.stroke||'#0c7866'}" stroke-width="${a.strokeWidth||2.4}" stroke-linejoin="round" data-shape="hatch-sector"/>`;
}

function drawHatchAnnulus(a,u){
 const progress=clamp(u,0,1);
 if(progress<=0)return '';
 const [cx,cy]=a.center,R=a.outerRadius,r=a.innerRadius;
 if(!(R>r&&r>0))return '';
 const d=`M${cx.toFixed(2)} ${(cy-R).toFixed(2)} A${R} ${R} 0 1 0 ${cx.toFixed(2)} ${(cy+R).toFixed(2)} A${R} ${R} 0 1 0 ${cx.toFixed(2)} ${(cy-R).toFixed(2)} Z M${cx.toFixed(2)} ${(cy-r).toFixed(2)} A${r} ${r} 0 1 1 ${cx.toFixed(2)} ${(cy+r).toFixed(2)} A${r} ${r} 0 1 1 ${cx.toFixed(2)} ${(cy-r).toFixed(2)} Z`;
 return `<g opacity="${progress.toFixed(3)}" data-shape="hatch-annulus"><path d="${d}" fill="url(#ghatch)" fill-rule="evenodd" stroke="${a.stroke||'#0c7866'}" stroke-width="2.4"/></g>`;
}

const PERSISTENT_TYPES=new Set(['point','line','arc','circle','curve','hatchSector','hatchAnnulus','ticks','parallelMarks','coordGrid','angleMark','rightAngle','polygonFill','protractorMark','chartAxes','chartBar','pieSector','chartLine','paperFold']);

function draw(a,t){
 if(!a)return '';
 const u=clamp(t,0,1);
 switch(a.type){
  case 'point':{
   const appear=a.smoothTouch?clamp((u-.25)/.75,0,1):u;
   if(appear<=0)return '';
   const r=a.aux?4.8:5.5;
   return `<g opacity="${appear.toFixed(3)}"><circle cx="${Number(a.p[0].toFixed(3))}" cy="${Number(a.p[1].toFixed(3))}" r="${r}" fill="${a.aux?'#548396':'#173e57'}" stroke="white" stroke-width="1.6"/>${pointLabel(a.p,a.name,a.dx,a.dy)}</g>`;
  }
  case 'line':{
   const main=stroke(line(a.a,lerp(a.a,a.b,u)),a);
   const lbl=a.lineLabel&&u>.6?`<g opacity="${clamp((u-.6)/.4,0,1).toFixed(3)}">${textLabel([a.lineLabel.p[0]+(a.lineLabel.dx??0),a.lineLabel.p[1]+(a.lineLabel.dy??0)],a.lineLabel.text,0)}</g>`:'';
   return main+lbl;
  }
  case 'circle':{const sa=a.startAngle??-Math.PI/2;return stroke(arcPath(a.center,a.radius,sa,sa+TAU,u),a);}
  case 'arc':return stroke(arcPath(a.center,a.radius,a.start,a.end,u),a);
  case 'curve':return drawCurve(a,u);
  case 'hatchSector':return drawHatchSector(a,u);
  case 'hatchAnnulus':return drawHatchAnnulus(a,u);
  case 'angleMark':return drawAngleMark(a,u);
  case 'rightAngle':return drawRightAngle(a,u);
  case 'polygonFill':{
   const pts=(a.points||[]).map(p=>`${Number(p[0].toFixed(2))},${Number(p[1].toFixed(2))}`).join(' ');
   return `<polygon points="${pts}" fill="${a.fill||'#10a683'}" fill-opacity="${((a.opacity??.12)*u).toFixed(3)}" stroke="${a.stroke||'none'}" stroke-width="${a.strokeWidth||0}"/>`;
  }
  case 'protractorMark':{
   const appear=clamp((u-.35)/.65,0,1);
   if(appear<=0||!a.markPoint)return '';
   const p=a.markPoint;
   return `<g opacity="${appear.toFixed(3)}"><circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="4.8" fill="#c97416" stroke="#fff" stroke-width="1.5"/>${pointLabel(p,a.name,a.dx,a.dy)}</g>`;
  }
  case 'chartAxes':return drawChartAxes(a,u);
  case 'chartBar':return drawChartBar(a,u);
  case 'pieSector':return drawPieSector(a,u);
  case 'chartLine':return drawChartLine(a,u);
  case 'parallelMarks':return drawParallelMarks(a,u);
  case 'coordGrid':return drawCoordGrid(a,u);
  case 'paperFold':return (a.phase==='sheet'||a.phase==='unfold')?drawPaperFold(a,u):'';
  case 'ticks':{
   const drawOne=(pa,pb,count,prog)=>{
    if(prog<=0)return '';
    const mid=lerp(pa,pb,.5),theta=angle(pa,pb)+Math.PI/2,drawn=Math.max(1,count||1);
    return Array.from({length:drawn},(_,i)=>{
     const c=polar(mid,(i-(drawn-1)/2)*7,theta-Math.PI/2);
     return `<path d="${line(polar(c,9*prog,theta),polar(c,-9*prog,theta))}" stroke="#0c7866" stroke-width="3" stroke-linecap="round"/>`;
    }).join('');
   };
   if(Array.isArray(a.pairs)&&a.pairs.length){
    const n=a.pairs.length;
    return a.pairs.map((pair,idx)=>drawOne(pair.a,pair.b,pair.count??a.count??1,clamp(u*n-idx,0,1))).join('');
   }
   return drawOne(a.a,a.b,a.count,u);
  }
  default:return '';
 }
}

/**
 * Pure vertical aerial lift without scale distortion so compass radius and ruler
 * graduations stay geometrically exact while moving in air.
 */
function aerialLift(markup,groundPoint,liftPx,opacity=1){
 const lift=Math.max(0,liftPx);
 const shadow=groundPoint&&lift>1?`<ellipse cx="${groundPoint[0].toFixed(2)}" cy="${groundPoint[1].toFixed(2)}" rx="${(7+lift*.22).toFixed(2)}" ry="${(3.5+lift*.1).toFixed(2)}" fill="#16384b" opacity="${(.18*clamp(opacity,0,1)).toFixed(3)}"/>`:'';
 return `<g opacity="${clamp(opacity,0,1).toFixed(3)}">${shadow}<g transform="translate(0 ${(-lift).toFixed(3)})">${markup}</g></g>`;
}

function tipMove(markup,p,t){
 const rise=20*Math.sin(Math.PI*t),scale=1+.03*Math.sin(Math.PI*t);
 return `<g transform="translate(${p[0]} ${p[1]-rise}) scale(${scale}) translate(${-p[0]} ${-p[1]})">${markup}</g>`;
}

function toolBadge(p,text){
 if(!text||!p)return '';
 const x=Number(p[0].toFixed(2)),y=Number((p[1]-48).toFixed(2));
 const w=Math.max(150,text.length*8.2+26);
 return `<g pointer-events="none"><rect x="${(x-w/2).toFixed(2)}" y="${(y-20).toFixed(2)}" width="${w.toFixed(2)}" height="28" rx="9" fill="#fffdf4" stroke="#deb968" stroke-width="1.3"/><text x="${x}" y="${y-1}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6f4c18">${escapeXml(text)}</text></g>`;
}

function renderRulerHighlights(a,b,marks=[],sweepToCm=null,guidePoint=null,unitsPerCm=SVG_UNITS_PER_CM){
 const theta=angle(a,b);
 let out='';
 if(Number.isFinite(sweepToCm)&&sweepToCm>0){
  const endPt=rulerMarkPoint(a,theta,sweepToCm,unitsPerCm);
  const bandA=polar(a,10,theta+Math.PI/2),bandB=polar(endPt,10,theta+Math.PI/2);
  out+=`<path d="${line(a,endPt)}" stroke="#e68a15" stroke-width="4" stroke-linecap="round" opacity=".75"/><path d="${line(bandA,bandB)}" stroke="#f8c15c" stroke-width="10" stroke-linecap="butt" opacity=".28"/>`;
 }
 if(Array.isArray(marks)){
  for(const mk of marks){
   const pt=rulerMarkPoint(a,theta,mk.cm,unitsPerCm);
   const tickTip=polar(pt,24,theta+Math.PI/2);
   const labelPt=polar(pt,42,theta+Math.PI/2);
   const labelTxt=mk.label??String(mk.cm);
   const w=Math.max(32,labelTxt.length*9+14);
   out+=`<path d="${line(pt,tickTip)}" stroke="#d97706" stroke-width="3.2" stroke-linecap="round"/><circle cx="${pt[0].toFixed(2)}" cy="${pt[1].toFixed(2)}" r="5" fill="#f59e0b" stroke="#fff" stroke-width="1.6"/>`;
   if(labelTxt){
    out+=`<rect x="${(labelPt[0]-w/2).toFixed(2)}" y="${(labelPt[1]-12).toFixed(2)}" width="${w.toFixed(2)}" height="23" rx="7" fill="#fffbeb" stroke="#d97706" stroke-width="1.4"/><text x="${labelPt[0].toFixed(2)}" y="${(labelPt[1]+4).toFixed(2)}" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">${escapeXml(labelTxt)}</text>`;
   }
  }
 }
 if(guidePoint){
  const targetCm=Number.isFinite(sweepToCm)?sweepToCm:(marks?.[marks.length-1]?.cm??0);
  const srcPt=rulerMarkPoint(a,theta,targetCm,unitsPerCm);
  const g0=polar(srcPt,26,theta+Math.PI/2),g1=polar(guidePoint,-18,theta+Math.PI/2);
  out+=`<path d="${line(g0,g1)}" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${guidePoint[0].toFixed(2)}" cy="${guidePoint[1].toFixed(2)}" r="6" fill="none" stroke="#d97706" stroke-width="2.2"/>`;
 }
 return `<g pointer-events="none" data-ruler-highlights="true">${out}</g>`;
}

function renderStaticTool(spec){
 if(!spec)return '';
 const op=spec.opacity??1;
 if(spec.kind==='ruler'){
  const body=ruler(spec.a,spec.b,'g',op);
  const marks=spec.markHighlights?renderRulerHighlights(spec.a,spec.b,spec.markHighlights,spec.sweepToCm??null,spec.guidePoint??null):'';
  const badge=spec.badge?toolBadge(lerp(spec.a,spec.b,.5),spec.badge):'';
  return body+marks+badge;
 }
 if(spec.kind==='rulerWithPencil'){
  return ruler(spec.a,spec.b,'g',op)+pencil(spec.pencilAt,-48,.72,'g');
 }
 if(spec.kind==='compass'){
  const body=compass(spec.center,spec.radius,spec.angle??0,'g',1);
  return spec.lift?aerialLift(body,spec.center,spec.lift,op):`<g opacity="${op}">${body}</g>`;
 }
 if(spec.kind==='setsquare'){
  const along=spec.along||[240,0];
  return setSquare(spec.at,[spec.at[0]+along[0],spec.at[1]+along[1]],'g',op,{side:spec.side||1,size:spec.size||260});
 }
 if(spec.kind==='protractor')return protractor(spec.center,spec.mark??null,'g',op,spec.rotation??0,spec.face??1);
 return '';
}

function protractorSectorOverlay(center,fromDeg,toDeg,label,prevSector=null,rotation=0,face=1){
 const rotRad=(rotation*Math.PI)/180,side=face===-1?-1:1;
 const arcSector=(d0,d1,fill,strokeCol)=>{
  if(Math.abs(d1-d0)<.2)return '';
  const rIn=148,a0=rotRad-side*d0*Math.PI/180,a1=rotRad-side*d1*Math.PI/180;
  const p0=polar(center,rIn,a0),p1=polar(center,rIn,a1);
  const sweep=a1>=a0?1:0;
  return `<path d="M${coords(center)} L${coords(p0)} A${rIn} ${rIn} 0 0 ${sweep} ${coords(p1)} Z" fill="${fill}"/><path d="${arcPath(center,rIn,a0,a1,1)}" fill="none" stroke="${strokeCol}" stroke-width="3"/>`;
 };
 let out='';
 if(prevSector)out+=arcSector(prevSector[0],prevSector[1],'rgba(16,166,131,0.12)','#159a7c');
 out+=arcSector(fromDeg,toDeg,'rgba(240,168,48,0.22)','#d47a17');
 const rimStart=polar(center,215,rotRad-side*fromDeg*Math.PI/180),rimEnd=polar(center,215,rotRad-side*toDeg*Math.PI/180);
 out+=`<circle cx="${rimStart[0].toFixed(2)}" cy="${rimStart[1].toFixed(2)}" r="5" fill="#0c7866" stroke="#fff" stroke-width="1.5"/>`;
 out+=`<circle cx="${rimEnd[0].toFixed(2)}" cy="${rimEnd[1].toFixed(2)}" r="6" fill="#d47a17" stroke="#fff" stroke-width="1.6"/>`;
 if(label){
  const midDeg=(fromDeg+toDeg)/2,labelPos=polar(center,112,rotRad-side*midDeg*Math.PI/180);
  const w=Math.max(104,String(label).length*8.5+24);
  out+=`<g><rect x="${(labelPos[0]-w/2).toFixed(2)}" y="${(labelPos[1]-15).toFixed(2)}" width="${w.toFixed(2)}" height="28" rx="9" fill="#fff9eb" stroke="#df9936" stroke-width="1.5"/><text x="${labelPos[0].toFixed(2)}" y="${(labelPos[1]+4).toFixed(2)}" text-anchor="middle" font-size="15" font-weight="800" fill="#9c540d">${escapeXml(label)}</text></g>`;
 }
 return out;
}

export function activeStrokeEndpoint(action,strokeProgress){
 if(!action)return null;
 const u=clamp(strokeProgress,0,1);
 if(action.type==='line')return lerp(action.a,action.b,u);
 if(action.type==='arc')return polar(action.center,action.radius,mix(action.start,action.end,u));
 if(action.type==='circle'){const sa=action.startAngle??-Math.PI/2;return polar(action.center,action.radius,sa+TAU*u);}
 if(action.type==='curve'){const pts=curvePartialPoints(action.pts,u);return pts.length?pts[pts.length-1]:null;}
 if(action.type==='hatchSector')return polar(action.center,action.radius,mix(action.start,action.end,u));
 if(action.type==='angleMark'){
  if(u<=.78)return polar(action.vertex,action.radius,mix(action.start,action.end,u/.78));
  const mid=(action.start+action.end)/2;
  return lerp(polar(action.vertex,action.radius-7,mid),polar(action.vertex,action.radius+7,mid),(u-.78)/.22);
 }
 return null;
}

export function activeRulerState(action,rawProgress,moveProgress){
 if(!action)return null;
 const raw=clamp(rawProgress,0,1),m=clamp(moveProgress,0,1);
 const pack=(origin,end,theta,lift=0,opacity=1)=>({
  origin,end,angle:theta,zeroMark:origin,
  markAtCm:cm=>rulerMarkPoint(origin,theta,cm),
  lift,opacity
 });
 if(action.type==='rulerPlace'){
  const len=action.length??dist(action.a,action.b);
  const toAngle=angle(action.a,action.b),fromAngle=action.fromAngle??toAngle;
  const origin=lerp(action.fromOrigin||[action.a[0],action.a[1]+95],action.a,m);
  const theta=shortestAngleLerp(fromAngle,toAngle,m);
  const lift=(action.lowLift?8:22)*Math.sin(Math.PI*raw);
  return pack(origin,polar(origin,len,theta),theta,lift,1);
 }
 if(action.type==='rulerRotate'){
  const theta=shortestAngleLerp(action.fromAngle,action.toAngle,m);
  return pack(action.pivot,polar(action.pivot,action.length,theta),theta,0,1);
 }
 if(action.type==='rulerLift'){
  const len=action.length??dist(action.a,action.b),fromAngle=angle(action.a,action.b),toAngle=action.toAngle??fromAngle;
  const origin=lerp(action.a,action.toOrigin||[action.a[0]-80,action.a[1]+120],m);
  const theta=shortestAngleLerp(fromAngle,toAngle,m);
  const lift=(action.liftPx??28)*easeOutQuad(raw);
  const opacity=mix(1,action.endOpacity??.12,m);
  return pack(origin,polar(origin,len,theta),theta,lift,opacity);
 }
 if(action.type==='rulerMarkFocus'){
  if(action.enterFrom){
   const len=action.length??dist(action.a,action.b);
   const tMove=clamp(raw/.45,0,1),eMove=easeInOutCubic(tMove);
   const origin=lerp(action.enterFrom.origin,action.a,eMove);
   const toAngle=angle(action.a,action.b);
   const theta=shortestAngleLerp(action.enterFrom.angle??toAngle,toAngle,eMove);
   const lift=16*Math.sin(Math.PI*tMove);
   return pack(origin,polar(origin,len,theta),theta,lift,1);
  }
  return pack(action.a,action.b,angle(action.a,action.b),0,1);
 }
 if(action.type==='line'&&!action.withSetSquare){
  const [ra,rb]=action.rulerSpan||[action.a,action.b];
  return pack(ra,rb,angle(ra,rb),0,1);
 }
 if(action.restingTool?.kind==='ruler'||action.restingTool?.kind==='rulerWithPencil'){
  const rt=action.restingTool;
  return pack(rt.a,rt.b,angle(rt.a,rt.b),0,rt.opacity??1);
 }
 return null;
}

export function activeCompassState(action,rawProgress,moveProgress,strokeProgress){
 if(!action)return null;
 const raw=clamp(rawProgress,0,1),m=clamp(moveProgress,0,1),u=clamp(strokeProgress,0,1);
 if(action.type==='compassPlace'){
  const c=lerp(action.from,action.to,m),ang=shortestAngleLerp(action.fromAngle??action.angle,action.angle,m);
  const lift=(action.fromLifted?26*(1-m):0)+18*Math.sin(Math.PI*raw);
  const pose=compassPose(c,action.radius,ang);
  return {needle:[c[0],c[1]-lift],pencil:[pose.t[0],pose.t[1]-lift],groundNeedle:c,radius:dist(c,pose.t),lift};
 }
 if(action.type==='compassOpen'){
  const r=mix(action.fromRadius,action.radius,m),pose=compassPose(action.center,r,action.angle||0);
  return {needle:action.center,pencil:pose.t,groundNeedle:action.center,radius:dist(action.center,pose.t),lift:0};
 }
 if(action.type==='arc'){
  const ang=mix(action.start,action.end,u),pose=compassPose(action.center,action.radius,ang);
  return {needle:action.center,pencil:pose.t,groundNeedle:action.center,radius:dist(action.center,pose.t),lift:0};
 }
 if(action.type==='circle'){
  const sa=action.startAngle??-Math.PI/2,ang=sa+TAU*u,pose=compassPose(action.center,action.radius,ang);
  return {needle:action.center,pencil:pose.t,groundNeedle:action.center,radius:dist(action.center,pose.t),lift:0};
 }
 if(action.type==='compassLift'){
  const lift=(action.liftPx??26)*m,pose=compassPose(action.center,action.radius,action.angle||0);
  return {needle:[action.center[0],action.center[1]-lift],pencil:[pose.t[0],pose.t[1]-lift],groundNeedle:action.center,radius:dist([action.center[0],action.center[1]-lift],[pose.t[0],pose.t[1]-lift]),lift};
 }
 if(action.type==='compassTransfer'){
  const c=lerp(action.from,action.to,m),ang=shortestAngleLerp(action.fromAngle??action.angle,action.angle,m);
  const lift=mix(action.startLift??26,0,m)+16*Math.sin(Math.PI*raw);
  const pose=compassPose(c,action.radius,ang);
  const needle=[c[0],c[1]-lift],pen=[pose.t[0],pose.t[1]-lift];
  return {needle,pencil:pen,groundNeedle:c,radius:dist(needle,pen),lift};
 }
 return null;
}

function toolVisual(a,raw,m,u,lesson){
 if(!a)return '';
 const attached=(tool,center,opts={})=>{
  if(tool==='compass')return compass(center,opts.radius??145,opts.angle??0);
  if(tool==='ruler'){const v=opts.vector||[300,0];return ruler(center,[center[0]+v[0],center[1]+v[1]]);}
  if(tool==='setsquare'){const v=opts.vector||[240,0];return setSquare(center,[center[0]+v[0],center[1]+v[1]],'g',1,{side:opts.side||1,size:300});}
  if(tool==='protractor')return protractor(center,opts.degrees??null,'g',1,opts.rotation??0,opts.face??1);
  return pencil(center,-45,.8);
 };
 const resting=a.restingTool?renderStaticTool(a.restingTool):'';

 if(a.type==='rulerPlace'){
  const rs=activeRulerState(a,raw,m);
  const hl=a.markHighlights?renderRulerHighlights(rs.origin,rs.end,a.markHighlights,a.sweepToCm??null,a.guidePoint??null):'';
  const badge=a.badge?toolBadge([rs.origin[0]+80,rs.origin[1]-rs.lift],a.badge):'';
  return aerialLift(ruler(rs.origin,rs.end)+hl,rs.origin,rs.lift,1)+badge;
 }
 if(a.type==='rulerRotate'){
  const rs=activeRulerState(a,raw,m);
  return ruler(rs.origin,rs.end)+(a.markHighlights?renderRulerHighlights(rs.origin,rs.end,a.markHighlights):'');
 }
 if(a.type==='rulerLift'){
  const rs=activeRulerState(a,raw,m);
  return aerialLift(ruler(rs.origin,rs.end),a.a,rs.lift,rs.opacity);
 }
 if(a.type==='rulerMarkFocus'){
  const rs=activeRulerState(a,raw,m);
  if(a.enterFrom){
   const tFocus=clamp((raw-.45)/.55,0,1);
   const sweep=tFocus>0&&Number.isFinite(a.sweepToCm)?mix(a.sweepFromCm??0,a.sweepToCm,easeOutQuad(tFocus)):null;
   const marks=tFocus>0?(a.marks||[]):[];
   const hl=renderRulerHighlights(rs.origin,rs.end,marks,sweep,tFocus>.35?a.guidePoint:null);
   const badge=a.badge&&tFocus>.25?toolBadge(lerp(rs.origin,rs.end,.5),a.badge):'';
   return aerialLift(ruler(rs.origin,rs.end)+hl,rs.origin,rs.lift,1)+badge;
  }
  const sweep=Number.isFinite(a.sweepToCm)?mix(a.sweepFromCm??0,a.sweepToCm,easeOutQuad(raw)):null;
  const hl=renderRulerHighlights(rs.origin,rs.end,raw>.22?(a.marks||[]):[],sweep,raw>.35?a.guidePoint:null);
  const badge=a.badge&&raw>.25?toolBadge(lerp(rs.origin,rs.end,.5),a.badge):'';
  return ruler(rs.origin,rs.end)+hl+badge;
 }
 if(a.type==='pencilLift'){
  const p=lerp(a.from,a.to,m);
  const lift=(a.liftPx??24)*easeOutQuad(raw);
  return resting+aerialLift(pencil(p,-48,.72,'g'),a.from,lift,1-.85*m);
 }
 if(a.type==='compassPlace'){
  const c=lerp(a.from,a.to,m),ang=shortestAngleLerp(a.fromAngle??a.angle,a.angle,m);
  const lift=(a.fromLifted?26*(1-m):0)+18*Math.sin(Math.PI*raw);
  return aerialLift(compass(c,a.radius,ang),c,lift,1);
 }
 if(a.type==='compassOpen'){
  const curR=mix(a.fromRadius,a.radius,m),tip=polar(a.center,curR,a.angle||0);
  const gauge=`<g pointer-events="none"><path d="${line(a.center,tip)}" stroke="#d4881e" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${a.center[0].toFixed(2)}" cy="${a.center[1].toFixed(2)}" r="4" fill="#d4881e"/><circle cx="${tip[0].toFixed(2)}" cy="${tip[1].toFixed(2)}" r="4" fill="#d4881e"/></g>`;
  const labelText=a.badge?a.badge.replace('{r}',String(Math.round(curR))):'';
  return gauge+compass(a.center,curR,a.angle||0)+toolBadge(lerp(a.center,tip,.5),labelText);
 }
 if(a.type==='compassLift'){
  const lift=(a.liftPx??26)*m;
  return aerialLift(compass(a.center,a.radius,a.angle||0),a.center,lift,1)+(a.badge?toolBadge([a.center[0],a.center[1]-lift],a.badge):'');
 }
 if(a.type==='compassTransfer'){
  const c=lerp(a.from,a.to,m),ang=shortestAngleLerp(a.fromAngle??a.angle,a.angle,m);
  const lift=mix(a.startLift??26,0,m)+16*Math.sin(Math.PI*raw);
  return aerialLift(compass(c,a.radius,ang),c,lift,1)+(a.badge?toolBadge([c[0],c[1]-lift],a.badge):'');
 }
 if(a.type==='compassRemove'){
  const c=lerp(a.from,a.to||[a.from[0]+140,a.from[1]-95],m);
  const lift=30*easeOutQuad(raw);
  return aerialLift(compass(c,a.radius,a.angle||0),a.from,lift,1-.9*m);
 }
 if(a.type==='protractorPlace'){
  const c=lerp(a.from||[a.center[0]+110,a.center[1]-95],a.center,m);
  const rot=mix(a.fromRotation??-16,a.rotation??0,m);
  const lift=22*Math.sin(Math.PI*raw);
  return aerialLift(protractor(c,null,'g',.94,rot,a.face??1),c,lift,1);
 }
 if(a.type==='protractorAlign'){
  const rot=mix(a.fromRotation,a.rotation,m);
  const rayGuide=a.baselineEnd?`<path d="${line(a.center,a.baselineEnd)}" stroke="#10a683" stroke-width="3.2" stroke-dasharray="7 5" opacity="${(.3+.6*m).toFixed(3)}"/>`:'';
  return rayGuide+protractor(a.center,null,'g',.94,rot,a.face??1);
 }
 if(a.type==='protractorMeasure'){
  const curDeg=mix(a.fromDeg,a.toDeg,easeOutQuad(raw));
  return protractor(a.center,null,'g',.92,a.rotation??0,a.face??1)+protractorSectorOverlay(a.center,a.fromDeg,curDeg,raw>.2?a.label:'',a.prevSector,a.rotation??0,a.face??1);
 }
 if(a.type==='protractorMark'){
  const curDeg=mix(0,a.degrees,easeOutQuad(raw));
  const face=a.face??1,rotRad=((a.rotation??0)*Math.PI)/180;
  const tip=a.markPoint?lerp(polar(a.center,215,rotRad),a.markPoint,easeOutQuad(raw)):polar(a.center,215,rotRad-face*curDeg*Math.PI/180);
  return protractor(a.center,curDeg,'g',.92,a.rotation??0,face)+pencil(tip,-45,.72,'g');
 }
 if(a.type==='protractorLift'){
  const c=lerp(a.center,a.to||[a.center[0]+110,a.center[1]-95],m);
  return aerialLift(protractor(c,null,'g',.92,a.rotation??0,a.face??1),a.center,26*easeOutQuad(raw),1-.88*m);
 }
 if(a.type==='setSquareLift'){
  const at=lerp(a.at,a.toAt||[a.at[0]+90,a.at[1]-80],m);
  const along=a.along||[240,0];
  return aerialLift(setSquare(at,[at[0]+along[0],at[1]+along[1]],'g',1,{side:a.side||1,size:a.size||260}),a.at,26*easeOutQuad(raw),1-.88*m);
 }
 if(a.type==='rightAngle'){
  const s=a.size||16,v=a.vertex;
  const p1=[v[0]+a.u[0]*s,v[1]+a.u[1]*s],p2=[p1[0]+a.v[0]*s,p1[1]+a.v[1]*s],p3=[v[0]+a.v[0]*s,v[1]+a.v[1]*s];
  const tip=u<=.5?lerp(p1,p2,u*2):lerp(p2,p3,(u-.5)*2);
  return resting+pencil(tip,-45,.68,'g');
 }
 if(a.type==='chartAxes'){
  const o=a.origin,yEnd=[o[0],o[1]-a.yLen],xEnd=[o[0]+a.xLen,o[1]];
  if(raw<=.48){
   const tip=lerp(o,yEnd,clamp(raw/.48,0,1));
   return ruler(yEnd,o)+pencil(tip,-45,.7,'g');
  }
  const tip=lerp(o,xEnd,clamp((raw-.48)/.52,0,1));
  return ruler(o,xEnd)+pencil(tip,-45,.7,'g');
 }
 if(a.type==='chartBar'){
  const topY=a.yBase-a.height*u;
  const guide=a.yAxisX!==undefined?`<path d="${line([a.yAxisX,topY],[a.x+a.width,topY])}" stroke="#d97706" stroke-width="1.4" stroke-dasharray="4 3" opacity=".7"/>`:'';
  return guide+pencil([a.x+a.width/2,topY],-45,.68,'g');
 }
 if(a.type==='pieSector'){
  const tip=polar(a.center,a.radius,mix(a.start,a.end,u));
  return resting+pencil(tip,-45,.68,'g');
 }
 if(a.type==='chartLine'){
  const tip=lerp(a.a,a.b,u);
  return resting+pencil(tip,-45,.68,'g');
 }
 if(a.type==='paperFold'&&(a.phase==='fold'||a.phase==='crease')){
  return drawPaperFold(a,raw);
 }
 if(a.type==='parallelMarks'){
  const list=Array.isArray(a.pairs)&&a.pairs.length?a.pairs:[{a:a.a,b:a.b}];
  const idx=Math.min(list.length-1,Math.floor(clamp(raw,0,.9999)*list.length));
  return resting+pencil(lerp(list[idx].a,list[idx].b,.5),-45,.7,'g');
 }
 if(a.type==='coordGrid'){
  const O=a.origin||[480,300],unit=a.unit||42;
  if(raw<.45)return ruler([O[0]-220,O[1]],[O[0]+220,O[1]]);
  if(raw<.8)return setSquare(O,[O[0]+200,O[1]],'g',.9,{side:-1,size:210});
  return '';
 }
 if(a.type==='finishSummary'){
  if(!a.fadeFromTool||raw>=.48)return '';
  const tOut=clamp(raw/.48,0,1);
  return aerialLift(renderStaticTool({...a.fadeFromTool,opacity:1-tOut}),a.vertex||a.fadeFromTool.a||a.fadeFromTool.center,20*tOut,1-tOut);
 }

 // Legacy & shared actions
 if(a.type==='toolMove'){
  const p=lerp(a.from,a.to,m);
  const vector=a.along?[a.along[0]-a.to[0],a.along[1]-a.to[1]]:null;
  return tipMove(attached(a.tool,p,{radius:a.radius,angle:a.angle,vector}),p,raw);
 }
 if(a.type==='toolOpen')return compass(a.center,mix(a.fromRadius,a.radius,m),a.angle||0);
 if(a.type==='setSquarePlace'){
  const at=lerp([a.at[0]+60,a.at[1]-70],a.at,m);
  return tipMove(attached('setsquare',at,{vector:a.along,side:a.side}),at,raw);
 }
 if(a.type==='guideRuler')return ruler(a.a,a.b)+attached('setsquare',a.a,{vector:a.along});
 if(a.type==='setSquareSlide'){
  const at=lerp(a.from,a.to,m);
  return ruler(a.from,a.to)+tipMove(attached('setsquare',at,{vector:a.along,side:a.side}),at,raw);
 }
 if(a.type==='line'){
  const p=activeStrokeEndpoint(a,u);
  if(a.withSetSquare)return attached('setsquare',a.setSquareAt||a.a,{vector:a.along,side:a.side||1})+pencil(p,-48,.7);
  const [ra,rb]=a.rulerSpan||[a.a,a.b];
  return ruler(ra,rb)+pencil(p,-48,.72);
 }
 if(a.type==='circle'){const sa=a.startAngle??-Math.PI/2;return compass(a.center,a.radius,sa+TAU*u);}
 if(a.type==='arc')return compass(a.center,a.radius,mix(a.start,a.end,u));
 if(a.type==='curve'||a.type==='hatchSector'){
  const p=activeStrokeEndpoint(a,u);
  return p?resting+pencil(p,-45,.72,'g'):resting;
 }
 if(a.type==='angleMark'){
  const p=activeStrokeEndpoint(a,u);
  return resting+pencil(p,-45,.72,'g');
 }
 if(a.type==='measure')return ruler(a.a,a.b)+pencil(lerp(a.a,a.b,raw),-43,.7);
 if(a.type==='highlight')return pencil(a.p,-45,.75);
 if(a.type==='point'){
  if(a.smoothTouch){
   const approach=clamp(raw/.42,0,1),eApproach=easeInOutCubic(approach);
   const start=[a.p[0]+34,a.p[1]-38],pos=lerp(start,a.p,eApproach);
   const lift=14*(1-eApproach);
   return resting+aerialLift(pencil(pos,-45,.74,'g'),a.p,lift,1);
  }
  return resting+pencil(a.p,-45,.7,'g');
 }
 if(a.type==='ticks'){
  if(Array.isArray(a.pairs)&&a.pairs.length){
   const n=a.pairs.length,idx=Math.min(n-1,Math.floor(clamp(raw,0,.9999)*n));
   const p=lerp(a.pairs[idx].a,a.pairs[idx].b,.5);
   return resting+pencil(p,-45,.7,'g');
  }
  return resting+pencil(lerp(a.a,a.b,.5),-45,.7,'g');
 }
 return resting;
}

function transient(a,t){
 if(!a)return '';
 const e=easeOutQuad(clamp(t,0,1));
 if(a.type==='measure')return stroke(line(a.a,lerp(a.a,a.b,e)),{result:true})+textLabel(lerp(a.a,a.b,.5),a.label,-38);
 if(a.type==='highlight')return `<circle cx="${a.p[0]}" cy="${a.p[1]}" r="${6+25*e}" stroke="#edb44a" stroke-width="3" fill="#fcd977" fill-opacity=".12" opacity="${1-e*.45}"/>${textLabel(a.p,a.label,-43)}`;
 if(a.type==='check')return `<g opacity="${clamp(t,0,1)}"><rect x="300" y="562" width="360" height="46" rx="14" fill="#e7f5ef" stroke="#67b49c"/><text x="480" y="591" text-anchor="middle" font-size="19" font-weight="700" fill="#146353">${escapeXml(a.message)}</text></g>`;
 if(a.type==='finishSummary')return drawFinishSummary(a,e);
 return '';
}

function focusPointsFor(a){
 if(!a||typeof a!=='object')return [];
 const raw=Array.isArray(a.focusPoints)?a.focusPoints:[a.center||a.pivot||a.p||a.to||a.a||a.at||a.from||null];
 return raw.filter(p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1]));
}

function highlight(a,t){
 if(!a||a.type==='finishSummary')return '';
 const pts=focusPointsFor(a);
 if(!pts.length)return '';
 const u=clamp(t,0,1)%1;
 return `<g pointer-events="none">${pts.map(p=>`<circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="${(10+16*u).toFixed(2)}" fill="none" stroke="#f0b548" stroke-width="2.6" opacity="${(.68*(1-u)).toFixed(3)}"/><circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="5.5" fill="#ffd674" opacity=".62"/>`).join('')}</g>`;
}

export function renderGuidedScene(lesson,state,{grid='notebook',showAux=false,showTools=true,labelFont=null,zoomScale=1,fontScale=1}={}){
  const effFont=computeEffectiveLabelFont({labelFont,zoomScale,fontScale});
  const total=lesson.steps?.length||0;
  const cursor=clamp(state.cursor??0,0,total);
  const fadeAt=(()=>{const f=lesson.steps.findIndex(s=>s.action?.type==='fadeAux');return f>=0?f:lesson.steps.findIndex(s=>s.action?.type==='finishSummary');})();
  const auxVisNow=Boolean(showAux||(fadeAt<0||cursor<=fadeAt));
  ACTIVE_LAYOUT_PREV=getStepLabelLayout(lesson,cursor,{fontSize:effFont,auxVisible:auxVisNow});
  ACTIVE_LAYOUT_NEXT=state.busy?getStepLabelLayout(lesson,Math.min(total,cursor+1),{fontSize:effFont,auxVisible:auxVisNow}):ACTIVE_LAYOUT_PREV;
  ACTIVE_LAYOUT_BLEND=state.busy?clamp(state.movementProgress??easeInOutCubic(clamp(state.progress??0,0,1)),0,1):1;
  try{return renderGuidedSceneInner(lesson,state,{grid,showAux,showTools});}
  finally{ACTIVE_LAYOUT_PREV=null;ACTIVE_LAYOUT_NEXT=null;ACTIVE_LAYOUT_BLEND=1;}
}

function renderGuidedSceneInner(lesson,state,{grid,showAux,showTools}){
 const cursor=clamp(state.cursor??0,0,lesson.steps.length);
 const raw=clamp(state.progress??0,0,1);
 const moveProgress=clamp(state.movementProgress??easeInOutCubic(raw),0,1);
 const strokeProgress=clamp(state.strokeProgress??easeOutQuad(raw),0,1);
 const done=lesson.steps.slice(0,cursor);
 const current=state.busy?lesson.steps[cursor]:null;

 const fadeAuxStepIndex=lesson.steps.findIndex(s=>s.action?.type==='fadeAux');
 const finishStepIndex=lesson.steps.findIndex(s=>s.action?.type==='finishSummary');
 const auxFadeAt=fadeAuxStepIndex>=0?fadeAuxStepIndex:finishStepIndex;
 let fade=1;
 if(auxFadeAt>=0){
  if(cursor>auxFadeAt)fade=0;
  else if(cursor===auxFadeAt&&state.busy)fade=1-easeInOutCubic(clamp(raw/.85,0,1));
 }else{
  const resultAt=lesson.steps.findIndex(s=>s.action?.result&&(s.action.type==='line'||s.action.type==='circle'));
  const resultDone=resultAt>=0&&(cursor>resultAt||(cursor===resultAt&&state.busy));
  fade=current?.action?.result&&resultDone?Math.max(0,1-(raw-.65)/.35):resultDone?0:1;
 }
 const auxAlpha=showAux?.65:.68*clamp(fade,0,1);

 let completed=done.map(s=>{
  const a=s.action;
  if(!a||!PERSISTENT_TYPES.has(a.type))return '';
  if(a.aux&&auxAlpha<=.001)return '';
  return a.aux?`<g opacity="${auxAlpha.toFixed(3)}">${draw(a,1)}</g>`:draw(a,1);
 }).join('');

 if(current){
  const a=current.action;
  const isStroke=a&&['line','arc','circle','curve','hatchSector','angleMark','rightAngle','parallelMarks','chartBar','pieSector','chartLine'].includes(a.type);
  const u=isStroke?strokeProgress:raw;
  if(a&&PERSISTENT_TYPES.has(a.type)){
   const body=draw(a,u);
   if(!a.aux||auxAlpha>.001)completed+=(a.aux?`<g opacity="${auxAlpha.toFixed(3)}">${body}</g>`:body);
  }
  completed+=transient(a,raw);
 }

 // Persistent conclusion summary after finishSummary step completes
 const lastStep=lesson.steps[lesson.steps.length-1];
 const hasFinishSummary=lastStep?.action?.type==='finishSummary';
 if(hasFinishSummary&&cursor===lesson.steps.length&&!state.busy){
  completed+=drawFinishSummary(lastStep.action,1);
 }

 const position=current?highlight(current.action,raw):'';
 let tool='';
 if(showTools){
  if(current){
   tool=toolVisual(current.action,raw,moveProgress,strokeProgress,lesson);
  }else if(cursor>0&&cursor<=lesson.steps.length){
   const prevStep=lesson.steps[cursor-1];
   if(prevStep?.afterTool){
    if(prevStep.afterTool.kind==='protractorMeasure'){
     const pm=prevStep.afterTool;
     tool=protractor(pm.center,null,'g',.92,pm.rotation??0,pm.face??1)+protractorSectorOverlay(pm.center,pm.fromDeg,pm.toDeg,pm.label,pm.prevSector,pm.rotation??0,pm.face??1);
    }else{
     tool=renderStaticTool(prevStep.afterTool);
    }
   }
  }
 }

 const gridMarkup=grid==='notebook'?'<rect x="0" y="0" width="960" height="650" fill="url(#gnotebook)"/>':grid==='dots'?'<rect x="0" y="0" width="960" height="650" fill="url(#ggrid)"/>':'';
 const finish=!hasFinishSummary&&cursor===lesson.steps.length&&!state.busy?`<g><rect x="298" y="565" width="364" height="46" rx="14" fill="#e7f5ef" stroke="#67b49c"/><text x="480" y="594" text-anchor="middle" font-size="20" font-weight="700" fill="#146353">Đã hoàn thành bài dựng</text></g>`:'';
 return `<title>${escapeXml(lesson.title)}</title>${defs()}<rect width="960" height="650" fill="#ffffff"/>${gridMarkup}<g>${completed}${position}${tool}${finish}</g>`;
}

export function validateDemo(lesson){
 if(!lesson||!lesson.id||!Array.isArray(lesson.steps)||!lesson.steps.length)throw new Error('Bài học phải có id và danh sách bước.');
 for(let i=0;i<lesson.steps.length;i++){
  const s=lesson.steps[i];
  if(typeof s.title!=='string'||!s.title||typeof s.teacher!=='string'||!s.teacher||typeof s.warning!=='string'||!s.warning||!s.action||typeof s.action!=='object'||typeof s.action.type!=='string'||typeof s.instrument!=='string'||!s.instrument||!Number.isFinite(s.duration)){
   throw new Error(`Bài ${lesson.id}, bước ${i+1}: thiếu trường bắt buộc.`);
  }
 }
 return true;
}
