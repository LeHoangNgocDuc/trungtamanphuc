import {mix,lerp,dist,angle,polar,easeInOutCubic,shortestAngleLerp,projectToLine,perpendicularFrame,xy,linePath,TAU,escapeXml} from '../core/geometry.js';
import {labelKey} from './labelLayout.js';
import {setSquareSlidePose} from '../instruments/setSquare.js';
import {defs,pencil,compass,ruler,eraser,parabolaTool,protractor,setSquare} from '../instruments/index.js';
const C={ink:'#3b504e',aux:'#9da9a0',result:'#236956',blue:'#317fa8'};
function pathCurve(o,t=1){let n=Math.max(2,Math.ceil(150*t));let pts=Array.from({length:n},(_,i)=>{let x=-200+400*t*i/(n-1);return[o[0]+x,o[1]-x*x/160]});return pts;}
function poly(pts){return 'M'+pts.map(xy).join('L')}
function arcPts(o,t=1){let n=Math.max(2,Math.ceil(100*t));return Array.from({length:n},(_,i)=>polar(o.c,o.r,mix(o.a,o.b,t*i/(n-1))))}
function partialPts(pts,t){let n=(pts.length-1)*t,j=Math.floor(n);return pts.slice(0,j+1).concat(j<pts.length-1?[lerp(pts[j],pts[j+1],n-j)]:[])}
export function drawing(o,t=1,labelMap=null){let col=o.result?C.result:o.aux?C.aux:C.ink,w=o.result?3:1.8;
 if(o.k==='point'){
  let lx=o.p[0]+(o.dx??10),ly=o.p[1]+(o.dy??-12),anchor='';
  if(o.name&&!o.manualLabel&&labelMap){
   const lay=labelMap.get(labelKey(o.name,o.p));
   if(lay){lx=Number(lay.cx.toFixed(2));ly=Number((lay.cy+lay.fontSize*.34).toFixed(2));anchor=' text-anchor="middle"';}
  }
  return `<g opacity="${t}"><circle cx="${o.p[0]}" cy="${o.p[1]}" r="3.5" fill="${C.ink}"/>${o.name?`<text class="point-label"${anchor} x="${lx}" y="${ly}" style="fill:none;stroke:#fff;stroke-opacity:.82;stroke-width:2.4">${escapeXml(o.name)}</text><text class="point-label"${anchor} x="${lx}" y="${ly}" style="fill:#173a34;stroke:none">${escapeXml(o.name)}</text>`:''}</g>`;
 }
 if(o.k==='line')return `<path d="${linePath(o.a,lerp(o.a,o.b,t))}" stroke="${col}" stroke-width="${w}" ${o.aux?'stroke-dasharray="6 5" opacity=".75"':''} fill="none" stroke-linecap="round"/>`;
 if(o.k==='arc')return `<path d="${poly(arcPts(o,t))}" stroke="${col}" stroke-width="1.6" ${o.aux?'stroke-dasharray="6 5" opacity=".75"':''} fill="none"/>`;
 if(o.k==='curve')return `<path d="${poly(pathCurve(o.o,t))}" fill="none" stroke="${C.result}" stroke-width="3" stroke-linecap="round"/>`;
 if(o.k==='free')return `<path d="${poly(partialPts(o.pts,t))}" fill="none" stroke="#60635b" stroke-width="2.5" stroke-linecap="round"/>`;
 if(o.k==='erased')return'';
 if(o.k==='label')return `<text class="axis-label" x="${o.p[0]}" y="${o.p[1]}" text-anchor="middle" opacity="${t}">${escapeXml(o.text||'')}</text>`;
 if(o.k==='anglemark'){const rr=o.r||32,start=o.a,end=o.b,c=o.p;return Array.from({length:o.count||1},(_,j)=>`<path d="${poly(Array.from({length:30},(_,i)=>polar(c,rr+j*5,start+(end-start)*i/29)))}" stroke="${C.result}" stroke-width="2" fill="none" opacity="${t}"/>`).join('');}
 if(o.k==='right'){let p=o.p,u=o.u,v=o.v,size=15;let a=[p[0]+u[0]*size,p[1]+u[1]*size],b=[a[0]+v[0]*size,a[1]+v[1]*size],c=[p[0]+v[0]*size,p[1]+v[1]*size];return `<path opacity="${t}" d="M${xy(a)}L${xy(b)}L${xy(c)}" fill="none" stroke="${C.result}" stroke-width="1.5"/>`}
 if(o.k==='ticks'){let m=lerp(o.a,o.b,.5),a=angle(o.a,o.b)+Math.PI/2;return Array.from({length:o.count||1},(_,i)=>{let q=polar(m,(i-((o.count||1)-1)/2)*6,a-Math.PI/2);return `<path d="${linePath(polar(q,7,a),polar(q,-7,a))}" stroke="${C.result}" stroke-width="1.7" opacity="${t}"/>`}).join('')}
 if(o.k==='axes'){let x=o.o[0],y=o.o[1],out=`<g stroke="#b7c2b1" fill="none"><path d="M${x-245} ${y}H${x+260}l-8 -4m8 4l-8 4M${x} ${y+60}V${y-330}l-4 8m4 -8l4 8"/></g><text class="axis-label" x="${x+268}" y="${y+6}">x</text><text class="axis-label" x="${x+12}" y="${y-320}">y</text><text class="point-label" x="${x-25}" y="${y+27}">O</text>`;for(let i=-2;i<=2;i++){if(i)out+=`<path d="M${x+i*80} ${y-5}v10" stroke="#9caf9b"/><text class="axis-label" x="${x+i*80}" y="${y+28}" text-anchor="middle">${i}</text>`}for(let j=1;j<=3;j++)out+=`<path d="M${x-5} ${y-j*80}h10" stroke="#9caf9b"/><text class="axis-label" x="${x-20}" y="${y-j*80+5}" text-anchor="end">${j}</text>`;return out}
 return'';
}
/** Tool motion takes the SAME eased progress as the emerging stroke. */
export function toolFor(s,t){
 const o=s.obj, u=Math.max(0,Math.min(1,t));
 const floating=(markup,p,amount=10)=>{
  // A slight lift while transferring an instrument; no distortion of the final pose.
  const dy=-amount*Math.sin(Math.PI*u),scale=1+.03*Math.sin(Math.PI*u);
  return `<g transform="translate(${p[0]} ${p[1]+dy}) scale(${scale}) translate(${-p[0]} ${-p[1]})" class="moving-instrument">${markup}</g>`;
 };
 const caption=(p,label)=>`<g class="instrument-caption"><rect x="${p[0]-108}" y="${p[1]-61}" width="216" height="29" rx="9" fill="#fffdf2" stroke="#d9bc6b"/><text x="${p[0]}" y="${p[1]-42}" text-anchor="middle" font-size="14" font-weight="bold" fill="#775324">${escapeXml(label)}</text></g>`;
 const sq=(target,edge,tSlide=1,mode='slide')=>{
  if(!edge||!target)return'';
  const pose=setSquareSlidePose(target,edge[0],edge[1],tSlide,75);
  const f=perpendicularFrame(target,edge[0],edge[1]);
  const position=mode==='place'?lerp([pose.at[0]-65,pose.at[1]-52],pose.at,u):pose.at;
  const along=[position[0]+f.unit[0]*f.length,position[1]+f.unit[1]*f.length];
  return setSquare(position,along,'g',1,{side:f.side,size:Math.max(195,f.altitude+38)});
 };
 if(s.kind==='compassMeasure'){
  const r=mix(s.r0??30,s.r,u),c=s.c;
  return compass(c,r,s.a,'g',1)+caption(c,s.label||'Đo độ dài bằng compa');
 }
 if(s.kind==='compass')return compass(lerp(s.from||s.c,s.c,u),mix(s.r0??65,s.r,u),s.a);
 if(s.kind==='transfer'){
  const p=lerp(s.from,s.c,u),a=shortestAngleLerp(s.fromAngle??s.a,s.a,u);
  return floating(compass(p,s.r,a),p,16)+caption(p,s.label||'Giữ nguyên độ mở compa');
 }
 if(s.kind==='arc')return compass(o.c,o.r,mix(o.a,o.b,u));
 if(s.kind==='protractorMeasure'){
  const alpha=s.degrees*u;
  return protractor(s.o,alpha,'g',1,s.rotation||0,s.face||1)+caption(s.o,`Đo góc ${Number(alpha.toFixed(1))}°`);
 }
 if(s.kind==='protractorTransfer'){
  const o=lerp(s.from,s.to,u), a=shortestAngleLerp((s.fromAngle||0)*Math.PI/180,(s.toAngle||0)*Math.PI/180,u)*180/Math.PI;
  return floating(protractor(o,s.degrees,'g',1,a,s.face||1),o,18)+caption(o,'Dời thước, giữ số đo góc');
 }
 if(s.kind==='protractor')return protractor(lerp(s.from||[s.o[0]+55,s.o[1]-55],s.o,u),null,'g',1,s.rotation||0,s.face||1);
 if(s.kind==='protractorMark'){
  const deg=s.degrees*u,rot=(s.rotation||0)*Math.PI/180,face=s.face||1;
  const p=polar(s.o,215,rot-face*deg*Math.PI/180);
  return protractor(s.o,deg,'g',1,s.rotation||0,face)+pencil(p,-43,.85);
 }
 if(s.kind==='protractorLift'){
  const p=[s.o[0]+u*65,s.o[1]-u*65];
  return protractor(p,s.degrees,'g',1-u,s.rotation||0,s.face||1);
 }
 if(s.kind==='parallelSlide'){
  const p=lerp(s.from,s.to,u),edge=s.edge||[s.a,s.b];
  return ruler(s.a,s.b)+setSquare(p,[p[0]+(edge[1][0]-edge[0][0]),p[1]+(edge[1][1]-edge[0][1])]);
 }
 if(['setsquarePlace','setsquareSlide','setsquare'].includes(s.kind)){
  const edge=s.edge||[s.a,s.b];
  const target=s.target||s.a;
  if(s.kind==='setsquarePlace')return sq(target,edge,0,'place');
  return sq(target,edge,u,'slide');
 }
 if(s.kind==='setsquareLift'){
  const edge=s.edge, target=s.target;
  if(!edge||!target)return'';
  const f=perpendicularFrame(target,...edge), p=[f.foot[0]+55*u,f.foot[1]-55*u],b=[p[0]+f.unit[0]*f.length,p[1]+f.unit[1]*f.length];
  return setSquare(p,b,'g',1-u,{side:f.side,size:Math.max(195,f.altitude+38)});
 }
 if(s.kind==='ruler'){
  const a=lerp([s.a[0]+55,s.a[1]-65],s.a,u), b=lerp([s.b[0]+55,s.b[1]-65],s.b,u);
  return ruler(a,b);
 }
 if(s.kind==='setsquareLine'||s.kind==='line'){
  if(!o)return'';
  const tip=lerp(o.a,o.b,u);
  if(s.viaSetSquare||s.kind==='setsquareLine'){
   const edge=s.edge, target=s.target|| (edge&&(dist(o.a,projectToLine(o.a,...edge))>=dist(o.b,projectToLine(o.b,...edge))?o.a:o.b));
   return sq(target,edge,1)+pencil(tip,-48,.9);
  }
  if(s.viaParallel){
   const edge=s.edge;
   return ruler(edge[0],edge[1])+setSquare(o.a,[o.a[0]+o.b[0]-o.a[0],o.a[1]+o.b[1]-o.a[1]])+pencil(tip,-48,.9);
  }
  return ruler(o.a,o.b)+pencil(tip,-48,.9);
 }
 if(s.kind==='lift')return ruler([s.a[0]+u*65,s.a[1]-u*70],[s.b[0]+u*65,s.b[1]-u*70],'g',1-u)+`<g opacity="${1-u}">${pencil([s.b[0]+u*20,s.b[1]-u*70],-48,.9)}</g>`;
 if(s.kind==='parabola')return parabolaTool([s.o[0]+65*(1-u),s.o[1]-60*(1-u)]);
 if(s.kind==='curve'){
  const x=-200+400*u;
  return parabolaTool(o.o)+pencil([o.o[0]+x,o.o[1]-x*x/160],-38,.85);
 }
 if(s.kind==='paralift')return parabolaTool([s.o[0]+u*70,s.o[1]-u*55],'g',1-u);
 if(s.kind==='free')return pencil(partialPts(o.pts,u).at(-1),-43,.95);
 if(s.kind==='erase'){
  const p=partialPts(s.pts,u).at(-1);
  return eraser([p[0]+Math.sin(u*55)*7,p[1]+Math.sin(u*55)*6],-15+4*Math.sin(u*55));
 }
 return'';
}
