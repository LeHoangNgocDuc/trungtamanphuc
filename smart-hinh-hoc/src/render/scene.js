import {defs} from '../instruments/index.js';
import {drawing,toolFor} from './primitives.js';
import {layoutFromShapes} from './labelLayout.js';
import {escapeXml,lerp,xy,clamp,easeInOutCubic,easeOutQuad} from '../core/geometry.js';

const sceneLayoutCache=new WeakMap();
function cachedSceneLabels(lesson){
 let m=sceneLayoutCache.get(lesson);
 if(m)return m;
 const all=[...(lesson.base||[]),...(lesson.steps||[]).flatMap(s=>[...(s.add||[]),...(s.obj?[s.obj]:[])])].filter(Boolean);
 m=layoutFromShapes(all,{fontSize:20,bounds:{x0:12,y0:70,x1:948,y1:642}}).labels;
 sceneLayoutCache.set(lesson,m);
 return m;
}
// Practice pointer coordinates must invert precisely this camera transform.
export const LESSON_CAMERA_Y=-58;
function partial(pts,t){const n=(pts.length-1)*t,j=Math.floor(n);return pts.slice(0,j+1).concat(j<pts.length-1?[lerp(pts[j],pts[j+1],n-j)]:[]);}
const erasePath=pts=>`<path d="M${pts.map(xy).join('L')}" fill="none" stroke="black" stroke-width="36" stroke-linecap="round"/>`;
export function sceneShapes(lesson,state){return [...lesson.base,...lesson.steps.slice(0,state.cursor).flatMap(s=>s.add)];}
export function gridBackground(grid='dots'){
 const mode=grid===true?'dots':grid===false?'white':grid;
 return mode==='notebook'?'<rect width="960" height="650" fill="#fff"/><rect width="960" height="650" fill="url(#gnotebook)"/>':mode==='dots'?'<rect width="960" height="650" fill="url(#ggrid)"/>':'';
}
const writes=s=>Boolean(s&&(['line','setsquareLine'].includes(s.kind)||s.cleanupAux));
/** A newly completed main line cleans up earlier auxiliary marks, never future marks. */
function auxAlpha(lesson,state,born,showAux){
 if(showAux)return 1;
 if(lesson.steps.slice(born+1,state.cursor).some(writes))return 0;
 const s=state.busy?lesson.steps[state.cursor]:null;
 if(writes(s)&&state.cursor>born){
  // The last ~500ms of a 2000ms stroke are reserved for the helper fade.
  const period=Math.min(.5,500/(s.duration||1700));
  const start=1-period;
  return state.progress<=start?.8:.8*(1-easeOutQuad(clamp((state.progress-start)/period,0,1)));
 }
 return .8;
}
function shapeWithOpacity(o,alpha,labelMap=null){return alpha<=0?'':o.aux?`<g opacity="${alpha}">${drawing(o,1,labelMap)}</g>`:drawing(o,1,labelMap);}
function pulseAt(s,t){
 const p=s?.target||s?.c||s?.o||s?.obj?.c||s?.obj?.a||s?.a;
 if(!Array.isArray(p)||p.length!==2)return'';
 const size=8+15*t,op=.45*(1-t);
 return `<g pointer-events="none"><circle cx="${p[0]}" cy="${p[1]}" r="${size}" fill="none" stroke="#e1a635" stroke-width="3" opacity="${op}"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#e6b64c" opacity="${.24*(1-t)}"/></g>`;
}
export function renderScene(lesson,state,{showAux=false,showTools=true,grid='dots'}={}){
 const current=state.busy?lesson.steps[state.cursor]:null;
 const t=clamp(state.progress||0,0,1),motion=current&&['line','setsquareLine','arc','curve','free','erase'].includes(current.kind)?(state.strokeProgress??easeOutQuad(t)):(state.movementProgress??easeInOutCubic(t));
 const collected=lesson.base.map(o=>({o,born:-1}));
 for(let i=0;i<state.cursor;i++)for(const o of lesson.steps[i].add)collected.push({o,born:i});
 let mask=collected.filter(({o})=>o.k==='erased').map(({o})=>erasePath(o.pts)).join('');
 if(current?.kind==='erase')mask+=erasePath(partial(current.pts,motion));
 const labelMap=cachedSceneLabels(lesson);
 let content=collected.map(({o,born})=>shapeWithOpacity(o,o.aux?auxAlpha(lesson,state,born,showAux):1,labelMap)).join('');
 if(current){
  if(['arc','line','setsquareLine','curve','free'].includes(current.kind)){
   // Exactly the same progress is used for toolFor and drawing.
   content+=drawing(current.obj,motion,labelMap);
  }else if(['reveal','protractorMark'].includes(current.kind)){
   content+=current.add.map(o=>o.aux?`<g opacity="${showAux?1:.8}">${drawing(o,motion,labelMap)}</g>`:drawing(o,motion,labelMap)).join('');
  }
 }
 const tool=showTools&&current?toolFor(current,motion):'';
 const mark=current?pulseAt(current,motion):'';
 return `<title>${escapeXml(lesson.title)}</title>${defs()}${gridBackground(grid)}<defs><mask id="eraseMask" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="650"><rect width="960" height="650" fill="white"/>${mask}</mask></defs><g transform="translate(0 ${LESSON_CAMERA_Y})"><g mask="url(#eraseMask)">${content}</g>${mark}${tool}</g>`;
}
export function renderBoard(shapes,{grid='dots',tool='',showAux=false}={}){
 const vis=shapes.filter(o=>showAux||!o.aux);
 const {labels:labelMap}=layoutFromShapes(vis,{fontSize:20,bounds:{x0:12,y0:64,x1:948,y1:642}});
 return defs()+gridBackground(grid)+vis.map(o=>drawing(o,1,labelMap)).join('')+tool;
}
export function svgDocument(markup){return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="960" height="650" viewBox="0 0 960 650"><style>.point-label{font:italic 22px Georgia,serif;fill:#253d38;paint-order:stroke;stroke:#fbfaf5;stroke-width:5}.axis-label{font:18px Arial,sans-serif;fill:#668072}</style><rect width="960" height="650" fill="#fbfaf5"/>${markup}</svg>`;}
