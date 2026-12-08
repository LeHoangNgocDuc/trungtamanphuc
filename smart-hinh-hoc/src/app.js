import {lessonCatalog,requireLesson} from './lessons/registry.js';
import {createAngleLesson} from './lessons/angle.js';
import {createSegmentLesson} from './lessons/base.js';
import {dist,lerp,polar,projectToLine} from './core/geometry.js';
import {ruler,setSquare,compass,protractor} from './instruments/index.js';
import {brandSeal} from './instruments/defs.js';
import {ConstructionPlayer} from './core/player.js';
import {renderScene,renderBoard,svgDocument,LESSON_CAMERA_Y} from './render/scene.js';
import {FreeBoard} from './board/controller.js';
import {renderToolRack} from './ui/tool-rack.js';
import {readLocal,writeLocal,parseProject,downloadFile} from './storage/project.js';
import {escapeXml} from './core/geometry.js';

const $=id=>document.getElementById(id);
let lessonId='midpoint',lesson=requireLesson(lessonId),mode='lesson',degrees=60,segmentLength=6,activeGrade='Lớp 6',gridMode='dots',practiceMode=false,practiceDrag=null,ready=false,lastControlKey='',noticeTimer;
const player=new ConstructionPlayer({onChange:state=>{if(mode==='lesson'){render(state);updateControls(state);}if(ready&&!state.busy)autosave();}});
player.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hints={midpoint:'Chọn lần lượt hai điểm trên bảng để dựng trung điểm.',bisector:'Chọn hai điểm để dựng đường trung trực bằng compa.',perp:'Chọn một điểm, sau đó chọn một đoạn thẳng để hạ đường vuông góc.',parallel:'Chọn một điểm và một đoạn thẳng để dựng đường song song.',anglebisector:'Chọn ba điểm theo thứ tự A–B–C (B là đỉnh góc).',anglemark:'Chọn ba điểm A–B–C để gắn cung ký hiệu góc tại B.',mark:'Nhấn đoạn thẳng để thêm gạch bằng nhau; nhấn điểm để thêm dấu góc vuông.',point:'Bấm vào bảng để đặt điểm. Điểm được đặt tên tự động.',line:'Chọn hai điểm để kẻ đoạn thẳng bằng thước.',circle:'Chọn tâm, rồi chọn điểm trên đường tròn để xác định bán kính (tối đa 400 đơn vị bảng).',pencil:'Giữ chuột hoặc chạm và kéo để vẽ nét chì.',eraser:'Kéo tẩy qua nét chì để xóa từng vùng; chạm vào đoạn thẳng, đường tròn hoặc điểm để xóa cả đối tượng.',select:'Kéo một đối tượng để di chuyển. Bảng tự do chưa gắn ràng buộc giữa các đối tượng.'};
const free=new FreeBoard($('board'),{onChange:()=>{updateHistory();if(ready)autosave();},onHint:t=>$('freeHint').textContent=t});
function showNotice(text,error=false){clearTimeout(noticeTimer);$('notice').hidden=false;$('notice').textContent=text;$('notice').classList.toggle('error',error);$('notice').setAttribute('role',error?'alert':'status');noticeTimer=setTimeout(()=>{$('notice').hidden=true},8000);}
function project(){return{app:'smart-hinh-hoc',version:1,title:$('projectTitle').value,lessonId,cursor:player.state.cursor,angle:degrees,segmentLength,gridMode,mode,shapes:free.shapes};}
function autosave(){try{writeLocal(project());$('saveStatus').textContent='Đã lưu trên trình duyệt';}catch{$('saveStatus').textContent='Chưa lưu tự động — hãy lưu bài JSON';}}
function opts(){return{showAux:$('showAux').checked,showTools:$('showTools').checked,grid:$('showGrid').checked?gridMode:'white'};}
function render(state=player.state){if(mode==='lesson'){let markup=renderScene(lesson,state,opts());if(practiceMode&&practiceDrag){markup+=`<g transform="translate(0 ${LESSON_CAMERA_Y})">`;const p=practiceDrag.now,st=lesson.steps[state.cursor];const type=st?.kind;if(type==='ruler'||type==='line')markup+=ruler([p[0]-70,p[1]],[p[0]+70,p[1]]);if(type==='parallelSlide')markup+=ruler(st.a,st.b)+setSquare(p,[p[0]+160,p[1]]);if(['setsquare','setsquarePlace','setsquareSlide','setsquareLift'].includes(type))markup+=setSquare(p,[p[0]+160,p[1]]);if(['compass','compassMeasure','transfer','arc'].includes(type))markup+=compass(p,Math.max(50,st.r||st.obj?.r||90),0);if(['protractor','protractorMark','protractorMeasure','protractorTransfer'].includes(type))markup+=protractor(p);markup+='</g>';} $('board').innerHTML=markup;}else free.render();}
function updateControls(s){const signature=[s.cursor,s.busy,s.paused,s.auto,s.total].join();if(signature===lastControlKey)return;lastControlKey=signature;
 const n=s.busy?s.cursor+1:s.cursor,step=lesson.steps[Math.max(0,n-1)];
 $('stepNum').textContent=n;$('stepTitle').textContent=n?`${n}/${s.total} · ${step.title}`:'Sẵn sàng dựng hình';$('stepDesc').textContent=n?step.desc:lesson.intro;$('stepWhy').textContent=n?step.why:'Mỗi lần bấm chỉ thực hiện một bước. Dùng phím → hoặc bấm nút để tiếp tục.';const tip=step?.kind==='setsquare'||step?.viaSetSquare?'Đặt sát một cạnh của ê-ke vào đường gốc; giữ chắc và vẽ sát cạnh vuông góc.':step?.kind==='arc'||step?.kind==='compass'?'Giữ mũi kim cố định, đừng thay đổi khẩu độ khi quay compa.':step?.kind==='ruler'||step?.kind==='line'?'Giữ thước cố định, bút chì áp sát mép thước; đọc đúng vạch 0 cm.':step?.kind?.startsWith('protractor')?'Đặt tâm đúng đỉnh, kiểm tra dãy số bắt đầu từ vạch 0°.':'';$('stepPaperTip').textContent=tip?'💡 Mẹo vẽ vào vở: '+tip:'';
 $('prev').disabled=s.cursor===0&&!s.busy;$('next').disabled=s.busy||s.cursor===s.total;$('next').textContent=s.cursor===s.total?'Đã hoàn thành ✓':'Bước tiếp theo →';$('play').textContent=s.paused?'▶ Tiếp tục':s.busy||s.auto?'Ⅱ Tạm dừng':'▶ Tự chạy';
 $('modeBadge').textContent=s.paused?'Đã tạm dừng':s.busy?'Đang thao tác…':s.cursor===s.total?'Hoàn thành bài dựng':'Chờ bấm bước tiếp';
 $('showAux').disabled=false;$('showTools').disabled=false;
 $('stepTrack').innerHTML=lesson.steps.map((st,i)=>`<button class="${i<s.cursor?'done':''} ${i===n-1?'current':''}" data-index="${i}" aria-label="Về trước bước ${i+1}: ${escapeXml(st.title)}"></button>`).join('');
 $('stepTrack').querySelectorAll('button').forEach(b=>b.onclick=()=>player.seek(Number(b.dataset.index)));
 $('stepList').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===n-1);b.setAttribute('aria-current',i===n-1?'step':'false')});
}
function updateHistory(){$('undo').disabled=!free.history.past.length;$('redo').disabled=!free.history.future.length;}
function listLessons(filter=''){
 const term=filter.toLocaleLowerCase('vi');const entries=lessonCatalog.filter(l=>((activeGrade==='Tất cả'||Boolean(term)||l.group===activeGrade)&&((l.title+' '+l.group).toLocaleLowerCase('vi').includes(term)||l.id==='angle'&&'vẽ góc theo số đo'.includes(term))));
 let last='';$('lessonlist').innerHTML=entries.map(l=>{const heading=l.group!==last?`<div class="lesson-group">${escapeXml(l.group)}</div>`:'';last=l.group;return heading+`<button data-id="${l.id}" class="${l.id===lessonId?'active':''}" aria-pressed="${l.id===lessonId}">${escapeXml(l.id==='angle'?'Vẽ góc theo số đo':l.id==='straight'?'Đoạn thẳng tùy chọn độ dài':l.title)}<small>${l.steps} bước</small></button>`;}).join('')||'<p>Không tìm thấy bài dựng.</p>';
 $('lessonlist').querySelectorAll('button').forEach(b=>b.onclick=()=>loadLesson(b.dataset.id));
 document.querySelectorAll('[data-grade]').forEach(b=>b.classList.toggle('active',b.dataset.grade===activeGrade));
}
function switchMode(m){if(m==='free')player.pause();mode=m;free.enabled=m==='free';free.cancel();
 $('lessonMode').classList.toggle('active',m==='lesson');$('freeMode').classList.toggle('active',m==='free');$('lessonMode').setAttribute('aria-pressed',String(m==='lesson'));$('freeMode').setAttribute('aria-pressed',String(m==='free'));
 for(const id of ['playback','stepBox','stepTrack','stepsDetail','auxLabel','toolsLabel'])$(id).hidden=m==='free';
 $('freeToolbar').hidden=m!=='free';$('freeHint').hidden=m!=='free';$('angleSettings').hidden=m!=='lesson'||lessonId!=='angle';$('lengthSettings').hidden=m!=='lesson'||lessonId!=='straight';$('practiceActions').hidden=m==='free';$('board').classList.toggle('freeboard',m==='free');
 $('lessonTitle').textContent=m==='lesson'?lesson.title:'Bảng vẽ tự do';$('lessonSub').textContent=m==='lesson'?lesson.sub:'Điểm · thước · compa · bút · tẩy · hoàn tác';
 lastControlKey='';if(m==='lesson')updateControls(player.state);else{$('modeBadge').textContent='Chọn dụng cụ rồi thao tác';$('freeHint').textContent=hints[free.tool];}render();if(ready)autosave();
}
function loadLesson(id){lessonId=id;lesson=id==='angle'?createAngleLesson(degrees):id==='straight'?createSegmentLesson(segmentLength):requireLesson(id);activeGrade=lessonCatalog.find(l=>l.id===id)?.group||activeGrade;practiceDrag=null;$('showAux').checked=false;$('showTools').checked=true;lastControlKey='';
 $('stepList').innerHTML=lesson.steps.map((s,i)=>`<li><button data-step="${i}">${escapeXml(s.title)}</button></li>`).join('');$('stepList').querySelectorAll('button').forEach(b=>b.onclick=()=>{player.seek(Number(b.dataset.step));$('stepsDetail').open=false;});
 $('stepsSummary').textContent=`Danh sách các bước · ${lesson.steps.length}`; $('stepsSummary').title='Bấm để chọn và bắt đầu từ một bước bất kỳ';
 player.load(lesson.steps);switchMode('lesson');listLessons($('search').value);$('studio').classList.remove('menu-open');$('menuToggle').setAttribute('aria-expanded','false');}

