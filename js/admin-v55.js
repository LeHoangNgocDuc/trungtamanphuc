/**
 * AN PHUC EDUCATION V5.6 - Teacher Portal: Zalo Trung Tam Thong Bao & Diem danh V5.6
 * Nap SAU admin-core.js nen cac ham cung ten ben duoi thay the ban cu.
 *  - 8 trang thai chuan: PENDING, PROCESSING, SENT_CONFIRMED, WAITING_GATEWAY,
 *    FAILED_PRE_SEND, REVIEW_REQUIRED, CANCELLED, DUPLICATE_SKIPPED.
 *  - Diem danh 5 trang thai: Present (Co mat), P (Vang CP), K (Vang KP), Late (Tre + Gio den), '' (Chua diem danh).
 *  - Xem truoc tin Zalo, Chi luu (notify_zalo: false) va Luu diem danh & bao Zalo (notify_zalo: true).
 *  - Quan ly & xu ly hang doi truc tiep trong #tab-zalo; REVIEW_REQUIRED bat buoc xac nhan tung tin.
 */

const V55_ZALO_STATUS_BADGE = {
  PENDING: 'badge-info',
  WAITING_GATEWAY: 'badge-warning',
  WAITING_SERVER: 'badge-warning',
  PROCESSING: 'badge-primary',
  SENT_CONFIRMED: 'badge-success',
  SUCCESS: 'badge-success',
  DUPLICATE_SKIPPED: 'badge-info',
  REVIEW_REQUIRED: 'badge-warning',
  FAILED_PRE_SEND: 'badge-danger',
  FAILED: 'badge-danger',
  FAILED_GROUP: 'badge-danger',
  CANCELLED: 'badge-muted'
};

const V55_ZALO_STATUS_LABEL = {
  PENDING: 'Đang chờ (PENDING)',
  WAITING_GATEWAY: 'Chờ Gateway (WAITING_GATEWAY)',
  WAITING_SERVER: 'Chờ Gateway',
  PROCESSING: 'Đang xử lý (PROCESSING)',
  SENT_CONFIRMED: 'Xác nhận gửi (SENT_CONFIRMED)',
  SUCCESS: 'Xác nhận gửi',
  DUPLICATE_SKIPPED: 'Bỏ qua trùng (DUPLICATE_SKIPPED)',
  REVIEW_REQUIRED: 'Cần kiểm tra thủ công (REVIEW_REQUIRED)',
  FAILED_PRE_SEND: 'Lỗi trước khi gửi (FAILED_PRE_SEND)',
  FAILED: 'Lỗi trước khi gửi',
  FAILED_GROUP: 'Lỗi nhóm Zalo',
  CANCELLED: 'Đã hủy (CANCELLED)'
};

const DD_STATUS_LABEL = {
  Present: 'Có mặt',
  P: 'Vắng CP',
  K: 'Vắng KP',
  Absent: 'Vắng',
  Late: 'Trễ',
  '': 'Chưa điểm danh'
};

const V55_ACTION_MISSING_RE = /ACTION_NOT_FOUND|không hỗ trợ|không tồn tại/i;

window._ddLoadReqId = 0;
window._ddAbort = null;
window._ddSaving = false;
window._ddSessionExplicit = false;
window._ddFilterTimer = null;
window.currentAttendanceContext = null;
window.currentAttendanceRows = window.currentAttendanceRows || [];
window.lastZaloQueue = null;
window._zaloPollTimer = null;
window._zaloQueueItemsMap = {};
window._zaloPendingReviewLogId = null;

function isBackendV55_() {
  const s = (typeof PUBLIC_API_STATE !== 'undefined') ? PUBLIC_API_STATE : {};
  return /^V5\.[56]/.test(String(s.version || '')) || /V5[56]/i.test(String(s.apiBuild || ''));
}

