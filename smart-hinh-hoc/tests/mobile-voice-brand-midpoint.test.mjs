import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {demos,demoList} from '../src/data/demos.js';
import {renderGuidedScene,validateDemo} from '../src/guide/engine.js';
import {getLessonLabelLayout,verifyLabelLayout} from '../src/guide/labelPlan.js';
import {VoiceGuide,isVietnameseVoice} from '../src/guide/voice-guide.js';

function createMockSynth(initialVoices=[]){
 let voices=initialVoices.slice();
 const listeners=new Map();
 const spoken=[];
 const state={speaking:false,paused:false,pending:false,cancelCount:0,resumeCount:0,pauseCount:0,activeUtterance:null};
 return {
  get speaking(){return state.speaking;},
  set speaking(v){state.speaking=v;},
  get paused(){return state.paused;},
  set paused(v){state.paused=v;},
  get pending(){return state.pending;},
  set pending(v){state.pending=v;},
  get cancelCount(){return state.cancelCount;},
  get resumeCount(){return state.resumeCount;},
  get spoken(){return spoken;},
  getVoices(){return voices;},
  setVoices(next){
   voices=next.slice();
   for(const fn of listeners.get('voiceschanged')||[])fn();
  },
  addEventListener(type,fn){
   if(!listeners.has(type))listeners.set(type,new Set());
   listeners.get(type).add(fn);
  },
  removeEventListener(type,fn){listeners.get(type)?.delete(fn);},
  speak(utt){
   state.speaking=true;
   state.paused=false;
   state.activeUtterance=utt;
   spoken.push(utt);
   utt.onstart?.({utterance:utt});
  },
  pause(){
   if(state.speaking){state.paused=true;state.pauseCount++;}
  },
  resume(){
   state.resumeCount++;
   if(state.paused)state.paused=false;
  },
  cancel(){
   state.cancelCount++;
   state.speaking=false;
   state.paused=false;
   state.pending=false;
   state.activeUtterance=null;
  },
  triggerError(code='language-unavailable'){
   const u=state.activeUtterance;
   state.speaking=false;
   state.activeUtterance=null;
   u?.onerror?.({error:code});
  },
  finishActive(){
   const u=state.activeUtterance;
   state.speaking=false;
   state.activeUtterance=null;
   u?.onend?.({utterance:u});
  }
 };
}

class MockUtterance{
 constructor(text){
  this.text=text;
  this.lang='';
  this.voice=null;
  this.rate=1;
  this.pitch=1;
 }
}

