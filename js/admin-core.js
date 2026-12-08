/**
 * AN PHUC EDUCATION V5.0 - Admin Core Module
 * Auth, Dashboard KPI, Tab Switcher, Students, Attendance, Tuition (+ Day-25 Auto & Unreachable Zalo),
 * Materials & Homework & Schedules, Registrations, Settings (+ V5.0 Setup, Zalo Diagnostics & Queue).
 */

window.TAB_LOADED = {};
window.currentAdminTab = 'hs';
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

async function changeTab(tabId, btnEl) {
  window.currentAdminTab = tabId;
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

  if (tabId === 'hs') {
    await Promise.all([loadDashboardStats(), loadStudentsPage(window.studentPageState.page || 1)]);
  } else if (tabId === 'dd') {
    const dEl = document.getElementById('dd-date');
    if (dEl && !dEl.value) dEl.value = todayLocalISO();
    await loadAttendanceClass();
  } else if (tabId === 'ds') {
    if (typeof loadScoreClass === 'function') await loadScoreClass();
  } else if (tabId === 'hp') {
    await Promise.all([loadTuitionStatus(), loadTuitionAutoStatus()]);
  } else if (tabId === 'lib') {
    if (typeof initAdminDocumentsTab === 'function') await initAdminDocumentsTab();
  } else if (tabId === 'tl') {
    await Promise.all([loadMaterialStatus(), loadHomeworkList(), loadAdminSchedules()]);
  } else if (tabId === 'tk') {
    if (typeof loadReportBundle === 'function') await loadReportBundle();
  } else if (tabId === 'st') {
    const tasks = [loadSettings(), loadRegistrations(), loadZaloQueueStatus(), loadZaloDiagnostics(), loadSecurityLogs()];
    if (typeof loadDocumentLibraryConfig === 'function') tasks.push(loadDocumentLibraryConfig());
    await Promise.all(tasks);
  }
  window.TAB_LOADED[tabId] = true;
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
  const term = document.getElementById('hs-search-term')?.value.trim() || '';
  const tbody = document.getElementById('hs-table-body');
  if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Đang tải danh sách học sinh...</td></tr>';

  try {
    const res = await callAPI('getStudentsPage', {
      page,
      pageSize: window.studentPageState.page_size,
      grade,
      className,
      term
    }, 'GET');
    const d = res?.data || {};
    window.studentPageState = {
      page: d.page || 1,
      page_size: d.pageSize || d.page_size || 40,
      total: d.total || 0,
      total_pages: d.totalPages || d.total_pages || 1,
      items: d.items || []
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
  const items = window.studentPageState.items || [];
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không tìm thấy học sinh phù hợp.</td></tr>';
  } else {
    tbody.innerHTML = items.map(s => {
      const enroll = s.enrollment_date ? formatDateVN(s.enrollment_date) : '—';
      const encoded = encodeURIComponent(JSON.stringify(s));
      const clsLabel = `K${s.grade || ''}-${s.class || ''}`;
      return `
        <tr>
          <td><strong>${escapeHtml(s.student_id)}</strong></td>
          <td>
            <div class="fw-700">${escapeHtml(s.name)}</div>
            <div class="text-xs text-muted">Nhập học: ${escapeHtml(enroll)}</div>
          </td>
          <td><span class="badge badge-primary">${escapeHtml(clsLabel)}</span></td>
          <td>
            <div class="text-sm">${escapeHtml(s.parent_phone || 'Chưa có SĐT')}</div>
            <div class="text-xs text-muted">${s.zalo_name ? `Zalo: ${escapeHtml(s.zalo_name)}` : '—'}</div>
          </td>
          <td>${s.custom_fee ? formatMoneyVN(s.custom_fee) : '<span class="text-xs text-muted">Mặc định</span>'}</td>
          <td class="text-xs text-muted">${escapeHtml(s.note || '—')}</td>
          <td class="text-right">
            <div class="row-actions">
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

function openStudentModal(serializedStudent = null) {
  const modal = document.getElementById('modal-hs');
  if (!modal) return;
  let st = null;
  if (serializedStudent) {
    try { st = typeof serializedStudent === 'string' ? JSON.parse(serializedStudent) : serializedStudent; } catch (_e) { st = null; }
  }
  document.getElementById('modal-hs-title').textContent = st ? `Cập nhật học sinh (${st.student_id})` : 'Thêm học sinh mới';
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
  modal.style.display = 'flex';
}

function closeStudentModal() {
  const modal = document.getElementById('modal-hs');
  if (modal) modal.style.display = 'none';
}

async function saveStudentForm(event) {
  if (event) event.preventDefault();
  const editId = document.getElementById('hs-edit-id').value.trim();
  const payload = {
    id: editId,
    name: document.getElementById('hs-input-name').value.trim(),
    grade: document.getElementById('hs-input-grade').value,
    className: document.getElementById('hs-input-class').value,
    parent_phone: document.getElementById('hs-input-phone').value.trim(),
    zalo_name: document.getElementById('hs-input-zalo').value.trim(),
    custom_fee: document.getElementById('hs-input-fee').value.trim(),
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
  if (!confirm(`Xác nhận xóa vĩnh viễn học sinh ${name} (${studentId}) khỏi danh sách?`)) return;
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
    const items = Array.isArray(res?.data) ? res.data : [];
    window.currentAttendanceRows = items;
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Lớp ${escapeHtml(grade + className)} chưa có học sinh nhập học trước hoặc trong ngày ${escapeHtml(formatDateVN(date))}.</td></tr>`;
      return;
    }
    tbody.innerHTML = items.map((s, idx) => {
      const curStatus = s.status || 'Present';
      return `
        <tr data-sid="${escapeHtml(s.student_id)}">
          <td>${idx + 1}</td>
          <td>
            <div class="fw-700">${escapeHtml(s.name)}</div>
            <div class="text-xs text-muted">${escapeHtml(s.student_id)} • ${escapeHtml(s.parent_phone || s.zalo_name || 'Chưa có liên hệ')}</div>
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

  if (!className && term.length < 2) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Chọn Lớp cụ thể hoặc nhập từ 2 ký tự tìm kiếm để hiển thị danh sách thu học phí.</td></tr>';
    return;
  }

  tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Đang tải bảng học phí...</td></tr>';
  try {
    const res = await callAPI('getPaymentStatus', { month, year, grade, className, term }, 'GET');
    let rows = Array.isArray(res?.data) ? res.data : [];
    if (statusFilter === 'PAID') rows = rows.filter(r => r.is_paid);
    if (statusFilter === 'UNPAID') rows = rows.filter(r => !r.is_paid);
    window.currentTuitionRows = rows;

    const totalNeed = rows.reduce((s, r) => s + Number(r.custom_fee || r.amount || 0), 0);
    const paidSum = rows.filter(r => r.is_paid).reduce((s, r) => s + Number(r.amount || 0), 0);
    const unpaidCount = rows.filter(r => !r.is_paid).length;
    const elSum = document.getElementById('hp-summary-bar');
    if (elSum) {
      elSum.innerHTML = `
        <span>Tổng HS: <strong>${rows.length}</strong></span>
        <span>Chưa đóng: <strong class="text-danger">${unpaidCount}</strong></span>
        <span>Đã thu: <strong class="text-success">${formatMoneyVN(paidSum)}</strong> / ${formatMoneyVN(totalNeed)}</span>`;
    }

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Không có học sinh phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map(r => {
      const paid = !!r.is_paid;
      const amount = Number(r.amount || r.custom_fee || 0);
      const methodBadge = paid
        ? `<span class="badge badge-success">${escapeHtml(r.method === 'TM' ? 'Tiền mặt' : r.method === 'CK' ? 'Chuyển khoản' : r.method || 'Đã thu')}</span>`
        : '<span class="badge badge-danger">Chưa đóng</span>';
      return `
        <tr>
          <td><strong>${escapeHtml(r.student_id)}</strong></td>
          <td>
            <div class="fw-700">${escapeHtml(r.name)}</div>
            <div class="text-xs text-muted">${escapeHtml(r.class_info)} • ${escapeHtml(r.parent_phone || r.zalo_name || 'Chưa có liên hệ')}</div>
          </td>
          <td>${formatMoneyVN(amount)}</td>
          <td>${methodBadge}</td>
          <td class="text-xs text-muted">${escapeHtml(r.paid_at || '—')}</td>
          <td class="text-right">
            <div class="row-actions">
              ${!paid ? `
                <button class="btn btn-sm btn-primary" onclick="markStudentPaid('${escapeJsSingle(r.student_id)}','TM',${amount})">Thu TM</button>
                <button class="btn btn-sm btn-secondary" onclick="markStudentPaid('${escapeJsSingle(r.student_id)}','CK',${amount})">Thu CK</button>
                <button class="btn btn-sm btn-outline" onclick="sendSingleTuitionZalo('${escapeJsSingle(r.student_id)}','PAYMENT_REMINDER',${amount},'')">Nhắc Zalo</button>
              ` : `
                <button class="btn btn-sm btn-outline" onclick="sendSingleTuitionZalo('${escapeJsSingle(r.student_id)}','PAYMENT_RECEIVED',${amount},'${escapeJsSingle(r.method || 'TM')}')">Gửi biên nhận</button>
              `}
            </div>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function markStudentPaid(studentId, method, defaultAmount) {
  const month = document.getElementById('hp-month')?.value;
  const year = document.getElementById('hp-year')?.value;
  const methodLabel = method === 'TM' ? 'Tiền mặt' : 'Chuyển khoản';
  if (!confirm(`Xác nhận thu học phí T${month}/${year} cho mã ${studentId} bằng ${methodLabel} (${formatMoneyVN(defaultAmount)})?`)) return;
  loading(true);
  try {
    await callAPI('markAsPaid', { id: studentId, month, year, method, amount: defaultAmount }, 'POST');
    clearClientApiCache();
    showToast(`Đã ghi nhận thu học phí (${methodLabel}) cho ${studentId}.`);
    await Promise.all([loadTuitionStatus(), loadDashboardStats()]);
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
    showToast(`Đã xếp hàng ${d.queued ?? 0} tin nhắc học phí (Bỏ qua ${d.skipped ?? 0} đã đóng).`);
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
    box.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <span class="badge ${a.enabled ? 'badge-success' : 'badge-warning'}">Nhắc phí tự động ngày ${a.day || 25} (${a.enabled ? 'Đang bật' : 'Chưa bật trigger'})</span>
          <span class="text-sm text-muted ml-2">Chạy gần nhất: <strong>${escapeHtml(lastRunText)}</strong></span>
          ${unreachCount > 0 ? `<span class="badge badge-danger ml-2">${unreachCount} HS lỗi/thiếu Zalo</span>` : ''}
        </div>
        <div class="flex gap-2">
          <button class="btn btn-sm btn-outline" onclick="openUnreachableZaloModal()">DS chưa gửi được Zalo (${unreachCount})</button>
          <button class="btn btn-sm btn-primary" onclick="runTuitionAutoNow()">Chạy nhắc phí ngay</button>
        </div>
      </div>`;
  } catch (_e) {
    box.innerHTML = '<span class="text-sm text-muted">Không tải được trạng thái Module Nhắc phí tự động.</span>';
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
    const items = Array.isArray(d.items) ? d.items : [];
    window.currentUnreachableRows = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-success py-3">Không có học sinh nào bị lỗi hoặc thiếu liên hệ Zalo.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.student_id)}</strong></td>
        <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
        <td>${escapeHtml(r.parent_phone || r.zalo_name || '—')}</td>
        <td class="text-xs text-danger">${escapeHtml(r.reason || r.issue_type || '')}</td>
        <td class="text-right">
          ${r.retryable ? `<button class="btn btn-sm btn-outline" onclick="retryUnreachableZalo('${escapeJsSingle(r.student_id)}')">Thử lại</button>` : '<span class="text-xs text-muted">Cập nhật SĐT</span>'}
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

async function retryUnreachableZalo(studentId) {
  loading(true);
  try {
    await callAPI('retryUnreachableZaloStudent', { student_id: studentId }, 'POST');
    showToast(`Đã đưa ${studentId} vào hàng đợi thử lại Zalo.`);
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
    const items = Array.isArray(res?.data) ? res.data : [];
    window.currentMaterialRows = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Chưa có học sinh phù hợp.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map(r => {
      const batches = [1, 2, 3, 4, 5, 6].map(b => {
        const val = !!r[`batch${b}`];
        return `<td class="text-center"><input type="checkbox" ${val ? 'checked' : ''} onchange="toggleMaterialDot('${escapeJsSingle(r.student_id)}', ${b}, this.checked)"></td>`;
      }).join('');
      return `
        <tr>
          <td><strong>${escapeHtml(r.student_id)}</strong></td>
          <td>${escapeHtml(r.name)}</td>
          <td><span class="badge badge-primary">${escapeHtml(r.class_info)}</span></td>
          ${batches}
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function toggleMaterialDot(studentId, batchNum, checked) {
  try {
    await callAPI('updateMaterialStatus', { id: studentId, batch: batchNum, checked: checked ? 'TRUE' : 'FALSE' }, 'POST');
    showToast(`Đã cập nhật Đợt ${batchNum} cho ${studentId}.`);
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
      container.innerHTML = '<div class="text-sm text-muted">Chưa có lịch học nào.</div>';
      return;
    }
    container.innerHTML = items.map(sc => {
      const sesText = Array.isArray(sc.sessions) && sc.sessions.length
        ? sc.sessions.map(b => `${b.day} (${b.start_time}${b.end_time ? '-' + b.end_time : ''})`).join(' • ')
        : `${sc.days_time || ''} ${sc.start_time || ''}`;
      return `
        <div class="info-item flex justify-between items-center gap-2">
          <div>
            <span class="badge badge-primary">${escapeHtml(sc.class_info || ('K' + sc.grade + '-' + sc.class))}</span>
            <strong class="ml-2">${escapeHtml(sesText)}</strong>
            <div class="text-xs text-muted mt-1">${escapeHtml(sc.room || '')} ${sc.teacher ? `• GV: ${escapeHtml(sc.teacher)}` : ''} • ${escapeHtml(sc.status || '')}</div>
          </div>
          <button class="btn btn-sm btn-danger-ghost" onclick="deleteAdminSchedule('${escapeJsSingle(sc.schedule_id || '')}')">Xóa</button>
        </div>`;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div class="text-sm text-danger">${escapeHtml(err.message)}</div>`;
  }
}

async function saveAdminSchedule() {
  const grade = document.getElementById('sc-khoi')?.value;
  const className = document.getElementById('sc-lop')?.value;
  const day = document.getElementById('sc-thu')?.value.trim();
  const startTime = document.getElementById('sc-gio')?.value.trim();
  const day2 = document.getElementById('sc-thu-2')?.value.trim();
  const startTime2 = document.getElementById('sc-gio-2')?.value.trim();
  const sessions = [];
  if (day && startTime) sessions.push({ day, start_time: startTime });
  if (day2 && startTime2) sessions.push({ day: day2, start_time: startTime2 });
  if (!grade || !className || !sessions.length) {
    showToast('Vui lòng chọn Khối/Lớp và nhập ít nhất Buổi 1 (Thứ + Giờ bắt đầu HH:MM).', 'warning');
    return;
  }
  loading(true);
  try {
    await callAPI('saveSchedule', {
      grade,
      className,
      sessions,
      room: document.getElementById('sc-phong')?.value.trim() || '',
      teacher: document.getElementById('sc-gv')?.value.trim() || ''
    }, 'POST');
    clearClientApiCache();
    showToast('Đã lưu lịch học mới!');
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
    showToast('Đã xóa lịch học.');
    loadAdminSchedules();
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
    if (!d) return;
    const urlEl = document.getElementById('zalo-gateway-url-admin');
    const modeEl = document.getElementById('zalo-auth-mode-admin');
    const infoEl = document.getElementById('zalo-diag-summary');
    if (urlEl && d.gateway_url) urlEl.value = d.gateway_url;
    if (modeEl && d.auth_mode) modeEl.value = d.auth_mode;
    if (infoEl) {
      infoEl.textContent = `${d.message || ''} (Auth: ${d.auth_mode || 'strict'} • Browser: ${d.browser_alive ? 'OK' : 'Off'})`;
    }
  } catch (_e) { /* optional */ }
}

async function saveZaloGatewayConfigAdmin() {
  const gatewayUrl = document.getElementById('zalo-gateway-url-admin')?.value.trim() || '';
  const authMode = document.getElementById('zalo-auth-mode-admin')?.value || 'strict';
  loading(true);
  try {
    await callAPI('saveZaloGatewayConfig', { gateway_url: gatewayUrl, auth_mode: authMode }, 'POST');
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
  if (!confirm('Khởi tạo/kiểm tra cấu trúc Google Sheets & thư mục Drive cho AN PHÚC V5.0? Thao tác an toàn, không ghi đè dữ liệu hiện có.')) return;
  loading(true);
  try {
    const res = await callAPI('setupSystemV50', {}, 'POST');
    const d = res?.data || {};
    showToast(`Khởi tạo V5.0 hoàn tất! Đã kiểm tra ${Array.isArray(d.sheets) ? d.sheets.length : ''} sheets.`);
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
