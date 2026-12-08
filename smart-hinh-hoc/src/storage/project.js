import {lessons} from '../lessons/registry.js';
export const STORAGE_KEY='smart-hinh-hoc.project.v1';
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const num=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=10000;
const p=x=>Array.isArray(x)&&x.length===2&&x.every(num);
export function validateShape(s){
 if(!plain(s))throw new Error('Đối tượng hình không hợp lệ.');
 const flags={...(s.aux===true?{aux:true}:{}),...(s.result===true?{result:true}:{})};
 if(s.k==='point'&&p(s.p)&&typeof s.name==='string'&&s.name.length<=20)return{k:'point',p:s.p,name:s.name,dx:num(s.dx)?s.dx:10,dy:num(s.dy)?s.dy:-12,...(typeof s.id==='string'&&s.id.length<100?{id:s.id}:{}),...flags};
 if(s.k==='line'&&p(s.a)&&p(s.b))return{k:'line',a:s.a,b:s.b,...(typeof s.refA==='string'&&s.refA.length<100?{refA:s.refA}:{}),...(typeof s.refB==='string'&&s.refB.length<100?{refB:s.refB}:{}),...flags};
 if(s.k==='arc'&&p(s.c)&&num(s.r)&&s.r>0&&s.r<=400)return{k:'arc',c:s.c,r:s.r,a:num(s.a)?s.a:0,b:num(s.b)?s.b:Math.PI*2,...flags};
 if(s.k==='free'&&Array.isArray(s.pts)&&s.pts.length>=2&&s.pts.length<=16000&&s.pts.every(p))return{k:'free',pts:s.pts,...flags};
 if(s.k==='ticks'&&p(s.a)&&p(s.b)&&Number.isInteger(s.count||1)&&(s.count||1)>0&&(s.count||1)<=5)return{k:'ticks',a:s.a,b:s.b,count:s.count||1,...(Number.isInteger(s.markerFor)?{markerFor:s.markerFor}:{}),...flags};
 if(s.k==='right'&&p(s.p)&&p(s.u)&&p(s.v))return{k:'right',p:s.p,u:s.u,v:s.v,...flags};
 if(s.k==='anglemark'&&p(s.p)&&num(s.a)&&num(s.b)&&num(s.r))return{k:'anglemark',p:s.p,a:s.a,b:s.b,r:s.r,count:Number.isInteger(s.count)&&s.count>0&&s.count<=3?s.count:1,...flags};
 if(s.k==='label'&&p(s.p)&&typeof s.text==='string'&&s.text.length<=120)return{k:'label',p:s.p,text:s.text,...flags};
 throw new Error('Tệp chứa hình không hợp lệ hoặc vượt giới hạn.');
}
export function parseProject(text){
 if(typeof text!=='string'||text.length>2_000_000)throw new Error('Tệp phải là JSON nhỏ hơn 2 MB.');
 let d;try{d=JSON.parse(text)}catch{throw new Error('Không đọc được tệp JSON.');}
 if(!plain(d)||d.app!=='smart-hinh-hoc'||d.version!==1)throw new Error('Tệp không đúng định dạng Smart Hình Học V1.');
 if(!Object.hasOwn(lessons,d.lessonId))throw new Error('Bài dựng trong tệp chưa được hỗ trợ.');
 if(!Array.isArray(d.shapes)||d.shapes.length>200)throw new Error('Tệp tối đa 200 đối tượng.');
 if(!Number.isInteger(d.angle)||d.angle<1||d.angle>180)throw new Error('Số đo góc phải từ 1° đến 180°.');
 const shapes=d.shapes.map(validateShape);if(shapes.reduce((n,s)=>n+(s.pts?.length||0),0)>16000)throw new Error('Tệp có quá nhiều điểm nét chì.');
 const max=lessons[d.lessonId].steps.length;
 if(!Number.isInteger(d.cursor)||d.cursor<0||d.cursor>max)throw new Error('Bước dựng trong tệp không hợp lệ.');
 return{app:d.app,version:1,title:typeof d.title==='string'?d.title.slice(0,120):'Bài dựng của tôi',lessonId:d.lessonId,cursor:d.cursor,angle:d.angle,mode:d.mode==='free'?'free':'lesson',shapes,gridMode:['white','dots','notebook'].includes(d.gridMode)?d.gridMode:'dots',segmentLength:num(d.segmentLength)&&d.segmentLength>=1&&d.segmentLength<=15?d.segmentLength:6};
}
export function readLocal(storage=globalThis.localStorage){const text=storage.getItem(STORAGE_KEY);return text?parseProject(text):null;}
export function writeLocal(data,storage=globalThis.localStorage){storage.setItem(STORAGE_KEY,JSON.stringify(data));}
export function downloadFile(filename,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
