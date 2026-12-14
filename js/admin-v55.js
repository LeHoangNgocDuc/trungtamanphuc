/**
 * AN PHUC EDUCATION V5.5 - Teacher Portal: Diem danh "Luu va bao Zalo", Khoi Zalo & KPI dong bo
 * Nap SAU admin-core.js nen cac ham cung ten ben duoi thay the ban cu (V5.0-V5.3).
 *  - Mot nguon so lieu duy nhat cho: the KPI "Zalo cho gui", chi bao tren header, khoi Zalo.
 *  - Diem danh: Co mat / Vang / Tre (+Gio den) / Chua diem danh; 1 request luu theo lo; khong tai lai ca trang.
 *  - Chong race khi chuyen lop nhanh (reqId + AbortController + ngu canh lop gan voi the lop).
 */

const V55_ZALO_STATUS_BADGE = {
  PENDING: 'badge-info', WAITING_SERVER: 'badge-info', PROCESSING: 'badge-primary',
  SUCCESS: 'badge-success', DUPLICATE_SKIPPED: 'badge-success',
  REVIEW_REQUIRED: 'badge-warning', FAILED: 'badge-danger', FAILED_GROUP: 'badge-danger', CANCELLED: 'badge-muted'
};
const V55_ZALO_STATUS_LABEL = {
  PENDING: 'Chờ gửi', WAITING_SERVER: 'Chờ gửi', PROCESSING: 'Đang gửi', SUCCESS: 'Đã gửi',
  DUPLICATE_SKIPPED: 'Đã gửi', REVIEW_REQUIRED: 'Cần kiểm tra', FAILED: 'Thất bại', FAILED_GROUP: 'Thất bại', CANCELLED: 'Đã hủy'
};
const V55_ACTION_MISSING_RE = /ACTION_NOT_FOUND|không hỗ trợ|không tồn tại/i;

window._ddLoadReqId = 0;
window._ddAbort = null;
window._ddSaving = false;
window._ddSessionExplicit = false;
window._ddFilterTimer = null;
window.currentAttendanceContext = null;
window.lastZaloQueue = null;
window._zaloPollTimer = null;

function isBackendV55_() {
  const s = (typeof PUBLIC_API_STATE !== 'undefined') ? PUBLIC_API_STATE : {};
  return String(s.version || '') === 'V5.5' || /V55/i.test(String(s.apiBuild || ''));
}

