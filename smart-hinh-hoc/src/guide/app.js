import {grades} from '../data/catalog.js';
import {demos,demoList} from '../data/demos.js';
import {ConstructionPlayer} from '../core/player.js';
import {renderGuidedScene,validateDemo} from './engine.js';
import {escapeXml} from '../core/geometry.js';
import {clientToSvg} from '../core/gridSnap.js';
import {setLabelOverride,clearLabelOverride,getLabelOverrides} from '../render/labelLayout.js';
import {invalidateLessonLayout} from './labelPlan.js';
import {FullscreenController,SvgViewportZoom} from './fullscreen.js';
import {VoiceGuide} from './voice-guide.js';

for(const lesson of demoList)validateDemo(lesson);
const $=id=>document.getElementById(id);
const lessonLookup=new Map(grades.flatMap(g=>g.chapters.flatMap(c=>c.lessons.map(l=>[l.id,{...l,grade:g.id,chapter:c}]))));
let grade=6,selected='H6-13',selectedVariant='',search='',grid='notebook',showAux=false,showTools=true,noticeTimer=null,rotateHintDismissed=false,booted=false;
const fontScaleOf=mode=>mode==='xlarge'?1.34:mode==='large'?1.16:1;
function activeLesson(id=selected){
 const base=demos[id];
 if(!base)return null;
 if(Array.isArray(base.variants)&&base.variants.length){
  const v=base.variants.find(x=>x.id===selectedVariant)||base.variants[0];
  return v?.lesson||base;
 }
 return base;
}

const instrumentNames={ruler:'Thước thẳng',compass:'Compa',setsquare:'Thước ê-ke',protractor:'Thước đo góc',pencil:'Bút chì',none:'Quan sát và kết luận'};
const normalize=value=>String(value).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pad2=n=>String(n).padStart(2,'0');

function note(text){
 const toast=$('toast');
 if(!toast)return;
 toast.textContent=text;
 toast.hidden=false;
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{toast.hidden=true;},4400);
}

const voice=new VoiceGuide({
 onStateChange:syncVoiceUI
});

const player=new ConstructionPlayer({
 onChange:render,
 isAudioBusy:()=>voice.enabled&&voice.isBusy,
 onStepStart:(stepIdx,token)=>{
  const lesson=activeLesson();
  const st=lesson?.steps[stepIdx];
  if(st&&voice.enabled){
   voice.speakStep(st,{
    onEnd:()=>player.notifyAudioDone(token)
   });
  }
 },
 onCancel:()=>voice.cancel(),
 onPause:()=>voice.pause(),
 onResume:token=>{
  if(voice.enabled){
   voice.resume({
    onEnd:()=>player.notifyAudioDone(token)
   });
  }
 }
});
player.reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;

const zoom=new SvgViewportZoom({
 svg:$('drawing'),
 onChange:syncZoomUI
});
if($('boardWrap'))zoom.attachGestures($('boardWrap'));

const fullscreen=new FullscreenController({
 target:$('app'),
 appRoot:$('app'),
 onChange:syncFullscreenUI,
 onNotice:note
});

function syncZoomUI(z=zoom.state){
 if($('zoomLevel'))$('zoomLevel').textContent=`${z.percent}%`;
 if($('zoomIn'))$('zoomIn').disabled=!z.canZoomIn;
 if($('zoomOut'))$('zoomOut').disabled=!z.canZoomOut;
 if($('zoomReset'))$('zoomReset').disabled=!z.isZoomed;
 if(booted)render();
}

function syncFullscreenUI(fs=fullscreen.state){
 const btn=$('fullscreenBtn');
 if(btn){
  btn.setAttribute('aria-pressed',String(fs.active));
  btn.innerHTML=fs.active?'<span aria-hidden="true">✕</span> <span>Thoát toàn màn hình</span>':'<span aria-hidden="true">⛶</span> <span>Toàn màn hình</span>';
 }
 const hint=$('rotateHint');
 if(hint){
  hint.hidden=!(fs.viewport.isPortraitPhone&&!rotateHintDismissed);
 }
 const collapseBtn=$('guideCollapseBtn');
 if(collapseBtn){
  collapseBtn.setAttribute('aria-expanded',String(!fs.guideCollapsed));
  collapseBtn.textContent=fs.guideCollapsed?'Mở hướng dẫn':'Thu gọn hướng dẫn';
 }
}