test('Logo An Phúc & thương hiệu "Web vẽ hình của Trung tâm An Phúc" hiện diện đầy đủ từ tệp nguồn đến cấu hình build/serve',()=>{
 assert.equal(fs.existsSync(new URL('../Logo/logo.jpg',import.meta.url)),true,'Phải có tệp Logo/logo.jpg');
 const serveSrc=fs.readFileSync(new URL('../scripts/serve.mjs',import.meta.url),'utf8');
 const buildSrc=fs.readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
 assert.match(serveSrc,/\.jpg'\s*:\s*'image\/jpeg'/,'scripts/serve.mjs phải phục vụ MIME image/jpeg');
 assert.match(buildSrc,/'Logo'/,'scripts/build.mjs phải sao chép thư mục Logo vào dist/');

 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const classic=fs.readFileSync(new URL('../classic.html',import.meta.url),'utf8');
 const appJs=fs.readFileSync(new URL('../src/guide/app.js',import.meta.url),'utf8');
 const css=fs.readFileSync(new URL('../src/guide/style.css',import.meta.url),'utf8');

 for(const fileText of [html,classic,appJs]){
  assert.match(fileText,/Web vẽ hình của Trung tâm An Phúc/);
 }
 for(const fileText of [html,classic]){
  assert.match(fileText,/\/Logo\/logo\.jpg/);
 }
 for(const selector of ['.brand-logo','.sidebar-collapsed','scroll','overflow-x: auto','position: sticky']){
  assert.ok(css.includes(selector),`Thiếu quy tắc tối ưu hiển thị ${selector} trong style.css`);
 }
});

test('Giọng đọc Mobile: hỗ trợ thiết bị trả getVoices() rỗng, chuẩn OEM vie/VN, không gọi cancel() khi idle và phục hồi paused',()=>{
 // 1. Nhận diện mã giọng tiếng Việt đa dạng trên Android / Samsung / Edge
 assert.equal(isVietnameseVoice({lang:'vi-VN'}),true);
 assert.equal(isVietnameseVoice({lang:'vi_VN'}),true);
 assert.equal(isVietnameseVoice({lang:'vie-VN'}),true);
 assert.equal(isVietnameseVoice({lang:'',name:'HoaiMy Vietnamese'}),true);
 assert.equal(isVietnameseVoice({lang:'en-US',name:'Vietnamese'}),false);

 // 2. Mobile Chrome/Safari trả getVoices() === [] -> vẫn cho phép bật loa, không gọi synth.cancel() lúc idle, gắn lang = vi-VN
 const mobileSynth=createMockSynth([]);
 const vgMobile=new VoiceGuide({synth:mobileSynth,UtteranceCtor:MockUtterance,storage:null});
 assert.equal(vgMobile.state.rawVoiceCount,0);
 assert.equal(vgMobile.canAttemptSpeak,true);
 assert.equal(vgMobile.state.status,'idle');

 vgMobile.setEnabled(true,{fromUserGesture:true});
 // Giả lập hàng đợi speechSynthesis bị kẹt paused từ lần trước
 mobileSynth.paused=true;
 const res=vgMobile.speak('Em mở compa rộng hơn nửa đoạn A B.');
 assert.equal(res.spoken,true);
 assert.equal(mobileSynth.cancelCount,0,'Không gọi speechSynthesis.cancel() khi không có câu đang phát để tránh lỗi mất tiếng iOS/Android');
 assert.equal(mobileSynth.resumeCount,1,'Phải gọi resume() giải kẹt hàng đợi paused trước khi speak');
 assert.equal(mobileSynth.spoken.length,1);
 assert.equal(mobileSynth.spoken[0].lang,'vi-VN');
 assert.equal(mobileSynth.spoken[0].voice,null);
 mobileSynth.finishActive();

 // 3. Nếu OS thật sự không có bộ đọc vi-VN và báo onerror language-unavailable -> chuyển trạng thái trung thực
 vgMobile.speak('Kiểm tra lỗi thiếu gói tiếng Việt.');
 mobileSynth.triggerError('language-unavailable');
 assert.equal(vgMobile.state.status,'no-vietnamese-voice');
 assert.match(vgMobile.state.missingVoiceMessage,/vi-VN/);
 vgMobile.dispose();
});

test('Chuẩn hóa 100% dựng trung điểm bằng Compa ở Lớp 6–9 (14 bài nâng cấp + toàn bộ 21 bài trung điểm)',()=>{
 const upgradedIds=['H6-27','H6-31','H7-15','H7-16','H7-27','H7-28','H7-31','H8-05','H8-09','H8-11','H8-14','H8-15','H8-29','H8-31'];
 const allMidpointIds=['H6-13','H7-21','H9-05','H9-17','H9-18','H9-28','H9-29',...upgradedIds];

 for(const id of allMidpointIds){
  const lesson=demos[id];
  assert.ok(lesson,`Thiếu bài ${id}`);
  assert.ok(validateDemo(lesson),id);
  assert.equal(lesson.proof?.verified,true,`${id} proof.verified phải là true`);
  assert.ok(lesson.tools.includes('Compa'),`${id} phải có Compa trong tools`);

  const arcs=lesson.steps.filter(s=>s.action?.type==='arc');
  const transfers=lesson.steps.filter(s=>s.action?.type==='compassTransfer');
  const rulerMid=lesson.steps.filter(s=>s.action?.type==='rulerMarkFocus'&&/trung điểm/i.test(`${s.title} ${s.action.badge||''}`));
  assert.ok(arcs.length>=4,`${id} phải có tối thiểu 4 cung tròn compa dựng trung điểm (hiện có ${arcs.length})`);
  assert.ok(transfers.length>=1,`${id} phải có thao tác dời compa giữ nguyên độ mở`);
  assert.equal(rulerMid.length,0,`${id} không được dùng thước đo chia đôi để lấy trung điểm`);

  const layout=getLessonLabelLayout(lesson);
  const probs=verifyLabelLayout(layout);
  assert.equal(probs.length,0,`${id} không được có va chạm nhãn chính: ${JSON.stringify(probs)}`);

  const svg=renderGuidedScene(lesson,{cursor:lesson.steps.length,busy:false,progress:0},{grid:'notebook',showAux:true,showTools:false});
  assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`${id} render SVG có giá trị không hợp lệ`);
 }

 // Đảm bảo không có bài nào (ngoài H7-20 gấp giấy & H6-14 kiểm tra) còn chấm/đo trung điểm không có compa
 for(const l of demoList){
  if(l.id==='H7-20'||l.id==='H6-14')continue;
  const instances=Array.isArray(l.variants)?l.variants.map(v=>v.lesson):[l];
  for(const inst of instances){
   const dotsMid=inst.steps.some(s=>
    s.action?.type==='point'&&
    /(?:chấm|xác định|lấy)\s+trung điểm/i.test(s.title||'')&&
    !inst.steps.slice(0,inst.steps.indexOf(s)).some(prev=>prev.action?.type==='arc')
   );
   assert.equal(dotsMid,false,`${inst.id} vẫn chấm trung điểm trước khi quay cung compa`);
  }
 }
});
