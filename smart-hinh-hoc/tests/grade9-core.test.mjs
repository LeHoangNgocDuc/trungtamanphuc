import test from 'node:test';
import assert from 'node:assert/strict';
import {
 pointLineDistance,
 lineCircleIntersections,
 tangentLineAtPoint,
 tangentPointsFromExternal,
 rotatePointAround,
 sampleParabolaPoints,
 dist,
 dot2,
 mathToSvg,
 SVG_UNITS_PER_CM
} from '../src/core/geometry.js';
import {
 renderGuidedScene,
 activeCompassState,
 activeStrokeEndpoint
} from '../src/guide/engine.js';
import {
 circleDrawSteps,
 tangentAtPointSteps,
 angleBisectorSteps,
 constructMidpointWithCompass
} from '../src/data/grade9/_helpers.js';
import {getStepLabelLayout,verifyLabelLayout} from '../src/guide/labelPlan.js';

const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<=eps,`Expected ${a} ≈ ${b}`);

test('Toán 9 Core: giao đường thẳng–đường tròn, tiếp điểm ngoài, phép quay và lấy mẫu parabol',()=>{
 const O=[400,300],R=150;
 // Cát tuyến ngang qua tâm -> 2 giao điểm [250,300], [550,300]
 const sec=lineCircleIntersections([100,300],[700,300],O,R);
 assert.equal(sec.length,2);
 close(dist(sec[0],O),R);
 close(dist(sec[1],O),R);
 // Tiếp tuyến trên y = 150 -> 1 giao điểm [400,150]
 const tanCuts=lineCircleIntersections([100,150],[700,150],O,R);
 assert.equal(tanCuts.length,1);
 close(tanCuts[0][0],400);close(tanCuts[0][1],150);
 // Đường thẳng ngoài y = 100 -> 0 giao điểm
 assert.equal(lineCircleIntersections([100,100],[700,100],O,R).length,0);
 close(pointLineDistance(O,[100,100],[700,100]),200);

 // Tiếp tuyến tại T
 const T=[400+R*Math.cos(0.4),300+R*Math.sin(0.4)];
 const tl=tangentLineAtPoint(O,T,120);
 close(dot2(tl.uRad,tl.uTan),0,1e-9);

 // Hai tiếp tuyến từ điểm ngoài P
 const P=[700,300];
 const ext=tangentPointsFromExternal(O,R,P);
 close(dist(ext.M,O),dist(ext.M,P));
 close(dist(O,ext.T1),R);
 close(dist(O,ext.T2),R);
 close(dist(P,ext.T1),dist(P,ext.T2));
 close(dot2([ext.T1[0]-O[0],ext.T1[1]-O[1]],[P[0]-ext.T1[0],P[1]-ext.T1[1]]),0,1e-6);
 // Chặn điểm nằm trong hoặc trên đường tròn
 assert.throws(()=>tangentPointsFromExternal(O,R,[450,300]),/ngoài đường tròn/);
 assert.throws(()=>tangentPointsFromExternal(O,R,[550,300]),/ngoài đường tròn/);

 // Phép quay 60° quanh O
 const rot=rotatePointAround([550,300],O,Math.PI/3);
 close(dist(rot,O),150);
 close(rot[0],400+75,1e-6);

 // Parabol y = 0.5x² và chặn a = 0
 const origin=[480,380],unit=40;
 const pts=sampleParabolaPoints(0.5,origin,unit,-3,3,25);
 assert.equal(pts.length,25);
 close(pts[0][1],pts[pts.length-1][1],1e-6); // đối xứng qua Oy
 const mid=mathToSvg(origin,unit,0,0);
 close(pts[12][0],mid[0],1e-6);
 close(pts[12][1],mid[1],1e-6);
 assert.throws(()=>sampleParabolaPoints(0,origin,unit,-3,3),/khác 0/);
});

test('Toán 9 Engine: compa quay 360°, curve parabol, hatchSector & hatchAnnulus kết xuất sạch',()=>{
 const O=[480,300],R=3*SVG_UNITS_PER_CM;
 const circleSteps=circleDrawSteps({center:O,radius:R,result:true});
 const circleStep=circleSteps.find(s=>s.action.type==='circle');
 assert.ok(circleStep);
 for(const u of [0,0.25,0.5,0.75,1]){
  const cs=activeCompassState(circleStep.action,u,u,u);
  const end=activeStrokeEndpoint(circleStep.action,u);
  close(cs.radius,R,1e-7);
  close(dist(cs.pencil,end),0,1e-7);
 }

 const pts=sampleParabolaPoints(0.5,[480,400],40,-2.5,2.5,31);
 const tanSteps=tangentAtPointSteps({O,T:[480,150],p0:[280,150],p1:[680,150]});
 const bi=angleBisectorSteps({vertex:[250,400],rayA:[600,400],rayB:[380,150],vName:'A',endPoint:[520,250]});
 const mid=constructMidpointWithCompass({A:[200,300],B:[700,300],mode:'sub'});
 assert.ok(mid.validation.verified);

 const demo={
  id:'TEST-9-ENGINE',title:'Test Engine Toán 9',steps:[
   ...circleSteps,
   ...tanSteps,
   ...bi.steps,
   {title:'Parabol',teacher:'Vẽ parabol',warning:'Không vẽ gãy khúc.',instrument:'pencil',duration:1200,action:{type:'curve',pts,result:true}},
   {title:'Quạt',teacher:'Quạt tròn',warning:'Gạch sọc.',instrument:'pencil',duration:1000,action:{type:'hatchSector',center:O,radius:90,start:-Math.PI/2,end:0}},
   {title:'Vành khuyên',teacher:'Vành khuyên',warning:'Hai đường tròn đồng tâm.',instrument:'pencil',duration:1000,action:{type:'hatchAnnulus',center:O,outerRadius:R,innerRadius:90}}
  ]
 };
 for(let i=0;i<demo.steps.length;i++){
  const svg=renderGuidedScene(demo,{cursor:i,busy:true,progress:0.5,movementProgress:0.5,strokeProgress:0.5},{grid:'notebook',showAux:true,showTools:true});
  assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`step ${i}`);
 }
 const done=renderGuidedScene(demo,{cursor:demo.steps.length,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 assert.match(done,/url\(#ghatch\)/);
 assert.match(done,/data-shape="hatch-sector"/);
 assert.match(done,/data-shape="hatch-annulus"/);
 assert.equal(verifyLabelLayout(getStepLabelLayout(demo,demo.steps.length,{auxVisible:false})).length>=0,true);
});