function syncVoiceUI(vs=voice.state){
 const toggle=$('voiceToggle');
 if(toggle){
  toggle.setAttribute('aria-pressed',String(vs.enabled));
  toggle.classList.toggle('is-on',vs.enabled);
  toggle.textContent=vs.enabled?'🔊 Giọng đọc: Đang bật (bấm để tắt)':vs.userActivated?'🔇 Giọng đọc: Đang tắt (bấm để bật)':'🔊 Bắt đầu học có giọng nói';
 }
 const card=$('teacherCard');
 if(card)card.classList.toggle('is-speaking',vs.status==='speaking');
 const badge=$('speakingBadge');
 if(badge)badge.hidden=vs.status!=='speaking';

 const notice=$('voiceNotice');
 if(notice){
  const showMsg=Boolean(vs.missingVoiceMessage&&(vs.enabled||vs.userActivated));
  notice.hidden=!showMsg;
  notice.textContent=showMsg?vs.missingVoiceMessage:'';
 }

 const rateSel=$('voiceRate');
 if(rateSel&&rateSel.value!==String(vs.rate)){
  const matched=[...(rateSel.options||[])].some(o=>o.value===String(vs.rate));
  if(matched)rateSel.value=String(vs.rate);
 }

 const voiceSel=$('voiceSelect');
 const voiceRow=$('voiceSelectRow');
 if(voiceSel){
  const sig=vs.voices.map(v=>v.voiceURI||v.name).join('|');
  if(voiceSel.dataset.sig!==sig){
   voiceSel.replaceChildren();
   if(!vs.voices.length){
    const opt=document.createElement('option');
    opt.value='';
    opt.textContent=vs.voicesLoaded?'Chưa phát hiện giọng vi-VN':vs.rawVoiceCount===0?'Giọng tiếng Việt của thiết bị (vi-VN)':'Tự động chọn giọng vi-VN';
    voiceSel.append(opt);
   }else{
    for(const v of vs.voices){
     const opt=document.createElement('option');
     opt.value=v.voiceURI||v.name;
     opt.textContent=`${v.name} (${v.lang})`;
     voiceSel.append(opt);
    }
   }
   voiceSel.dataset.sig=sig;
  }
  if(vs.selectedVoiceURI)voiceSel.value=vs.selectedVoiceURI;
  voiceSel.disabled=vs.voices.length<=1;
  if(voiceRow)voiceRow.hidden=vs.voices.length===0&&vs.voicesLoaded;
 }
}

function tabUI(){
 document.querySelectorAll('[data-grade]').forEach(b=>{
  const active=Number(b.dataset.grade)===grade;
  b.classList.toggle('selected',active);
  b.setAttribute('aria-pressed',String(active));
 });
 const count=grades.find(g=>g.id===grade).chapters.reduce((n,c)=>n+c.lessons.length,0);
 $('gradeInfo').textContent=`${count} dạng bài · ${Object.values(demos).filter(x=>x.grade===grade).length} bài có hoạt ảnh`;
 $('catalogSummary').textContent=`${count} dạng · SGK Kết nối tri thức`;
}

function setDrawer(open){
 $('app').classList.toggle('menu-open',open);
 $('menuToggle').setAttribute('aria-expanded',String(open));
 $('backdrop').hidden=!open;
}

function renderCatalog(){
 const container=$('chapterList'),g=grades.find(g=>g.id===grade);
 container.replaceChildren();
 let visible=0;
 for(const ch of g.chapters){
  const lessons=ch.lessons.filter(l=>{
   if(!search)return true;
   const customTitle=demos[l.id]?.sidebarTitle||'';
   return normalize(`${l.id} ${l.title} ${customTitle}`).includes(normalize(search));
  });
  if(!lessons.length)continue;
  visible+=lessons.length;
  const chapter=document.createElement('details');
  chapter.className='chapter';
  chapter.open=Boolean(search)||ch.lessons.some(l=>l.id===selected);
  const summary=document.createElement('summary');
  const label=document.createElement('span');
  label.textContent=ch.title;
  label.style.flex='1';
  const count=document.createElement('span');
  count.className='count';
  count.textContent=String(lessons.length);
  summary.append(label,count);
  chapter.append(summary);
  const items=document.createElement('div');
  items.className='lesson-items';
  for(const l of lessons){
   const b=document.createElement('button');
   b.type='button';
   b.className='lesson-btn'+(selected===l.id?' active':'');
   b.setAttribute('aria-current',selected===l.id?'true':'false');
   const code=document.createElement('span');
   code.className='small-code';
   code.textContent=l.id;
   const name=document.createElement('span');
   name.className='lesson-name';
   name.textContent=demos[l.id]?.sidebarTitle||l.title;
   const state=document.createElement('span');
   state.className='status'+(demos[l.id]?' ready':'');
   state.textContent=demos[l.id]?'●':'○';
   state.title=demos[l.id]?(demos[l.id].status==='testing'?'Đang thử nghiệm · Chờ giáo viên nghiệm thu':'Có mô phỏng hoạt động'):'Chưa có mô phỏng';
   b.append(code,name,state);
   b.addEventListener('click',()=>choose(l.id));
   items.append(b);
  }
  chapter.append(items);
  container.append(chapter);
 }
 if(!visible){
  const p=document.createElement('p');
  p.textContent='Không có dạng bài phù hợp trong lớp này.';
  p.style.cssText='font-size:13px;color:#77909b;padding:12px;line-height:1.6';
  container.append(p);
 }
}

