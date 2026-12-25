/**
 * AN PHUC EDUCATION V5.0 - Admin Core Module
 * Auth, Dashboard KPI, Tab Switcher, Students, Attendance, Tuition (+ Day-25 Auto & Unreachable Zalo),
 * Materials & Homework & Schedules, Registrations, Settings (+ V5.0 Setup, Zalo Diagnostics & Queue).
 */

window.TAB_LOADED = {};
window.currentAdminTab = 'overview';
window.studentPageState = { page: 1, page_size: 40, total: 0, total_pages: 1, items: [] };
window.studentSearchTimer = null;
window.currentAttendanceRows = [];
window.currentTuitionRows = [];
window.currentMaterialRows = [];
window.currentAdminSchedules = [];
window.currentRegistrations = [];
window.currentTuitionAutoStatus = null;
window.currentUnreachableRows = [];

function showToastLoginRequired() {
  const modal = document.getElementById('modal-login');
  if (modal) modal.style.display = 'flex';
}

function closeLoginModal() {
  const modal = document.getElementById('modal-login');
  if (modal) modal.style.display = 'none';
}

function openAdminAuthOrPortal() {
  if (isAdminAuthenticated()) {
    switchAppMode('admin');
    return;
  }
  showToastLoginRequired();
  setTimeout(() => {
    const userEl = document.getElementById('login-username');
    const pwEl = document.getElementById('login-password');
    if (userEl && !userEl.value) userEl.focus();
    else if (pwEl) pwEl.focus();
  }, 60);
}

