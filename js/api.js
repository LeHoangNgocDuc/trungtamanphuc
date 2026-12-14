// AN PHUC EDUCATION V5.0 - API Client & Session Layer
const CLIENT_GET_CACHE = new Map();
const PUBLIC_GET_ACTIONS = new Set([
  'validateAdminSession', 'getPublicBootstrap', 'getPublicSchedule',
  'getPublicRegistrationInfo', 'getPublicSystemStatus', 'publicPing',
  'systemManifest', 'publicFindStudentByName', 'findParentStudentCandidates',
  'publicListClassesAndStudents', 'getPublicDocuments'
]);
const PUBLIC_POST_ACTIONS = new Set([
  'adminLogin', 'publicVerifyStudentPhone', 'verifyParentStudent', 'submitRegistration',
  'publicVerifyStudentPortal', 'publicGetStudentExamLaunch',
  'publicRefreshStudentPortalSummary', 'publicRestoreFamilySession',
  'publicGetStudentExamTree', 'publicGetStudentExamDetail', 'publicSwitchParentChild',
  'publicStudentAccountLogin', 'publicChangeStudentOwnPin'
]);
const PUBLIC_API_STATE = { status: 'unknown', version: '', apiBuild: '', diagnostic: '', message: '' };

function getApiUrl() {
  try {
    const override = String(localStorage.getItem('ap_v5_api_url_override') || '').trim();
    if (override) return override;
  } catch (e) {}
  return String(window.ANPHUC_CONFIG?.API_URL || '').trim();
}

function getAdminToken() {
  try { return sessionStorage.getItem('ap_admin_token') || ''; } catch (e) { return ''; }
}

function isAdminAuthenticated() {
  try { return sessionStorage.getItem('ap_admin_auth') === '1' && !!getAdminToken(); } catch (e) { return false; }
}

function getSecurityClientId() {
  try {
    let id = localStorage.getItem('ap48_client_id');
    if (!id) {
      id = (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID()
        : ('c_' + Date.now() + '_' + Math.random().toString(36).slice(2));
      localStorage.setItem('ap48_client_id', id);
    }
    return id;
  } catch (e) {
    return 'browser_' + Math.random().toString(36).slice(2);
  }
}

function clearClientApiCache() {
  CLIENT_GET_CACHE.clear();
}

function apiCacheKey(action, params) {
  return action + '|' + new URLSearchParams(params || {}).toString();
}

function setPublicApiStatus_(kind, message) {
  const el = document.getElementById('public-api-status');
  PUBLIC_API_STATE.status = kind;
  PUBLIC_API_STATE.message = message || '';
  if (!el) return;
  if (!message) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.style.borderColor = kind === 'ok' ? '#BBF7D0' : kind === 'warn' ? '#FDE68A' : '#FECACA';
  el.style.background = kind === 'ok' ? '#F0FDF4' : kind === 'warn' ? '#FFFBEB' : '#FEF2F2';
  el.style.color = kind === 'ok' ? '#166534' : kind === 'warn' ? '#92400E' : '#991B1B';
  el.innerHTML = message;
}

function renderMissingConfigBanner_() {
  const banner = document.getElementById('v5-config-banner');
  const configured = !!getApiUrl();
  if (banner) banner.style.display = configured ? 'none' : 'flex';
}

function promptStagingApiUrl() {
  const current = getApiUrl();
  const next = prompt(
    'Nhập URL Web App Google Apps Script (/exec) của bản Staging/V5.0 để kiểm thử trên trình duyệt này (để trống để xóa):',
    current
  );
  if (next === null) return;
  const clean = String(next || '').trim();
  if (clean && !/^https:\/\/script\.google\.com\//i.test(clean)) {
    return showToast('URL Apps Script phải bắt đầu bằng https://script.google.com/', 'error');
  }
  try {
    if (clean) localStorage.setItem('ap_v5_api_url_override', clean);
    else localStorage.removeItem('ap_v5_api_url_override');
  } catch (e) {}
  clearClientApiCache();
  PUBLIC_API_STATE.status = 'unknown';
  renderMissingConfigBanner_();
  checkPublicBackend_(true);
}

async function rawPublicPing_(timeoutMs = 8000) {
  const apiUrl = getApiUrl();
  if (!apiUrl) throw new Error('Chưa cấu hình API_URL cho bản V5.0 (xem config.js).');
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const u = apiUrl + '?' + new URLSearchParams({ action: 'publicPing', _t: Date.now() }).toString();
    const res = await fetch(u, { method: 'GET', redirect: 'follow', signal: controller.signal });
    const txt = await res.text();
    let j;
    try { j = JSON.parse(txt); } catch (e) { throw new Error('Backend không trả JSON'); }
    if (!j || j.success === false) throw new Error(j?.message || 'Backend lỗi');
    return j;
  } finally {
    clearTimeout(tid);
  }
}