$('next').onclick=()=>player.next();$('prev').onclick=()=>player.previous();$('reset').onclick=()=>player.reset();$('play').onclick=()=>player.togglePlay();$('speed').onchange=()=>player.speed=Number($('speed').value);
$('showAux').onchange=()=>render();$('showTools').onchange=()=>render();$('showGrid').onchange=()=>{free.grid=$('showGrid').checked?gridMode:'white';render();autosave()};$('gridMode').onchange=()=>{gridMode=$('gridMode').value;free.grid=$('showGrid').checked?gridMode:'white';render();autosave()};
$('lessonMode').onclick=()=>switchMode('lesson');document.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>{activeGrade=b.dataset.grade;listLessons($('search').value)});$('freeMode').onclick=()=>switchMode('free');$('search').oninput=()=>listLessons($('search').value);
$('expand').onclick=()=>{const open=$('studio').classList.toggle('presentation');$('expand').textContent=open?'Thu bảng':'Phóng bảng';};
$('menuToggle').onclick=()=>{$('menuToggle').setAttribute('aria-expanded',String($('studio').classList.toggle('menu-open')))};
function applyAngle(value){try{const n=Number(value);createAngleLesson(n);degrees=n;$('angleValue').value=String(n);loadLesson('angle');}catch(e){showNotice(e.message,true)}}
$('angleSettings').onsubmit=e=>{e.preventDefault();applyAngle($('angleValue').value)};document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>applyAngle(b.dataset.angle));
$('lengthSettings').onsubmit=e=>{e.preventDefault();const n=Number($('segmentValue').value);try{createSegmentLesson(n);segmentLength=n;loadLesson('straight');}catch(err){showNotice(err.message,true)}};
document.querySelectorAll('[data-draw]').forEach(b=>b.onclick=()=>{free.setTool(b.dataset.draw);$('freeHint').textContent=hints[b.dataset.draw];document.querySelectorAll('[data-draw]').forEach(x=>{const selected=x===b;x.classList.toggle('active',selected);x.setAttribute('aria-pressed',String(selected));})});
$('snap').onchange=()=>free.snap=$('snap').checked;$('fixedLength').onchange=()=>free.useFixedLength=$('fixedLength').checked;$('freeLength').onchange=()=>{const n=Number($('freeLength').value);if(n>=1&&n<=15&&Number.isInteger(n*2))free.lineLength=n;else{$('freeLength').value=String(free.lineLength);showNotice('Độ dài phải từ 1 đến 15 cm, bước 0,5 cm.',true)}};$('freeAux').onchange=()=>{free.showAux=$('freeAux').checked;free.render()};$('undo').onclick=()=>free.undo();$('redo').onclick=()=>free.redo();$('clearBoard').onclick=()=>{free.cancel();free.commit([]);free.render();showNotice('Đã xóa bảng. Có thể bấm Hoàn tác để khôi phục.');};
$('projectTitle').onchange=autosave;
$('saveFile').onclick=()=>{downloadFile('Smart_Hinh_Hoc_Bai_Dung.json',JSON.stringify(project(),null,2),'application/json');showNotice('Đã tạo tệp JSON của bài và bảng vẽ để tải xuống.');};
function outputMarkup(){
 const base=mode==='lesson'?renderScene(lesson,player.state,{...opts(),showTools:false}):renderBoard(free.resolved,{grid:free.grid,showAux:free.showAux});
 return base+($('exportLogo').checked?brandSeal(914,605,'g',1.08)+'<text x="885" y="641" text-anchor="end" font-size="12" font-weight="700" font-family="Arial" fill="#236352">SMART HÌNH HỌC</text>':'');
}
$('exportSvg').onclick=()=>{const markup=outputMarkup();downloadFile('Smart_Hinh_Hoc.svg',svgDocument(markup),'image/svg+xml');};
$('exportPng').onclick=async()=>{try{const markup=outputMarkup();const svg=svgDocument(markup);const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1300;const context=canvas.getContext('2d');context.drawImage(img,0,0,1920,1300);URL.revokeObjectURL(url);canvas.toBlob(blob=>{if(!blob){showNotice('Không tạo được PNG.',true);return;}const a=document.createElement('a');const href=URL.createObjectURL(blob);a.href=href;a.download='Smart_Hinh_Hoc.png';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);},'image/png');}catch(err){showNotice('Xuất PNG thất bại: '+err.message,true)}};
$('openFile').onclick=()=>$('fileInput').click();
function applyProject(d){ready=false;degrees=d.angle;segmentLength=d.segmentLength||6;gridMode=d.gridMode||'dots';$('segmentValue').value=String(segmentLength);$('gridMode').value=gridMode;free.grid=gridMode;$('angleValue').value=String(degrees);$('projectTitle').value=d.title;loadLesson(d.lessonId);player.seek(d.cursor);free.replace(d.shapes);switchMode(d.mode);ready=true;autosave();}
$('fileInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2_000_000)throw new Error('Tệp phải nhỏ hơn 2 MB.');const d=parseProject(await f.text());applyProject(d);showNotice('Đã mở bài dựng và bảng vẽ.');}catch(e){showNotice(e.message,true)}finally{$('fileInput').value=''}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()});
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;if(mode==='lesson'){if(e.key==='ArrowRight'){e.preventDefault();player.next()}if(e.key==='ArrowLeft'){e.preventDefault();player.previous()}if(e.code==='Space'){e.preventDefault();player.togglePlay()}}else{if(e.key==='Escape'){free.cancel();$('freeHint').textContent=hints[free.tool];}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?free.redo():free.undo();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();free.redo();}}});