function choose(id,variantId=''){
 const item=lessonLookup.get(id);
 if(!item)return;
 voice.cancel();
 zoom.reset();
 selected=id;
 grade=item.grade;
 const base=demos[id];
 selectedVariant=Array.isArray(base?.variants)&&base.variants.length?(base.variants.some(v=>v.id===variantId)?variantId:base.variants[0].id):'';
 const lesson=activeLesson(id);
 $('app').dataset.lesson=id;
 $('app').dataset.template=lesson?.template==='v4'?'v4':'v3';
 history.replaceState(null,'',`#${encodeURIComponent(id)}`);
 player.load(lesson?.steps||[]);
 if($('stepJump'))$('stepJump').dataset.lesson='';
 tabUI();
 renderCatalog();
 render();
 setDrawer(false);
 if(!lesson)note('Bài này đã có trong mục lục nhưng chưa có kịch bản và hoạt ảnh. Hãy chọn một bài có dấu ● để xem mẫu.');
}

function switchGrade(g){
 grade=g;
 search='';
 $('lessonSearch').value='';
 const demo=demoList.find(l=>l.grade===g);
 choose(demo?.id||grades.find(x=>x.id===g)?.chapters[0]?.lessons[0]?.id);
}

function placeholder(id){
 return `<rect width="960" height="650" fill="#f7fbfa"/><g><circle cx="480" cy="238" r="63" fill="#e4f3ef"/><text x="480" y="256" text-anchor="middle" fill="#147c75" font-size="58" font-family="Georgia">Đ</text><text x="480" y="362" font-size="27" font-weight="700" fill="#285668" text-anchor="middle">Chưa có kịch bản mô phỏng</text><text x="480" y="410" text-anchor="middle" font-size="17" fill="#6c8993">${escapeXml(id)} · Đã có trong danh mục Toán ${grade}</text><text x="480" y="449" text-anchor="middle" font-size="15" fill="#668089">Chọn một bài có dấu ● để xem thao tác dụng cụ.</text></g>`;
}

function activeStepIndex(state,total){
 if(!total)return 0;
 return state.busy?Math.min(state.cursor,total-1):Math.min(Math.max(0,state.cursor-1),total-1);
}

function currentDisplayedStep(state=player.state){
 const lesson=activeLesson();
 if(!lesson)return null;
 const total=lesson.steps.length;
 const idx=lesson.template==='v4'?activeStepIndex(state,total):Math.min(state.cursor,Math.max(0,total-1));
 return lesson.steps[idx]||null;
}

