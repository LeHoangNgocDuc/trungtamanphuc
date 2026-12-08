const STORAGE_KEY='smart-hinh-hoc-voice-prefs-v4';

const NUMBER_WORDS={
 '0':'không','1':'một','2':'hai','3':'ba','4':'bốn','5':'năm',
 '6':'sáu','7':'bảy','8':'tám','9':'chín','10':'mười'
};

const SUBSCRIPT_DIGITS={'₀':' 0','₁':' 1','₂':' 2','₃':' 3','₄':' 4','₅':' 5','₆':' 6','₇':' 7','₈':' 8','₉':' 9'};
const UPPER_WORDS_KEEP=new Set(['SGK','SVG','PNG','THCS','THPT','KNTT','GDPT','HTML','CSS','JSON','API','URL','DOM']);

/**
 * Normalizes Vietnamese geometry expressions into natural spoken Vietnamese
 * without altering the displayed mathematical text.
 */
export function formatMathForSpeech(rawText){
 if(!rawText)return '';
 let text=String(rawText).trim();

 // Subscripts (d₁ -> d 1, a₂ -> a 2) & superscripts (² -> bình phương, ³ -> lập phương)
 text=text.replace(/[₀₁₂₃₄₅₆₇₈₉]/g,ch=>SUBSCRIPT_DIGITS[ch]||ch);
 text=text.replace(/²/g,' bình phương ');
 text=text.replace(/³/g,' lập phương ');

 // Common fractions
 text=text.replace(/\b1\/2\b|½/g,'một phần hai');
 text=text.replace(/\b1\/3\b|⅓/g,'một phần ba');
 text=text.replace(/\b2\/3\b|⅔/g,'hai phần ba');

 // Triangle notation: "ΔABC" / "△ABC" -> "tam giác A B C"
 text=text.replace(/[Δ△]\s*([A-Z](?:['′]?[A-Z]){2})\b/g,(_,tri)=>`tam giác ${tri.replace(/['′]/g,' phẩy ').split('').join(' ')}`);
 text=text.replace(/[Δ△]/g,' tam giác ');

 // Segment equality with unit: "AB = 6 cm" -> "Đoạn A B dài 6 xăng-ti-mét"
 text=text.replace(/\b([A-Z]{2})\s*=\s*(\d+(?:[.,]\d+)?)\s*cm\b/g,(_,seg,num)=>`đoạn ${seg.split('').join(' ')} dài ${num.replace(/[.,]/g,' phẩy ')} xăng-ti-mét`);

 // Angles: "góc ∠xOy" / "∠xOy" / "góc xOy" / "∠x'Oy'" (avoid duplicate "góc góc")
 text=text.replace(/(?:\bgóc\s*)?∠\s*([A-Za-z]['′]?[A-Za-z]['′]?[A-Za-z]['′]?)/gi,(_,g)=>`góc ${g.replace(/([A-Za-z])(['′])?/g,(__,c,p)=>p?`${c} phẩy `:`${c} `).trim()}`);
 text=text.replace(/\bgóc\s+([A-Za-z]['′]?[A-Za-z]['′]?[A-Za-z]['′]?)\b/g,(_,g)=>{
  // Only expand 3-letter geometric angle names that contain uppercase vertex/points or ray patterns (xOy, xOP, POy, AOB...)
  if(!/[A-Z]/.test(g))return `góc ${g}`;
  return `góc ${g.replace(/([A-Za-z])(['′])?/g,(__,c,p)=>p?`${c} phẩy `:`${c} `).trim()}`;
 });

 // Degrees & length units
 text=text.replace(/(\d+(?:[.,]\d+)?)\s*°/g,(_,n)=>`${n.replace(/[.,]/g,' phẩy ')} độ`);
 text=text.replace(/(\d+(?:[.,]\d+)?)\s*cm\b/gi,(_,n)=>`${n.replace(/[.,]/g,' phẩy ')} xăng-ti-mét`);
 text=text.replace(/(\d+(?:[.,]\d+)?)\s*mm\b/gi,(_,n)=>`${n.replace(/[.,]/g,' phẩy ')} mi-li-mét`);

 // Single-digit "vạch 0" / "số 0" -> clearer Vietnamese pronunciation
 text=text.replace(/\b(vạch|số)\s+0\b/gi,(_,w)=>`${w} không`);

 // Geometric operators & separators
 text=text
  .replace(/∈/g,' thuộc ')
  .replace(/∉/g,' không thuộc ')
  .replace(/∥/g,' song song với ')
  .replace(/⊥/g,' vuông góc với ')
  .replace(/∽/g,' đồng dạng với ')
  .replace(/≈/g,' xấp xỉ ')
  .replace(/∩/g,' giao với ')
  .replace(/≠/g,' khác ')
  .replace(/≤/g,' nhỏ hơn hoặc bằng ')
  .replace(/≥/g,' lớn hơn hoặc bằng ')
  .replace(/×/g,' nhân ')
  .replace(/\s*·\s*/g,', ')
  .replace(/=/g,' bằng ')
  .replace(/→/g,' đến ');

 // Primed points/rays: A'B'C', A'B', xx', yy', Ox', A'
 text=text.replace(/\b([A-Za-z])['′]([A-Za-z])['′]([A-Za-z])['′]/g,'$1 phẩy $2 phẩy $3 phẩy');
 text=text.replace(/\b([A-Za-z])['′]([A-Za-z])['′]/g,'$1 phẩy $2 phẩy');
 text=text.replace(/\b(xx|yy|Ox|Oy|Oz)['′]/g,(_,r)=>`${r.split('').join(' ')} phẩy`);
 text=text.replace(/\b([A-Z])['′]/g,'$1 phẩy');

 // 3- and 4-letter uppercase polygon/point sequences (ABC, ABCD, MNP, MNPQ, AOB...) except acronyms
 text=text.replace(/\b([A-Z]{3,4})\b/g,m=>UPPER_WORDS_KEEP.has(m)?m:m.split('').join(' '));

 // Mixed-case 3-letter ray-angle tokens (xOy, yOx, xOP, POy, xOz, zOy)
 text=text.replace(/\b([xyz]O[xyzA-Z]|[A-Z]O[xyz])\b/g,m=>m.split('').join(' '));

 // Two-letter geometric names: AB, CD, OM, ON, OP, PQ, Ox, Oy, Oz -> spaced letters
 text=text.replace(/\b(O[xyz]|[A-Z]{2})\b/g,m=>UPPER_WORDS_KEEP.has(m)?m:m.split('').join(' '));

 // Collapse whitespace & tidy space before punctuation
 return text.replace(/\s+([.,;:!?])/g,'$1').replace(/\s+/g,' ').trim();
}

export function numberToVietnameseWords(n){
 if(Number.isInteger(n)&&String(n) in NUMBER_WORDS)return NUMBER_WORDS[String(n)];
 return String(n).replace('.',',');
}

export function resolveStepSpeech(step){
 if(!step)return '';
 if(typeof step.speechText==='string'&&step.speechText.trim())return step.speechText.trim();
 return formatMathForSpeech(step.teacher||'');
}

export function isVietnameseVoice(voice){
 if(!voice)return false;
 const lang=String(voice.lang||'').trim();
 if(/^(vi|vie)([-_]|$)/i.test(lang))return true;
 if(!lang||/^und$/i.test(lang)){
  const desc=`${voice.name||''} ${voice.voiceURI||''}`;
  return /\b(vietnamese|tiếng việt|tieng viet|hoaimy|namminh|minhduc|thuthuy)\b/i.test(desc);
 }
 return false;
}

/**
 * Vietnamese Voice Guidance controller backed by browser Web Speech API
 * (SpeechSynthesis). Zero API keys, zero external servers, strict Vietnamese
 * voice filtering (never reads Vietnamese with an English voice), and
 * session-token isolation so stale `onend` callbacks can never advance steps.
 */
export class VoiceGuide {
 constructor({
  synth=globalThis.window?.speechSynthesis??globalThis.speechSynthesis??null,
  UtteranceCtor=globalThis.window?.SpeechSynthesisUtterance??globalThis.SpeechSynthesisUtterance??null,
  storage=globalThis.localStorage??null,
  onStateChange=()=>{}
 }={}){
  this.synth=synth;
  this.UtteranceCtor=UtteranceCtor;
  this.storage=storage;
  this.onStateChange=onStateChange;

  this.enabled=false;
  this.userActivated=false;
  this.rate=0.9;
  this.selectedVoiceURI='';
  this.voices=[];
  this.voicesLoaded=false;
  this.rawVoiceCount=0;
  this.status='idle'; // 'idle' | 'speaking' | 'paused' | 'unsupported' | 'no-vietnamese-voice' | 'blocked'
  this.sessionId=0;
  this.currentText='';
  this._activeUtterance=null;
  this._activeResolve=null;
  this._onVoicesChanged=null;
  this._retryTimers=[];
  this._keepAliveTimer=null;

  this._loadPrefs();
  if(!this.isSupported){
   this.status='unsupported';
  }else{
   this.refreshVoices();
   if(typeof this.synth.addEventListener==='function'){
    this._onVoicesChanged=()=>this.refreshVoices();
    this.synth.addEventListener('voiceschanged',this._onVoicesChanged);
   }else if('onvoiceschanged' in this.synth){
    this._onVoicesChanged=()=>this.refreshVoices();
    this.synth.onvoiceschanged=this._onVoicesChanged;
   }
   this._scheduleMobileVoiceDiscovery();
  }
 }

 get isSupported(){
  return Boolean(this.synth&&typeof this.synth.speak==='function'&&typeof this.synth.cancel==='function'&&typeof this.UtteranceCtor==='function');
 }

 get hasVietnameseVoice(){
  return this.voices.length>0;
 }

 get canAttemptSpeak(){
  return Boolean(this.isSupported&&(this.hasVietnameseVoice||this.rawVoiceCount===0));
 }

 get activeVoice(){
  if(!this.voices.length)return null;
  if(this.selectedVoiceURI){
   const found=this.voices.find(v=>v.voiceURI===this.selectedVoiceURI||v.name===this.selectedVoiceURI);
   if(found)return found;
  }
  return this.voices.find(v=>/^(vi|vie)[-_]vn$/i.test(v.lang||''))||this.voices[0];
 }

 get missingVoiceMessage(){
  if(!this.isSupported){
   return 'Trình duyệt hiện tại chưa hỗ trợ đọc giọng nói (Web Speech API). Em vẫn có thể học đầy đủ bằng lời hướng dẫn trên màn hình.';
  }
  if(this.status==='blocked'){
   return 'Trình duyệt trên điện thoại yêu cầu chạm trực tiếp nút Loa (Bắt đầu học có giọng nói) để cho phép phát âm thanh.';
  }
  if((this.voicesLoaded&&!this.hasVietnameseVoice)||this.status==='no-vietnamese-voice'){
   return 'Thiết bị chưa có giọng đọc tiếng Việt (vi-VN). Trên điện thoại Android hãy kiểm tra Cài đặt → Chuyển văn bản thành giọng nói (Google TTS → Tiếng Việt); trên iPhone kiểm tra Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt.';
  }
  return '';
 }

 get isSpeaking(){
  return this.status==='speaking';
 }

 get isBusy(){
  return this.status==='speaking'||this.status==='paused';
 }

 get state(){
  return {
   supported:this.isSupported,
   enabled:this.enabled,
   userActivated:this.userActivated,
   rate:this.rate,
   status:this.status,
   voices:this.voices,
   selectedVoiceURI:this.activeVoice?.voiceURI||this.selectedVoiceURI||'',
   hasVietnameseVoice:this.hasVietnameseVoice,
   canAttemptSpeak:this.canAttemptSpeak,
   rawVoiceCount:this.rawVoiceCount,
   voicesLoaded:this.voicesLoaded,
   missingVoiceMessage:this.missingVoiceMessage,
   currentText:this.currentText
  };
 }

 emit(){
  this.onStateChange(this.state);
 }

 _loadPrefs(){
  if(!this.storage)return;
  try{
   const raw=this.storage.getItem(STORAGE_KEY);
   if(!raw)return;
   const parsed=JSON.parse(raw);
   if(typeof parsed.enabled==='boolean')this.enabled=parsed.enabled;
   if(Number.isFinite(parsed.rate)&&parsed.rate>=0.5&&parsed.rate<=1.5)this.rate=parsed.rate;
   if(typeof parsed.voiceURI==='string')this.selectedVoiceURI=parsed.voiceURI;
  }catch{
   // Ignore malformed local preferences
  }
 }

 _savePrefs(){
  if(!this.storage)return;
  try{
   this.storage.setItem(STORAGE_KEY,JSON.stringify({
    enabled:this.enabled,
    rate:this.rate,
    voiceURI:this.selectedVoiceURI
   }));
  }catch{
   // Ignore storage quota/privacy restrictions
  }
 }

 _isRealBrowser(){
  return Boolean(globalThis.window?.document&&globalThis.window?.navigator?.userAgent);
 }

 _scheduleMobileVoiceDiscovery(){
  if(!this._isRealBrowser()||this.rawVoiceCount>0)return;
  if(typeof globalThis.setTimeout!=='function')return;
  for(const delay of [300,1000,2500]){
   const id=globalThis.setTimeout(()=>{
    if(!this.voices.length)this.refreshVoices();
   },delay);
   this._retryTimers.push(id);
  }
 }

 _clearTimers(){
  for(const id of this._retryTimers){
   try{globalThis.clearTimeout?.(id);}catch{}
  }
  this._retryTimers=[];
  if(this._keepAliveTimer){
   try{globalThis.clearInterval?.(this._keepAliveTimer);}catch{}
   this._keepAliveTimer=null;
  }
 }

 refreshVoices(){
  if(!this.isSupported)return [];
  let all=[];
  try{
   all=this.synth.getVoices?.()||[];
  }catch{
   all=[];
  }
  this.rawVoiceCount=all.length;
  const vi=all.filter(isVietnameseVoice).sort((a,b)=>{
   const aExact=/^(vi|vie)[-_]vn$/i.test(a.lang||'')?0:1;
   const bExact=/^(vi|vie)[-_]vn$/i.test(b.lang||'')?0:1;
   if(aExact!==bExact)return aExact-bExact;
   return Number(Boolean(b.localService))-Number(Boolean(a.localService));
  });
  this.voices=vi;
  if(all.length>0||vi.length>0)this.voicesLoaded=true;
  if(this.status!=='speaking'&&this.status!=='paused'){
   this.status=this.voicesLoaded&&!this.hasVietnameseVoice?'no-vietnamese-voice':'idle';
  }
  this.emit();
  return this.voices;
 }

 setEnabled(on,{fromUserGesture=true}={}){
  this.enabled=Boolean(on);
  if(fromUserGesture)this.userActivated=true;
  if(!this.enabled)this.cancel();
  this._savePrefs();
  this.emit();
 }

 setRate(rate){
  const n=Number(rate);
  if(!Number.isFinite(n))return;
  this.rate=Math.max(0.5,Math.min(1.5,n));
  this._savePrefs();
  this.emit();
 }

 setVoice(voiceURI){
  this.selectedVoiceURI=String(voiceURI||'');
  this._savePrefs();
  this.emit();
 }

 cancel(){
  ++this.sessionId;
  const prevResolve=this._activeResolve;
  this._activeResolve=null;
  this._activeUtterance=null;
  if(this._keepAliveTimer){
   try{globalThis.clearInterval?.(this._keepAliveTimer);}catch{}
   this._keepAliveTimer=null;
  }
  const hasActive=Boolean(
   prevResolve||
   this.status==='speaking'||
   this.status==='paused'||
   this.synth?.speaking||
   this.synth?.pending
  );
  if(this.isSupported&&hasActive){
   try{this.synth.cancel();}catch{}
  }
  if(this.status==='speaking'||this.status==='paused'){
   this.status=this.voicesLoaded&&!this.hasVietnameseVoice?'no-vietnamese-voice':'idle';
  }
  if(prevResolve)prevResolve({spoken:false,cancelled:true});
  this.emit();
 }

 speak(text,{force=false,onStart=()=>{},onEnd=()=>{},onError=()=>{}}={}){
  const clean=String(text||'').trim();
  this.cancel();
  const token=this.sessionId;
  this.currentText=clean;

  if(!clean||(!this.enabled&&!force)){
   onEnd({spoken:false,reason:'muted'});
   return {token,spoken:false,promise:Promise.resolve({spoken:false,reason:'muted'})};
  }
  if(!this.isSupported){
   this.status='unsupported';
   this.emit();
   onEnd({spoken:false,reason:'unsupported'});
   return {token,spoken:false,promise:Promise.resolve({spoken:false,reason:'unsupported'})};
  }

  // Refresh voices on demand (mobile browsers often populate getVoices() lazily)
  if(!this.voices.length)this.refreshVoices();
  const voice=this.activeVoice;
  if(!voice&&this.rawVoiceCount>0){
   // Strict policy: never read Vietnamese with an English voice when device voice list is known non-Vietnamese
   this.voicesLoaded=true;
   this.status='no-vietnamese-voice';
   this.emit();
   onEnd({spoken:false,reason:'no-vietnamese-voice'});
   return {token,spoken:false,promise:Promise.resolve({spoken:false,reason:'no-vietnamese-voice'})};
  }

  let resolvePromise;
  const promise=new Promise(resolve=>{resolvePromise=resolve;});
  this._activeResolve=resolvePromise;

  const utt=new this.UtteranceCtor(clean);
  utt.lang='vi-VN';
  if(voice)utt.voice=voice;
  utt.rate=this.rate;
  utt.pitch=1;

  const finish=(result,isErr=false)=>{
   if(token!==this.sessionId)return;
   this._activeUtterance=null;
   this._activeResolve=null;
   if(this._keepAliveTimer){
    try{globalThis.clearInterval?.(this._keepAliveTimer);}catch{}
    this._keepAliveTimer=null;
   }
   const errCode=String(result?.error||'').toLowerCase();
   if(isErr&&(errCode==='language-unavailable'||errCode==='voice-unavailable'||errCode==='synthesis-unavailable')){
    this.voicesLoaded=true;
    this.status='no-vietnamese-voice';
   }else if(isErr&&errCode==='not-allowed'){
    this.status='blocked';
   }else{
    this.status=this.voicesLoaded&&!this.hasVietnameseVoice?'no-vietnamese-voice':'idle';
   }
   this.emit();
   if(isErr)onError(result);
   onEnd(result);
   resolvePromise(result);
  };

  utt.onstart=()=>{
   if(token!==this.sessionId)return;
   this.status='speaking';
   this.emit();
   onStart({token});
  };
  utt.onend=()=>finish({spoken:true,token});
  utt.onerror=ev=>finish({spoken:false,token,error:ev?.error||'speech-error'},true);

  this._activeUtterance=utt;
  this.status='speaking';
  this.emit();

  if(this._isRealBrowser()&&typeof globalThis.setInterval==='function'){
   this._keepAliveTimer=globalThis.setInterval(()=>{
    if(token===this.sessionId&&this.status==='speaking'&&this.synth?.paused){
     try{this.synth.resume?.();}catch{}
    }
   },1500);
  }

  try{
   // Clear stuck mobile paused queues before speaking a fresh utterance
   if(this.synth.paused&&typeof this.synth.resume==='function'){
    try{this.synth.resume();}catch{}
   }
   this.synth.speak(utt);
  }catch(err){
   finish({spoken:false,token,error:String(err)},true);
  }
  return {token,spoken:true,promise};
 }

 speakStep(step,opts={}){
  return this.speak(resolveStepSpeech(step),opts);
 }

 pause(){
  if(this.status!=='speaking'||!this.isSupported)return;
  this.status='paused';
  try{
   if(typeof this.synth.pause==='function')this.synth.pause();
  }catch{}
  this.emit();
 }

 resume(fallbackHandlers={}){
  if(this.status!=='paused')return;
  if(this.isSupported&&typeof this.synth.resume==='function'&&this.synth.paused){
   this.status='speaking';
   try{
    this.synth.resume();
    this.emit();
    return;
   }catch{
    // Safe fallback below
   }
  }
  // Safe fallback when browser doesn't reliably preserve paused speech cursor:
  // replay the current step sentence cleanly without duplicating sessions.
  if(this.currentText){
   this.speak(this.currentText,{force:true,...fallbackHandlers});
  }else{
   this.status='idle';
   this.emit();
  }
 }

 dispose(){
  this._clearTimers();
  this.cancel();
  if(this.synth&&this._onVoicesChanged){
   if(typeof this.synth.removeEventListener==='function'){
    this.synth.removeEventListener('voiceschanged',this._onVoicesChanged);
   }else if(this.synth.onvoiceschanged===this._onVoicesChanged){
    this.synth.onvoiceschanged=null;
   }
  }
  this.onStateChange=()=>{};
 }
}