async function checkPublicBackend_(showOk = false) {
  renderMissingConfigBanner_();
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    PUBLIC_API_STATE.status = 'unconfigured';
    PUBLIC_API_STATE.diagnostic = 'Bản V5.0 đang chạy ở chế độ giao diện xem trước an toàn (chưa gắn API_URL trong config.js nên không chạm Production).';
    setPublicApiStatus_('warn', 'ℹ️ ' + escapeHtml(PUBLIC_API_STATE.diagnostic));
    return false;
  }
  try {
    const r = await rawPublicPing_();
    const v = String(r?.data?.version || r?.meta?.version || '');
    const build = String(r?.data?.api_build || r?.meta?.api_build || '');
    const supportsLogin = r?.data?.capabilities?.admin_login === true;
    const isV5x = /^V5\./i.test(v);
    const isCompatV4 = v === 'V4.27';
    PUBLIC_API_STATE.version = v;
    PUBLIC_API_STATE.apiBuild = build;
    if ((!isV5x && !isCompatV4) || !supportsLogin) {
      PUBLIC_API_STATE.diagnostic = `Backend Apps Script (${build || v || 'không nhận diện'}) chưa tương thích V5.3. Hãy dán Code.gs + Module_*.gs trong AN_PHUC_V5/backend/ vào Apps Script và Deploy New Version.`;
      setPublicApiStatus_('warn', '⚠️ ' + escapeHtml(PUBLIC_API_STATE.diagnostic));
      return false;
    }
    if (isCompatV4) {
      PUBLIC_API_STATE.diagnostic = 'Đang kết nối backend V4.27 (Thư viện Tài liệu Drive cần cập nhật Code.gs + Module_DocumentLibrary.gs V5.1).';
      if (showOk) setPublicApiStatus_('warn', '⚠️ ' + escapeHtml(PUBLIC_API_STATE.diagnostic));
      else { setPublicApiStatus_('ok', ''); PUBLIC_API_STATE.status = 'ok'; }
      return true;
    }
    PUBLIC_API_STATE.diagnostic = '';
    if (showOk) setPublicApiStatus_('ok', `✅ Backend ${escapeHtml(v)} sẵn sàng (${escapeHtml(build)}).`);
    else { setPublicApiStatus_('ok', ''); PUBLIC_API_STATE.status = 'ok'; }
    return true;
  } catch (e) {
    const detail = String(e?.message || 'Không rõ nguyên nhân');
    PUBLIC_API_STATE.diagnostic = 'Không kết nối được Backend Apps Script qua publicPing. Chi tiết: ' + detail;
    setPublicApiStatus_('error', '❌ ' + escapeHtml(PUBLIC_API_STATE.diagnostic));
    return false;
  }
}

const INFLIGHT_GET_PROMISES = new Map();

async function callAPI(action, params = {}, method = 'GET', opts = {}) {
  // V5.5: gộp các GET giống hệt đang bay để không tạo request trùng
  if (method === 'GET' && !(opts && opts.signal)) {
    const k = apiCacheKey(action, params);
    if (INFLIGHT_GET_PROMISES.has(k)) return INFLIGHT_GET_PROMISES.get(k);
    const p = callAPIInner_(action, params, method, opts).finally(() => INFLIGHT_GET_PROMISES.delete(k));
    INFLIGHT_GET_PROMISES.set(k, p);
    return p;
  }
  return callAPIInner_(action, params, method, opts);
}

