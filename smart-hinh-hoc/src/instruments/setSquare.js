import {angle,xy,dist,perpendicularFrame} from '../core/geometry.js';
import {brandSeal} from './defs.js';
/**
 * The origin (0,0) is the REAL 90-degree vertex. Local edges +X and +Y
 * are the two perpendicular edges; the hypotenuse is NEVER used for tracing.
 * `options.target` chooses the correct face with a 2D cross-product.
 */
export function setSquare(at,along,pre='g',opacity=1,options={}){
 const frame=options.target?perpendicularFrame(options.target,at,along):null;
 const sideSign=options.side??frame?.side??1;
 const leg=Math.max(195,Math.min(490,options.size??((frame?.altitude??0)+38)));
 const turn=angle(at,along)*180/Math.PI;
 const ticks=Array.from({length:Math.floor(leg/10)},(_,i)=>{
  const n=i*10, depth=i%5===0?15:i%2===0?9:6;
  return `<path d="M${n} 2v${depth}M2 ${n}h${depth}" stroke="#367d70" stroke-width=".9"/>`
 }).join('');
 const hole=Math.max(65,leg-80);
 return `<g transform="translate(${xy(at)}) rotate(${turn}) scale(1 ${sideSign})" opacity="${opacity}" filter="url(#${pre}shadow)" data-tool="set-square" data-vertex="${xy(at)}" data-face="${sideSign}">
  <path d="M-7 -7L${leg+11} -7L-7 ${leg+11}Z" fill="url(#${pre}plastic)" fill-opacity=".89" stroke="#428d80" stroke-width="2" stroke-linejoin="round"/>
  <path d="M40 40L${hole} 40L40 ${hole}Z" fill="#ffffff" fill-opacity=".18" stroke="#8abaaa" stroke-width="1.2"/>
  <path d="M0 0h24v24H0" fill="none" stroke="#235b52" stroke-width="1.6"/>${ticks}
  <g transform="translate(34 34) scale(1 ${sideSign}) rotate(${-turn})">${brandSeal(0,0,pre,.66)}</g>
  <g transform="translate(85 32) scale(1 ${sideSign}) rotate(${-turn})"><text x="0" y="0" font-size="12" font-weight="bold" fill="#285d54">Ê-KE · 90°</text></g>
 </g>`;
}
/** Pose to slide from 75px to the true foot H while keeping +X along BC. */
export function setSquareSlidePose(A,B,C,t=1,offset=75){
 const f=perpendicularFrame(A,B,C);
 const a=[f.foot[0]-f.unit[0]*offset*(1-t),f.foot[1]-f.unit[1]*offset*(1-t)];
 const b=[a[0]+f.unit[0]*f.length,a[1]+f.unit[1]*f.length];
 return {...f,at:a,along:b};
}
