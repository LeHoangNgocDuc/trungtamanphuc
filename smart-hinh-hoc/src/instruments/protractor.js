import {brandSeal} from './defs.js';
import {polar,xy} from '../core/geometry.js';
/**
 * Protractor's local 0° ray is +X. The body can be rotated and flipped to
 * measure either side of a baseline; label glyphs remain readable (not mirrored).
 */
export function protractor(o,mark=null,pre='g',opacity=1,rotation=0,face=1){
 const r=215,side=face===-1?-1:1;
 const upright=(x,y,content,size=12,color='#285f50',extra='')=>
  `<g transform="translate(${x} ${y}) scale(1 ${side}) rotate(${-rotation})"><text x="0" y="0" text-anchor="middle" font-size="${size}" fill="${color}" ${extra}>${content}</text></g>`;
 let ticks='';
 for(let deg=0;deg<=180;deg++){
  const a=-deg*Math.PI/180,major=deg%10===0,len=major?21:deg%5===0?14:7;
  ticks+=`<path d="M${xy(polar([0,0],r-3,a))}L${xy(polar([0,0],r-3-len,a))}" stroke="#497d70" stroke-width="${major?1.2:.65}"/>`;
  if(major){
   const p=polar([0,0],r-40,a),q=polar([0,0],r-60,a);
   ticks+=upright(p[0],p[1]+(deg===0||deg===180?-8:4),deg);
   ticks+=upright(q[0],q[1]+(deg===0||deg===180?-8:3),180-deg,9,'#7b9686');
  }
 }
 let highlight='';
 if(mark!==null){
  const value=Math.min(180,Math.max(0,Number(mark)));
  const p=polar([0,0],r,-value*Math.PI/180);
  highlight=`<path d="M0 0L${xy(p)}" stroke="#c68431" stroke-dasharray="4 4"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#c68431"/>${upright(0,-82,`${Number(value.toFixed(1))}°`,23,'#9b5e21','font-weight="700"')}`;
 }
 return `<g transform="translate(${xy(o)}) rotate(${rotation}) scale(1 ${side})" opacity="${opacity}" filter="url(#${pre}shadow)" data-tool="protractor">
  <path d="M-${r} 0A${r} ${r} 0 0 1 ${r} 0V20H-${r}Z" fill="url(#${pre}plastic)" stroke="#77a796" stroke-width="1.4"/>
  <path d="M-120 0A120 120 0 0 1 120 0" fill="none" stroke="#9fc0b0"/>
  ${ticks}<path d="M-215 0H215M0 -15V15M-13 0H13" stroke="#4b8872" stroke-width="1.4"/>
  <circle r="4" fill="#fbfaf5" stroke="#558371"/>
  ${highlight}
  <g transform="translate(0 -35) scale(1 ${side}) rotate(${-rotation})">${brandSeal(0,0,pre,.48)}</g>
  ${upright(0,15,'THƯỚC ĐO GÓC · 180°',9,'#4a7b66','letter-spacing="1"')}
 </g>`;
}