async function submitAdminLogin(event) {
  if (event) event.preventDefault();
  const username = String(document.getElementById('login-username')?.value || '').trim();
  const password = String(document.getElementById('login-password')?.value || '');
  if (!username || !password) {
    showToast('Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.', 'warning');
    return;
  }
  loading(true);
  try {
    const res = await callAPI('adminLogin', { username, password }, 'POST');
    const d = res?.data || {};
    if (d.token) {
      sessionStorage.setItem('ap_admin_token', d.token);
      sessionStorage.setItem('ap_admin_auth', '1');
      if (document.getElementById('login-password')) document.getElementById('login-password').value = '';
      closeLoginModal();
      clearClientApiCache();
      showToast('Đăng nhập Quản trị viên thành công!');
      switchAppMode('admin');
    } else {
      throw new Error('Không nhận được phiên đăng nhập hợp lệ.');
    }
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function logoutAdmin(notify = true) {
  const token = getAdminToken();
  if (token && getApiUrl()) {
    try {
      await callAPI('adminLogout', { _auth_token: token }, 'POST');
    } catch (_e) { /* best-effort logout */ }
  }
  try {
    sessionStorage.removeItem('ap_admin_token');
    sessionStorage.removeItem('ap_admin_auth');
  } catch (_e) {}
  window.TAB_LOADED = {};
  clearClientApiCache();
  if (notify) showToast('Đã đăng xuất khỏi cổng Quản trị viên.');
  else showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'warning');
  if (typeof switchAppMode === 'function') switchAppMode('landing');
}

function handleAdminLogout(silent = false) {
  return logoutAdmin(!silent);
}

async function validateStoredAdminSession() {
  const token = getAdminToken();
  if (!token || !getApiUrl()) return false;
  try {
    const res = await callAPI('validateAdminSession', { _auth_token: token }, 'GET');
    if (res?.data?.valid) return true;
  } catch (_e) { /* invalid session */ }
  try {
    sessionStorage.removeItem('ap_admin_token');
    sessionStorage.removeItem('ap_admin_auth');
  } catch (_e) {}
  return false;
}

function toggleTeacherSidebar(forceClose = false) {
  const layout = document.getElementById('teacher-layout');
  const btn = document.getElementById('teacher-sidebar-toggle');
  if (!layout) return;
  const isMobile = window.innerWidth <= 1024;
  if (isMobile) {
    const open = forceClose ? false : !layout.classList.contains('drawer-open');
    layout.classList.toggle('drawer-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  } else {
    if (forceClose) return;
    const collapsed = layout.classList.toggle('sidebar-collapsed');
    if (btn) btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }
}

async function changeTab(tabId, btnEl) {
  window.currentAdminTab = tabId;
  if (window.innerWidth <= 1024) toggleTeacherSidebar(true);
  document.querySelectorAll('.tabs .tab, .admin-nav-btn, .admin-mobile-nav .mnav-btn').forEach(b => {
    const isMatch = b.dataset.tab === tabId;
    b.classList.toggle('active', isMatch);
    if (b.getAttribute('role') === 'tab') {
      b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      if (isMatch && typeof b.scrollIntoView === 'function') {
        b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  });
  if (btnEl) {
    btnEl.classList.add('active');
    if (btnEl.getAttribute('role') === 'tab') btnEl.setAttribute('aria-selected', 'true');
  }

  document.querySelectorAll('.panel, .admin-tab-pane').forEach(p => {
    p.classList.toggle('active', p.id === `tab-${tabId}`);
  });

  if (tabId === 'overview') {
    await Promise.all([loadDashboardStats(), loadTeacherOverviewMetrics()]);
  } else if (tabId === 'hs') {
    await Promise.all([loadDashboardStats(), loadStudentsPage(window.studentPageState.page || 1)]);
  } else if (tabId === 'dd') {
    const dEl = document.getElementById('dd-date');
    if (dEl && !dEl.value) dEl.value = todayLocalISO();
    await loadAttendanceClass();
  } else if (tabId === 'ds') {
    if (typeof loadScoreClass === 'function') await loadScoreClass();
  } else if (tabId === 'ex') {
    await loadExamIntegrationTab(false);
  } else if (tabId === 'hp') {
    const tasks = [loadTuitionStatus(), loadTuitionAutoStatus(), loadTuitionHistory()];
    if (typeof refreshPaymentClaimsBadge === 'function') tasks.push(refreshPaymentClaimsBadge());
    await Promise.all(tasks);
  } else if (tabId === 'lib') {
    if (typeof initAdminDocumentsTab === 'function') await initAdminDocumentsTab();
  } else if (tabId === 'tl') {
    await Promise.all([loadMaterialStatus(), loadHomeworkList(), loadAdminSchedules()]);
  } else if (tabId === 'tk') {
    if (typeof loadReportBundle === 'function') await loadReportBundle();
  } else if (tabId === 'zalo') {
    await Promise.all([loadSettings(), loadZaloQueueStatus(), loadZaloDiagnostics()]);
  } else if (tabId === 'acc') {
    if (typeof loadAdminStudentAccounts === 'function') await loadAdminStudentAccounts();
  } else if (tabId === 'st') {
    const tasks = [loadSettings(), loadRegistrations(), loadZaloQueueStatus(), loadZaloDiagnostics(), loadSecurityLogs()];
    if (typeof loadDocumentLibraryConfig === 'function') tasks.push(loadDocumentLibraryConfig());
    await Promise.all(tasks);
  }
  window.TAB_LOADED[tabId] = true;
}

async function loadTeacherOverviewMetrics() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  try {
    const [res, qRes] = await Promise.allSettled([
      callAPI('getTeacherOverviewMetrics', { month, year }, 'GET'),
      callAPI('getZaloQueueStatus', {}, 'GET')
    ]);
    const d = res.status === 'fulfilled' ? (res.value?.data || {}) : {};
    const q = qRes.status === 'fulfilled' ? (qRes.value?.data || {}) : {};
    setText('ov-period-badge', `Tháng ${month}/${year}`);
    setText('ov-zalo-pending', String(q.waiting ?? 0));
    setText('ov-active-students', String(d.active_students ?? 'Chưa tải'));
    setText('ov-active-classes', String(d.active_classes ?? 'Chưa tải'));
    setText('ov-paid-month', `${d.paid_month_count ?? 0}`);
    setText('ov-unpaid-month', `${d.unpaid_month_count ?? 0}`);
    setText('ov-attendance-rate', d.attendance_rate_percent !== null && d.attendance_rate_percent !== undefined ? `${d.attendance_rate_percent}%` : 'Chưa có dữ liệu tháng');
    if (d.exam_service_available) {
      setText('ov-published-exams', String(d.published_exams_count ?? 0));
      setText('ov-pending-mandatory', d.pending_mandatory_students_count !== null && d.pending_mandatory_students_count !== undefined ? String(d.pending_mandatory_students_count) : 'Chưa tải được');
    } else {
      setText('ov-published-exams', 'Chưa tải được');
      setText('ov-pending-mandatory', 'Chưa tải được');
    }
    const noteEl = document.getElementById('ov-exam-sync-note');
    if (noteEl) {
      noteEl.textContent = d.exam_service_available
        ? `Kết nối anphuckiemtra.vercel.app sẵn sàng (Tháng ${month}/${year}).`
        : `Ngân hàng đề trực tuyến: ${d.exam_portal_error || 'Chưa tải được dữ liệu'}`;
    }
  } catch (_err) {
    setText('ov-published-exams', 'Chưa tải được');
    setText('ov-pending-mandatory', 'Chưa tải được');
  }
}

async function loadDashboardStats() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  try {
    const [dashRes, qRes, regRes] = await Promise.allSettled([
      callAPI('getDashboardStats', { month, year }, 'GET'),
      callAPI('getZaloQueueStatus', {}, 'GET'),
      callAPI('getRegistrations', { status: 'PENDING' }, 'GET')
    ]);
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    if (dashRes.status === 'fulfilled') {
      const d = dashRes.value?.data || {};
      setText('kpi-total-students', String(d.total_students ?? 0));
      setText('kpi-paid-month', `${d.paid_count ?? 0}/${d.total_students ?? 0}`);
      setText('kpi-unpaid-month', String(d.unpaid_count ?? 0));
    }
    if (qRes.status === 'fulfilled') {
      const q = qRes.value?.data || {};
      setText('kpi-zalo-queue', String(q.waiting ?? q.pending ?? 0));
    }
    if (regRes.status === 'fulfilled') {
      const regs = Array.isArray(regRes.value?.data) ? regRes.value.data : [];
      setText('kpi-pending-reg', String(regs.length));
    }
  } catch (err) {
    console.warn('Dashboard KPI error:', err);
  }
}

/* ==================== QUAN LY HOC SINH ==================== */

function scheduleStudentSearch() {
  clearTimeout(window.studentSearchTimer);
  window.studentSearchTimer = setTimeout(() => loadStudentsPage(1), 260);
}

async function loadStudentsPage(page = 1) {
  const grade = document.getElementById('hs-filter-khoi')?.value || '';
  const className = document.getElementById('hs-filter-lop')?.value || '';
  const status = document.getElementById('hs-filter-status')?.value || '';
  const term = document.getElementById('hs-search-term')?.value.trim() || '';
  const tbody = document.getElementById('hs-table-body');
  if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Đang tải danh sách học sinh...</td></tr>';

  try {
    const res = await callAPI('getStudentsPage', {
      page,
      pageSize: window.studentPageState.page_size,
      grade,
      className,
      status,
      term
    }, 'GET');
    const d = res?.data || {};
    let items = Array.isArray(d.items) ? d.items.slice() : [];
    if (status === 'ACTIVE') items = items.filter(s => !isStudentPaused(s));
    else if (status === 'PAUSED') items = items.filter(s => isStudentPaused(s));
    else if (status === 'EXEMPT') items = items.filter(s => isStudentFeeExempt(s));
    items.sort(compareVietnameseName);
    window.studentPageState = {
      page: d.page || 1,
      page_size: d.pageSize || d.page_size || 40,
      total: d.total ?? items.length,
      total_pages: d.totalPages || d.total_pages || 1,
      items
    };
    renderStudentsTable();
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function renderStudentsTable() {
  const tbody = document.getElementById('hs-table-body');
  const pager = document.getElementById('hs-pagination');
  if (!tbody) return;
  const items = (window.studentPageState.items || []).slice().sort(compareVietnameseName);
  const currentPage = Number(window.studentPageState.page || 1);
  const pageSize = Number(window.studentPageState.page_size || 40);
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không tìm thấy học sinh phù hợp.</td></tr>';
  } else {
    tbody.innerHTML = items.map((s, idx) => {
      const stt = (currentPage - 1) * pageSize + idx + 1;
      const enroll = s.enrollment_date ? formatDateVN(s.enrollment_date) : '—';
      const encoded = encodeURIComponent(JSON.stringify(s));
      const clsLabel = `K${s.grade || ''}-${s.class || ''}`;
      const exempt = isStudentFeeExempt(s);
      const paused = isStudentPaused(s);
      const nameBadges = [
        paused ? '<span class="badge badge-warning" style="margin-left:6px;">Nghỉ tạm thời</span>' : '',
        exempt ? '<span class="badge badge-info" style="margin-left:6px;">Miễn phí</span>' : ''
      ].filter(Boolean).join('');
      const feeStatusHtml = [
        exempt
          ? '<span class="badge badge-info">Miễn học phí</span>'
          : (s.custom_fee ? formatMoneyVN(s.custom_fee) : '<span class="text-xs text-muted">Mặc định</span>'),
        paused ? '<div style="margin-top:4px;"><span class="badge badge-warning">Nghỉ tạm thời</span></div>' : ''
      ].filter(Boolean).join('');
      return `
        <tr>
          <td><strong>${stt}</strong></td>
          <td>
            <div class="fw-700">${escapeHtml(s.name)}${nameBadges}</div>
            <div class="text-xs text-muted">Nhập học: ${escapeHtml(enroll)}</div>
          </td>
          <td><span class="badge badge-primary">${escapeHtml(clsLabel)}</span></td>
          <td>
            <div class="text-sm">${escapeHtml(s.parent_phone || 'Chưa có SĐT')}</div>
            <div class="text-xs text-muted">${s.zalo_name ? `Zalo: ${escapeHtml(s.zalo_name)}` : '—'}</div>
          </td>
          <td>${feeStatusHtml}</td>
          <td class="text-xs text-muted">${escapeHtml(s.note || '—')}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="btn btn-sm btn-secondary" onclick="openStudentTuitionHistory('${escapeJsSingle(s.student_id)}','${escapeJsSingle(s.name)}')">Lịch sử phí</button>
              <button class="btn btn-sm btn-outline" onclick="openStudentModal(decodeURIComponent('${encoded}'))">Sửa</button>
              <button class="btn btn-sm btn-danger-ghost" onclick="confirmDeleteStudent('${escapeJsSingle(s.student_id)}','${escapeJsSingle(s.name)}')">Xóa</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  if (pager) {
    const { page, total_pages, total } = window.studentPageState;
    pager.innerHTML = `
      <span class="text-sm text-muted">Tổng: <strong>${total}</strong> học sinh • Trang ${page}/${total_pages}</span>
      <div class="flex gap-2">
        <button class="btn btn-sm btn-outline" ${page <= 1 ? 'disabled' : ''} onclick="loadStudentsPage(${page - 1})">← Trước</button>
        <button class="btn btn-sm btn-outline" ${page >= total_pages ? 'disabled' : ''} onclick="loadStudentsPage(${page + 1})">Sau →</button>
      </div>`;
  }
}

function toggleStudentExemptFeeInput() {
  const exemptEl = document.getElementById('hs-input-exempt');
  const feeEl = document.getElementById('hs-input-fee');
  if (!exemptEl || !feeEl) return;
  if (exemptEl.checked) {
    feeEl.value = '';
    feeEl.disabled = true;
    feeEl.placeholder = 'Miễn học phí';
  } else {
    feeEl.disabled = false;
    feeEl.placeholder = 'Để trống nếu dùng mặc định';
  }
}

function openStudentModal(serializedStudent = null) {
  const modal = document.getElementById('modal-hs');
  if (!modal) return;
  let st = null;
  if (serializedStudent) {
    try { st = typeof serializedStudent === 'string' ? JSON.parse(serializedStudent) : serializedStudent; } catch (_e) { st = null; }
  }
  document.getElementById('modal-hs-title').textContent = st ? `Cập nhật học sinh: ${st.name || ''}` : 'Thêm học sinh mới';
  document.getElementById('hs-edit-id').value = st ? (st.student_id || '') : '';
  document.getElementById('hs-input-name').value = st ? (st.name || '') : '';
  const gradeVal = st ? String(st.grade || '6') : (document.getElementById('hs-filter-khoi')?.value || '6');
  document.getElementById('hs-input-grade').value = gradeVal;
  updateLop('hs-input-grade', 'hs-input-class', false);
  if (st && st.class) document.getElementById('hs-input-class').value = st.class;
  document.getElementById('hs-input-phone').value = st ? (st.parent_phone || '') : '';
  document.getElementById('hs-input-zalo').value = st ? (st.zalo_name || '') : '';
  document.getElementById('hs-input-fee').value = st ? (st.custom_fee || '') : '';
  document.getElementById('hs-input-email').value = st ? (st.email || '') : '';
  document.getElementById('hs-input-enroll').value = st && st.enrollment_date ? String(st.enrollment_date).slice(0, 10) : todayLocalISO();
  document.getElementById('hs-input-note').value = st ? (st.note || '') : '';
  const statusEl = document.getElementById('hs-input-status');
  if (statusEl) statusEl.value = st ? getStudentStatus(st) : 'Đang học';
  const exemptEl = document.getElementById('hs-input-exempt');
  if (exemptEl) exemptEl.checked = st ? isStudentFeeExempt(st) : false;
  toggleStudentExemptFeeInput();
  modal.style.display = 'flex';
}

function closeStudentModal() {
  const modal = document.getElementById('modal-hs');
  if (modal) modal.style.display = 'none';
}

async function saveStudentForm(event) {
  if (event) event.preventDefault();
  const editId = document.getElementById('hs-edit-id').value.trim();
  const isExempt = Boolean(document.getElementById('hs-input-exempt')?.checked);
  const feeVal = document.getElementById('hs-input-fee').value.trim();
  const payload = {
    id: editId,
    name: document.getElementById('hs-input-name').value.trim(),
    grade: document.getElementById('hs-input-grade').value,
    className: document.getElementById('hs-input-class').value,
    parent_phone: document.getElementById('hs-input-phone').value.trim(),
    zalo_name: document.getElementById('hs-input-zalo').value.trim(),
    custom_fee: isExempt ? '' : feeVal,
    fee_exempt: isExempt ? 'TRUE' : 'FALSE',
    student_status: document.getElementById('hs-input-status')?.value || 'Đang học',
    email: document.getElementById('hs-input-email').value.trim(),
    enrollment_date: document.getElementById('hs-input-enroll').value.trim(),
    note: document.getElementById('hs-input-note').value.trim()
  };
  if (!payload.name || !payload.grade || !payload.className) {
    showToast('Vui lòng nhập Họ tên, Khối và Lớp.', 'warning');
    return;
  }
  loading(true);
  try {
    const action = editId ? 'updateStudent' : 'addStudent';
    await callAPI(action, payload, 'POST');
    closeStudentModal();
    clearClientApiCache();
    showToast(editId ? 'Đã cập nhật thông tin học sinh!' : 'Đã thêm học sinh mới!');
    await Promise.all([loadDashboardStats(), loadStudentsPage(window.studentPageState.page || 1)]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function confirmDeleteStudent(studentId, name) {
  if (!confirm(`Xác nhận xóa vĩnh viễn học sinh ${name} khỏi danh sách?`)) return;
  loading(true);
  try {
    await callAPI('deleteStudent', { id: studentId }, 'POST');
    clearClientApiCache();
    showToast(`Đã xóa học sinh ${name}.`);
    await Promise.all([loadDashboardStats(), loadStudentsPage(window.studentPageState.page || 1)]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== DIEM DANH (Present / P / K + Tu dong canh bao 2K) ==================== */

async function loadAttendanceClass() {
  const grade = document.getElementById('dd-khoi')?.value;
  const className = document.getElementById('dd-lop')?.value;
  const date = document.getElementById('dd-date')?.value || todayLocalISO();
  const tbody = document.getElementById('dd-table-body');
  if (!tbody) return;
  if (!grade || !className) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Vui lòng chọn Khối và Lớp để điểm danh.</td></tr>';
    return;
  }
  tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Đang tải danh sách lớp...</td></tr>';

  try {
    const res = await callAPI('getStudentsByClass', { grade, className, date }, 'GET');
    const items = (Array.isArray(res?.data) ? res.data : []).slice().sort(compareVietnameseName);
    window.currentAttendanceRows = items;
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Lớp ${escapeHtml(grade + className)} chưa có học sinh nhập học trước hoặc trong ngày ${escapeHtml(formatDateVN(date))}.</td></tr>`;
      return;
    }
    tbody.innerHTML = items.map((s, idx) => {
      const curStatus = s.status || 'Present';
      const exemptBadge = isStudentFeeExempt(s) ? ' <span class="badge badge-info">Miễn phí</span>' : '';
      return `
        <tr data-sid="${escapeHtml(s.student_id)}">
          <td><strong>${idx + 1}</strong></td>
          <td>
            <div class="fw-700">${escapeHtml(s.name)}${exemptBadge}</div>
            <div class="text-xs text-muted">${escapeHtml(s.parent_phone || s.zalo_name || 'Chưa có liên hệ')}</div>
          </td>
          <td>
            <div class="att-pill-group" data-idx="${idx}">
              ${[
                { val: 'Present', label: 'Có mặt' },
                { val: 'P', label: 'P • Có phép' },
                { val: 'K', label: 'K • Không phép' }
              ].map(opt => `
                <button type="button" class="att-pill ${curStatus === opt.val ? 'active' : ''}" data-val="${opt.val}" onclick="setAttendanceStatus(${idx}, '${opt.val}', this)">
                  ${opt.label}
                </button>`).join('')}
            </div>
          </td>
          <td class="text-xs text-muted">${s.status ? `Đã lưu: <strong>${escapeHtml(s.status)}</strong>` : 'Chưa điểm danh'}</td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function setAttendanceStatus(idx, val, btnEl) {
  if (window.currentAttendanceRows[idx]) {
    window.currentAttendanceRows[idx]._selectedStatus = val;
  }
  const group = btnEl?.closest('.att-pill-group');
  if (group) {
    group.querySelectorAll('.att-pill').forEach(b => b.classList.toggle('active', b.dataset.val === val));
  }
}

function markAllAttendancePresent() {
  document.querySelectorAll('.att-pill-group').forEach(group => {
    const idx = Number(group.dataset.idx);
    const pBtn = group.querySelector('.att-pill[data-val="Present"]');
    if (pBtn) setAttendanceStatus(idx, 'Present', pBtn);
  });
}

async function saveAttendanceClass() {
  const grade = document.getElementById('dd-khoi')?.value;
  const className = document.getElementById('dd-lop')?.value;
  const date = document.getElementById('dd-date')?.value || todayLocalISO();
  if (!grade || !className) return;

  const records = (window.currentAttendanceRows || []).map((s, idx) => {
    const activeBtn = document.querySelector(`.att-pill-group[data-idx="${idx}"] .att-pill.active`);
    const status = s._selectedStatus || (activeBtn ? activeBtn.dataset.val : (s.status || 'Present'));
    return {
      student_id: s.student_id,
      date,
      status,
      grade,
      class: className
    };
  });

  if (!records.length) {
    showToast('Không có dữ liệu điểm danh để lưu.', 'warning');
    return;
  }

  loading(true);
  try {
    const res = await callAPI('saveAttendance', { records }, 'POST');
    const d = res?.data || {};
    clearClientApiCache();
    const k2 = Number(d.unexcused_alerts_queued || 0);
    const queued = Number(d.messages_queued || 0);
    const msg = `Đã lưu điểm danh lớp ${grade}${className}! Xếp hàng ${queued} tin Zalo.${k2 > 0 ? ` Cảnh báo nghỉ 2K: ${k2} HS!` : ''}`;
    showToast(msg);
    await loadAttendanceClass();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== HOC PHI, NHAC PHI NGAY 25 & ZALO LOI ==================== */

async function loadTuitionStatus() {
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  const grade = document.getElementById('hp-filter-khoi')?.value || '';
  const className = document.getElementById('hp-filter-lop')?.value || '';
  const term = document.getElementById('hp-search-term')?.value.trim() || '';
  const statusFilter = document.getElementById('hp-filter-status')?.value || '';
  const tbody = document.getElementById('hp-table-body');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Đang tải bảng học phí...</td></tr>';
  clearTuitionSelection();
  try {
    const showAll = (!className && term.length < 2) ? '1' : '0';
    const res = await callAPI('getPaymentStatus', { month, year, grade, className, term, show_all: showAll }, 'GET');
    let rows = Array.isArray(res?.data) ? res.data : [];

    // Fallback neu GAS Staging chua cap nhat getPaymentStatus ban moi (chi tra khi co className)
    if (!rows.length && !className && term.length < 2) {
      try {
        const bRes = await callAPI('getReportBundle', { month, year, grade, className: '' }, 'GET');
        const stat = bRes?.data?.statistics || {};
        const paidRows = (stat.paid_list || []).map(x => ({ ...x, is_paid: true }));
        const unpaidRows = (stat.unpaid_list || []).map(x => ({ ...x, amount: x.expected_fee, custom_fee: x.expected_fee, is_paid: false }));
        rows = [...unpaidRows, ...paidRows];
      } catch (_e) { /* keep rows empty */ }
    }

    if (statusFilter === 'PAID') rows = rows.filter(r => r.is_paid);
    if (statusFilter === 'PARTIAL') rows = rows.filter(r => !r.is_paid && !!r.is_partial);
    if (statusFilter === 'NEEDS_RECONCILIATION') rows = rows.filter(r => r.payment_status === 'NEEDS_RECONCILIATION');
    if (statusFilter === 'UNPAID') rows = rows.filter(r => !r.is_paid && !r.is_partial && r.payment_status !== 'NEEDS_RECONCILIATION' && r.payment_status !== 'EXEMPT_OR_NOT_DUE' && !isStudentFeeExempt(r) && !isStudentPaused(r));
    if (statusFilter === 'EXEMPT') rows = rows.filter(r => isStudentFeeExempt(r) || r.payment_status === 'EXEMPT_OR_NOT_DUE');
    if (statusFilter === 'PAUSED') rows = rows.filter(r => isStudentPaused(r));
    rows.sort(compareVietnameseName);
    window.currentTuitionRows = rows;

    const billableRows = rows.filter(r => r.payment_status !== 'EXEMPT_OR_NOT_DUE' && !isStudentFeeExempt(r) && !isStudentPaused(r));
    const totalNeed = billableRows.reduce((s, r) => s + Number(r.expected_amount || r.custom_fee || r.amount || 0), 0);
    const paidSum = rows.reduce((s, r) => s + Number(r.paid_amount ?? (r.is_paid ? r.amount : 0) ?? 0), 0);
    const unpaidCount = billableRows.filter(r => r.payment_status === 'DEBT_VERIFIED' || r.payment_status === 'PARTIAL' || (!r.payment_status && !r.is_paid)).length;
    const reconCount = rows.filter(r => r.payment_status === 'NEEDS_RECONCILIATION').length;
    const exemptCount = rows.filter(r => isStudentFeeExempt(r) || r.payment_status === 'EXEMPT_OR_NOT_DUE').length;
    const pausedCount = rows.filter(r => isStudentPaused(r)).length;
    const elSum = document.getElementById('hp-summary-bar');
    if (elSum) {
      elSum.innerHTML = `
        <span>Tổng HS: <strong>${rows.length}</strong></span>
        <span>Chưa đóng: <strong class="text-danger">${unpaidCount}</strong></span>
        ${reconCount > 0 ? `<span>Cần đối soát: <strong class="text-warning">${reconCount}</strong></span>` : ''}
        ${exemptCount > 0 ? `<span>Miễn / không phát sinh: <strong>${exemptCount}</strong></span>` : ''}
        ${pausedCount > 0 ? `<span>Nghỉ tạm thời: <strong>${pausedCount}</strong></span>` : ''}
        <span>Đã thu: <strong class="text-success">${formatMoneyVN(paidSum)}</strong> / ${formatMoneyVN(totalNeed)}</span>`;
    }

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không có học sinh phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map((r, idx) => {
      const paid = !!r.is_paid;
      const needsRecon = r.payment_status === 'NEEDS_RECONCILIATION';
      const exempt = isStudentFeeExempt(r) || r.payment_status === 'EXEMPT_OR_NOT_DUE';
      const paused = isStudentPaused(r);
      const amount = (exempt || paused) ? 0 : Number(r.remaining_amount ?? r.amount ?? r.custom_fee ?? 0);
      const canSelectUnpaid = !paid && !needsRecon && !exempt && !paused && r.reminder_eligible !== false;
      const partial = !paid && !!r.is_partial;
      const reconTip = Array.isArray(r.block_reasons) && r.block_reasons.length ? r.block_reasons.join(', ') : '';
      const methodBadge = needsRecon
        ? `<span class="badge badge-warning" title="${escapeHtml(reconTip)}">Cần đối soát</span>`
        : paid
          ? `<span class="badge badge-success">${escapeHtml(r.method === 'TM' ? 'Tiền mặt' : r.method === 'CK' ? 'Chuyển khoản' : r.method || 'Đã thu')}</span>`
          : paused
            ? '<span class="badge badge-warning">Nghỉ tạm thời</span>'
            : exempt
            ? '<span class="badge badge-info">Miễn học phí</span>'
            : partial
              ? `<span class="badge badge-warning">Đóng 1 phần · còn ${formatMoneyVN(r.remaining_amount || amount)}</span>`
              : '<span class="badge badge-danger">Chưa đóng</span>';
      const actionHtml = (!paid && (exempt || paused))
        ? ''
        : (!paid ? `
            <button class="btn btn-sm btn-primary" onclick="markStudentPaid('${escapeJsSingle(r.student_id)}','TM',${amount},'${escapeJsSingle(r.name)}')">Thu TM</button>
            <button class="btn btn-sm btn-secondary" onclick="markStudentPaid('${escapeJsSingle(r.student_id)}','CK',${amount},'${escapeJsSingle(r.name)}')">Thu CK</button>
            <button class="btn btn-sm btn-outline" onclick="sendSingleTuitionZalo('${escapeJsSingle(r.student_id)}','PAYMENT_REMINDER',${amount},'')">Nhắc Zalo</button>
          ` : `
            <button class="btn btn-sm btn-outline" onclick="sendSingleTuitionZalo('${escapeJsSingle(r.student_id)}','PAYMENT_RECEIVED',${amount},'${escapeJsSingle(r.method || 'TM')}')">Gửi biên nhận</button>
          `);
      return `
        <tr>
          <td>${canSelectUnpaid ? `<input type="checkbox" class="hp-row-cb" value="${escapeHtml(r.student_id)}" data-amount="${amount}" aria-label="Chọn ${escapeHtml(r.name)}" onchange="updateTuitionSelectionBar()">` : ''}</td>
          <td><strong>${idx + 1}</strong></td>
          <td>
            <div class="fw-700">${escapeHtml(r.name)}</div>
            <div class="text-xs text-muted">${escapeHtml(r.class_info)} • ${escapeHtml(r.parent_phone || r.zalo_name || 'Chưa có liên hệ')}</div>
          </td>
          <td class="text-right num-col">${(exempt || paused) && !paid ? '<span class="text-xs text-muted">0 đ</span>' : (paid && Number(amount || 0) <= 0 ? '<span class="text-xs text-muted">—</span>' : `<strong>${formatMoneyVN(amount)}</strong>`)}</td>
          <td>${methodBadge}</td>
          <td class="text-xs text-muted">${escapeHtml(r.paid_at || '—')}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="btn btn-sm btn-outline" onclick="openStudentTuitionHistory('${escapeJsSingle(r.student_id)}','${escapeJsSingle(r.name)}')">Lịch sử</button>
              ${actionHtml}
            </div>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function toggleAllTuitionRows(checked) {
  document.querySelectorAll('#hp-table-body .hp-row-cb').forEach(cb => { cb.checked = !!checked; });
  updateTuitionSelectionBar();
}

function clearTuitionSelection() {
  const all = document.getElementById('hp-select-all');
  if (all) all.checked = false;
  document.querySelectorAll('#hp-table-body .hp-row-cb').forEach(cb => { cb.checked = false; });
  updateTuitionSelectionBar();
}

function updateTuitionSelectionBar() {
  const checked = Array.from(document.querySelectorAll('#hp-table-body .hp-row-cb:checked'));
  const bar = document.getElementById('hp-bulk-bar');
  const cnt = document.getElementById('hp-selected-count');
  if (cnt) cnt.textContent = String(checked.length);
  if (bar) bar.style.display = checked.length > 0 ? 'flex' : 'none';
}

async function sendSelectedTuitionReminders() {
  const checked = Array.from(document.querySelectorAll('#hp-table-body .hp-row-cb:checked'));
  if (!checked.length) return;
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  if (!confirm(`Đưa ${checked.length} học sinh đã chọn vào hàng đợi nhắc học phí T${month}/${year} qua Zalo?`)) return;
  loading(true);
  let queued = 0, skipped = 0;
  try {
    for (const cb of checked) {
      try {
        await callAPI('sendTuitionMessage', {
          student_id: cb.value,
          message_type: 'PAYMENT_REMINDER',
          month,
          year,
          amount: Number(cb.dataset.amount || 0),
          method: ''
        }, 'POST');
        queued++;
      } catch (_e) { skipped++; }
    }
    clearTuitionSelection();
    showToast(`Đã xếp ${queued} tin nhắc Zalo${skipped ? ` (bỏ qua ${skipped} HS không hợp lệ/đã xếp)` : ''}.`);
    loadDashboardStats();
  } finally {
    loading(false);
  }
}

window.currentTuitionHistoryItems = [];

async function loadTuitionHistory() {
  const month = document.getElementById('hp-month')?.value || '';
  const year = document.getElementById('hp-year')?.value || '';
  const grade = document.getElementById('hp-filter-khoi')?.value || '';
  const className = document.getElementById('hp-filter-lop')?.value || '';
  const term = document.getElementById('hp-search-term')?.value.trim() || '';
  const scope = document.getElementById('hp-hist-scope')?.value || 'all';
  const method = document.getElementById('hp-hist-method')?.value || '';
  const tbody = document.getElementById('hp-hist-body');
  const sumEl = document.getElementById('hp-hist-summary');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Đang tải lịch sử đóng tiền...</td></tr>';

  try {
    let data = null;
    try {
      const res = await callAPI('getTuitionHistory', {
        grade,
        className,
        month: scope === 'month' ? month : '',
        year: scope === 'month' ? year : '',
        method,
        term,
        limit: 300
      }, 'GET');
      data = res?.data;
    } catch (apiErr) {
      // Fallback sang getReportBundle cua thang dang chon neu GAS Staging chua cap nhat getTuitionHistory
      if (!/ACTION_NOT_FOUND|không hỗ trợ|không tồn tại/i.test(String(apiErr?.message || ''))) throw apiErr;
      const bRes = await callAPI('getReportBundle', { month, year, grade, className }, 'GET');
      const paid = bRes?.data?.statistics?.paid_list || [];
      const filtered = paid.filter(p => (!method || String(p.method || '').toUpperCase() === method) && (!term || `${p.student_id} ${p.name}`.toLowerCase().includes(term.toLowerCase())));
      data = {
        total: filtered.length,
        total_amount: filtered.reduce((s, x) => s + Number(x.amount || 0), 0),
        cash_total: filtered.filter(x => x.method === 'TM').reduce((s, x) => s + Number(x.amount || 0), 0),
        transfer_total: filtered.filter(x => x.method === 'CK').reduce((s, x) => s + Number(x.amount || 0), 0),
        items: filtered.map(x => ({
          student_id: x.student_id, name: x.name, class_info: x.class_info,
          period_label: `${month}/${year}`, amount: x.amount, method: x.method, paid_at: x.paid_at, source: 'Tuition (Tháng hiện tại)'
        }))
      };
    }

    const items = Array.isArray(data?.items) ? data.items : [];
    window.currentTuitionHistoryItems = items;
    if (sumEl) {
      sumEl.innerHTML = `
        <span>Số phiếu thu: <strong>${data?.total ?? items.length}</strong></span>
        <span>Tổng đã thu: <strong class="text-success">${formatMoneyVN(data?.total_amount || 0)}</strong></span>
        <span>Tiền mặt: <strong>${formatMoneyVN(data?.cash_total || 0)}</strong></span>
        <span>Chuyển khoản: <strong>${formatMoneyVN(data?.transfer_total || 0)}</strong></span>`;
    }

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Chưa ghi nhận giao dịch đóng tiền nào khớp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(it => `
      <tr>
        <td><span class="badge badge-info">T${escapeHtml(it.period_label || '')}</span></td>
        <td>
          <div class="fw-700">${escapeHtml(it.name || 'Học sinh')}</div>
          <div class="text-xs text-muted">${escapeHtml(it.class_info || '—')}</div>
        </td>
        <td class="text-right num-col">${Number(it.amount || 0) > 0 ? `<strong>${formatMoneyVN(it.amount)}</strong>` : '<span class="text-xs text-muted">—</span>'}</td>
        <td><span class="badge ${it.method === 'CK' ? 'badge-primary' : 'badge-success'}">${escapeHtml(it.method === 'CK' ? 'Chuyển khoản' : it.method === 'TM' ? 'Tiền mặt' : it.method || 'Đã thu')}</span></td>
        <td class="text-xs text-muted">${escapeHtml(it.paid_at || '—')}</td>
        <td class="text-xs text-muted">${escapeHtml(it.source || 'Tuition')}</td>
      </tr>`).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function exportTuitionHistoryExcel() {
  const items = window.currentTuitionHistoryItems || [];
  if (!items.length) {
    showToast('Chưa có dữ liệu lịch sử đóng tiền để xuất Excel.', 'warning');
    return;
  }
  const XLSX = await ensureXlsxLib();
  const wsData = [
    ['STT', 'Ky_Phi', 'Ma_HS', 'Ho_Ten', 'Lop', 'So_Tien', 'Hinh_Thuc', 'Ngay_Thu', 'Nguon'],
    ...items.map((x, i) => [i + 1, x.period_label || '', x.student_id, x.name, x.class_info || '', Number(x.amount || 0), x.method || '', x.paid_at || '', x.source || ''])
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  XLSX.utils.book_append_sheet(wb, ws, 'LichSuHocPhi');
  XLSX.writeFile(wb, `LichSu_HocPhi_${todayLocalISO()}.xlsx`);
  showToast(`Đã xuất ${items.length} dòng lịch sử đóng tiền ra Excel!`);
}

async function openStudentTuitionHistory(studentId, studentName) {
  const modal = document.getElementById('modal-tuition-history');
  const titleEl = document.getElementById('tui-hist-modal-title');
  const sumEl = document.getElementById('tui-hist-modal-summary');
  const tbody = document.getElementById('tui-hist-modal-body');
  if (!modal || !tbody) return;

  if (titleEl) titleEl.textContent = `Lịch sử đóng học phí: ${studentName || 'Học sinh'}`;
  if (sumEl) sumEl.textContent = 'Đang tải dữ liệu...';
  tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Đang tải lịch sử...</td></tr>';
  modal.style.display = 'flex';

  try {
    let items = [];
    let totalAmount = 0;
    try {
      const res = await callAPI('getTuitionHistory', { student_id: studentId, limit: 200 }, 'GET');
      items = res?.data?.items || [];
      totalAmount = Number(res?.data?.total_amount || 0);
    } catch (e) {
      if (!/ACTION_NOT_FOUND|không hỗ trợ|không tồn tại/i.test(String(e?.message || ''))) throw e;
      const year = Number(new Date().getFullYear());
      const sit = await callAPI('getStudentSituationReport', { student_id: studentId, year, months: '1,2,3,4,5,6,7,8,9,10,11,12' }, 'GET');
      const paid = (sit?.data?.[0]?.paid_periods) || [];
      items = paid.map(p => ({ period_label: p.label, amount: p.amount, method: p.method, paid_at: p.paid_at, tuition_id: p.key, source: 'Tuition' }));
      totalAmount = items.reduce((s, x) => s + Number(x.amount || 0), 0);
    }

    if (sumEl) sumEl.innerHTML = `Tổng số kỳ đã đóng: <strong>${items.length}</strong> • Tổng tiền: <strong class="text-success">${formatMoneyVN(totalAmount)}</strong>`;
    tbody.innerHTML = !items.length
      ? '<tr><td colspan="5" class="text-center text-muted py-4">Chưa có giao dịch đóng học phí nào của học sinh này.</td></tr>'
      : items.map(it => `
        <tr>
          <td><span class="badge badge-info">Tháng ${escapeHtml(it.period_label || '')}</span></td>
          <td class="text-right num-col">${Number(it.amount || 0) > 0 ? `<strong>${formatMoneyVN(it.amount)}</strong>` : '<span class="text-xs text-muted">—</span>'}</td>
          <td><span class="badge ${it.method === 'CK' ? 'badge-primary' : 'badge-success'}">${escapeHtml(it.method === 'CK' ? 'Chuyển khoản' : it.method === 'TM' ? 'Tiền mặt' : it.method || 'Đã thu')}</span></td>
          <td class="text-xs text-muted">${escapeHtml(it.paid_at || '—')}</td>
          <td class="text-xs text-muted">${escapeHtml(it.tuition_id || '')} ${it.source ? `(${escapeHtml(it.source)})` : ''}</td>
        </tr>`).join('');
  } catch (err) {
    if (sumEl) sumEl.textContent = '';
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-3">${escapeHtml(err.message)}</td></tr>`;
  }
}

function closeTuitionHistoryModal() {
  const modal = document.getElementById('modal-tuition-history');
  if (modal) modal.style.display = 'none';
}

async function markStudentPaid(studentId, method, defaultAmount, studentName = '') {
  if (window.tuitionMarkPaidInFlight) return;
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  const methodLabel = method === 'TM' ? 'Tiền mặt' : 'Chuyển khoản';
  const displayName = studentName || 'học sinh';
  const parsedAmt = Math.round(Number(defaultAmount || 0));
  const rawAmt = prompt(`Số tiền thực nhận (số nguyên VND) cho ${displayName} kỳ T${month}/${year} (${methodLabel}):`, parsedAmt > 0 ? String(parsedAmt) : '');
  if (rawAmt === null) return;
  const amount = Number(String(rawAmt).replace(/[.,\s]/g, ''));
  if (!Number.isInteger(amount) || amount <= 0) {
    showToast('Số tiền phải là số nguyên VND > 0.', 'warning');
    return;
  }
  if (!confirm(`Xác nhận thu ${formatMoneyVN(amount)} VNĐ học phí T${month}/${year} cho ${displayName} bằng ${methodLabel}?`)) return;
  const clientRequestId = 'WEB_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  window.tuitionMarkPaidInFlight = true;
  loading(true);
  try {
    await callAPI('markAsPaid', { id: studentId, month, year, method, amount, client_request_id: clientRequestId }, 'POST');
    clearClientApiCache();
    showToast(`Đã ghi nhận và xác minh dòng sổ thu ${formatMoneyVN(amount)} VNĐ (${methodLabel}) cho ${displayName}.`);
    const tasks = [loadTuitionStatus(), loadTuitionHistory(), loadDashboardStats()];
    if (typeof loadTeacherOverviewMetrics === 'function') tasks.push(loadTeacherOverviewMetrics(true));
    await Promise.all(tasks);
  } catch (err) {
    showError(err);
  } finally {
    window.tuitionMarkPaidInFlight = false;
    loading(false);
  }
}

async function syncStagingTuitionFromProdAdmin() {
  if (!confirm('Bổ sung các dòng Học phí (Tuition, TuitionRecords) & Lịch học còn thiếu từ Sheet chính sang Sheet hiện tại?\nThao tác chỉ ĐỌC Sheet chính và không ghi đè dữ liệu mới bạn vừa nhập.')) return;
  loading(true);
  try {
    const res = await callAPI('syncStagingTuitionFromProd', {}, 'POST');
    clearClientApiCache();
    const results = Array.isArray(res?.data?.results) ? res.data.results : [];
    const detailText = results.map(r => `${r.sheet}: +${Number(r.added_rows || 0)} dòng`).join(' • ');
    showToast(detailText ? `Đồng bộ xong (${detailText})` : 'Đã đồng bộ dữ liệu học phí & lịch học.');
    const tasks = [loadTuitionStatus(), loadTuitionHistory(), loadDashboardStats()];
    if (typeof loadTeacherOverviewMetrics === 'function') tasks.push(loadTeacherOverviewMetrics(true));
    await Promise.all(tasks);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendSingleTuitionZalo(studentId, messageType, amount, method) {
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  loading(true);
  try {
    const res = await callAPI('sendTuitionMessage', {
      student_id: studentId,
      message_type: messageType,
      month,
      year,
      amount,
      method
    }, 'POST');
    showToast(res?.data?.message || 'Đã đưa tin nhắn học phí vào hàng đợi Zalo.');
    loadDashboardStats();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendBulkTuitionZalo() {
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  const grade = document.getElementById('hp-filter-khoi')?.value || '';
  const className = document.getElementById('hp-filter-lop')?.value || '';
  if (!confirm(`Gửi nhắc học phí T${month}/${year} hàng loạt qua Zalo cho học sinh chưa đóng${grade || className ? ` (Khối ${grade} ${className})` : ''}?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendBulkTuitionReminders', { month, year, grade, className }, 'POST');
    const d = res?.data || {};
    const parts = [`Đã xếp ${d.queued ?? 0} tin nhắc học phí`];
    const dup = Number(d.duplicate_skipped ?? d.duplicate ?? 0);
    if (dup) parts.push(`bỏ qua ${dup} tin trùng`);
    if (Number(d.skipped || 0)) parts.push(`${d.skipped} em đã đóng / miễn`);
    showToast(parts.join(' · ') + '.');
    loadDashboardStats();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function loadTuitionAutoStatus() {
  const box = document.getElementById('hp-auto-status-box');
  if (!box) return;
  try {
    const [autoRes, unreachRes] = await Promise.allSettled([
      callAPI('getTuitionAutomationStatus', {}, 'GET'),
      callAPI('getUnreachableZaloStudents', {}, 'GET')
    ]);
    const a = autoRes.status === 'fulfilled' ? (autoRes.value?.data || {}) : {};
    const u = unreachRes.status === 'fulfilled' ? (unreachRes.value?.data || {}) : {};
    window.currentTuitionAutoStatus = a;
    const lastRunText = a.last_run ? `${a.last_run.today || ''} (${a.last_run.queued ?? 0} tin)` : 'Chưa chạy';
    const unreachCount = Number(u.total || 0);
    const mode = String(a.mode || 'OFF').toUpperCase();
    const lockedPeriod = String(a.allowed_period || '2026-12');
    const modeClass = mode === 'ENABLED' ? 'badge-success' : mode === 'PREVIEW' ? 'badge-info' : 'badge-warning';
    const modeLabel = mode === 'ENABLED' ? 'ĐANG BẬT' : mode === 'PREVIEW' ? 'XEM TRƯỚC' : 'ĐANG TẮT';
    box.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <span class="badge ${modeClass}">Nhắc phí (${modeLabel}) • Khóa kỳ ${escapeHtml(lockedPeriod)}</span>
          <span class="text-sm text-muted ml-2">Chạy gần nhất: <strong>${escapeHtml(lastRunText)}</strong></span>
          ${unreachCount > 0 ? `<span class="badge badge-danger ml-2">${unreachCount} HS lỗi/thiếu Zalo</span>` : ''}
        </div>
        <div class="flex gap-2 flex-wrap">
          <button type="button" class="btn btn-sm btn-outline" onclick="openTuitionReminderPreviewDialog('${escapeHtml(lockedPeriod)}')">Xem trước nhắc phí kỳ ${escapeHtml(lockedPeriod)}</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="openUnreachableZaloModal()">DS chưa gửi được Zalo (${unreachCount})</button>
          <button type="button" class="btn btn-sm btn-primary" ${mode !== 'ENABLED' ? 'disabled title="Đang khóa an toàn ở chế độ ' + escapeHtml(mode) + '"' : ''} onclick="runTuitionAutoNow()">Chạy nhắc phí ngay</button>
        </div>
      </div>`;
  } catch (_e) {
    box.innerHTML = '<span class="text-sm text-muted">Không tải được trạng thái Module Nhắc phí tự động.</span>';
  }
}

async function openTuitionReminderPreviewDialog(periodKey = '2026-12') {
  const dlg = document.getElementById('dialog-tuition-reminder-preview');
  const body = document.getElementById('dialog-tuition-reminder-preview-body');
  if (!dlg || !body) return;
  body.innerHTML = '<div class="text-center text-muted py-4">Đang tạo bản xem trước chỉ đọc (không tạo dòng Zalo)...</div>';
  dlg.showModal();
  try {
    const res = await callAPI('previewTuitionReminders', { period_key: periodKey }, 'GET');
    const d = res?.data || {};
    const s = d.summary || {};
    const items = Array.isArray(d.items) ? d.items : [];
    const rowsHtml = items.slice(0, 150).map(item => `
      <tr>
        <td><code>${escapeHtml(item.student_id || '')}</code></td>
        <td>${escapeHtml(item.period_key || '')}</td>
        <td class="text-right">${formatMoneyVN(item.expected_amount || 0)}</td>
        <td class="text-right">${formatMoneyVN(item.paid_amount || 0)}</td>
        <td class="text-right"><strong>${formatMoneyVN(item.remaining_amount || 0)}</strong></td>
        <td><span class="badge ${item.eligible ? 'badge-info' : (item.status === 'NEEDS_RECONCILIATION' ? 'badge-warning' : 'badge-secondary')}">${escapeHtml(item.status || '')}</span></td>
        <td>${item.eligible ? '<span class="text-success">Đủ ĐK xem trước</span>' : escapeHtml((item.block_reasons || []).join(', ') || 'Đã bỏ qua')}</td>
      </tr>`).join('');
    body.innerHTML = `
      <div class="mb-3 flex flex-wrap gap-2">
        <span class="badge badge-info">CHẾ ĐỘ CHỈ ĐỌC — KHÔNG TẠO TIN ZALO</span>
        <span class="badge badge-secondary">Kỳ khóa: ${escapeHtml(d.period_key || periodKey)}</span>
        <span class="badge badge-secondary">Nguồn: ${escapeHtml(d.ledger_source || 'TUITION_ONLY')}</span>
      </div>
      <div class="mb-3 text-sm">
        Tổng: <strong>${s.total || 0}</strong> · Đủ ĐK xem trước: <strong class="text-primary">${s.eligible || 0}</strong> ·
        Đã đủ: <strong>${s.paid || 0}</strong> · Đóng 1 phần: <strong>${s.partial || 0}</strong> ·
        Nợ đối soát: <strong>${s.debt_verified || 0}</strong> · Cần đối soát (chặn): <strong class="text-warning">${s.needs_reconciliation || 0}</strong>
      </div>
      <div style="overflow-x:auto;max-height:55vh;">
        <table class="table table-sm">
          <thead><tr><th>Mã HS</th><th>Kỳ</th><th class="text-right">Phải thu</th><th class="text-right">Đã ghi sổ</th><th class="text-right">Còn lại</th><th>Trạng thái</th><th>Kết luận / Lý do chặn</th></tr></thead>
          <tbody>${rowsHtml || '<tr><td colspan="7" class="text-center text-muted py-3">Không có dữ liệu.</td></tr>'}</tbody>
        </table>
      </div>`;
  } catch (err) {
    body.innerHTML = `<div class="text-danger py-3">${escapeHtml(err?.message || String(err))}</div>`;
  }
}

async function runTuitionAutoNow() {
  if (!confirm('Chạy tác vụ nhắc học phí tự động ngày 25 ngay bây giờ (ưu tiên học sinh nợ từ 2 tháng)?')) return;
  loading(true);
  try {
    const res = await callAPI('runTuitionReminderNow', {}, 'POST');
    const d = res?.data || {};
    showToast(`Đã chạy nhắc học phí tự động: xếp hàng ${d.queued ?? 0} tin.`);
    await loadTuitionAutoStatus();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function openUnreachableZaloModal() {
  const modal = document.getElementById('modal-zalo-unreachable');
  const tbody = document.getElementById('zalo-unreachable-body');
  if (!modal || !tbody) return;
  modal.style.display = 'flex';
  tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Đang tải danh sách...</td></tr>';
  try {
    const res = await callAPI('getUnreachableZaloStudents', {}, 'GET');
    const d = res?.data || {};
    const items = (Array.isArray(d.items) ? d.items : []).slice().sort(compareVietnameseName);
    window.currentUnreachableRows = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-success py-3">Không có học sinh nào bị lỗi hoặc thiếu liên hệ Zalo.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map((r, idx) => `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
        <td>${escapeHtml(r.parent_phone || r.zalo_name || '—')}</td>
        <td class="text-xs text-danger">${escapeHtml(r.reason || r.issue_type || '')}</td>
        <td class="text-right">
          ${r.retryable ? `<button class="btn btn-sm btn-outline" onclick="retryUnreachableZalo('${escapeJsSingle(r.student_id)}','${escapeJsSingle(r.name)}')">Thử lại</button>` : '<span class="text-xs text-muted">Cập nhật SĐT</span>'}
        </td>
      </tr>`).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-3">${escapeHtml(err.message)}</td></tr>`;
  }
}

function closeUnreachableZaloModal() {
  const modal = document.getElementById('modal-zalo-unreachable');
  if (modal) modal.style.display = 'none';
}

async function retryUnreachableZalo(studentId, studentName = '') {
  loading(true);
  try {
    await callAPI('retryUnreachableZaloStudent', { student_id: studentId }, 'POST');
    showToast(`Đã đưa ${studentName || 'học sinh'} vào hàng đợi thử lại Zalo.`);
    await openUnreachableZaloModal();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== PHAT TAI LIEU (6 DOT), BTVN & LICH HOC ==================== */

async function loadMaterialStatus() {
  const grade = document.getElementById('tl-filter-khoi')?.value || '';
  const className = document.getElementById('tl-filter-lop')?.value || '';
  const tbody = document.getElementById('tl-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Đang tải danh sách phát tài liệu...</td></tr>';

  try {
    const res = await callAPI('getMaterialStatus', { grade, className }, 'GET');
    const items = (Array.isArray(res?.data) ? res.data : []).slice().sort(compareVietnameseName);
    window.currentMaterialRows = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Chưa có học sinh phù hợp.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map((r, idx) => {
      const pausedBadge = isStudentPaused(r) ? ' <span class="badge badge-warning">Nghỉ tạm thời</span>' : '';
      const batches = [1, 2, 3, 4, 5, 6].map(b => {
        const val = !!r[`batch${b}`];
        return `<td class="text-center"><input type="checkbox" ${val ? 'checked' : ''} onchange="toggleMaterialDot('${escapeJsSingle(r.student_id)}', ${b}, this.checked, '${escapeJsSingle(r.name)}')"></td>`;
      }).join('');
      return `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${escapeHtml(r.name)}${pausedBadge}</td>
          <td><span class="badge badge-primary">${escapeHtml(r.class_info)}</span></td>
          ${batches}
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function toggleMaterialDot(studentId, batchNum, checked, studentName = '') {
  try {
    await callAPI('updateMaterialStatus', { id: studentId, batch: batchNum, checked: checked ? 'TRUE' : 'FALSE' }, 'POST');
    showToast(`Đã cập nhật Đợt ${batchNum} cho ${studentName || 'học sinh'}.`);
  } catch (err) {
    showError(err);
    loadMaterialStatus();
  }
}

async function loadHomeworkList() {
  const grade = document.getElementById('hw-khoi')?.value || '';
  const className = document.getElementById('hw-lop')?.value || '';
  const container = document.getElementById('hw-history-list');
  if (!container) return;
  try {
    const res = await callAPI('getHomeworkList', { grade, className }, 'GET');
    const items = Array.isArray(res?.data) ? res.data : [];
    if (!items.length) {
      container.innerHTML = '<div class="text-sm text-muted">Chưa có lịch sử giao BTVN.</div>';
      return;
    }
    container.innerHTML = items.slice(0, 12).map(h => `
      <div class="info-item">
        <div class="flex justify-between items-center">
          <span class="badge badge-primary">${escapeHtml(h.class_info || '')}</span>
          <span class="text-xs text-muted">Giao: ${escapeHtml(formatDateVN(h.assigned_date || ''))}</span>
        </div>
        <div class="fw-700 mt-1">${escapeHtml(h.title || '')}</div>
        ${h.material_url ? `<a class="text-xs" href="${safeUrl(h.material_url)}" target="_blank" rel="noopener">Mở link học liệu ↗</a>` : ''}
        ${h.due_date ? `<div class="text-xs text-muted">Hạn nộp: ${escapeHtml(formatDateVN(h.due_date))}</div>` : ''}
      </div>`).join('');
  } catch (err) {
    container.innerHTML = `<div class="text-sm text-danger">${escapeHtml(err.message)}</div>`;
  }
}

async function saveAndSendHomework() {
  const grade = document.getElementById('hw-khoi')?.value;
  const className = document.getElementById('hw-lop')?.value;
  const title = document.getElementById('hw-title')?.value.trim();
  const materialUrl = document.getElementById('hw-url')?.value.trim();
  const note = document.getElementById('hw-note')?.value.trim() || '';
  const dueDate = document.getElementById('hw-deadline')?.value || '';
  if (!grade || !className || !title || !materialUrl) {
    showToast('Vui lòng nhập Khối, Lớp, Tiêu đề và Link học liệu.', 'warning');
    return;
  }
  loading(true);
  try {
    const res = await callAPI('saveAndSendHomework', {
      grade,
      className,
      assigned_date: todayLocalISO(),
      due_date: dueDate,
      title,
      material_url: materialUrl,
      note,
      send_to_group: !!document.getElementById('hw-send-zalo')?.checked
    }, 'POST');
    document.getElementById('hw-title').value = '';
    document.getElementById('hw-url').value = '';
    if (document.getElementById('hw-note')) document.getElementById('hw-note').value = '';
    showToast(`Đã lưu BTVN lớp ${grade}${className}${res?.data?.queued ? ' và xếp hàng gửi nhóm Zalo!' : '.'}`);
    loadHomeworkList();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function loadAdminSchedules() {
  const container = document.getElementById('schedule-admin-list');
  if (!container) return;
  try {
    const res = await callAPI('getSchedules', {}, 'GET');
    const items = Array.isArray(res?.data) ? res.data : [];
    window.currentAdminSchedules = items;
    if (!items.length) {
      container.innerHTML = '<div class="text-sm text-muted">Chưa có lịch học nào trong sheet Schedules. Hãy chọn Khối/Lớp, Thứ &amp; Giờ bắt đầu ở trên rồi bấm "Lưu lịch học".</div>';
      return;
    }
    container.innerHTML = items.map((sc, idx) => {
      const sesText = Array.isArray(sc.sessions) && sc.sessions.length
        ? sc.sessions.map(b => `${b.day} (${b.start_time}${b.end_time ? '-' + b.end_time : ''})`).join(' • ')
        : `${sc.days_time || ''} ${sc.start_time || ''}`;
      return `
        <div class="info-item flex justify-between items-center gap-2">
          <div>
            <span class="badge badge-primary">${escapeHtml(sc.class_info || ('K' + sc.grade + '-' + sc.class))}</span>
            <strong class="ml-2">${escapeHtml(sesText)}</strong>
            <div class="text-xs text-muted mt-1">${escapeHtml(sc.room || 'Chưa rõ phòng')} ${sc.teacher ? `• GV: ${escapeHtml(sc.teacher)}` : ''} • ${escapeHtml(sc.status || 'Đang nhận HS')}</div>
          </div>
          <div class="row-actions">
            <button type="button" class="btn btn-sm btn-outline" onclick="editAdminSchedule(${idx})">Sửa</button>
            <button type="button" class="btn btn-sm btn-danger-ghost" onclick="deleteAdminSchedule('${escapeJsSingle(sc.schedule_id || '')}')">Xóa</button>
          </div>
        </div>`;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div class="text-sm text-danger">${escapeHtml(err.message)}</div>`;
  }
}

function editAdminSchedule(idx) {
  const sc = (window.currentAdminSchedules || [])[idx];
  if (!sc) return;
  if (document.getElementById('sc-edit-id')) document.getElementById('sc-edit-id').value = sc.schedule_id || '';
  const kEl = document.getElementById('sc-khoi');
  if (kEl) kEl.value = String(sc.grade || '');
  const lEl = document.getElementById('sc-lop');
  if (lEl) lEl.value = sc.class || '';
  if (document.getElementById('sc-status')) document.getElementById('sc-status').value = sc.status || 'Đang nhận HS';
  if (document.getElementById('sc-phong')) document.getElementById('sc-phong').value = sc.room || '';
  if (document.getElementById('sc-gv')) document.getElementById('sc-gv').value = sc.teacher || '';
  if (document.getElementById('sc-note')) document.getElementById('sc-note').value = sc.note || '';

  const sessions = Array.isArray(sc.sessions) ? sc.sessions : [];
  const slots = [
    { d: 'sc-thu', t: 'sc-gio', s: sessions[0] },
    { d: 'sc-thu-2', t: 'sc-gio-2', s: sessions[1] },
    { d: 'sc-thu-3', t: 'sc-gio-3', s: sessions[2] }
  ];
  slots.forEach(sl => {
    const dEl = document.getElementById(sl.d);
    const tEl = document.getElementById(sl.t);
    if (dEl) dEl.value = sl.s?.day || '';
    if (tEl) tEl.value = sl.s?.start_time || '17:30';
  });
  showToast(`Đang chỉnh sửa thời khóa biểu lớp ${sc.class_info || ''}.`);
}

function resetScheduleForm() {
  if (document.getElementById('sc-edit-id')) document.getElementById('sc-edit-id').value = '';
  ['sc-thu', 'sc-thu-2', 'sc-thu-3'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  ['sc-gio', 'sc-gio-2', 'sc-gio-3'].forEach(id => { const el = document.getElementById(id); if (el) el.value = '17:30'; });
  ['sc-phong', 'sc-gv', 'sc-note'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

async function saveAdminSchedule() {
  const scheduleId = document.getElementById('sc-edit-id')?.value.trim() || '';
  const grade = document.getElementById('sc-khoi')?.value;
  const className = document.getElementById('sc-lop')?.value;
  const pairs = [
    { day: document.getElementById('sc-thu')?.value.trim(), start_time: document.getElementById('sc-gio')?.value.trim() },
    { day: document.getElementById('sc-thu-2')?.value.trim(), start_time: document.getElementById('sc-gio-2')?.value.trim() },
    { day: document.getElementById('sc-thu-3')?.value.trim(), start_time: document.getElementById('sc-gio-3')?.value.trim() }
  ];
  const sessions = pairs.filter(x => x.day && x.start_time);
  if (!grade || !className || !sessions.length) {
    showToast('Vui lòng chọn Khối/Lớp và chọn ít nhất Buổi 1 (Thứ + Giờ bắt đầu).', 'warning');
    return;
  }
  loading(true);
  try {
    await callAPI('saveSchedule', {
      schedule_id: scheduleId,
      grade,
      className,
      sessions,
      status: document.getElementById('sc-status')?.value || 'Đang nhận HS',
      room: document.getElementById('sc-phong')?.value.trim() || '',
      teacher: document.getElementById('sc-gv')?.value.trim() || '',
      note: document.getElementById('sc-note')?.value.trim() || ''
    }, 'POST');
    clearClientApiCache();
    try { sessionStorage.removeItem('ap_public_bootstrap_v50'); } catch (_e) {}
    resetScheduleForm();
    showToast('Đã lưu thời khóa biểu lớp học!');
    loadAdminSchedules();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function deleteAdminSchedule(scheduleId) {
  if (!scheduleId || !confirm('Xóa lịch học này?')) return;
  loading(true);
  try {
    await callAPI('deleteSchedule', { schedule_id: scheduleId }, 'POST');
    clearClientApiCache();
    try { sessionStorage.removeItem('ap_public_bootstrap_v50'); } catch (_e) {}
    showToast('Đã xóa lịch học.');
    loadAdminSchedules();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function refreshDataFromSheet() {
  loading(true);
  try {
    try {
      await callAPI('refreshServerCache', {}, 'POST');
    } catch (_e) { /* neu GAS Staging chua cap nhat ham refreshServerCache van tiep tuc xoa cache trinh duyet */ }
    clearClientApiCache();
    try { sessionStorage.removeItem('ap_public_bootstrap_v50'); } catch (_e) {}
    const tab = window.currentAdminTab || 'hs';
    await changeTab(tab);
    showToast('Đã đồng bộ dữ liệu mới nhất từ Google Sheet!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== CAI DAT HE THONG, ZALO & DANG KY HOC ==================== */

async function loadSettings() {
  try {
    const res = await callAPI('getSettings', {}, 'GET');
    const s = res?.data || {};
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null) el.value = v; };
    setVal('st-tuition-default', s.tuition_amount_default || '');
    setVal('st-center-phone', s.center_phone || '');
    setVal('st-center-zalo', s.center_zalo || '');
    setVal('st-center-address', s.center_address || '');
    setVal('st-reg-guide', s.registration_guide_text || '');
  } catch (err) {
    console.warn('loadSettings error:', err);
  }
}

async function saveAdminSettings() {
  const defaultFee = document.getElementById('st-tuition-default')?.value.trim() || '';
  const address = document.getElementById('st-center-address')?.value.trim();
  const phone = document.getElementById('st-center-phone')?.value.trim();
  const zalo = document.getElementById('st-center-zalo')?.value.trim();
  const guide = document.getElementById('st-reg-guide')?.value.trim();
  loading(true);
  try {
    await callAPI('saveSettings', { tuition_amount_default: defaultFee }, 'POST');
    await callAPI('saveRegistrationSettings', {
      center_address: address,
      center_phone: phone,
      center_zalo: zalo,
      registration_guide_text: guide
    }, 'POST');
    clearClientApiCache();
    showToast('Đã lưu cài đặt trung tâm.');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function loadRegistrations() {
  const tbody = document.getElementById('reg-table-body');
  if (!tbody) return;
  try {
    const res = await callAPI('getRegistrations', {}, 'GET');
    const items = Array.isArray(res?.data) ? res.data : [];
    window.currentRegistrations = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Chưa có hồ sơ đăng ký mới.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map(r => {
      const st = String(r.status || 'PENDING').toUpperCase();
      const badge = st === 'APPROVED' ? 'badge-success' : st === 'REJECTED' ? 'badge-danger' : 'badge-warning';
      const label = st === 'APPROVED' ? 'Đã duyệt' : st === 'REJECTED' ? 'Từ chối' : 'Chờ duyệt';
      return `
        <tr>
          <td><strong>${escapeHtml(r.student_name)}</strong><div class="text-xs text-muted">${escapeHtml(r.reg_id || '')}</div></td>
          <td>Khối ${escapeHtml(r.grade || '')}</td>
          <td>${escapeHtml(r.parent_phone || '')}</td>
          <td class="text-xs">${escapeHtml(r.note || '')}</td>
          <td><span class="badge ${badge}">${label}</span></td>
          <td class="text-right">
            ${st === 'PENDING' ? `
              <button class="btn btn-sm btn-primary" onclick="approveStudentReg('${escapeJsSingle(r.reg_id)}')">Duyệt</button>
              <button class="btn btn-sm btn-danger-ghost" onclick="rejectStudentReg('${escapeJsSingle(r.reg_id)}')">Từ chối</button>
            ` : '—'}
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-3">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function approveStudentReg(regId) {
  const cls = prompt('Nhập tên lớp xếp cho học sinh (VD: A, B, C hoặc Chung):', 'A');
  if (!cls) return;
  loading(true);
  try {
    await callAPI('approveRegistration', { reg_id: regId, className: cls.trim() }, 'POST');
    clearClientApiCache();
    showToast('Đã duyệt đăng ký và thêm vào danh sách học sinh!');
    await Promise.all([loadRegistrations(), loadDashboardStats()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function rejectStudentReg(regId) {
  if (!confirm('Đánh dấu hồ sơ đăng ký này là Từ chối?')) return;
  loading(true);
  try {
    await callAPI('updateRegistrationStatus', { reg_id: regId, status: 'REJECTED' }, 'POST');
    showToast('Đã cập nhật trạng thái hồ sơ.');
    loadRegistrations();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function loadZaloQueueStatus() {
  const el = document.getElementById('zalo-queue-box');
  try {
    const res = await callAPI('getZaloQueueStatus', {}, 'GET');
    const q = res?.data || {};
    const badge = document.getElementById('queue-count-badge');
    if (badge) badge.textContent = String(q.waiting ?? 0);
    const ovZalo = document.getElementById('ov-zalo-pending');
    if (ovZalo) ovZalo.textContent = String(q.waiting ?? 0);
    if (!el) return;
    el.innerHTML = `
      <div class="flex flex-wrap gap-3 text-sm">
        <span>Chờ gửi: <strong>${q.waiting ?? 0}</strong> (Pending: ${q.pending ?? 0})</span>
        <span>Đang xử lý: <strong>${q.processing ?? 0}</strong></span>
        <span>Cần kiểm tra: <strong class="text-warning">${q.review_required ?? 0}</strong></span>
        <span>Thất bại: <strong class="text-danger">${q.failed ?? 0}</strong></span>
      </div>`;
  } catch (_e) {
    if (el) el.textContent = 'Không kiểm tra được hàng đợi Zalo.';
  }
}

function refreshZaloQueueStatus() {
  return loadZaloQueueStatus();
}

async function loadZaloDiagnostics() {
  try {
    const res = await callAPI('getZaloDiagnostics', {}, 'GET');
    const d = res?.data;
    if (!d) return null;
    const urlEl = document.getElementById('zalo-gateway-url-admin');
    const modeEl = document.getElementById('zalo-auth-mode-admin');
    const phoneCfgEl = document.getElementById('zalo-test-phone-config');
    const testPhoneEl = document.getElementById('zalo-test-phone');
    const infoEl = document.getElementById('zalo-diag-summary');
    if (urlEl && d.gateway_url) urlEl.value = d.gateway_url;
    if (modeEl && d.auth_mode) modeEl.value = d.auth_mode;
    if (phoneCfgEl && d.test_phone) phoneCfgEl.value = d.test_phone;
    if (testPhoneEl && !testPhoneEl.value && d.test_phone) testPhoneEl.value = d.test_phone;
    if (infoEl) {
      const connBadge = d.gateway_reachable
        ? (d.zalo_authenticated ? '<span class="badge badge-success">Sẵn sàng</span>' : '<span class="badge badge-warning">Cần kiểm tra QR/Zalo</span>')
        : '<span class="badge badge-danger">Chưa kết nối</span>';
      const triggerTxt = d.parent_queue_trigger ? 'Trigger hàng đợi: Bật' : 'Trigger hàng đợi: Chưa bật';
      infoEl.innerHTML = `${connBadge} <span>${escapeHtml(d.message || '')}</span> <span class="text-muted">(Chế độ: <strong>${escapeHtml(d.auth_mode || 'simple')}</strong> • Browser: ${d.browser_alive ? 'OK' : 'Off'} • ${triggerTxt})</span>`;
    }
    return d;
  } catch (_e) { return null; }
}

async function checkZaloDiagnosticsNow() {
  loading(true);
  try {
    const [d] = await Promise.all([loadZaloDiagnostics(), loadZaloQueueStatus()]);
    if (d && d.gateway_reachable && d.zalo_authenticated) {
      showToast(d.message || 'Zalo Gateway đang hoạt động tốt!');
    } else if (d) {
      showToast(d.message || 'Gateway chưa sẵn sàng.', 'warning');
    }
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function saveZaloGatewayConfigAdmin() {
  const gatewayUrl = document.getElementById('zalo-gateway-url-admin')?.value.trim() || '';
  const authMode = document.getElementById('zalo-auth-mode-admin')?.value || 'simple';
  const apiKey = document.getElementById('zalo-api-key-admin')?.value.trim() || '';
  const testPhone = document.getElementById('zalo-test-phone-config')?.value.trim() || '';
  const payload = { gateway_url: gatewayUrl, auth_mode: authMode, test_phone: testPhone };
  if (apiKey) payload.api_key = apiKey;
  loading(true);
  try {
    await callAPI('saveZaloGatewayConfig', payload, 'POST');
    const keyInp = document.getElementById('zalo-api-key-admin');
    if (keyInp) keyInp.value = '';
    const testPhoneInp = document.getElementById('zalo-test-phone');
    if (testPhoneInp && testPhone) testPhoneInp.value = testPhone;
    showToast(`Đã lưu cấu hình Zalo Gateway (chế độ ${authMode}).`);
    await loadZaloDiagnostics();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function flushZaloQueue() {
  loading(true);
  try {
    const res = await callAPI('processZaloQueue', {}, 'POST');
    const d = res?.data || {};
    showToast(`Đã xử lý hàng đợi Zalo: ${d.sent ?? 0} thành công / ${d.processed ?? 0} lượt.`);
    await Promise.all([loadZaloQueueStatus(), loadDashboardStats()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendZaloTest() {
  const phone = document.getElementById('zalo-test-phone')?.value.trim();
  if (!phone) {
    showToast('Vui lòng nhập SĐT nhận tin kiểm tra (đã cấu hình trong ZALO_TEST_RECIPIENT_PHONE).', 'warning');
    return;
  }
  const conf = prompt('Nhập chính xác "GUI THU ZALO" để xác nhận gửi tin thử nghiệm:', 'GUI THU ZALO');
  if (conf !== 'GUI THU ZALO') return;
  loading(true);
  try {
    const res = await callAPI('sendZaloTestMessage', { phone, confirmation: conf }, 'POST');
    showToast(res?.data?.note || 'Đã gửi tin nhắn kiểm tra qua Zalo Gateway!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function runSetupSystemV50() {
  if (!confirm('Khởi tạo/kiểm tra cấu trúc Google Sheets & kết nối V5.1? Thao tác an toàn, không ghi đè dữ liệu hiện có.')) return;
  loading(true);
  try {
    const res = await callAPI('setupSystemV51', {}, 'POST');
    const d = res?.data || {};
    showToast(d.message || 'Khởi tạo hệ thống V5.1 hoàn tất!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== V5.1: KET NOI NGAN HANG DE anphuckiemtra.vercel.app ==================== */

async function loadExamIntegrationTab(forceRefresh = false) {
  const statusEl = document.getElementById('ex-conn-status');
  const kpiEl = document.getElementById('ex-overview-kpis');
  const logsEl = document.getElementById('ex-logs-box');
  const tbody = document.getElementById('ex-recent-body');

  if (statusEl) statusEl.innerHTML = '<span class="text-muted">Đang tải cấu hình kết nối...</span>';
  if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Đang tải dữ liệu từ anphuckiemtra...</td></tr>';

  try {
    const [cfgRes, ovRes] = await Promise.all([
      callAPI('getExamIntegrationConfig', {}, 'GET'),
      callAPI('getAdminOnlineExamOverview', { refresh: forceRefresh ? '1' : '0' }, 'GET')
    ]);

    const cfg = cfgRes?.data || {};
    const ov = ovRes?.data || {};

    const urlInp = document.getElementById('ex-portal-url');
    if (urlInp && !urlInp.value) urlInp.value = cfg.portal_url || 'https://anphuckiemtra.vercel.app';

    if (statusEl) {
      statusEl.innerHTML = cfg.configured
        ? `<span class="badge badge-success">Đã gắn khóa kết nối (${escapeHtml(cfg.key_masked || '******')})</span>`
        : '<span class="badge badge-warning">Chưa cấu hình INTEGRATION_API_KEY</span> <span class="text-xs text-muted">Hãy nhập cùng khóa đã cài trên Vercel anphuckiemtra rồi bấm Lưu.</span>';
    }

    if (logsEl) {
      const logs = Array.isArray(cfg.recent_logs) ? cfg.recent_logs : [];
      logsEl.innerHTML = !logs.length
        ? '<div class="text-xs text-muted">Chưa có nhật ký đồng bộ.</div>'
        : logs.slice(0, 12).map(l => `
          <div class="text-xs py-1 border-b">
            <strong>${escapeHtml(l.timestamp)}</strong> • <span class="${l.status === 'ERROR' ? 'text-danger' : 'text-success'}">${escapeHtml(l.status)}</span> • ${escapeHtml(l.action)} ${l.detail ? `— ${escapeHtml(l.detail)}` : ''}
          </div>`).join('');
    }

    const sum = ov.summary || {};
    if (kpiEl) {
      kpiEl.innerHTML = ov.configured
        ? `<span>Đề công bố: <strong>${sum.publishedExams ?? 0}</strong></span>
           <span>Bài đang giao: <strong>${sum.activeAssignments ?? 0}</strong></span>
           <span>HS đã liên kết: <strong>${sum.linkedStudents ?? 0}</strong></span>
           <span>Lượt đã nộp: <strong>${sum.submittedAttempts ?? 0}</strong></span>`
        : '<span class="text-xs text-muted">Nhập khóa kết nối để xem thống kê trực tuyến từ anphuckiemtra.vercel.app.</span>';
    }

    if (tbody) {
      const items = Array.isArray(ov.items) ? ov.items : [];
      if (!ov.configured) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Chưa gắn khóa INTEGRATION_API_KEY.</td></tr>';
      } else if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Chưa có bài làm nào được công bố điểm trên anphuckiemtra.</td></tr>';
      } else {
        tbody.innerHTML = items.map((it, idx) => `
          <tr>
            <td><strong>${idx + 1}</strong></td>
            <td><strong>${escapeHtml(it.studentName || it.studentCode)}</strong></td>
            <td><span class="badge badge-primary">${escapeHtml(it.className || '—')}</span></td>
            <td>${escapeHtml(it.examTitle || it.examCode)}</td>
            <td>Lần ${Number(it.attemptNumber || 1)}</td>
            <td><strong class="${Number(it.scaled10) >= 8 ? 'text-success' : Number(it.scaled10) <= 5 ? 'text-danger' : ''}">${escapeHtml(it.scaled10)}</strong></td>
            <td class="text-xs text-muted">${escapeHtml(it.submittedAt ? new Date(it.submittedAt).toLocaleString('vi-VN') : '—')}</td>
          </tr>`).join('');
      }
    }
  } catch (err) {
    if (statusEl) statusEl.innerHTML = `<span class="text-danger">${escapeHtml(err.message)}</span>`;
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function saveExamIntegrationSettings() {
  const portalUrl = String(document.getElementById('ex-portal-url')?.value || 'https://anphuckiemtra.vercel.app').trim();
  const apiKey = String(document.getElementById('ex-api-key')?.value || '').trim();
  loading(true);
  try {
    await callAPI('saveExamIntegrationConfig', { portal_url: portalUrl, api_key: apiKey }, 'POST');
    if (document.getElementById('ex-api-key')) document.getElementById('ex-api-key').value = '';
    showToast('Đã lưu cấu hình kết nối Ngân hàng đề anphuckiemtra!');
    await loadExamIntegrationTab(true);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function testExamIntegration() {
  loading(true);
  try {
    const res = await callAPI('testExamIntegrationConnection', {}, 'GET');
    const d = res?.data || {};
    showToast(`Kết nối thành công! Đề công bố: ${d.publishedExamsCount ?? 0}, Đã giao: ${d.activeAssignmentsCount ?? 0}, HS liên kết: ${d.linkedStudentsCount ?? 0}`);
    await loadExamIntegrationTab(true);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function syncAllStudentsToExamBank() {
  if (!confirm('Đồng bộ danh sách học sinh đang học (kèm mã nội bộ & 4 số cuối SĐT làm PIN) sang hệ thống anphuckiemtra.vercel.app? Lịch sử bài làm cũ được giữ nguyên.')) return;
  loading(true);
  try {
    const res = await callAPI('syncStudentsToExamPortal', {}, 'POST');
    const d = res?.data || {};
    showToast(`Đã đồng bộ ${d.synced ?? 0} học sinh (Mới: ${d.created ?? 0}, Cập nhật: ${d.updated ?? 0}).`);
    await loadExamIntegrationTab(true);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function refreshExamScoreCache() {
  loading(true);
  try {
    await callAPI('clearExamIntegrationCache', {}, 'POST');
    showToast('Đã làm mới bộ nhớ đệm kết quả kiểm tra!');
    await loadExamIntegrationTab(true);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function runPromoteSchoolYear() {
  showToast('Tính năng chuyển năm học tự động hiện đang được khóa an toàn để tránh cập nhật nhầm dữ liệu. Vui lòng xuất sao lưu Sheet trước khi xử lý.', 'warning');
}

async function changeAdminPasswordAction() {
  const curPw = document.getElementById('st-old-pw')?.value || '';
  const newPw = document.getElementById('st-new-pw')?.value || '';
  if (!curPw || newPw.length < 10) {
    showToast('Nhập mật khẩu cũ và mật khẩu mới (tối thiểu 10 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt).', 'warning');
    return;
  }
  loading(true);
  try {
    await callAPI('changeAdminPassword', { current_password: curPw, new_password: newPw }, 'POST');
    document.getElementById('st-old-pw').value = '';
    document.getElementById('st-new-pw').value = '';
    showToast('Đổi mật khẩu quản trị thành công! Vui lòng đăng nhập lại.');
    logoutAdmin(true);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function loadSecurityLogs() {
  const el = document.getElementById('security-logs-box');
  if (!el) return;
  try {
    const res = await callAPI('getSecurityLogs', { limit: 20 }, 'GET');
    const items = Array.isArray(res?.data) ? res.data : [];
    if (!items.length) {
      el.innerHTML = '<div class="text-xs text-muted">Chưa có nhật ký bảo mật.</div>';
      return;
    }
    el.innerHTML = items.slice(0, 15).map(l => `
      <div class="text-xs py-1 border-b">
        <strong>${escapeHtml(l.timestamp || l.created_at || '')}</strong> • ${escapeHtml(l.event || l.action || '')} ${l.detail ? `(${escapeHtml(l.detail)})` : ''}
      </div>`).join('');
  } catch (_e) {
    el.innerHTML = '<div class="text-xs text-muted">Không tải được nhật ký bảo mật.</div>';
  }
}