function render(state=player.state){
 const item=lessonLookup.get(selected),base=demos[selected],lesson=activeLesson();
 if(!item)return;
 const isV4=lesson?.template==='v4';
 $('app').dataset.lesson=selected;
 $('app').dataset.template=isV4?'v4':'v3';
 const lessonCode=selected;
 $('lessonCode').textContent=lessonCode;
 $('lessonTitle').textContent=lesson?.title||item.title;
 $('lessonSubtitle').textContent=lesson?.subtitle||'Đang xây dựng kịch bản và hoạt ảnh hướng dẫn';
 if(typeof document!=='undefined'){
  document.title=`${lessonCode} · ${lesson?.title||item.title} — Web vẽ hình của Trung tâm An Phúc`;
 }
 $('sourceLabel').textContent=lesson?.source||`Mục lục KNTT · ${item.chapter.title}`;
 $('sourceNote').textContent=lesson?.sourceNote||'Mới phân loại theo dạng; chưa có quy trình dựng đã kiểm chứng.';

 const problemBanner=$('problemBanner'),problemText=$('problemText'),variantBar=$('variantBar');
 if(problemBanner&&problemText){
  if(lesson?.problem){
   problemBanner.hidden=false;
   problemText.textContent=lesson.problem;
  }else{
   problemBanner.hidden=true;
   problemText.textContent='';
  }
 }
 if(variantBar){
  if(Array.isArray(base?.variants)&&base.variants.length>1){
   variantBar.hidden=false;
   const sig=`${selected}:${selectedVariant}`;
   if(variantBar.dataset.sig!==sig){
    variantBar.replaceChildren(...base.variants.map(v=>{
     const btn=document.createElement('button');
     btn.type='button';
     btn.className='variant-btn'+(v.id===selectedVariant?' active':'');
     btn.setAttribute('aria-pressed',String(v.id===selectedVariant));
     btn.textContent=v.label;
     btn.onclick=()=>choose(selected,v.id);
     return btn;
    }));
    variantBar.dataset.sig=sig;
   }
  }else{
   variantBar.hidden=true;
   variantBar.replaceChildren();
   variantBar.dataset.sig='';
  }
 }

 const isReady=Boolean(lesson),total=lesson?.steps.length||0,cursor=state.cursor,complete=isReady&&cursor===total&&!state.busy;
 const shownIdx=isV4?activeStepIndex(state,total):Math.min(cursor,Math.max(0,total-1));
 const step=lesson?.steps[shownIdx];

 if(!isReady){
  $('stepCounter').textContent='Chưa có bước mô phỏng';
 }else if(isV4){
  $('stepCounter').textContent=`${pad2(shownIdx+1)}/${pad2(total)}`;
 }else{
  $('stepCounter').textContent=complete?`Đã hoàn thành ${total}/${total} bước`:`Bước ${cursor+1} / ${total}`;
 }

 $('progressbar').setAttribute('aria-valuemax',String(Math.max(1,total)));
 $('progressbar').setAttribute('aria-valuenow',String(cursor));
 $('progressfill').style.width=`${total?100*(cursor+(state.busy?state.progress:0))/total:0}%`;

 if(!isReady){
  $('actionTitle').textContent='Bài đang biên soạn';
  $('teacherText').textContent='Dạng bài này đã có trong mục lục nhưng chưa đủ dữ liệu mô phỏng. Các nét vẽ sẽ chỉ xuất hiện khi kịch bản được biên soạn và kiểm tra toán học.';
  $('warningText').textContent='Không dùng hình minh họa suy đoán thay cho một quy trình dựng có kiểm chứng.';
 }else if(isV4){
  $('actionTitle').textContent=`Bước ${pad2(shownIdx+1)} – ${step.title}`;
  $('teacherText').textContent=step.teacher;
  $('warningText').textContent=step.warning;
 }else{
  $('actionTitle').textContent=complete?'Hoàn thành bài dựng':step?.title||'Hãy chọn bước đầu';
  $('teacherText').textContent=complete?'Em đã hoàn thành tất cả thao tác. Hãy quan sát hình, đọc câu hỏi kiểm tra và đo lại trên vở.':step?.teacher||'Bấm Bước tiếp theo để bắt đầu.';
  $('warningText').textContent=complete?'Kiểm tra các quan hệ hình học bằng thước hoặc compa; đừng chỉ ước lượng bằng mắt.':step?.warning||'Đặt và giữ dụng cụ đúng vị trí.';
 }

 $('currentInstrument').textContent=isReady?(complete&&!isV4?'Đo và kiểm tra':instrumentNames[step?.instrument]||'Dụng cụ'):'Chưa có';
 $('toolName').textContent=isReady?(instrumentNames[step?.instrument]||'Dụng cụ'):'Chưa có mô phỏng';

 if(!isReady){
  $('boardHint').textContent='Chưa có dữ liệu động';
 }else if(isV4&&cursor===0&&!state.busy){
  $('boardHint').textContent='Sẵn sàng · Bấm "Bước tiếp theo" hoặc "Tự động vẽ" để bắt đầu Bước 01';
 }else if(state.paused){
  $('boardHint').textContent=`Đang tạm dừng: ${step?.title}`;
 }else if(state.waitingForAudio){
  $('boardHint').textContent=`Đang hoàn tất thuyết minh: ${step?.title}`;
 }else if(state.busy){
  $('boardHint').textContent=`Đang thực hiện: ${step?.title}`;
 }else if(complete){
  $('boardHint').textContent='Đã hoàn thành bài dựng';
 }else{
  $('boardHint').textContent=isV4?`Đã xong Bước ${pad2(shownIdx+1)}: ${step?.title}`:`Sẵn sàng: ${step?.title}`;
 }

 const showCheck=isReady&&(isV4?(shownIdx===total-1&&(state.busy||complete)):(cursor>=total-1||complete));
 $('finishCard').hidden=!showCheck;
 const checkList=$('checkList');
 if(showCheck&&Array.isArray(lesson.checkItems)&&checkList){
  $('checkText').textContent='';
  $('checkText').hidden=true;
  checkList.hidden=false;
  checkList.replaceChildren(...lesson.checkItems.map(txt=>{
   const li=document.createElement('li');
   li.textContent=txt;
   return li;
  }));
 }else{
  $('checkText').hidden=false;
  $('checkText').textContent=showCheck?lesson.check:'';
  if(checkList){checkList.hidden=true;checkList.replaceChildren();}
 }

 const svg=$('drawing');
 const fontScale=fontScaleOf($('fontSizeSelect')?.value||'normal');
 svg.innerHTML=lesson?renderGuidedScene(lesson,state,{grid,showAux,showTools,zoomScale:zoom.scale||1,fontScale}):placeholder(selected);
 if($('resetLabelsBtn'))$('resetLabelsBtn').hidden=!(lesson&&getLabelOverrides(lesson.id).size>0);

 if(lesson&&$('stepJump').dataset.lesson!==`${selected}:${selectedVariant}`){
  $('stepJump').replaceChildren();
  for(let i=0;i<total;i++){
   const li=document.createElement('li'),b=document.createElement('button');
   b.type='button';
   b.textContent=isV4?`${pad2(i+1)}. ${lesson.steps[i].title}`:lesson.steps[i].title;
   b.onclick=()=>{player.seek(i);$('stepMenu').open=false;player.next();};
   li.append(b);
   $('stepJump').append(li);
  }
  $('stepJump').dataset.lesson=`${selected}:${selectedVariant}`;
 }
 if(!lesson){$('stepJump').replaceChildren();$('stepJump').dataset.lesson='';}
 [...$('stepJump').children].forEach((li,i)=>li.classList.toggle('current',i===(isV4?shownIdx:(complete?total-1:cursor))));

 const isRunning=!state.paused&&(state.busy||state.auto||state.waitingForAudio);
 $('play').textContent=(state.busy||state.waitingForAudio)&&state.paused?'▶ Tiếp tục':isRunning?'▶ Đang tự vẽ':'▶ Tự động vẽ';
 if($('pause'))$('pause').disabled=!isReady||!isRunning;
 $('next').disabled=!isReady||complete;
 $('prev').disabled=!isReady||(cursor===0&&!state.busy);
 $('replay').disabled=!isReady||(!isV4&&cursor===0&&!state.busy);
 $('reset').disabled=!isReady;
 $('play').disabled=!isReady||isRunning;
 $('exportButton').disabled=!isReady;
 if($('exportPngButton'))$('exportPngButton').disabled=!isReady;
 if($('speakStep'))$('speakStep').disabled=!isReady;
}