async function callAPIInner_(action, params = {}, method = 'GET', opts = {}) {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    throw new Error('Chưa cấu hình API_URL trong config.js. Bấm "Gắn URL Staging" để kiểm thử với Apps Script Staging.');
  }
  if (action !== 'publicPing' && PUBLIC_API_STATE.status !== 'ok') {
    const ready = await checkPublicBackend_(false);
    if (!ready) throw new Error(PUBLIC_API_STATE.diagnostic || 'Backend V5.0 chưa sẵn sàng.');
  }
  let url = apiUrl;
  const options = { method, redirect: 'follow' };
  const payload = { ...(params || {}) };
  payload._client_id = getSecurityClientId();
  const isPublic = (method === 'GET' && PUBLIC_GET_ACTIONS.has(action)) || (method === 'POST' && PUBLIC_POST_ACTIONS.has(action));
  if (!isPublic || action === 'validateAdminSession') {
    const token = getAdminToken();
    if (token) payload._auth_token = token;
  }

  const cacheKey = method === 'GET' ? apiCacheKey(action, payload) : '';
  const now = Date.now();
  if (cacheKey) {
    const hit = CLIENT_GET_CACHE.get(cacheKey);
    if (hit && hit.expires > now) return hit.value;
    if (hit) CLIENT_GET_CACHE.delete(cacheKey);
  }

  if (method === 'GET') {
    url += '?' + new URLSearchParams({ action, ...payload }).toString();
  } else {
    options.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
    options.body = JSON.stringify({ action, ...payload });
  }

  const controller = new AbortController();
  options.signal = controller.signal;
  if (opts && opts.signal) {
    if (opts.signal.aborted) controller.abort();
    else opts.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  if (opts && opts.priority === 'low') options.priority = 'low';
  const timeoutMs = action === 'uploadLibraryDocument' ? 90000 : (action === 'processZaloQueue' ? 120000 : (isPublic ? 22000 : 35000));
  const tid = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(url, options);
  } catch (e) {
    if (e.name === 'AbortError') {
      if (opts && opts.signal && opts.signal.aborted) { const ae = new Error('ABORTED_STALE'); ae.name = 'AbortError'; ae.stale = true; throw ae; }
      throw new Error('Yêu cầu phản hồi quá lâu (timeout). Vui lòng thử lại.');
    }
    throw e;
  } finally {
    clearTimeout(tid);
  }

  const text = await response.text();
  let result;
  try { result = JSON.parse(text); } catch (e) {
    throw new Error('API không trả JSON hợp lệ (HTTP ' + response.status + ').');
  }
  if (!response.ok) throw new Error(result.message || ('HTTP ' + response.status));
  if (result.success === false) {
    if (/UNAUTHORIZED|Phiên đăng nhập/i.test(result.message || '') && typeof logoutAdmin === 'function') {
      logoutAdmin(false);
    }
    throw new Error(result.message || 'Thao tác thất bại');
  }

  if (method === 'GET') {
    CLIENT_GET_CACHE.set(cacheKey, { value: result, expires: Date.now() + 12000 });
  } else {
    clearClientApiCache();
    if (typeof TAB_LOADED === 'object' && TAB_LOADED) TAB_LOADED.tk = false;
    try { sessionStorage.removeItem('anphuc_v50_initial'); } catch (e) {}
    const qActions = new Set([
      'saveAttendance', 'sendTuitionMessage', 'sendBulkTuitionReminders',
      'sendClassLessonReport', 'sendBulkClassLessonReports',
      'sendStudentSituationReport', 'sendBulkStudentSituationReports',
      'sendMultiMonthTuitionReminder', 'sendBulkMultiMonthTuitionReminders',
      'runTuitionReminderNow', 'retryUnreachableZaloStudent', 'saveScores',
      'queueScoreParentHighlights', 'saveAndSendHomework', 'processZaloQueue',
      'submitRegistration'
    ]);
    const selfReporting = action === 'saveAttendance' || action === 'processZaloQueue';
    if (!selfReporting && !(opts && opts.background) && qActions.has(action) && isAdminAuthenticated() && typeof refreshZaloQueueStatus === 'function') {
      setTimeout(refreshZaloQueueStatus, 250);
    }
  }
  return result;
}