function practiceTarget(s){if(!s)return null;switch(s.kind){case'ruler':return lerp(s.a,s.b,.5);case'setsquare':case'setsquarePlace':case'setsquareSlide':return s.target&&s.edge?projectToLine(s.target,...s.edge):s.a;case'setsquareLift':return null;case'parallelSlide':return s.to;case'compass':case'compassMeasure':case'transfer':return s.c;case'protractor':case'protractorMark':case'protractorMeasure':return s.o;case'protractorTransfer':return s.to;case'arc':return polar(s.obj.c,s.obj.r,s.obj.b);case'line':return s.obj.b;default:return null;}}
$('practiceToggle').onclick=()=>{practiceMode=!practiceMode;practiceDrag=null;player.pause();$('practiceToggle').classList.toggle('active',practiceMode);$('practiceToggle').setAttribute('aria-pressed',String(practiceMode));$('practiceToggle').textContent=practiceMode?'✓ Đang tự thực hành':'✋ Em tự thực hành';$('practiceHint').textContent=practiceMode?'Kéo ngón tay/chuột để đặt dụng cụ đúng vị trí hoặc kéo nét từ điểm đầu đến điểm cuối. Các bước ghi chú có thể bấm “Bước tiếp theo”.':'Chọn chế độ để tự kiểm tra thao tác dựng hình.';render();};
const board=$('board');
function lessonPos(e){const m=board.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return[p.x,p.y-LESSON_CAMERA_Y];}
board.parentElement?.addEventListener('pointerdown',e=>{if(!practiceMode||mode!=='lesson'||player.state.busy||player.state.cursor>=lesson.steps.length)return;const s=lesson.steps[player.state.cursor];if(!practiceTarget(s))return;const p=lessonPos(e);practiceDrag={start:p,now:p,pointer:e.pointerId};board.setPointerCapture(e.pointerId);e.preventDefault();render();});
board.parentElement?.addEventListener('pointermove',e=>{if(!practiceDrag||e.pointerId!==practiceDrag.pointer)return;practiceDrag.now=lessonPos(e);render();});
board.parentElement?.addEventListener('pointerup',e=>{if(!practiceDrag||e.pointerId!==practiceDrag.pointer)return;const s=lesson.steps[player.state.cursor],start=practiceDrag.start,end=lessonPos(e),goal=practiceTarget(s);practiceDrag=null;const segment=s.obj;let ok=false;
 if(s.kind==='line'&&segment)ok=dist(start,segment.a)<55&&dist(end,segment.b)<40;
 else if(s.kind==='arc'&&segment)ok=dist(start,polar(segment.c,segment.r,segment.a))<75&&dist(end,goal)<65;
 else ok=dist(end,goal)<55&&dist(start,end)>25;
 if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId);
 if(ok){player.seek(player.state.cursor+1);$('practiceHint').textContent='✓ Chính xác! Em đã hoàn thành bước này.';}else{$('practiceHint').textContent='Chưa đúng vị trí, hãy thử kéo lại gần điểm cần đặt dụng cụ hoặc nét cần kẻ.';}render();});

renderToolRack($('toolgrid'),(id,tool)=>{loadLesson(id);if(tool==='eraser')player.seek(1);document.getElementById('stepsDetail').open=false});
new ResizeObserver(()=>{const w=$('board').getBoundingClientRect().width;if(w>0){$('board').style.setProperty('--point-size',Math.max(22,13*960/w)+'px');$('board').style.setProperty('--axis-size',Math.max(18,11*960/w)+'px')}}).observe($('board'));
loadLesson('midpoint');updateHistory();
try{const saved=readLocal();if(saved){applyProject(saved);showNotice('Đã mở lại bài lưu gần nhất trên trình duyệt này.')}}catch{$('saveStatus').textContent='Không đọc được bản lưu tự động';showNotice('Không đọc được bản lưu tự động. Thầy có thể mở tệp JSON đã tải về.',true);}
ready=true;