function showBackendUpgradeBannerIfNeeded_() {
  const el = document.getElementById('backend-v55-upgrade-banner');
  if (!el) return;
  if (isBackendV55_() || !PUBLIC_API_STATE || PUBLIC_API_STATE.status !== 'ok') { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  el.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i><div><strong>Backend Apps Script chưa nâng cấp V5.6</strong> (đang chạy ' +
    escapeHtml(PUBLIC_API_STATE.apiBuild || PUBLIC_API_STATE.version || 'bản cũ') +
    '). Hãy dán <code>AN_PHUC_V5/backend/Code.gs</code>, <code>Module_TuitionAuto.gs</code>, <code>Module_ZaloContacts.gs</code> vào Apps Script rồi <b>Triển khai &gt; Phiên bản mới</b>. ' +
    'Trong lúc chờ, nút Lưu điểm danh tạm khóa để tránh sai lệch trạng thái.</div>';
}

function setText_(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

function applyUnifiedZaloQueueCounts_(q) {
  q = q || {};
  window.lastZaloQueue = q;
  const waiting = Number(q.waiting ?? ((q.pending || 0) + (q.waiting_gateway ?? q.waiting_server ?? 0)));
  const processing = Number(q.processing || 0);
  const sent = Number(q.sent_confirmed ?? q.sent ?? 0);
  const failed = Number(q.failed_pre_send ?? q.failed ?? 0);
  const review = Number(q.review_required || 0);

  setText_('kpi-zalo-queue', String(waiting));
  setText_('ov-zalo-pending', String(waiting));
  setText_('queue-count-badge', String(waiting));
  setText_('ov-zalo-waiting', String(waiting));
  setText_('ov-zalo-processing', String(processing));
  setText_('ov-zalo-review', String(review));
  setText_('ov-zalo-failed', String(failed));

  setText_('zt-cnt-waiting', String(waiting));
  setText_('zt-cnt-processing', String(processing));
  setText_('zt-cnt-sent', String(sent));
  setText_('zt-cnt-failed', String(failed));
  setText_('zt-cnt-review', String(review));

  const wrap = document.getElementById('header-processing-wrap');
  if (wrap) { wrap.style.display = processing > 0 ? 'inline' : 'none'; setText_('header-processing-badge', String(processing)); }

  const box = document.getElementById('zalo-queue-box');
  if (box) {
    box.innerHTML = `<div class="zalo-counter-strip">
      <span class="zalo-counter-item waiting"><span class="zalo-counter-label">Chờ gửi</span><strong>${waiting}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item processing"><span class="zalo-counter-label">Đang xử lý</span><strong>${processing}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item review"><span class="zalo-counter-label">Cần kiểm tra</span><strong>${review}</strong></span><span class="zalo-counter-sep">·</span>
      <span class="zalo-counter-item failed"><span class="zalo-counter-label">Lỗi trước gửi</span><strong>${failed}</strong></span>
      <span class="zalo-counter-meta">Xác nhận gửi: <strong>${sent}</strong></span></div>`;
  }
  renderZaloRecentItems_(q.recent_items);
  ensureZaloQueuePolling_(waiting, processing);
}

function normalizeQueueStatusFront_(s) {
  const up = String(s || '').trim().toUpperCase();
  if (up === 'SUCCESS') return 'SENT_CONFIRMED';
  if (up === 'WAITING_SERVER') return 'WAITING_GATEWAY';
  if (up === 'FAILED' || up === 'FAILED_GROUP') return 'FAILED_PRE_SEND';
  return up || 'PENDING';
}

function formatZaloActionButtons_(it) {
  const st = normalizeQueueStatusFront_(it.status);
  const lid = escapeHtml(String(it.log_id || ''));
  const btns = [
    `<button type="button" class="btn btn-xs btn-outline" onclick="openZaloDetailModal('${lid}')">Chi tiết</button>`
  ];
  if (it.can_retry_pre_send || st === 'FAILED_PRE_SEND' || st === 'WAITING_GATEWAY') {
    btns.push(`<button type="button" class="btn btn-xs btn-primary" onclick="retryZaloQueueItemUI('${lid}', this)">Thử lại</button>`);
  }
  if (it.can_cancel || st === 'PENDING' || st === 'WAITING_GATEWAY') {
    btns.push(`<button type="button" class="btn btn-xs btn-outline" onclick="cancelZaloQueueItemUI('${lid}', this)">Hủy tin</button>`);
  }
  if (it.requires_manual_review || st === 'REVIEW_REQUIRED') {
    btns.push(`<button type="button" class="btn btn-xs btn-warning" onclick="openZaloReviewModal('${lid}')">Kiểm tra</button>`);
  }
  return `<div class="zalo-row-actions">${btns.join('')}</div>`;
}

function renderZaloQueueRows_(items) {
  const tbody = document.getElementById('zalo-recent-logs-body');
  if (!tbody) return;
  window._zaloQueueItemsMap = {};
  if (!Array.isArray(items) || !items.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-3">Không có tin nhắn nào phù hợp bộ lọc.</td></tr>';
    return;
  }
  populateZaloClassFilter_(items);
  tbody.innerHTML = items.map((raw, idx) => {
    const it = Object.assign({}, raw);
    const st = normalizeQueueStatusFront_(it.status);
    it.status = st;
    window._zaloQueueItemsMap[String(it.log_id || '')] = it;
    const label = V55_ZALO_STATUS_LABEL[st] || it.status_label || st;
    const errText = [it.error_code, it.reason].filter(Boolean).join(': ') || '—';
    return `<tr>
      <td data-label="STT"><strong>${idx + 1}</strong></td>
      <td data-label="Học sinh"><div class="fw-700">${escapeHtml(it.name || '—')}</div><div class="text-xs text-muted"><code>${escapeHtml(String(it.log_id || '').slice(-10))}</code></div></td>
      <td data-label="Lớp">${escapeHtml(it.class_name || '—')}</td>
      <td data-label="Người nhận" class="text-xs">${escapeHtml(it.recipient_masked || '—')}</td>
      <td data-label="Loại tin" class="text-xs">${escapeHtml(it.message_type || '—')}</td>
      <td data-label="Tạo lúc" class="text-xs text-muted">${escapeHtml(it.created_at || it.updated_at || '—')}</td>
      <td data-label="Trạng thái"><span class="badge ${V55_ZALO_STATUS_BADGE[st] || 'badge-muted'}">${escapeHtml(label)}</span></td>
      <td data-label="Số lần thử" class="text-center">${Number(it.attempts || 0)}</td>
      <td data-label="Nguyên nhân" class="text-xs">${escapeHtml(errText)}</td>
      <td data-label="Thao tác">${formatZaloActionButtons_(it)}</td>
    </tr>`;
  }).join('');
}

function renderZaloRecentItems_(items) {
  if (!Array.isArray(items)) return;
  if (document.getElementById('zalo-f-status')) {
    const fStatus = document.getElementById('zalo-f-status')?.value || 'ALL';
    const fClass = document.getElementById('zalo-f-class')?.value || '';
    const fType = document.getElementById('zalo-f-type')?.value || '';
    const fDate = document.getElementById('zalo-f-date')?.value || '';
    if (fStatus === 'ALL' && !fClass && !fType && !fDate) renderZaloQueueRows_(items);
    return;
  }
  renderZaloQueueRows_(items);
}

function populateZaloClassFilter_(items) {
  const sel = document.getElementById('zalo-f-class');
  if (!sel) return;
  const current = sel.value || '';
  const set = new Set();
  if (Array.isArray(window.SYSTEM_CLASSES)) {
    window.SYSTEM_CLASSES.forEach(c => {
      const code = (c.grade && c.class_name) ? `${c.grade}${c.class_name}` : (c.class_code || c.name || '');
      if (code) set.add(String(code).toUpperCase());
    });
  }
  (items || []).forEach(it => { if (it.class_name) set.add(String(it.class_name).toUpperCase()); });
  const sorted = Array.from(set).sort();
  sel.innerHTML = '<option value="">Tất cả lớp</option>' + sorted.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if (current) sel.value = current;
}

async function loadZaloQueueTable() {
  const status = document.getElementById('zalo-f-status')?.value || 'ALL';
  const className = document.getElementById('zalo-f-class')?.value || '';
  const messageType = document.getElementById('zalo-f-type')?.value || '';
  const date = document.getElementById('zalo-f-date')?.value || '';
  try {
    const res = await callAPI('getZaloQueueItems', { status, className, messageType, date, limit: 100 }, 'GET');
    const d = res?.data || {};
    if (d.counts) applyUnifiedZaloQueueCounts_(d.counts);
    renderZaloQueueRows_(Array.isArray(d.items) ? d.items : []);
  } catch (err) {
    if (V55_ACTION_MISSING_RE.test(String(err && err.message || ''))) return;
    const tbody = document.getElementById('zalo-recent-logs-body');
    if (tbody) tbody.innerHTML = `<tr><td colspan="10" class="text-center text-danger py-3">${escapeHtml(err.message)}</td></tr>`;
  }
}

function switchZaloViewMode(mode) {
  const stSel = document.getElementById('zalo-f-status');
  const heading = document.getElementById('zalo-table-heading');
  if (mode === 'history') {
    if (stSel) stSel.value = 'SENT_CONFIRMED';
    if (heading) heading.innerHTML = '<i class="bi bi-clock-history"></i> Lịch sử tin đã xác nhận gửi';
  } else {
    if (stSel) stSel.value = 'ALL';
    if (heading) heading.innerHTML = '<i class="bi bi-journal-check"></i> Bảng hàng đợi &amp; Theo dõi từng tin';
  }
  loadZaloQueueTable();
}

function openZaloDetailModal(logId) {
  const it = (window._zaloQueueItemsMap || {})[String(logId)] || {};
  const dlg = document.getElementById('dialog-zalo-detail');
  const body = document.getElementById('dialog-zalo-detail-body');
  if (!dlg || !body) return;
  body.innerHTML = `
    <div style="display:grid;grid-template-columns:140px 1fr;gap:6px 10px;">
      <strong>Mã tin (log_id):</strong><code>${escapeHtml(it.log_id || '—')}</code>
      <strong>Request ID:</strong><code>${escapeHtml(it.request_id || '—')}</code>
      <strong>Học sinh:</strong><span>${escapeHtml(it.name || '—')} (${escapeHtml(it.class_name || '—')})</span>
      <strong>Người nhận:</strong><span>${escapeHtml(it.recipient_masked || '—')}</span>
      <strong>Trạng thái:</strong><span>${escapeHtml(V55_ZALO_STATUS_LABEL[it.status] || it.status || '—')}</span>
      <strong>Số lần thử:</strong><span>${Number(it.attempts || 0)}</span>
      <strong>Mã lỗi / Gateway:</strong><code>${escapeHtml(it.error_code || '—')} (${escapeHtml(String(it.gateway_instance_id || '—').slice(0, 12))})</code>
      <strong>Thời gian phản hồi:</strong><span>${Number(it.response_ms || 0)} ms</span>
      <strong>Tạo lúc / Cập nhật:</strong><span>${escapeHtml(it.created_at || '—')} · ${escapeHtml(it.updated_at || '—')}</span>
    </div>
    <div style="margin-top:10px;padding:10px;border-radius:10px;background:#f8fafc;border:1px solid var(--ap-line);">
      <strong>Chi tiết phản hồi Gateway:</strong><br>${escapeHtml(it.reason || 'Không có ghi chú lỗi.')}
    </div>`;
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', 'open');
}

function openZaloReviewModal(logId) {
  const it = (window._zaloQueueItemsMap || {})[String(logId)] || {};
  window._zaloPendingReviewLogId = logId;
  const dlg = document.getElementById('dialog-zalo-review');
  const body = document.getElementById('dialog-zalo-review-body');
  if (!dlg || !body) return;
  body.innerHTML = `
    <p>Tin nhắn <code>${escapeHtml(logId)}</code> dành cho phụ huynh em <strong>${escapeHtml(it.name || '—')}</strong> (lớp ${escapeHtml(it.class_name || '—')}, ${escapeHtml(it.recipient_masked || '—')}) đang ở trạng thái <strong>REVIEW_REQUIRED</strong>.</p>
    <p class="text-danger fw-700">Không tự động gửi lại hàng loạt vì tin có thể đã được kích hoạt trên Zalo Web trước đó. Thầy/cô vui lòng mở Zalo Web kiểm tra trực tiếp cuộc trò chuyện xem phụ huynh đã nhận tin hay chưa.</p>
    <div style="padding:10px;border-radius:10px;background:#fffbeb;border:1px solid #fcd34d;font-size:12.5px;">
      <strong>Lý do tạm giữ:</strong> ${escapeHtml(it.reason || it.error_code || 'Chưa xác minh được bong bóng tin nhắn sau khi kích hoạt gửi.')}
    </div>`;
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', 'open');
}

async function confirmReleaseReviewedZaloItem() {
  const logId = window._zaloPendingReviewLogId;
  const dlg = document.getElementById('dialog-zalo-review');
  if (!logId) return;
  loading(true);
  try {
    await callAPI('releaseReviewedZaloItem', { log_id: logId, confirmation: 'DA KIEM TRA ZALO CHUA GUI' }, 'POST');
    if (dlg && typeof dlg.close === 'function') dlg.close();
    showToast(`Đã xác nhận kiểm tra thủ công và mở lại 1 tin (${logId.slice(-8)}).`);
    clearClientApiCache();
    await loadZaloQueueTable();
  } catch (err) { showError(err); } finally { loading(false); }
}

async function retryZaloQueueItemUI(logId, btnEl) {
  if (btnEl) btnEl.disabled = true;
  try {
    await callAPI('retryZaloQueueItem', { log_id: logId }, 'POST');
    showToast('Đã đưa tin lỗi trước khi gửi vào hàng đợi thử lại.');
    clearClientApiCache();
    await loadZaloQueueTable();
  } catch (err) {
    showError(err);
    if (btnEl) btnEl.disabled = false;
  }
}

async function cancelZaloQueueItemUI(logId, btnEl) {
  if (!confirm('Hủy tin nhắn đang chờ này? Tin sẽ không được gửi đi.')) return;
  if (btnEl) btnEl.disabled = true;
  try {
    await callAPI('cancelZaloQueueItem', { log_id: logId }, 'POST');
    showToast('Đã hủy tin nhắn chờ gửi.');
    clearClientApiCache();
    await loadZaloQueueTable();
  } catch (err) {
    showError(err);
    if (btnEl) btnEl.disabled = false;
  }
}

function ensureZaloQueuePolling_(waiting, processing) {
  const need = (waiting > 0 || processing > 0) && isAdminAuthenticated();
  if (!need) { if (window._zaloPollTimer) { clearTimeout(window._zaloPollTimer); window._zaloPollTimer = null; } return; }
  if (window._zaloPollTimer) return;
  window._zaloPollTimer = setTimeout(async () => {
    window._zaloPollTimer = null;
    if (document.visibilityState === 'visible' && window.CURRENT_PORTAL === 'teacher') {
      try {
        if (typeof clearClientApiCache === 'function') clearClientApiCache();
        await loadZaloQueueStatus();
      } catch (_e) { /* retry next tick */ }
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
    if (!V55_ACTION_MISSING_RE.test(String(err && err.message || ''))) console.warn('Dashboard bundle error:', err);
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

async function loadDashboardStats() { return loadAdminOverviewUnified(false); }
async function loadTeacherOverviewMetrics(force) { return loadAdminOverviewUnified(force === true); }

async function loadZaloQueueStatus() {
  try {
    const res = await callAPI('getZaloQueueStatus', {}, 'GET');
    applyUnifiedZaloQueueCounts_(res?.data || {});
    if (document.getElementById('tab-zalo')?.classList.contains('active')) {
      await loadZaloQueueTable();
    }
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
    if (d.key_conflict) { kind = 'bad'; text = 'Xung đột API Key'; }
    else if (d.gateway_reachable && d.zalo_authenticated && d.auth_verified !== false && d.instance_match !== false) { kind = 'ok'; text = 'Gateway sẵn sàng'; }
    else if (d.gateway_reachable) { kind = 'warn'; text = d.login_required ? 'Cần quét QR Zalo' : 'Gateway phản hồi · cần kiểm tra'; }
    setZaloConnBadges_(kind, text);

    const fpBadge = document.getElementById('zalo-tab-fp-badge');
    if (fpBadge) {
      fpBadge.className = 'badge ' + (d.api_key_configured && !d.key_conflict ? 'badge-info' : 'badge-warning');
      fpBadge.textContent = `Key: ${d.api_key_fingerprint || 'none'}` + (d.gateway_instance_id ? ` · GW: ${String(d.gateway_instance_id).slice(0, 8)}` : '');
    }

    const trig = d.parent_queue_trigger ? 'Trigger: Bật' : 'Trigger: Chưa bật';
    const info = `${escapeHtml(d.message || '')} <span class="text-muted">(Preflight: <strong>${escapeHtml(d.preflight_code || '—')}</strong> · Chế độ: <strong>${escapeHtml(d.auth_mode || 'strict')}</strong> · Chrome/Zalo: ${d.browser_alive ? 'OK' : 'Tắt'} · ${trig})</span>`;
    const infoEl = document.getElementById('zalo-diag-summary');
    if (infoEl) infoEl.innerHTML = info;
    const note = document.getElementById('ov-zalo-diag-note');
    if (note) note.innerHTML = info;
    if (typeof loadZaloBotStatusPanel === 'function') loadZaloBotStatusPanel();
    return d;
  } catch (_e) { setZaloConnBadges_('bad', 'Không kiểm tra được'); return null; }
}

async function checkZaloDiagnosticsNow() {
  loading(true);
  try {
    const [d] = await Promise.all([loadZaloDiagnostics(), loadZaloQueueStatus()]);
    if (d && d.gateway_reachable && d.zalo_authenticated && d.auth_verified !== false) showToast(d.message || 'Zalo Gateway đang hoạt động tốt!');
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
  const mode = document.getElementById('ov-zalo-mode-select')?.value || 'strict';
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
  const mode = document.getElementById('zalo-auth-mode-admin')?.value || 'strict';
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

async function sendZaloTestSafe() {
  const d = (window.ANPHUC_CONFIG && window.ANPHUC_CONFIG.ZALO_GATEWAY_DEFAULTS) || {};
  const phone = document.getElementById('zalo-test-phone')?.value.trim()
    || document.getElementById('zalo-test-phone-config')?.value.trim()
    || d.TEST_RECIPIENT_PHONE || '';
  if (!phone) return showToast('Hãy cấu hình SĐT quản trị kiểm thử trước.', 'warning');
  if (!confirm(`Gửi thử 1 tin an toàn tới SĐT quản trị (${phone}) qua Zalo Gateway?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendZaloTestMessage', { phone, confirmation: 'GUI THU ZALO' }, 'POST');
    showToast(res?.data?.note || 'Đã gửi tin kiểm tra an toàn qua Zalo Gateway!');
    await loadZaloQueueStatus();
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

async function sendZaloTest() { return sendZaloTestSafe(); }

async function flushZaloQueue() {
  loading(true);
  try {
    const res = await callAPI('processZaloQueue', {}, 'POST', { background: true });
    const d = res?.data || {};
    showToast(`Đã xử lý hàng đợi: ${d.sent ?? 0} xác nhận gửi / ${d.processed ?? 0} lượt (${d.reason || d.preflight_code || 'OK'}).`);
    clearClientApiCache();
    await loadZaloQueueStatus();
  } catch (err) { showError(err); } finally { loading(false); }
}

/* ==================== DIEM DANH V5.6 ==================== */

function onAttendanceFilterChange() {
  const tid = window.event && window.event.target && window.event.target.id;
  window._ddSessionExplicit = (tid === 'dd-ca');
  clearTimeout(window._ddFilterTimer);
  window._ddFilterTimer = setTimeout(loadAttendanceClass, 40);
}

function getRowStatus_(s) {
  const raw = Object.prototype.hasOwnProperty.call(s, '_sel') ? s._sel : (s.status || '');
  return raw === 'Absent' ? 'K' : raw;
}

function recomputeAttendanceSummary_() {
  const rows = window.currentAttendanceRows || [];
  const c = { Present: 0, P: 0, K: 0, Late: 0, '': 0 };
  rows.forEach(s => { const st = getRowStatus_(s); c[st] = (c[st] || 0) + 1; });
  setText_('dd-cnt-total', String(rows.length));
  setText_('dd-cnt-present', String(c.Present));
  setText_('dd-cnt-p', String(c.P));
  setText_('dd-cnt-k', String(c.K));
  setText_('dd-cnt-absent', String(c.P + c.K));
  setText_('dd-cnt-late', String(c.Late));
  setText_('dd-cnt-unmarked', String(c['']));
  const pill = document.getElementById('dd-unmarked-pill');
  if (pill) { pill.style.display = c[''] > 0 && rows.length ? 'inline-flex' : 'none'; pill.textContent = `Còn ${c['']} em chưa điểm danh`; }
}

function renderAttendanceNote_(s) {
  const label = DD_STATUS_LABEL[s.status] || s.status || 'Chưa điểm danh';
  const saved = s.status ? `Đã lưu: <strong>${escapeHtml(label)}${s.status === 'Late' && s.late_time ? ' · ' + escapeHtml(s.late_time) : ''}</strong>` : 'Chưa điểm danh';
  const st = normalizeQueueStatusFront_(s.notif_status || '');
  const notif = s.notif_status ? ` <span class="badge ${V55_ZALO_STATUS_BADGE[st] || 'badge-muted'}">Zalo: ${escapeHtml(V55_ZALO_STATUS_LABEL[st] || s.notif_status_label || st)}</span>` : '';
  const isAbsOrLate = s.status === 'P' || s.status === 'K' || s.status === 'Absent' || s.status === 'Late';
  const warn = isAbsOrLate && s.has_valid_phone === false ? ' <span class="badge badge-danger">Thiếu SĐT Zalo</span>' : '';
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
  (window.currentAttendanceRows || []).forEach((_s, idx) => setAttendanceStatus(idx, 'Present', null));
}

function hideAttendanceSaveResult_() {
  const el = document.getElementById('dd-save-result');
  if (el) { el.style.display = 'none'; el.innerHTML = ''; }
}

function formatDateDDMMYYYY_(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso || '');
}

function buildAttendanceMessagePreview_(student, status, ctx, lateTime) {
  const classLabel = `${ctx.grade}${ctx.className}`;
  const dateVN = formatDateDDMMYYYY_(ctx.date);
  if (status === 'Late') {
    let msg = `Trung tâm Toán An Phúc thông báo: Học sinh ${student.name}, lớp ${classLabel}, đến lớp trễ trong buổi ${dateVN}. Kính mong quý phụ huynh phối hợp nhắc nhở.`;
    if (lateTime) msg += ` (Giờ đến: ${lateTime}).`;
    return msg;
  }
  const absType = status === 'P' ? 'Có phép' : 'Không phép';
  return `Trung tâm Toán An Phúc thông báo: Học sinh ${student.name}, lớp ${classLabel}, vắng học trong buổi ${dateVN}. Trạng thái: ${absType}. Kính mong quý phụ huynh phối hợp theo dõi.`;
}

function openAttendancePreviewModal() {
  const ctx = window.currentAttendanceContext;
  const rows = window.currentAttendanceRows || [];
  const dlg = document.getElementById('dialog-att-preview');
  const body = document.getElementById('dialog-att-preview-body');
  if (!ctx || !rows.length || !dlg || !body) return showToast('Hãy mở một lớp có học sinh trước.', 'warning');

  const notifyRows = [];
  const unmarked = [];
  rows.forEach(s => {
    const st = getRowStatus_(s);
    if (!st) unmarked.push(s);
    else if (st === 'P' || st === 'K' || st === 'Late') notifyRows.push({ s, st, late: s._late || '' });
  });

  let html = `<p style="margin:0 0 10px;">Lớp <strong>${escapeHtml(ctx.grade + ctx.className)}</strong> · ${escapeHtml(formatDateDDMMYYYY_(ctx.date))} · ${escapeHtml(ctx.session)} — Có <strong>${notifyRows.length}</strong> tin Zalo sẽ được xếp hàng đợi (học sinh <b>Có mặt</b> không tạo tin${unmarked.length ? `, còn <b>${unmarked.length}</b> em chưa điểm danh giữ nguyên` : ''}).</p>`;
  if (!notifyRows.length) {
    html += '<div class="att-preview-item">Không có học sinh Vắng CP / Vắng KP / Trễ nào cần gửi Zalo trong danh sách hiện tại.</div>';
  } else {
    html += notifyRows.map(({ s, st, late }) => {
      const hasContact = Boolean(String(s.parent_phone || s.zalo_name || '').trim());
      const badge = `<span class="badge ${st === 'Late' ? 'badge-warning' : 'badge-danger'}">${escapeHtml(DD_STATUS_LABEL[st] || st)}</span>`;
      const warn = hasContact ? '' : ' <span class="badge badge-danger">Thiếu SĐT phụ huynh</span>';
      return `<div class="att-preview-item">
        <div class="flex items-center justify-between gap-2 flex-wrap"><strong>${escapeHtml(s.name)}</strong><div>${badge}${warn}</div></div>
        <div class="att-preview-msg">${escapeHtml(buildAttendanceMessagePreview_(s, st, ctx, late))}</div>
      </div>`;
    }).join('');
  }
  body.innerHTML = html;
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', 'open');
}

async function loadAttendanceClass() {
  const grade = document.getElementById('dd-khoi')?.value;
  const className = document.getElementById('dd-lop')?.value;
  const date = document.getElementById('dd-date')?.value || todayLocalISO();
  const tbody = document.getElementById('dd-table-body');
  if (!tbody) return;
  const reqId = ++window._ddLoadReqId;
  if (window._ddAbort) { try { window._ddAbort.abort(); } catch (_e) {} }
  window.currentAttendanceContext = null;
  window.currentAttendanceRows = [];
  hideAttendanceSaveResult_();
  ['dd-save-btn', 'dd-save-only-btn', 'dd-preview-btn'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = true; });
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
    if (reqId !== window._ddLoadReqId) return;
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
      const cur = (s.status === 'Absent' ? 'K' : (s.status || ''));
      s.status = cur;
      const exemptBadge = isStudentFeeExempt(s) ? ' <span class="badge badge-info">Miễn phí</span>' : '';
      const pills = [['Present', 'Có mặt'], ['P', 'Vắng CP'], ['K', 'Vắng KP'], ['Late', 'Trễ'], ['', 'Chưa điểm danh']]
        .map(([v, l]) => `<button type="button" class="att-pill ${cur === v ? 'active' : ''}" data-val="${v}" onclick="setAttendanceStatus(${idx}, '${v}', this)">${l}</button>`).join('');
      return `<tr data-sid="${escapeHtml(s.student_id)}">
        <td><strong>${idx + 1}</strong></td>
        <td><div class="fw-700">${escapeHtml(s.name)}${exemptBadge}</div>
          <div class="text-xs text-muted">${escapeHtml(s.parent_phone || s.zalo_name || 'Chưa có liên hệ')}</div></td>
        <td><div class="att-status-cell"><div class="att-pill-group" data-idx="${idx}">${pills}</div>
          <span class="dd-late-time-wrap" id="dd-late-wrap-${idx}" style="display:${cur === 'Late' ? 'inline-flex' : 'none'};">Giờ đến
            <input type="time" class="dd-late-time-input" value="${escapeHtml(s.late_time || '')}" aria-label="Giờ đến" onchange="setAttendanceLateTime(${idx}, this.value)"></span></div></td>
        <td class="text-xs" id="dd-note-${idx}">${renderAttendanceNote_(s)}</td></tr>`;
    }).join('');
    items.forEach(s => { s._late = s.late_time || ''; });
    recomputeAttendanceSummary_();
    ['dd-save-btn', 'dd-save-only-btn', 'dd-preview-btn'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = false; });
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

async function saveAttendanceClass(notifyZalo = true) {
  if (window._ddSaving) return;
  const ctx = window.currentAttendanceContext;
  const rows = window.currentAttendanceRows || [];
  const btn = document.getElementById('dd-save-btn');
  const saveOnlyBtn = document.getElementById('dd-save-only-btn');
  if (!ctx || !rows.length) return showToast('Hãy mở một lớp có học sinh trước khi lưu.', 'warning');
  const nowKey = `${document.getElementById('dd-khoi')?.value}|${document.getElementById('dd-lop')?.value}|${document.getElementById('dd-date')?.value}`;
  if (nowKey !== `${ctx.grade}|${ctx.className}|${ctx.date}`) return showToast('Lớp đang chọn chưa tải xong. Vui lòng đợi rồi bấm lưu lại.', 'warning');
  if (!isBackendV55_()) {
    showBackendUpgradeBannerIfNeeded_();
    return showToast('Backend Apps Script chưa nâng cấp V5.6. Hãy dán Code.gs mới và Triển khai phiên bản mới trước khi lưu.', 'warning');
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
  const oldSaveOnlyHtml = saveOnlyBtn ? saveOnlyBtn.innerHTML : '';
  if (btn) { btn.disabled = true; if (notifyZalo) btn.innerHTML = '<i class="bi bi-hourglass-split"></i> <span>Đang lưu…</span>'; }
  if (saveOnlyBtn) { saveOnlyBtn.disabled = true; if (!notifyZalo) saveOnlyBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> <span>Đang lưu…</span>'; }

  try {
    const res = await callAPI('saveAttendance', {
      grade: ctx.grade, className: ctx.className, date: ctx.date, session: ctx.session,
      notify_zalo: notifyZalo !== false, records
    }, 'POST', { background: true });
    const d = res?.data || {};
    const missingIds = new Set((d.missing_phone_students || []).map(m => String(m.student_id)));
    rows.forEach((s, idx) => {
      const st = getRowStatus_(s);
      if (st === '' && !s.status) return;
      s.status = st;
      s.late_time = st === 'Late' ? (s._late || '') : '';
      s.has_valid_phone = !missingIds.has(String(s.student_id));
      const isAbsOrLate = st === 'P' || st === 'K' || st === 'Late';
      if (notifyZalo && isAbsOrLate && s.has_valid_phone) s.notif_status = 'PENDING';
      if (st === 'Present' && s.notif_status === 'PENDING') s.notif_status = 'CANCELLED';
      const cell = document.getElementById(`dd-note-${idx}`);
      if (cell) cell.innerHTML = renderAttendanceNote_(s);
    });
    recomputeAttendanceSummary_();
    if (d.queue) applyUnifiedZaloQueueCounts_(d.queue);

    const waitingForClass = Number(d.messages_waiting_for_class ?? ((d.messages_queued || 0) + (d.messages_updated || 0)));
    const missing = d.missing_phone_students || [];
    const sent = d.already_sent_changes || [];
    let html = notifyZalo
      ? `Đã lưu <strong>${Number(d.total_roster ?? rows.length)}</strong> học sinh · <strong>${waitingForClass}</strong> tin chờ gửi`
      : `Đã lưu điểm danh <strong>${Number(d.total_roster ?? rows.length)}</strong> học sinh (Chế độ <b>Chỉ lưu</b> — không gửi Zalo)`;
    if (Number(d.messages_cancelled || 0)) html += ` · hủy ${Number(d.messages_cancelled)} tin chờ do đổi trạng thái`;
    if (Number(d.messages_duplicate_skipped || 0)) html += ` · bỏ qua ${Number(d.messages_duplicate_skipped)} tin trùng`;
    if (missing.length) html += ` · <button type="button" class="dd-missing-phone-link" onclick="toggleMissingPhoneBox_()">${missing.length} học sinh vắng/trễ thiếu số Zalo</button>`;
    if (Number(d.unmarked_count || 0)) html += ` · còn ${Number(d.unmarked_count)} em chưa điểm danh (giữ nguyên)`;
    if (missing.length) {
      html += `<div id="dd-missing-phone-box" class="dd-missing-phone-box" style="display:none;"><strong>Cần bổ sung SĐT phụ huynh:</strong><ul style="margin:6px 0 0 18px;">` +
        missing.map(m => `<li>${escapeHtml(m.name)} — ${escapeHtml(m.status_label || m.new_status_label || '')} <span class="text-muted">(${escapeHtml(m.reason || 'Chưa có SĐT')})</span></li>`).join('') + '</ul></div>';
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
    if (notifyZalo && waitingForClass > 0) triggerBackgroundZaloQueue_();
  } catch (err) {
    showError(err);
  } finally {
    window._ddSaving = false;
    if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; }
    if (saveOnlyBtn) { saveOnlyBtn.disabled = false; saveOnlyBtn.innerHTML = oldSaveOnlyHtml; }
  }
}

function triggerBackgroundZaloQueue_() {
  callAPI('processZaloQueue', {}, 'POST', { background: true, priority: 'low' })
    .then(() => { if (typeof clearClientApiCache === 'function') clearClientApiCache(); return loadZaloQueueStatus(); })
    .catch(() => { /* giữ nguyên trong hàng đợi để trigger/máy trung tâm xử lý */ });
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

window.addEventListener('DOMContentLoaded', () => { applyGatewayDefaultsFromConfig_(); });