function showBackendUpgradeBannerIfNeeded_() {
  const el = document.getElementById('backend-v55-upgrade-banner');
  if (!el) return;
  if (isBackendV55_() || !PUBLIC_API_STATE || PUBLIC_API_STATE.status !== 'ok') { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  el.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i><div><strong>Backend Apps Script chưa nâng cấp V5.5</strong> (đang chạy ' +
    escapeHtml(PUBLIC_API_STATE.apiBuild || PUBLIC_API_STATE.version || 'bản cũ') +
    '). Để điểm danh Vắng/Trễ và theo dõi từng tin Zalo, hãy dán <code>AN_PHUC_V5/backend/Code.gs</code> và <code>Module_ExamIntegration.gs</code> vào Apps Script rồi <b>Triển khai &gt; Quản lý bản triển khai &gt; Phiên bản mới</b>. ' +
    'Trong lúc chờ, nút "Lưu và báo Zalo" tạm khóa để tránh gửi nhầm tin "Có mặt" hàng loạt.</div>';
}

/* ==================== KPI & KHOI ZALO: MOT NGUON SO LIEU ==================== */

function setText_(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

function applyUnifiedZaloQueueCounts_(q) {
  q = q || {};
  window.lastZaloQueue = q;
  const waiting = Number(q.waiting ?? ((q.pending || 0) + (q.waiting_server || 0)));
  const processing = Number(q.processing || 0);
  const review = Number(q.review_required || 0);
  const failed = Number(q.failed || 0);
  setText_('kpi-zalo-queue', String(waiting));
  setText_('ov-zalo-pending', String(waiting));
  setText_('queue-count-badge', String(waiting));
  setText_('ov-zalo-waiting', String(waiting));
  setText_('ov-zalo-processing', String(processing));
  setText_('ov-zalo-review', String(review));
  setText_('ov-zalo-failed', String(failed));
  const wrap = document.getElementById('header-processing-wrap');
  if (wrap) { wrap.style.display = processing > 0 ? 'inline' : 'none'; setText_('header-processing-badge', String(processing)); }
  const box = document.getElementById('zalo-queue-box');
  if (box) {
    box.innerHTML = `<div class="zalo-counter-strip">
      <span class="zalo-counter-item waiting"><span class="zalo-counter-label">Chờ gửi</span><strong>${waiting}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item processing"><span class="zalo-counter-label">Đang gửi</span><strong>${processing}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item review"><span class="zalo-counter-label">Cần kiểm tra</span><strong>${review}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item failed"><span class="zalo-counter-label">Thất bại</span><strong>${failed}</strong></span>
      <span class="zalo-counter-meta">Đã gửi: <strong>${Number(q.sent || 0)}</strong></span></div>`;
  }
  renderZaloRecentItems_(q.recent_items);
  ensureZaloQueuePolling_(waiting, processing);
}

function renderZaloRecentItems_(items) {
  const tbody = document.getElementById('zalo-recent-logs-body');
  if (!tbody || !Array.isArray(items)) return;
  if (!items.length) { tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có tin nào trong hàng đợi.</td></tr>'; return; }
  tbody.innerHTML = items.map(it => {
    const st = String(it.status || '').toUpperCase();
    const label = V55_ZALO_STATUS_LABEL[st] || it.status_label || st;
    return `<tr>
      <td class="text-xs"><code>${escapeHtml(String(it.log_id || '').slice(-10))}</code></td>
      <td><div class="fw-700">${escapeHtml(it.name || '—')}</div><div class="text-xs text-muted">${escapeHtml(it.message_type || '')} ${it.class_name ? '· ' + escapeHtml(it.class_name) : ''}</div></td>
      <td><span class="badge ${V55_ZALO_STATUS_BADGE[st] || 'badge-muted'}">${escapeHtml(label)}</span></td>
      <td class="text-xs text-muted">Lần thử: ${Number(it.attempts || 0)}<br>${escapeHtml(it.updated_at || '—')}</td>
      <td class="text-xs">${escapeHtml(it.reason || '—')}</td></tr>`;
  }).join('');
}

/* Chi mot bo hen gio duy nhat: chay khi con tin cho/dang gui va tab dang hien */
function ensureZaloQueuePolling_(waiting, processing) {
  const need = (waiting > 0 || processing > 0) && isAdminAuthenticated();
  if (!need) { if (window._zaloPollTimer) { clearTimeout(window._zaloPollTimer); window._zaloPollTimer = null; } return; }
  if (window._zaloPollTimer) return;
  window._zaloPollTimer = setTimeout(async () => {
    window._zaloPollTimer = null;
    if (document.visibilityState === 'visible' && window.CURRENT_PORTAL === 'teacher') {
      try { if (typeof clearClientApiCache === 'function') clearClientApiCache(); await loadZaloQueueStatus(); } catch (_e) { /* thử lại ở lượt sau */ }
    } else {
      ensureZaloQueuePolling_(1, 0);
    }
  }, 30000);
}

function setGatewayFields_(url, mode, phone) {
  [['ov-zalo-url-input', 'zalo-gateway-url-admin'], ['ov-zalo-mode-select', 'zalo-auth-mode-admin'], ['ov-zalo-test-phone-input', 'zalo-test-phone-config']]
    .forEach(([a, b], i) => {
      const v = [url, mode, phone][i];
      if (!v) return;
      [a, b].forEach(id => { const el = document.getElementById(id); if (el) el.value = v; });
    });
  const tp = document.getElementById('zalo-test-phone');
  if (tp && phone && !tp.value) tp.value = phone;
}

function applyGatewayDefaultsFromConfig_() {
  const d = (window.ANPHUC_CONFIG && window.ANPHUC_CONFIG.ZALO_GATEWAY_DEFAULTS) || {};
  setGatewayFields_(d.GATEWAY_URL, d.AUTH_MODE, d.TEST_RECIPIENT_PHONE);
}

function setZaloConnBadges_(kind, text) {
  ['ov-zalo-conn-badge', 'zalo-tab-conn-badge'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'badge ' + (kind === 'ok' ? 'badge-success' : kind === 'warn' ? 'badge-warning' : kind === 'bad' ? 'badge-danger' : 'badge-muted');
    el.textContent = text;
  });
}

async function loadAdminOverviewUnified(force) {
  const now = new Date();
  const month = now.getMonth() + 1, year = now.getFullYear();
  if (force && typeof clearClientApiCache === 'function') clearClientApiCache();
  applyGatewayDefaultsFromConfig_();
  let bundle = null;
  try {
    const res = await callAPI('getAdminDashboardBundle', { month, year }, 'GET');
    bundle = res && res.data;
  } catch (err) {
    if (!V55_ACTION_MISSING_RE.test(String(err && err.message || ''))) {
      console.warn('Dashboard bundle error:', err);
    }
  }
  showBackendUpgradeBannerIfNeeded_();
  if (!bundle) return loadAdminOverviewLegacy_(month, year);

  const d = bundle.dashboard || {};
  setText_('kpi-total-students', String(d.total_students ?? 0));
  setText_('kpi-paid-month', String(d.paid_count ?? 0));
  setText_('kpi-unpaid-month', String(d.unpaid_count ?? 0));
  setText_('kpi-pending-reg', String(d.pending_registrations ?? 0));
  setText_('ov-period-badge', `Tháng ${month}/${year}`);
  setText_('ov-active-students', String(d.total_students ?? 0));
  setText_('ov-active-classes', d.active_classes ?? 'Chưa tải');
  setText_('ov-paid-month', String(d.paid_count ?? 0));
  setText_('ov-unpaid-month', String(d.unpaid_count ?? 0));
  setText_('ov-attendance-rate', d.attendance_rate_percent != null ? `${d.attendance_rate_percent}%` : 'Chưa có dữ liệu tháng');
  if (d.exam_service_available) {
    setText_('ov-published-exams', String(d.published_exams_count ?? 0));
    setText_('ov-pending-mandatory', d.pending_mandatory_students_count != null ? String(d.pending_mandatory_students_count) : 'Chưa tải được');
  } else {
    setText_('ov-published-exams', 'Chưa tải được');
    setText_('ov-pending-mandatory', 'Chưa tải được');
  }
  const note = document.getElementById('ov-exam-sync-note');
  if (note) note.textContent = d.exam_service_available ? `Kết nối anphuckiemtra.vercel.app sẵn sàng (Tháng ${month}/${year}).` : `Ngân hàng đề trực tuyến: ${d.exam_portal_error || 'Chưa tải được dữ liệu'}`;

  const zc = bundle.zalo_config || {};
  setGatewayFields_(zc.gateway_url, zc.auth_mode, zc.test_phone);
  applyUnifiedZaloQueueCounts_(bundle.zalo_queue || {});
  if (zc.gateway_url) {
    const meta = document.getElementById('ov-zalo-diag-note');
    if (meta) meta.textContent = `Nguồn cấu hình: ${zc.config_source || 'Apps Script'} · chuyển tiếp ${zc.local_forward_url || 'http://localhost:5000'}.`;
  }
}

async function loadAdminOverviewLegacy_(month, year) {
  const [dashRes, qRes, regRes, ovRes] = await Promise.allSettled([
    callAPI('getDashboardStats', { month, year }, 'GET'),
    callAPI('getZaloQueueStatus', {}, 'GET'),
    callAPI('getRegistrations', { status: 'PENDING' }, 'GET'),
    callAPI('getTeacherOverviewMetrics', { month, year }, 'GET')
  ]);
  if (dashRes.status === 'fulfilled') {
    const d = dashRes.value?.data || {};
    setText_('kpi-total-students', String(d.total_students ?? 0));
    setText_('kpi-paid-month', String(d.paid_count ?? 0));
    setText_('kpi-unpaid-month', String(d.unpaid_count ?? 0));
    setText_('ov-active-students', String(d.total_students ?? 0));
    setText_('ov-paid-month', String(d.paid_count ?? 0));
    setText_('ov-unpaid-month', String(d.unpaid_count ?? 0));
  }
  if (regRes.status === 'fulfilled') setText_('kpi-pending-reg', String((Array.isArray(regRes.value?.data) ? regRes.value.data : []).length));
  if (ovRes.status === 'fulfilled') {
    const d = ovRes.value?.data || {};
    setText_('ov-active-classes', String(d.active_classes ?? 'Chưa tải'));
    setText_('ov-attendance-rate', d.attendance_rate_percent != null ? `${d.attendance_rate_percent}%` : 'Chưa có dữ liệu tháng');
    setText_('ov-published-exams', d.exam_service_available ? String(d.published_exams_count ?? 0) : 'Chưa tải được');
    setText_('ov-pending-mandatory', d.exam_service_available && d.pending_mandatory_students_count != null ? String(d.pending_mandatory_students_count) : 'Chưa tải được');
  }
  if (qRes.status === 'fulfilled') applyUnifiedZaloQueueCounts_(qRes.value?.data || {});
}

// Ghi de ham cu: ca hai cung goi 1 request da gop (callAPI gop GET trung)
async function loadDashboardStats() { return loadAdminOverviewUnified(false); }
async function loadTeacherOverviewMetrics(force) { return loadAdminOverviewUnified(force === true); }

async function loadZaloQueueStatus() {
  try {
    const res = await callAPI('getZaloQueueStatus', {}, 'GET');
    applyUnifiedZaloQueueCounts_(res?.data || {});
  } catch (_e) {
    const el = document.getElementById('zalo-queue-box');
    if (el) el.textContent = 'Không kiểm tra được hàng đợi Zalo.';
  }
}
function refreshZaloQueueStatus() { return loadZaloQueueStatus(); }

async function loadZaloDiagnostics() {
  try {
    const res = await callAPI('getZaloDiagnostics', {}, 'GET');
    const d = res?.data;
    if (!d) return null;
    setGatewayFields_(d.gateway_url, d.auth_mode, d.test_phone);
    let kind = 'bad', text = 'Gateway chưa kết nối';
    if (d.gateway_reachable && d.zalo_authenticated) { kind = 'ok'; text = 'Gateway sẵn sàng'; }
    else if (d.gateway_reachable) { kind = 'warn'; text = 'Gateway phản hồi · cần kiểm tra Zalo/Chrome'; }
    setZaloConnBadges_(kind, text);
    const trig = d.parent_queue_trigger ? 'Trigger hàng đợi: Bật' : 'Trigger hàng đợi: Chưa bật';
    const info = `${escapeHtml(d.message || '')} <span class="text-muted">(Chế độ: <strong>${escapeHtml(d.auth_mode || 'simple')}</strong> · Chrome/Zalo: ${d.browser_alive ? 'OK' : 'Tắt'} · ${trig})</span>`;
    const infoEl = document.getElementById('zalo-diag-summary');
    if (infoEl) infoEl.innerHTML = info;
    const note = document.getElementById('ov-zalo-diag-note');
    if (note) note.innerHTML = info;
    return d;
  } catch (_e) { setZaloConnBadges_('bad', 'Không kiểm tra được'); return null; }
}

async function checkZaloDiagnosticsNow() {
  loading(true);
  try {
    const [d] = await Promise.all([loadZaloDiagnostics(), loadZaloQueueStatus()]);
    if (d && d.gateway_reachable && d.zalo_authenticated) showToast(d.message || 'Zalo Gateway đang hoạt động tốt!');
    else if (d) showToast(d.message || 'Gateway chưa sẵn sàng.', 'warning');
  } catch (err) { showError(err); } finally { loading(false); }
}

function copyFullZaloGatewayUrl(inputId) {
  const el = document.getElementById(inputId);
  const text = String(el?.value || '').trim();
  if (!text) return showToast('Chưa có URL Gateway để sao chép.', 'warning');
  const done = () => showToast('Đã sao chép toàn bộ URL: ' + text);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => { el.select(); document.execCommand('copy'); done(); });
  } else { el.select(); document.execCommand('copy'); done(); }
}

async function saveZaloGatewayConfigQuick() {
  const url = document.getElementById('ov-zalo-url-input')?.value.trim() || '';
  const mode = document.getElementById('ov-zalo-mode-select')?.value || 'simple';
  const phone = document.getElementById('ov-zalo-test-phone-input')?.value.trim() || '';
  loading(true);
  try {
    await callAPI('saveZaloGatewayConfig', { gateway_url: url, auth_mode: mode, test_phone: phone }, 'POST');
    setGatewayFields_(url, mode, phone);
    showToast(`Đã lưu cấu hình Zalo Gateway (chế độ ${mode}).`);
    await Promise.all([loadZaloDiagnostics(), loadZaloQueueStatus()]);
  } catch (err) { showError(err); } finally { loading(false); }
}

async function saveZaloGatewayConfigAdmin() {
  const url = document.getElementById('zalo-gateway-url-admin')?.value.trim() || '';
  const mode = document.getElementById('zalo-auth-mode-admin')?.value || 'simple';
  const apiKey = document.getElementById('zalo-api-key-admin')?.value.trim() || '';
  const phone = document.getElementById('zalo-test-phone-config')?.value.trim() || '';
  const payload = { gateway_url: url, auth_mode: mode, test_phone: phone };
  if (apiKey) payload.api_key = apiKey;
  loading(true);
  try {
    await callAPI('saveZaloGatewayConfig', payload, 'POST');
    const k = document.getElementById('zalo-api-key-admin'); if (k) k.value = '';
    setGatewayFields_(url, mode, phone);
    showToast(`Đã lưu cấu hình Zalo Gateway (chế độ ${mode}).`);
    await Promise.all([loadZaloDiagnostics(), loadZaloQueueStatus()]);
  } catch (err) { showError(err); } finally { loading(false); }
}

async function sendZaloTestQuick() {
  const phone = document.getElementById('ov-zalo-test-phone-input')?.value.trim();
  if (!phone) return showToast('Hãy nhập SĐT nhận tin kiểm thử.', 'warning');
  if (!confirm(`Gửi 1 tin thử nghiệm tới ${phone} qua Zalo Gateway?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendZaloTestMessage', { phone, confirmation: 'GUI THU ZALO' }, 'POST');
    showToast(res?.data?.note || 'Đã gửi tin kiểm tra qua Zalo Gateway!');
    loadZaloQueueStatus();
  } catch (err) { showError(err); } finally { loading(false); }
}

async function sendZaloTest() {
  const phone = document.getElementById('zalo-test-phone')?.value.trim();
  if (!phone) return showToast('Vui lòng nhập SĐT nhận tin kiểm tra.', 'warning');
  if (!confirm(`Gửi 1 tin thử nghiệm tới ${phone} qua Zalo Gateway?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendZaloTestMessage', { phone, confirmation: 'GUI THU ZALO' }, 'POST');
    showToast(res?.data?.note || 'Đã gửi tin kiểm tra qua Zalo Gateway!');
    loadZaloQueueStatus();
  } catch (err) { showError(err); } finally { loading(false); }
}

async function flushZaloQueue() {
  loading(true);
  try {
    const res = await callAPI('processZaloQueue', {}, 'POST', { background: true });
    const d = res?.data || {};
    showToast(`Đã xử lý hàng đợi Zalo: ${d.sent ?? 0} đã gửi / ${d.processed ?? 0} lượt.`);
    clearClientApiCache();
    await loadZaloQueueStatus();
  } catch (err) { showError(err); } finally { loading(false); }
}

/* ==================== DIEM DANH V5.5 ==================== */

const DD_STATUS_LABEL = { Present: 'Có mặt', Absent: 'Vắng', Late: 'Trễ', '': 'Chưa điểm danh' };

function onAttendanceFilterChange() {
  const tid = window.event && window.event.target && window.event.target.id;
  window._ddSessionExplicit = (tid === 'dd-ca');
  clearTimeout(window._ddFilterTimer);
  // Doi 1 nhip de updateLop() (gan trong main.js) cap nhat danh sach lop truoc khi tai
  window._ddFilterTimer = setTimeout(loadAttendanceClass, 40);
}

function getRowStatus_(s) { return Object.prototype.hasOwnProperty.call(s, '_sel') ? s._sel : (s.status || ''); }

function recomputeAttendanceSummary_() {
  const rows = window.currentAttendanceRows || [];
  const c = { Present: 0, Absent: 0, Late: 0, '': 0 };
  rows.forEach(s => { c[getRowStatus_(s)] = (c[getRowStatus_(s)] || 0) + 1; });
  setText_('dd-cnt-total', String(rows.length));
  setText_('dd-cnt-present', String(c.Present));
  setText_('dd-cnt-absent', String(c.Absent));
  setText_('dd-cnt-late', String(c.Late));
  setText_('dd-cnt-unmarked', String(c['']));
  const pill = document.getElementById('dd-unmarked-pill');
  if (pill) { pill.style.display = c[''] > 0 && rows.length ? 'inline-flex' : 'none'; pill.textContent = `Còn ${c['']} em chưa điểm danh`; }
}

function renderAttendanceNote_(s, idx) {
  const saved = s.status ? `Đã lưu: <strong>${escapeHtml(DD_STATUS_LABEL[s.status] || s.status)}${s.status === 'Late' && s.late_time ? ' · ' + escapeHtml(s.late_time) : ''}</strong>` : 'Chưa điểm danh';
  const st = String(s.notif_status || '').toUpperCase();
  const notif = st ? ` <span class="badge ${V55_ZALO_STATUS_BADGE[st] || 'badge-muted'}">Zalo: ${escapeHtml(V55_ZALO_STATUS_LABEL[st] || s.notif_status_label || st)}</span>` : '';
  const warn = (s.status === 'Absent' || s.status === 'Late') && s.has_valid_phone === false ? ' <span class="badge badge-danger">Thiếu SĐT Zalo</span>' : '';
  return `${saved}${notif}${warn}`;
}

function setAttendanceStatus(idx, val, btnEl) {
  const s = window.currentAttendanceRows[idx];
  if (!s) return;
  s._sel = val;
  const group = btnEl ? btnEl.closest('.att-pill-group') : document.querySelector(`.att-pill-group[data-idx="${idx}"]`);
  if (group) group.querySelectorAll('.att-pill').forEach(b => b.classList.toggle('active', b.dataset.val === val));
  const lateWrap = document.getElementById(`dd-late-wrap-${idx}`);
  if (lateWrap) lateWrap.style.display = val === 'Late' ? 'inline-flex' : 'none';
  recomputeAttendanceSummary_();
}

function setAttendanceLateTime(idx, v) {
  const s = window.currentAttendanceRows[idx];
  if (s) s._late = String(v || '').slice(0, 5);
}

function markAllAttendancePresent() {
  (window.currentAttendanceRows || []).forEach((s, idx) => setAttendanceStatus(idx, 'Present', null));
}

function hideAttendanceSaveResult_() {
  const el = document.getElementById('dd-save-result');
  if (el) { el.style.display = 'none'; el.innerHTML = ''; }
}

async function loadAttendanceClass() {
  const grade = document.getElementById('dd-khoi')?.value;
  const className = document.getElementById('dd-lop')?.value;
  const date = document.getElementById('dd-date')?.value || todayLocalISO();
  const tbody = document.getElementById('dd-table-body');
  if (!tbody) return;
  const reqId = ++window._ddLoadReqId;
  if (window._ddAbort) { try { window._ddAbort.abort(); } catch (_e) {} }
  window.currentAttendanceContext = null;   // khong the luu khi dang doi du lieu lop moi
  window.currentAttendanceRows = [];
  hideAttendanceSaveResult_();
  const saveBtn = document.getElementById('dd-save-btn');
  if (saveBtn) saveBtn.disabled = true;
  recomputeAttendanceSummary_();
  if (!grade || !className) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Vui lòng chọn Khối và Lớp để điểm danh.</td></tr>';
    return;
  }
  tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Đang tải lớp ${escapeHtml(grade + className)}...</td></tr>`;
  const controller = new AbortController();
  window._ddAbort = controller;
  const params = { grade, className, date };
  if (window._ddSessionExplicit) params.session = document.getElementById('dd-ca')?.value || '';
  try {
    const res = await callAPI('getStudentsByClass', params, 'GET', { signal: controller.signal });
    if (reqId !== window._ddLoadReqId) return;   // phan hoi cu den muon: bo qua
    const items = (Array.isArray(res?.data) ? res.data : []).slice().sort(compareVietnameseName);
    const meta = items[0] && items[0]._schedule_meta;
    const caEl = document.getElementById('dd-ca');
    let session = params.session || (meta && meta.effective_session) || caEl?.value || 'Ca chiều';
    if (caEl) {
      const opts = new Set();
      ((meta && meta.suggested_sessions) || []).forEach(x => x && opts.add(String(x)));
      opts.add(session);
      Array.from(caEl.options).forEach(o => opts.add(o.value));
      caEl.innerHTML = Array.from(opts).map(o => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('');
      caEl.value = session;
    }
    window.currentAttendanceRows = items;
    window.currentAttendanceContext = { grade, className, date, session, reqId };
    const card = document.getElementById('dd-class-card');
    if (card) card.dataset.classKey = `${grade}|${className}|${date}|${session}`;
    setText_('dd-class-heading', `Lớp ${grade}${className}`);
    setText_('dd-class-submeta', `${formatDateVN(date)} · ${session}`);
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Lớp ${escapeHtml(grade + className)} chưa có học sinh nhập học trước hoặc trong ngày ${escapeHtml(formatDateVN(date))}.</td></tr>`;
      recomputeAttendanceSummary_();
      return;
    }
    tbody.innerHTML = items.map((s, idx) => {
      const cur = s.status || '';
      const exemptBadge = isStudentFeeExempt(s) ? ' <span class="badge badge-info">Miễn phí</span>' : '';
      const pills = [['Present', 'Có mặt'], ['Absent', 'Vắng'], ['Late', 'Trễ'], ['', 'Chưa điểm danh']]
        .map(([v, l]) => `<button type="button" class="att-pill ${cur === v ? 'active' : ''}" data-val="${v}" onclick="setAttendanceStatus(${idx}, '${v}', this)">${l}</button>`).join('');
      return `<tr data-sid="${escapeHtml(s.student_id)}">
        <td><strong>${idx + 1}</strong></td>
        <td><div class="fw-700">${escapeHtml(s.name)}${exemptBadge}</div>
          <div class="text-xs text-muted">${escapeHtml(s.parent_phone || s.zalo_name || 'Chưa có liên hệ')}</div></td>
        <td><div class="att-status-cell"><div class="att-pill-group" data-idx="${idx}">${pills}</div>
          <span class="dd-late-time-wrap" id="dd-late-wrap-${idx}" style="display:${cur === 'Late' ? 'inline-flex' : 'none'};">Giờ đến
            <input type="time" class="dd-late-time-input" value="${escapeHtml(s.late_time || '')}" aria-label="Giờ đến" onchange="setAttendanceLateTime(${idx}, this.value)"></span></div></td>
        <td class="text-xs" id="dd-note-${idx}">${renderAttendanceNote_(s, idx)}</td></tr>`;
    }).join('');
    items.forEach(s => { s._late = s.late_time || ''; });
    recomputeAttendanceSummary_();
    if (saveBtn) saveBtn.disabled = false;
  } catch (err) {
    if (err && (err.stale || err.name === 'AbortError') && reqId !== window._ddLoadReqId) return;
    if (reqId !== window._ddLoadReqId) return;
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function toggleMissingPhoneBox_() {
  const box = document.getElementById('dd-missing-phone-box');
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

async function saveAttendanceClass() {
  if (window._ddSaving) return;
  const ctx = window.currentAttendanceContext;
  const rows = window.currentAttendanceRows || [];
  const btn = document.getElementById('dd-save-btn');
  if (!ctx || !rows.length) return showToast('Hãy mở một lớp có học sinh trước khi lưu.', 'warning');
  const nowKey = `${document.getElementById('dd-khoi')?.value}|${document.getElementById('dd-lop')?.value}|${document.getElementById('dd-date')?.value}`;
  if (nowKey !== `${ctx.grade}|${ctx.className}|${ctx.date}`) return showToast('Lớp đang chọn chưa tải xong. Vui lòng đợi rồi bấm lưu lại.', 'warning');
  if (!isBackendV55_()) {
    showBackendUpgradeBannerIfNeeded_();
    return showToast('Backend Apps Script chưa nâng cấp V5.5. Hãy dán Code.gs mới và Triển khai phiên bản mới trước khi lưu điểm danh.', 'warning');
  }

  const records = rows.map(s => {
    const status = getRowStatus_(s);
    const rec = { student_id: s.student_id, grade: ctx.grade, class: ctx.className, date: ctx.date, status, session: ctx.session };
    if (status === 'Late') rec.late_time = s._late || '';
    if (!status && s.status) rec.explicit_clear = true;
    return rec;
  });

  window._ddSaving = true;
  const savedY = window.scrollY;
  const oldHtml = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="bi bi-hourglass-split"></i> <span>Đang lưu…</span>'; }
  try {
    const res = await callAPI('saveAttendance', { grade: ctx.grade, className: ctx.className, date: ctx.date, session: ctx.session, records }, 'POST', { background: true });
    const d = res?.data || {};
    // Cap nhat tai cho: dong, ghi chu, so dem
    const missingIds = new Set((d.missing_phone_students || []).map(m => String(m.student_id)));
    rows.forEach((s, idx) => {
      const st = getRowStatus_(s);
      if (st === '' && !s.status) return;
      s.status = st;
      s.late_time = st === 'Late' ? (s._late || '') : '';
      s.has_valid_phone = !missingIds.has(String(s.student_id));
      s.notif_status = (st === 'Absent' || st === 'Late') && s.has_valid_phone ? 'PENDING' : s.notif_status;
      if (st === 'Present') s.notif_status = s.notif_status === 'PENDING' ? '' : s.notif_status;
      const cell = document.getElementById(`dd-note-${idx}`);
      if (cell) cell.innerHTML = renderAttendanceNote_(s, idx);
    });
    recomputeAttendanceSummary_();
    if (d.queue) applyUnifiedZaloQueueCounts_(d.queue);

    const waitingForClass = Number(d.messages_waiting_for_class ?? ((d.messages_queued || 0) + (d.messages_updated || 0)));
    const missing = d.missing_phone_students || [];
    const sent = d.already_sent_changes || [];
    let html = `Đã lưu <strong>${Number(d.total_roster ?? rows.length)}</strong> học sinh · <strong>${waitingForClass}</strong> tin chờ gửi`;
    if (Number(d.messages_cancelled || 0)) html += ` · hủy ${Number(d.messages_cancelled)} tin chờ do đổi trạng thái`;
    if (Number(d.messages_duplicate_skipped || 0)) html += ` · bỏ qua ${Number(d.messages_duplicate_skipped)} tin đã có (không gửi trùng)`;
    if (missing.length) html += ` · <button type="button" class="dd-missing-phone-link" onclick="toggleMissingPhoneBox_()">${missing.length} học sinh vắng/trễ thiếu số Zalo</button>`;
    if (Number(d.unmarked_count || 0)) html += ` · còn ${Number(d.unmarked_count)} em chưa điểm danh (giữ nguyên)`;
    if (missing.length) {
      html += `<div id="dd-missing-phone-box" class="dd-missing-phone-box" style="display:none;"><strong>Cần bổ sung SĐT phụ huynh:</strong><ul style="margin:6px 0 0 18px;">` +
        missing.map(m => `<li>${escapeHtml(m.name)} — ${escapeHtml(m.new_status_label || '')} <span class="text-muted">(${escapeHtml(m.reason || 'Chưa có SĐT')})</span></li>`).join('') + '</ul></div>';
    }
    window._ddSentChanges = sent;
    if (sent.length) {
      html += `<div class="dd-sent-correction-box"><strong>Tin cũ đã gửi nhưng trạng thái vừa đổi:</strong><ul style="margin:6px 0 0 18px;">` +
        sent.map((m, i) => `<li>${escapeHtml(m.name)} → ${escapeHtml(m.new_status_label || '')} <button type="button" class="btn btn-xs btn-warning" onclick="sendAttendanceCorrectionUI(${i}, this)">Gửi đính chính</button></li>`).join('') + '</ul></div>';
    }
    const box = document.getElementById('dd-save-result');
    if (box) { box.innerHTML = html; box.style.display = 'block'; box.classList.toggle('has-warn', missing.length > 0 || sent.length > 0); }
    window.scrollTo(0, savedY);
    showToast(`Đã lưu điểm danh lớp ${ctx.grade}${ctx.className}.`);
    // Gui Zalo chay nen: khong cho, khong chan giao vien chuyen lop
    if (waitingForClass > 0) triggerBackgroundZaloQueue_();
  } catch (err) {
    showError(err);
  } finally {
    window._ddSaving = false;
    if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; }
  }
}

function triggerBackgroundZaloQueue_() {
  callAPI('processZaloQueue', {}, 'POST', { background: true, priority: 'low' })
    .then(() => { if (typeof clearClientApiCache === 'function') clearClientApiCache(); return loadZaloQueueStatus(); })
    .catch(() => { /* tin van o trang thai theo doi, se duoc trigger/ban tay xu ly */ });
}

async function sendAttendanceCorrectionUI(i, btnEl) {
  const m = (window._ddSentChanges || [])[i];
  const ctx = window.currentAttendanceContext;
  if (!m || !ctx) return;
  if (!confirm(`Gửi tin đính chính tới phụ huynh của ${m.name} (${m.new_status_label})?`)) return;
  if (btnEl) btnEl.disabled = true;
  try {
    await callAPI('sendAttendanceCorrection', {
      student_id: m.student_id, grade: ctx.grade, className: ctx.className, date: ctx.date,
      session: ctx.session, new_status: m.new_status, late_time: m.late_time || ''
    }, 'POST', { background: true });
    showToast('Đã xếp tin đính chính vào hàng đợi.');
    if (btnEl) btnEl.textContent = 'Đã xếp tin';
    triggerBackgroundZaloQueue_();
  } catch (err) { showError(err); if (btnEl) btnEl.disabled = false; }
}

// Tab Zalo / Cai dat: tai cau hinh + hang doi 1 lan (dung chung nguon so lieu)
window.addEventListener('DOMContentLoaded', () => { applyGatewayDefaultsFromConfig_(); });