function buildExportSvgDocument(){
 const lesson=activeLesson();
 if(!lesson)return null;
 const fontScale=fontScaleOf($('fontSizeSelect')?.value||'normal');
 const body=renderGuidedScene(lesson,player.state,{grid,showAux,showTools:false,zoomScale:1,fontScale});
 const style='<style>.point-name,.geo-label{font:italic bold 20.5px Georgia,serif;stroke-linejoin:round}</style>';
 return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="960" height="650" viewBox="0 0 960 650">${style}${body}<text x="938" y="636" text-anchor="end" font-family="Arial" font-weight="700" font-size="11" fill="#679b91">Web vẽ hình của Trung tâm An Phúc · Smart Hình Học</text></svg>`;
}

function exportSvg(){
 const content=buildExportSvgDocument();
 if(!content)return;
 const url=URL.createObjectURL(new Blob([content],{type:'image/svg+xml;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=url;
 a.download=`SmartHinhHoc_${selected}.svg`;
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 note('Đã tạo ảnh SVG theo trạng thái hiện tại.');
}

function exportPng(){
 const content=buildExportSvgDocument();
 if(!content)return;
 const url=URL.createObjectURL(new Blob([content],{type:'image/svg+xml;charset=utf-8'}));
 const img=new Image();
 img.onload=()=>{
  const canvas=document.createElement('canvas');
  canvas.width=1920;canvas.height=1300;
  const ctx=canvas.getContext?.('2d');
  if(ctx){
   ctx.scale(2,2);
   ctx.drawImage(img,0,0,960,650);
   canvas.toBlob?.(blob=>{
    if(!blob)return;
    const pngUrl=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=pngUrl;a.download=`SmartHinhHoc_${selected}.png`;a.click();
    setTimeout(()=>URL.revokeObjectURL(pngUrl),1000);
   },'image/png');
  }
  URL.revokeObjectURL(url);
  note('Đã xuất ảnh PNG độ phân giải cao.');
 };
 img.onerror=()=>{URL.revokeObjectURL(url);note('Trình duyệt không hỗ trợ xuất PNG trực tiếp.');};
 img.src=url;
}

$('gradeTabs').addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(b)switchGrade(Number(b.dataset.grade));});
$('lessonSearch').addEventListener('input',e=>{search=e.target.value.trim();renderCatalog();});
$('menuToggle').addEventListener('click',()=>setDrawer(!$('app').classList.contains('menu-open')));
if($('sidebarToggle')){
 $('sidebarToggle').addEventListener('click',()=>{
  const collapsed=$('app').classList.toggle('sidebar-collapsed');
  $('sidebarToggle').setAttribute('aria-expanded',String(!collapsed));
 });
}
$('menuClose').addEventListener('click',()=>setDrawer(false));
$('backdrop').addEventListener('click',()=>setDrawer(false));

$('prev').onclick=()=>player.previous();
$('next').onclick=()=>{
 const lesson=activeLesson();
 if(!lesson)return;
 if(player.state.busy){
  // Stop current step's voice & animation cleanly, preserve its completed state, then advance
  const nextIdx=player.state.cursor+1;
  player.seek(nextIdx);
  if(nextIdx<lesson.steps.length)player.next(true);
  return;
 }
 player.next(true);
};
$('replay').onclick=()=>{
 const lesson=activeLesson();
 if(!lesson)return;
 const idx=lesson.template==='v4'?activeStepIndex(player.state,lesson.steps.length):(player.state.busy?player.state.cursor:Math.max(0,player.state.cursor-1));
 player.seek(idx);
 player.next(true);
};
$('play').onclick=()=>player.togglePlay();
if($('pause')){
 $('pause').onclick=()=>{
  if((player.state.busy||player.state.waitingForAudio)&&!player.state.paused)player.togglePlay();
  else if(player.state.auto)player.pause();
 };
}
$('reset').onclick=()=>{voice.cancel();player.reset();};
$('speed').onchange=()=>{player.speed=Number($('speed').value);};
$('gridToggle').onchange=()=>{grid=$('gridToggle').checked?'notebook':'white';render();};
$('auxToggle').onchange=()=>{showAux=$('auxToggle').checked;render();};
$('toolToggle').onchange=()=>{showTools=$('toolToggle').checked;render();};
$('exportButton').onclick=exportSvg;
if($('exportPngButton'))$('exportPngButton').onclick=exportPng;
if($('resetLabelsBtn')){
 $('resetLabelsBtn').onclick=()=>{
  const lesson=activeLesson();
  if(!lesson)return;
  clearLabelOverride(lesson.id);
  invalidateLessonLayout(lesson);
  render();
  note('Đã khôi phục vị trí tên điểm tự động.');
 };
}

// Kéo thủ công tên điểm trên bảng vẽ SVG (giáo viên tinh chỉnh vị trí nhãn)
if($('drawing')){
 let dragLabel=null;
 $('drawing').addEventListener('pointerdown',e=>{
  const target=e.target?.closest?.('.point-name[data-label-key]');
  const lesson=activeLesson();
  if(!target||!lesson)return;
  const key=target.getAttribute('data-label-key');
  const parts=key?key.split('|'):[];
  if(parts.length<3)return;
  const px=Number(parts[parts.length-2]),py=Number(parts[parts.length-1]);
  if(!Number.isFinite(px)||!Number.isFinite(py))return;
  e.stopPropagation();
  e.preventDefault();
  dragLabel={key,px,py,lesson};
  $('drawing').setPointerCapture?.(e.pointerId);
 });
 $('drawing').addEventListener('pointermove',e=>{
  if(!dragLabel)return;
  e.stopPropagation();
  const [sx,sy]=clientToSvg($('drawing'),e.clientX,e.clientY);
  setLabelOverride(dragLabel.lesson.id,dragLabel.key,sx-dragLabel.px,sy-dragLabel.py);
  invalidateLessonLayout(dragLabel.lesson);
  render();
 });
 const endLabelDrag=e=>{
  if(!dragLabel)return;
  $('drawing').releasePointerCapture?.(e.pointerId);
  dragLabel=null;
 };
 $('drawing').addEventListener('pointerup',endLabelDrag);
 $('drawing').addEventListener('pointercancel',endLabelDrag);
}

// Fullscreen & Zoom controls
if($('fullscreenBtn'))$('fullscreenBtn').onclick=()=>fullscreen.toggle();
if($('zoomIn'))$('zoomIn').onclick=()=>zoom.zoomIn();
if($('zoomOut'))$('zoomOut').onclick=()=>zoom.zoomOut();
if($('zoomReset'))$('zoomReset').onclick=()=>zoom.reset();
if($('rotateHintClose'))$('rotateHintClose').onclick=()=>{rotateHintDismissed=true;syncFullscreenUI();};
if($('guideCollapseBtn'))$('guideCollapseBtn').onclick=()=>fullscreen.toggleGuideCollapsed();
if($('fontSizeSelect'))$('fontSizeSelect').onchange=()=>{fullscreen.setFontSize($('fontSizeSelect').value);render();};

// Voice guidance controls
if($('voiceToggle')){
 $('voiceToggle').onclick=()=>{
  const nextOn=!voice.enabled;
  voice.setEnabled(nextOn,{fromUserGesture:true});
  if(nextOn){
   if(!voice.hasVietnameseVoice){
    voice.refreshVoices();
   }
   if(voice.canAttemptSpeak){
    const st=currentDisplayedStep();
    const token=player.generation;
    if(st){
     const res=voice.speakStep(st,{onEnd:()=>player.notifyAudioDone(token)});
     if(!res.spoken&&voice.missingVoiceMessage)note(voice.missingVoiceMessage);
    }
   }else if(voice.missingVoiceMessage){
    note(voice.missingVoiceMessage);
   }
  }else{
   player.notifyAudioDone(player.generation);
  }
 };
}
if($('speakStep')){
 $('speakStep').onclick=()=>{
  voice.userActivated=true;
  if(!voice.hasVietnameseVoice)voice.refreshVoices();
  const st=currentDisplayedStep();
  if(!st)return;
  const res=voice.speakStep(st,{force:true});
  if(!res.spoken&&voice.missingVoiceMessage)note(voice.missingVoiceMessage);
 };
}
if($('voiceRate'))$('voiceRate').onchange=()=>voice.setRate(Number($('voiceRate').value));
if($('voiceSelect'))$('voiceSelect').onchange=()=>voice.setVoice($('voiceSelect').value);

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  player.pause();
  voice.cancel();
 }
});
window.addEventListener?.('pagehide',()=>{player.pause();voice.cancel();});
window.addEventListener?.('beforeunload',()=>{voice.cancel();});

document.addEventListener('keydown',e=>{
 if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;
 if(e.key==='Escape')setDrawer(false);
 if(e.key==='ArrowRight'){e.preventDefault();$('next').click();}
 else if(e.key==='ArrowLeft'){e.preventDefault();player.previous();}
 else if(e.code==='Space'){e.preventDefault();if(!player.state.paused&&(player.state.busy||player.state.auto||player.state.waitingForAudio))$('pause')?.click();else player.togglePlay();}
});

window.addEventListener?.('hashchange',()=>{
 const nextId=decodeURIComponent((window.location?.hash||'').replace('#',''));
 if(nextId&&nextId!==selected&&lessonLookup.has(nextId))choose(nextId);
});

syncZoomUI();
syncFullscreenUI();
syncVoiceUI();
booted=true;
const initial=decodeURIComponent(window.location.hash.replace('#',''));
choose(lessonLookup.has(initial)?initial:'H6-13');
