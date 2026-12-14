// ============================================================================
// AN PHUC EDUCATION V5.3 - CỔNG PHỤ HUYNH ĐỘC LẬP & THƯ VIỆN TÀI LIỆU DRIVE
// Không chứa nút nộp bài thay con hoặc công cụ quản trị giáo viên.
// Menu 9 mục:
//   1. overview (Tổng quan của con)     2. results (Kết quả học tập)
//   3. online (Bài kiểm tra trực tuyến) 4. attendance (Điểm danh - Chuyên cần)
//   5. tuition (Học phí)                6. schedule (Thời khóa biểu)
//   7. documents (Thư viện tài liệu)    8. notices (Thông báo)
//   9. contact (Liên hệ trung tâm)
// ============================================================================

const PARENT_SESSION_KEY = 'ap_parent_session_v53';
const PUBLIC_BOOTSTRAP_KEY = 'ap_public_bootstrap_v50';
const PUBLIC_BOOTSTRAP_TTL = 5 * 60 * 1000;

let PUBLIC_BOOTSTRAP = null;
let PUBLIC_BOOTSTRAP_PROMISE = null;
let PARENT_SESSION_DATA = null;
let PARENT_ACTIVE_TAB = 'overview';
let PARENT_CLASS_STUDENTS = [];
let PUBLIC_DOCS_CACHE = null;
let PUBLIC_DOCS_STATE = { grade: '', category: '', term: '' };

function getSavedParentSession_() {
  try {
    const raw = localStorage.getItem(PARENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.portal_token ? parsed : null;
  } catch (_e) {
    return null;
  }
}

function saveParentSession_(token, meta) {
  if (!token) return;
  try {
    localStorage.setItem(PARENT_SESSION_KEY, JSON.stringify({
      portal_token: String(token),
      name: String((meta && meta.name) || ''),
      class_info: String((meta && meta.class_info) || ''),
      saved_at: Date.now()
    }));
  } catch (_e) {}
}

function clearSavedParentSession_() {
  PARENT_SESSION_DATA = null;
  try { localStorage.removeItem(PARENT_SESSION_KEY); } catch (_e) {}
}

function currentSchoolYearStart() {
  const n = new Date();
  return n.getMonth() + 1 >= 9 ? n.getFullYear() : n.getFullYear() - 1;
}

function normalizeChatText(v) {
  return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/\s+/g, ' ').trim().toLowerCase();
}

async function loadPublicBootstrap_(force = false) {
  if (!force && PUBLIC_BOOTSTRAP) return PUBLIC_BOOTSTRAP;
  if (!force && PUBLIC_BOOTSTRAP_PROMISE) return PUBLIC_BOOTSTRAP_PROMISE;
  if (!force) {
    try {
      const warm = JSON.parse(sessionStorage.getItem(PUBLIC_BOOTSTRAP_KEY) || 'null');
      if (warm && Date.now() - Number(warm.saved_at || 0) < PUBLIC_BOOTSTRAP_TTL && warm.data) {
        PUBLIC_BOOTSTRAP = warm.data;
        return PUBLIC_BOOTSTRAP;
      }
    } catch (_e) {}
  }
  PUBLIC_BOOTSTRAP_PROMISE = (async () => {
    const r = await callAPI('getPublicBootstrap', {}, 'GET');
    PUBLIC_BOOTSTRAP = r.data || {};
    try { sessionStorage.setItem(PUBLIC_BOOTSTRAP_KEY, JSON.stringify({ saved_at: Date.now(), data: PUBLIC_BOOTSTRAP })); } catch (_e) {}
    return PUBLIC_BOOTSTRAP;
  })();
  try { return await PUBLIC_BOOTSTRAP_PROMISE; } finally { PUBLIC_BOOTSTRAP_PROMISE = null; }
}

async function initParentPortal() {
  const saved = getSavedParentSession_();
  if (PARENT_SESSION_DATA && PARENT_SESSION_DATA.portal_token) {
    renderParentShellAuthenticated_(PARENT_ACTIVE_TAB);
    return;
  }

  if (saved && saved.portal_token) {
    const loginView = document.getElementById('parent-login-view');
    const authView = document.getElementById('parent-dashboard-view');
    if (authView) authView.style.display = 'none';
    if (loginView) {
      loginView.style.display = 'block';
      loginView.innerHTML = `
        <div class="portal-auth-card parent">
          <div class="portal-empty-state">
            <i class="bi bi-shield-check" style="color:#047857;"></i>
            <b>Đang khôi phục phiên Phụ huynh cho em ${escapeHtml(saved.name || 'học sinh')} (${escapeHtml(saved.class_info || '')})...</b>
            <div class="mini-note" style="margin-top:6px;">Đang đồng bộ chuyên cần, học phí và kết quả kiểm tra mới nhất.</div>
          </div>
        </div>`;
    }
    try {
      const r = await callAPI('publicRestoreFamilySession', {
        portal_token: saved.portal_token,
        mode: 'parent',
        school_year_start: currentSchoolYearStart()
      }, 'POST');
      const d = r?.data || {};
      const pData = d.parent_data || d;
      if (d.portal_token) saveParentSession_(d.portal_token, pData);
      PARENT_SESSION_DATA = Object.assign({}, pData, { portal_token: d.portal_token || pData.portal_token });
      renderParentShellAuthenticated_(PARENT_ACTIVE_TAB || 'overview');
      return;
    } catch (_e) {
      clearSavedParentSession_();
    }
  }

  await renderParentLoginScreen_();
}

async function renderParentLoginScreen_() {
  const loginView = document.getElementById('parent-login-view');
  const authView = document.getElementById('parent-dashboard-view');
  if (authView) authView.style.display = 'none';
  if (!loginView) return;
  loginView.style.display = 'block';

  loginView.innerHTML = `
    <div class="portal-auth-card parent">
      <div class="portal-auth-head">
        <div class="portal-auth-icon parent"><i class="bi bi-people-fill"></i></div>
        <div>
          <h2>Đăng nhập Tra cứu Phụ huynh</h2>
          <p class="mini-note">Chọn lớp → Chọn họ tên học sinh → Nhập <b>4 số cuối SĐT phụ huynh</b></p>
        </div>
      </div>

      <form onsubmit="submitParentLogin(event)" class="portal-auth-form">
        <div class="row" style="margin:0;">
          <label for="par-class-select">1. Chọn Lớp *</label>
          <select id="par-class-select" onchange="onParentClassChange()" required>
            <option value="">Đang tải danh sách lớp...</option>
          </select>
        </div>
        <div class="row" style="margin:0;">
          <label for="par-student-name-input">2. Chọn / Nhập tên học sinh (tiếng Việt có dấu hoặc không dấu) *</label>
          <input id="par-student-name-input" type="text" autocomplete="off" placeholder="Đang tải danh sách lớp..." oninput="onParentStudentNameInput()" onfocus="onParentStudentNameInput(true)">
          <input type="hidden" id="par-student-id-selected">
          <div id="par-student-picked-hint" class="mini-note" style="margin-top:4px;color:#047857;font-weight:700;display:none;"></div>
          <div id="par-student-suggestions" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;max-height:175px;overflow-y:auto;"></div>
        </div>
        <div class="row" style="margin:0;">
          <label for="par-pin-input">3. Mã xác thực (4 số cuối SĐT phụ huynh) *</label>
          <input id="par-pin-input" type="password" inputmode="numeric" maxlength="10" autocomplete="current-password" placeholder="Nhập 4 số cuối số điện thoại phụ huynh" required>
        </div>
        <label class="inline-check" style="margin:2px 0;">
          <input type="checkbox" id="par-remember-cb" checked style="width:16px;height:16px;">
          <span>Lưu đăng nhập trên thiết bị này</span>
        </label>
        <div id="par-login-error" class="login-inline-error"></div>
        <button type="submit" id="par-login-btn" class="btn btn-success" style="width:100%;justify-content:center;">
          <i class="bi bi-box-arrow-in-right"></i> Truy cập Phụ huynh
        </button>
      </form>

      <div class="portal-auth-help">
        <div>Chưa cập nhật SĐT phụ huynh? Liên hệ Thầy Hải: <b>0972.466.347</b></div>
        <div class="portal-auth-contact-btns">
          <button type="button" class="btn btn-xs btn-outline" onclick="openParentPublicTab('documents')"><i class="bi bi-folder2-open"></i> Thư viện Tài liệu</button>
          <button type="button" class="btn btn-xs btn-outline" onclick="openParentPublicTab('schedule')"><i class="bi bi-calendar3"></i> Thời khóa biểu</button>
          <button type="button" class="btn btn-xs btn-outline" onclick="openParentPublicTab('contact')"><i class="bi bi-pencil-square"></i> Đăng ký học</button>
          <button type="button" class="btn btn-xs btn-outline" onclick="navigateToPortal('/')"><i class="bi bi-house"></i> Trang chủ</button>
        </div>
      </div>
    </div>`;

  try {
    const res = await callAPI('publicListClassesAndStudents', {}, 'GET');
    const classes = Array.isArray(res?.data?.classes) ? res.data.classes : [];
    const clsEl = document.getElementById('par-class-select');
    if (!clsEl) return;
    if (!classes.length) {
      clsEl.innerHTML = '<option value="">Chưa có lớp nào trong hệ thống</option>';
      return;
    }
    clsEl.innerHTML = '<option value="">-- Chọn lớp của con --</option>' + classes.map(c =>
      `<option value="${escapeHtml(c.code)}">${escapeHtml(c.label || ('Lớp ' + c.code))}</option>`
    ).join('');
    const firstNonEmpty = classes.find(c => Number(c.count || 0) > 0) || classes[0];
    if (firstNonEmpty) {
      clsEl.value = firstNonEmpty.code;
      await onParentClassChange();
    }
  } catch (err) {
    const clsEl = document.getElementById('par-class-select');
    if (clsEl) clsEl.innerHTML = `<option value="">Lỗi tải lớp: ${escapeHtml(err.message || '')}</option>`;
  }
}

async function onParentClassChange() {
  const cls = document.getElementById('par-class-select')?.value || '';
  const nameEl = document.getElementById('par-student-name-input');
  const idEl = document.getElementById('par-student-id-selected');
  const hintEl = document.getElementById('par-student-picked-hint');
  const sugEl = document.getElementById('par-student-suggestions');

  PARENT_CLASS_STUDENTS = [];
  if (idEl) idEl.value = '';
  if (nameEl) { nameEl.value = ''; nameEl.disabled = !cls; }
  if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  if (sugEl) sugEl.innerHTML = '';

  if (!cls) return;
  if (nameEl) nameEl.placeholder = 'Đang tải danh sách lớp...';
  try {
    const res = await callAPI('publicListClassesAndStudents', { class_code: cls }, 'GET');
    PARENT_CLASS_STUDENTS = Array.isArray(res?.data?.students) ? res.data.students : [];
    if (nameEl) {
      nameEl.placeholder = PARENT_CLASS_STUDENTS.length
        ? 'Gõ tên (có dấu/không dấu) hoặc bấm chọn tên bên dưới...'
        : `Lớp ${cls} chưa có học sinh`;
    }
    onParentStudentNameInput(true);
  } catch (err) {
    if (nameEl) nameEl.placeholder = `Lỗi tải lớp: ${err.message || ''}`;
  }
}

function findMatchingParentStudents_(rawQuery) {
  const q = normalizeChatText(rawQuery);
  if (!q) return PARENT_CLASS_STUDENTS.slice();
  const compactQ = q.replace(/\s+/g, '');
  const qTokens = q.split(' ').filter(Boolean);
  const scored = [];
  for (const s of PARENT_CLASS_STUDENTS) {
    const full = normalizeChatText(s.name || '');
    if (!full) continue;
    let score = -1;
    if (full === q) score = 1000;
    else if (full.endsWith(' ' + q)) score = 900;
    else if (full.startsWith(q)) score = 860;
    else if (full.includes(q)) score = 820;
    else if (compactQ.length >= 2 && full.replace(/\s+/g, '').includes(compactQ)) score = 780;
    else {
      const fullTokens = full.split(' ').filter(Boolean);
      if (qTokens.length && qTokens.every(t => fullTokens.some(p => p === t || p.startsWith(t) || p.includes(t)))) score = 750;
    }
    if (score >= 0) scored.push({ student: s, score });
  }
  scored.sort((a, b) => (b.score - a.score) || compareVietnameseName(a.student, b.student));
  return scored.map(x => x.student);
}

function pickParentCandidate_(studentId, name) {
  const idEl = document.getElementById('par-student-id-selected');
  const nameEl = document.getElementById('par-student-name-input');
  const hintEl = document.getElementById('par-student-picked-hint');
  const sugEl = document.getElementById('par-student-suggestions');
  if (idEl) idEl.value = studentId || '';
  if (nameEl) nameEl.value = name || '';
  if (hintEl) { hintEl.textContent = `✓ Đã chọn: ${name}`; hintEl.style.display = 'block'; }
  if (sugEl) sugEl.innerHTML = '';
  document.getElementById('par-pin-input')?.focus();
}

function onParentStudentNameInput(showAllWhenEmpty = false) {
  const val = document.getElementById('par-student-name-input')?.value || '';
  const idEl = document.getElementById('par-student-id-selected');
  const hintEl = document.getElementById('par-student-picked-hint');
  const sugEl = document.getElementById('par-student-suggestions');
  if (!showAllWhenEmpty || !idEl?.value) {
    if (idEl) idEl.value = '';
    if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  }
  if (!sugEl) return;

  const q = normalizeChatText(val);
  if (!q && !showAllWhenEmpty) { sugEl.innerHTML = ''; return; }
  const matches = findMatchingParentStudents_(val);
  if (!matches.length) {
    sugEl.innerHTML = '<span class="text-xs text-muted">Không thấy tên khớp trong lớp này.</span>';
    return;
  }
  if (q) {
    const exactFull = matches.filter(m => normalizeChatText(m.name) === q);
    if (matches.length === 1 || exactFull.length === 1) {
      const target = exactFull.length === 1 ? exactFull[0] : matches[0];
      if (idEl) idEl.value = target.student_id;
      if (hintEl) { hintEl.textContent = `✓ Khớp: ${target.name}`; hintEl.style.display = 'block'; }
    }
  }
  const listToRender = q ? matches.slice(0, 12) : matches;
  sugEl.innerHTML = listToRender.map(m =>
    `<button type="button" class="btn btn-xs btn-outline" onclick="pickParentCandidate_('${escapeJsSingle(m.student_id)}','${escapeJsSingle(m.name)}')">${escapeHtml(m.name)}</button>`
  ).join('');
}

async function submitParentLogin(event) {
  if (event) event.preventDefault();
  let studentId = document.getElementById('par-student-id-selected')?.value || '';
  const typedName = String(document.getElementById('par-student-name-input')?.value || '').trim();
  const pin = String(document.getElementById('par-pin-input')?.value || '').trim();
  const remember = Boolean(document.getElementById('par-remember-cb')?.checked);
  const errEl = document.getElementById('par-login-error');
  const btn = document.getElementById('par-login-btn');

  if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
  if (!studentId) {
    const matches = findMatchingParentStudents_(typedName);
    const q = normalizeChatText(typedName);
    const exactFull = matches.filter(m => normalizeChatText(m.name) === q);
    if (matches.length === 1) studentId = matches[0].student_id;
    else if (exactFull.length === 1) studentId = exactFull[0].student_id;
    else if (matches.length > 1) {
      if (errEl) { errEl.textContent = 'Có nhiều học sinh trùng tên trong lớp, vui lòng bấm chọn đúng tên ở trên.'; errEl.style.display = 'block'; }
      return;
    } else {
      if (errEl) { errEl.textContent = 'Không tìm thấy học sinh khớp trong lớp này.'; errEl.style.display = 'block'; }
      return;
    }
  }
  if (!pin) {
    if (errEl) { errEl.textContent = 'Vui lòng nhập 4 số cuối SĐT phụ huynh.'; errEl.style.display = 'block'; }
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const r = await callAPI('publicVerifyStudentPhone', {
      student_id: studentId,
      parent_phone: pin,
      school_year_start: currentSchoolYearStart()
    }, 'POST');
    const d = r?.data || {};
    if (remember && d.portal_token) saveParentSession_(d.portal_token, d);
    else if (!remember) clearSavedParentSession_();
    PARENT_SESSION_DATA = d;
    renderParentShellAuthenticated_('overview');
  } catch (e) {
    if (errEl) { errEl.textContent = e?.message || 'Xác thực phụ huynh không thành công.'; errEl.style.display = 'block'; }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function switchParentChild_(switchToken) {
  if (!switchToken) return;
  loading(true);
  try {
    const r = await callAPI('publicSwitchParentChild', {
      switch_token: switchToken,
      school_year_start: currentSchoolYearStart()
    }, 'POST');
    const d = r?.data || {};
    const pData = d.parent_data || {};
    const nextToken = d.portal_token || pData.portal_token || '';
    if (nextToken) saveParentSession_(nextToken, pData);
    PARENT_SESSION_DATA = Object.assign({}, pData, { portal_token: nextToken });
    EXAM_TREE_UI_STATE.parent.treeData = null;
    renderParentShellAuthenticated_(PARENT_ACTIVE_TAB || 'overview');
    showToast(`Đã chuyển sang hồ sơ của em ${pData.name || ''}`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function logoutParentPortal() {
  clearSavedParentSession_();
  EXAM_TREE_UI_STATE.parent.treeData = null;
  EXAM_TREE_UI_STATE.parent.portalToken = '';
  navigateToPortal('/');
}

function openParentPublicTab(tabId) {
  const loginView = document.getElementById('parent-login-view');
  const authView = document.getElementById('parent-dashboard-view');
  if (PARENT_SESSION_DATA && PARENT_SESSION_DATA.portal_token) {
    selectParentMenuTab(tabId);
    return;
  }
  if (loginView) loginView.style.display = 'none';
  if (authView) authView.style.display = 'block';
  selectParentMenuTab(tabId);
}

function renderParentShellAuthenticated_(tabId) {
  const loginView = document.getElementById('parent-login-view');
  const authView = document.getElementById('parent-dashboard-view');
  if (loginView) loginView.style.display = 'none';
  if (authView) authView.style.display = 'block';

  const s = PARENT_SESSION_DATA || {};
  const accEl = document.getElementById('par-header-account');
  if (accEl) accEl.textContent = `${s.name || 'Phụ huynh'} (${s.class_info || ''})`;

  // Render Multi-child switcher if >= 2 children
  const switcher = document.getElementById('par-child-switcher');
  if (switcher) {
    const kids = Array.isArray(s.linked_children) ? s.linked_children : [];
    if (kids.length >= 2) {
      switcher.style.display = 'flex';
      switcher.innerHTML = `<span class="mini-note fw-700" style="margin-right:4px;">Hồ sơ các con:</span>` + kids.map(k =>
        `<button type="button" class="ap-chip ${k.is_current ? 'active' : ''}" onclick="${k.is_current ? '' : `switchParentChild_('${escapeJsSingle(k.switch_token)}')`}">${escapeHtml(k.name)} (${escapeHtml(k.exam_class_code || k.class_info)})</button>`
      ).join('');
    } else {
      switcher.style.display = 'none';
      switcher.innerHTML = '';
    }
  }

  selectParentMenuTab(tabId || PARENT_ACTIVE_TAB || 'overview');
}

function toggleParentMoreMenu_(forceClose = false) {
  const sheet = document.getElementById('par-mobile-more-sheet');
  if (!sheet) return;
  if (forceClose) { sheet.style.display = 'none'; return; }
  sheet.style.display = sheet.style.display === 'flex' ? 'none' : 'flex';
}

function selectParentMenuTab(tabId) {
  PARENT_ACTIVE_TAB = tabId || 'overview';
  toggleParentMoreMenu_(true);

  document.querySelectorAll('[data-par-tab]').forEach(el => {
    el.classList.toggle('active', el.dataset.parTab === PARENT_ACTIVE_TAB);
  });

  const ws = document.getElementById('parent-workspace-body');
  if (!ws) return;
  const s = PARENT_SESSION_DATA || {};
  const isAuthed = Boolean(s && s.portal_token);
  const tree = s.exam_tree || {};
  const token = s.portal_token || '';

  if (!isAuthed && !['documents', 'schedule', 'contact'].includes(PARENT_ACTIVE_TAB)) {
    renderParentLoginScreen_();
    return;
  }

  if (PARENT_ACTIVE_TAB === 'overview') {
    const att = s.attendance || {};
    const tPaid = Array.isArray(s.tuition?.paid) ? s.tuition.paid : [];
    const tUnpaid = Array.isArray(s.tuition?.unpaid) ? s.tuition.unpaid : [];
    const tuitionStatusText = s.fee_exempt
      ? 'Miễn học phí'
      : tUnpaid.length > 0
      ? `Chưa đóng ${tUnpaid.length} tháng (${Number(s.tuition?.unpaid_total || 0).toLocaleString('vi-VN')}đ)`
      : `Đã đóng đủ (${tPaid.length} tháng)`;

    ws.innerHTML = `
      <div class="par-overview-banner">
        <div>
          <h3>${escapeHtml(s.name || 'Học sinh')} ${s.fee_exempt ? '<span class="badge badge-muted">Miễn học phí</span>' : ''} ${isStudentPaused(s) ? '<span class="badge badge-warn">Nghỉ tạm thời</span>' : ''}</h3>
          <div class="mini-note">Lớp <b>${escapeHtml(s.class_info || '')}</b> · Khối ${escapeHtml(s.grade || '')} · Năm học ${escapeHtml(s.school_year || '')} · Điểm TB lớp (Score Studio): <b>${s.score_summary?.average !== null && s.score_summary?.average !== undefined ? escapeHtml(String(s.score_summary.average)) : '--'}</b></div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button type="button" class="btn btn-sm btn-outline" onclick="refreshParentPortalData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="clearSavedParentSession_();renderParentLoginScreen_();"><i class="bi bi-arrow-left-right"></i> Đổi tra cứu</button>
        </div>
      </div>

      <div class="student-report-section" style="margin-top:12px;">
        <div class="student-section-title"><i class="bi bi-journal-check"></i> KẾT QUẢ HỌC TẬP &amp; BÀI CẦN LÀM (anphuckiemtra)</div>
        ${buildExamDashboardCardsHtml_(tree)}
        ${buildRecommendedExamsHtml_(tree, 'parent', token)}
      </div>

      <div class="ap-kpi-grid-3" style="margin-top:14px;">
        <div class="student-mini-stat blue" style="cursor:pointer;" onclick="selectParentMenuTab('attendance')"><span>Chuyên cần</span><strong>${Number(att.total_absent || 0)} vắng / ${Number(att.total_sessions || 0)} buổi</strong></div>
        <div class="student-mini-stat ${tUnpaid.length > 0 && !s.fee_exempt ? 'warn' : 'violet'}" style="cursor:pointer;" onclick="selectParentMenuTab('tuition')"><span>Tình trạng học phí</span><strong>${escapeHtml(tuitionStatusText)}</strong></div>
        <div class="student-mini-stat violet" style="cursor:pointer;" onclick="selectParentMenuTab('documents')"><span>Thư viện tài liệu</span><strong>Xem tài liệu khối ${escapeHtml(s.grade || '')} →</strong></div>
      </div>`;
    EXAM_TREE_UI_STATE.parent.treeData = tree;
    EXAM_TREE_UI_STATE.parent.portalToken = token;
    return;
  }

  if (PARENT_ACTIVE_TAB === 'results') {
    const scores = Array.isArray(s.scores) ? s.scores : [];
    const scoreRows = scores.length
      ? scores.slice(0, 20).map(x => {
          const n = Number(x.score);
          const cls = Number.isFinite(n) ? (n >= 8 ? 'score-high' : n >= 6.5 ? 'score-mid' : 'score-low') : 'score-mid';
          return `<tr><td>${escapeHtml(formatDateVN(x.test_date))}</td><td><b>${escapeHtml(x.test_title || x.test_type_label || 'Bài kiểm tra')}</b><div class="mini-note">${escapeHtml(x.test_type_label || '')}</div></td><td><span class="score-chip ${cls}">${escapeHtml(x.score ?? '--')}</span></td><td>${escapeHtml(x.comment || '--')}</td></tr>`;
        }).join('')
      : '<tr><td colspan="4" style="text-align:center;color:#64748b">Chưa có điểm giáo viên nhập trên Score Studio.</td></tr>';

    const bestList = Array.isArray(tree?.highlights?.bestExams) ? tree.highlights.bestExams : [];
    const weakList = Array.isArray(tree?.highlights?.reviewNeededExams) ? tree.highlights.reviewNeededExams : [];
    const recentList = Array.isArray(tree?.highlights?.recentExams) ? tree.highlights.recentExams : [];

    ws.innerHTML = `
      <div class="portal-subhead">
        <div><h3><i class="bi bi-graph-up-arrow" style="color:#047857;"></i> Kết quả học tập của con</h3><div class="mini-note">Tổng hợp điểm kiểm tra trực tuyến và bảng điểm giáo viên nhập</div></div>
        <button type="button" class="btn btn-sm btn-outline" onclick="refreshParentPortalData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      ${buildExamDashboardCardsHtml_(tree)}
      ${buildAnalyticsAndProgressHtml_(tree, 'parent')}
      <div class="par-highlights-grid">
        <div class="sub-card" style="margin-top:0;">
          <h4><i class="bi bi-clock"></i> Điểm trực tuyến gần đây</h4>
          ${recentList.length ? recentList.map(x => `<div class="tuition-item" style="cursor:pointer;" onclick="openUnifiedExamDetailModal('${escapeJsSingle(x.examId)}','parent')"><span>${escapeHtml(x.title)}</span><b>${formatScoreDisplay_(x.officialScore10)}đ</b></div>`).join('') : '<div class="mini-note">Chưa có bài nộp công bố điểm.</div>'}
        </div>
        <div class="sub-card" style="margin-top:0;">
          <h4><i class="bi bi-star-fill" style="color:#047857;"></i> Bài kết quả tốt (≥ 8,0)</h4>
          ${bestList.length ? bestList.map(x => `<div class="tuition-item" style="cursor:pointer;" onclick="openUnifiedExamDetailModal('${escapeJsSingle(x.examId)}','parent')"><span>${escapeHtml(x.title)}</span><b class="text-success">${formatScoreDisplay_(x.officialScore10)}đ</b></div>`).join('') : '<div class="mini-note">Chưa có bài ≥ 8,0 điểm.</div>'}
        </div>
        <div class="sub-card" style="margin-top:0;">
          <h4><i class="bi bi-exclamation-circle" style="color:#d97706;"></i> Bài cần ôn lại (&lt; 7,0)</h4>
          ${weakList.length ? weakList.map(x => `<div class="tuition-item" style="cursor:pointer;" onclick="openUnifiedExamDetailModal('${escapeJsSingle(x.examId)}','parent')"><span>${escapeHtml(x.title)}</span><b class="text-danger">${formatScoreDisplay_(x.officialScore10)}đ</b></div>`).join('') : '<div class="mini-note">Chưa có bài nào dưới 7,0 điểm.</div>'}
        </div>
      </div>
      <div class="student-report-section" style="margin-top:14px;">
        <div class="student-section-title"><i class="bi bi-award"></i> Bảng điểm giáo viên nhập (Score Studio)</div>
        <div class="table-responsive"><table style="min-width:460px;"><thead><tr><th>Ngày</th><th>Bài kiểm tra</th><th>Điểm</th><th>Nhận xét</th></tr></thead><tbody>${scoreRows}</tbody></table></div>
      </div>`;
    EXAM_TREE_UI_STATE.parent.treeData = tree;
    EXAM_TREE_UI_STATE.parent.portalToken = token;
    return;
  }

  if (PARENT_ACTIVE_TAB === 'online') {
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-diagram-3-fill" style="color:#047857;"></i> Bài kiểm tra trực tuyến của con (Chế độ xem Phụ huynh)</h3>
          <div class="mini-note">Đồng bộ theo thời gian thực với Cổng Học sinh • Nhấn vào từng đề để xem điểm &amp; xếp hạng</div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="refreshParentPortalData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div id="par-tree-workspace"></div>`;
    renderUnifiedExamTreeWorkspace_('par-tree-workspace', tree, {
      mode: 'parent',
      portalToken: token,
      showDashboard: true,
      showRecommendations: true,
      showAnalytics: false
    });
    return;
  }

  if (PARENT_ACTIVE_TAB === 'attendance') {
    const att = s.attendance || {};
    const months = Array.isArray(s.attendance_months) ? s.attendance_months : [];
    ws.innerHTML = `
      <div class="portal-subhead"><h3><i class="bi bi-check2-square" style="color:#047857;"></i> Điểm danh &amp; Chuyên cần</h3></div>
      <div class="ap-kpi-grid-3" style="margin-bottom:14px;">
        <div class="student-mini-stat blue"><span>Tổng số buổi</span><strong>${Number(att.total_sessions || 0)}</strong></div>
        <div class="student-mini-stat violet"><span>Có mặt</span><strong>${Number(att.present || 0)}</strong></div>
        <div class="student-mini-stat warn"><span>Tổng buổi vắng</span><strong>${Number(att.total_absent || 0)} (P: ${Number(att.permitted_absence || 0)}, K: ${Number(att.unexcused_absence || 0)})</strong></div>
      </div>
      <div class="table-responsive">
        <table style="min-width:420px;">
          <thead><tr><th>Tháng</th><th>Tổng buổi</th><th>Vắng (P)</th><th>Vắng (K)</th><th>Tổng vắng</th></tr></thead>
          <tbody>${months.length ? months.map(m => `<tr><td><b>Tháng ${m.month}/${m.year}</b></td><td>${m.total_sessions}</td><td>${m.permitted}</td><td>${m.unexcused}</td><td><b>${m.absent}</b></td></tr>`).join('') : '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có dữ liệu điểm danh năm học này.</td></tr>'}</tbody>
        </table>
      </div>`;
    return;
  }

  if (PARENT_ACTIVE_TAB === 'tuition') {
    const history = Array.isArray(s.tuition?.history) && s.tuition.history.length ? s.tuition.history : (Array.isArray(s.tuition?.paid) ? s.tuition.paid : []);
    const unpaid = Array.isArray(s.tuition?.unpaid) ? s.tuition.unpaid : [];
    const paidHtml = history.length
      ? history.map(x => `<div class="tuition-item"><span><i class="bi bi-check-circle-fill" style="color:#047857;"></i> Tháng ${escapeHtml(x.label || x.key || '')}${x.method ? ` <span class="badge badge-muted">${x.method === 'CK' ? 'CK' : 'TM'}</span>` : ''}</span><span><b>${Number(x.amount || 0).toLocaleString('vi-VN')}đ</b><br><span class="mini-note">${escapeHtml(String(x.paid_at || '').split(' ')[0] || '')}</span></span></div>`).join('')
      : '<div class="mini-note">Chưa có lịch sử đóng học phí.</div>';
    const unpaidHtml = s.fee_exempt
      ? '<div class="mini-note" style="color:#047857;"><i class="bi bi-award-fill"></i> Học sinh thuộc diện Miễn học phí.</div>'
      : unpaid.length
      ? unpaid.map(x => `<div class="tuition-item"><span><span class="badge badge-warn">Chưa đóng</span> ${escapeHtml(x.label || x.key || '')}</span><b>${Number(x.amount || 0).toLocaleString('vi-VN')}đ</b></div>`).join('')
      : '<div class="mini-note" style="color:#047857;"><i class="bi bi-check-circle-fill"></i> Không có tháng chưa đóng.</div>';

    ws.innerHTML = `
      <div class="portal-subhead"><h3><i class="bi bi-wallet2" style="color:#047857;"></i> Học phí &amp; Lịch sử thanh toán</h3></div>
      <div class="tuition-grid">
        <div class="tuition-panel tuition-paid"><h4><i class="bi bi-check-circle-fill"></i> Đã đóng (${history.length})</h4>${paidHtml}</div>
        <div class="tuition-panel tuition-unpaid"><h4><i class="bi bi-bell"></i> Chưa đóng (${unpaid.length})</h4>${unpaidHtml}</div>
      </div>`;
    return;
  }

  if (PARENT_ACTIVE_TAB === 'schedule') {
    const mySched = Array.isArray(s.schedule) ? s.schedule : [];
    const myHtml = mySched.length
      ? mySched.map(x => {
          const sessions = Array.isArray(x.sessions) ? x.sessions : [];
          return `<div class="student-schedule-card"><div class="student-schedule-row"><b>${escapeHtml(x.class_info || s.class_info || 'Lịch học của con')}</b><span>${sessions.length || x.sessions_per_week || 0} buổi/tuần · 1 giờ 30 phút/buổi</span></div>${sessions.map((b, i) => `<div class="student-schedule-row"><span><i class="bi bi-calendar-event"></i> Buổi ${i + 1}: <b>${escapeHtml(b.day || '--')}</b></span><span><i class="bi bi-clock"></i> ${escapeHtml(b.start_time || '--')}${b.end_time ? ' – ' + escapeHtml(b.end_time) : ''}</span></div>`).join('')}<div class="student-schedule-row"><span>GV: ${escapeHtml(x.teacher || '--')}</span><span>Phòng: ${escapeHtml(x.room || '--')}</span></div></div>`;
        }).join('')
      : '';
    ws.innerHTML = `
      <div class="portal-subhead"><h3><i class="bi bi-calendar-week" style="color:#047857;"></i> Thời khóa biểu</h3><button type="button" class="btn btn-sm btn-outline" onclick="loadPublicSchedule('all', true)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button></div>
      ${myHtml ? `<div style="margin-bottom:14px;">${myHtml}</div>` : ''}
      <div class="schedule-grade-pills">
        <button class="active" data-schedule-grade="all" onclick="loadPublicSchedule('all')">Tất cả khối</button>
        ${(KHOI || [6, 7, 8, 9, 10, 11, 12]).map(k => `<button data-schedule-grade="${k}" onclick="loadPublicSchedule('${k}')">Khối ${k}</button>`).join('')}
      </div>
      <div id="public-schedule-results" class="portal-empty-state"><i class="bi bi-hourglass-split"></i>Đang tải thời khóa biểu các lớp...</div>`;
    loadPublicSchedule('all', false);
    return;
  }

  if (PARENT_ACTIVE_TAB === 'documents') {
    showPublicDocumentsPortal(false);
    return;
  }

  if (PARENT_ACTIVE_TAB === 'notices') {
    const unpaid = Array.isArray(s.tuition?.unpaid) ? s.tuition.unpaid : [];
    const rec = Array.isArray(tree?.recommendedExams) ? tree.recommendedExams.filter(x => x.isRequired) : [];
    const att = s.attendance || {};
    const alerts = [];
    if (!s.fee_exempt && unpaid.length > 0) {
      alerts.push({ kind: 'warn', title: `Nhắc học phí (${unpaid.length} tháng chưa đóng)`, desc: `Tổng còn thiếu: ${Number(s.tuition?.unpaid_total || 0).toLocaleString('vi-VN')}đ. Vui lòng xem chi tiết ở mục Học phí.` });
    }
    if (rec.length > 0) {
      alerts.push({ kind: 'info', title: `Có ${rec.length} bài kiểm tra bắt buộc con cần hoàn thành`, desc: rec.map(r => r.title).join(', ') });
    }
    if (Number(att.unexcused_absence || 0) >= 2) {
      alerts.push({ kind: 'danger', title: `Lưu ý chuyên cần: ${att.unexcused_absence} buổi vắng không phép`, desc: 'Quý phụ huynh vui lòng phối hợp nhắc nhở và báo giáo viên khi con nghỉ học.' });
    }
    ws.innerHTML = `
      <div class="portal-subhead"><h3><i class="bi bi-bell-fill" style="color:#d97706;"></i> Thông báo học tập &amp; Trung tâm</h3></div>
      ${alerts.length ? alerts.map(a => `<div class="ap-notice-item ${a.kind}"><b>${escapeHtml(a.title)}</b><div class="mini-note">${escapeHtml(a.desc)}</div></div>`).join('') : '<div class="portal-empty-state"><i class="bi bi-check-circle-fill" style="color:#047857;"></i><b>Hiện chưa có thông báo nhắc nhở nào.</b><div class="mini-note">Con đang theo kịp tiến độ chuyên cần, bài tập và học phí.</div></div>'}`;
    return;
  }

  if (PARENT_ACTIVE_TAB === 'contact') {
    renderParentContactAndRegister_(ws);
  }
}

async function refreshParentPortalData_() {
  const token = PARENT_SESSION_DATA?.portal_token || getSavedParentSession_()?.portal_token;
  if (!token) return initParentPortal();
  loading(true);
  try {
    const r = await callAPI('publicRestoreFamilySession', {
      portal_token: token,
      mode: 'parent',
      school_year_start: currentSchoolYearStart(),
      refresh: '1'
    }, 'POST');
    const d = r?.data || {};
    const pData = d.parent_data || d;
    if (d.portal_token) saveParentSession_(d.portal_token, pData);
    PARENT_SESSION_DATA = Object.assign({}, pData, { portal_token: d.portal_token || token });
    selectParentMenuTab(PARENT_ACTIVE_TAB);
    showToast('Đã đồng bộ dữ liệu Phụ huynh mới nhất!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

// Shared helper used by BOTH Parent & Student Document Library views
function docIconMeta_(mime, fileName) {
  const m = String(mime || '').toLowerCase();
  const n = String(fileName || '').toLowerCase();
  if (m.includes('pdf') || n.endsWith('.pdf')) return { cls: 'pdf', icon: 'bi-file-earmark-pdf-fill', label: 'PDF' };
  if (m.includes('word') || m.includes('document') || n.endsWith('.doc') || n.endsWith('.docx')) return { cls: 'word', icon: 'bi-file-earmark-word-fill', label: 'Word' };
  if (m.includes('sheet') || m.includes('excel') || n.endsWith('.xls') || n.endsWith('.xlsx')) return { cls: 'excel', icon: 'bi-file-earmark-excel-fill', label: 'Excel' };
  if (m.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/.test(n)) return { cls: 'img', icon: 'bi-file-earmark-image-fill', label: 'Ảnh' };
  return { cls: 'other', icon: 'bi-file-earmark-text-fill', label: 'Tài liệu' };
}

function renderFilteredDocumentCardsHtml_(allItems, state) {
  const g = state.grade || '';
  const cat = state.category || '';
  const term = normalizeChatText(state.term || '');
  const filtered = (allItems || []).filter(d => {
    if (g && String(d.grade) !== g && String(d.grade) !== 'Chung') return false;
    if (cat && String(d.category).toLowerCase() !== cat.toLowerCase()) return false;
    if (term) {
      const hay = normalizeChatText([d.title, d.description, d.category, d.file_name].join(' '));
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    return `<div class="portal-empty-state"><i class="bi bi-folder-x"></i><b>Chưa có tài liệu phù hợp</b><div class="mini-note" style="margin-top:6px;">Thử đổi bộ lọc khối hoặc từ khóa khác.</div></div>`;
  }

  return `<div class="mini-note" style="margin-bottom:10px;">Hiển thị <b>${filtered.length}</b> tài liệu đã công bố.</div><div class="doc-grid">` +
    filtered.map(d => {
      const ico = docIconMeta_(d.mime_type, d.file_name);
      const gradeBadge = d.grade === 'Chung' ? 'Dùng chung' : `Toán ${escapeHtml(d.grade)}`;
      return `
        <article class="doc-card ${d.is_pinned ? 'pinned' : ''}">
          <div class="doc-card-head">
            <div class="doc-file-icon ${ico.cls}"><i class="bi ${ico.icon}"></i></div>
            <div style="min-width:0;flex:1;">
              <div class="doc-card-title">${d.is_pinned ? '<i class="bi bi-pin-angle-fill" style="color:#d97706;"></i> ' : ''}${escapeHtml(d.title)}</div>
              <div class="mini-note">${escapeHtml(ico.label)} · ${escapeHtml(formatFileSize(d.file_size))}</div>
            </div>
          </div>
          ${d.description ? `<div class="doc-card-desc">${escapeHtml(d.description)}</div>` : ''}
          <div class="doc-meta-tags">
            <span class="badge badge-info">${gradeBadge}</span>
            <span class="badge badge-muted">${escapeHtml(d.category || 'Tài liệu')}</span>
            ${d.updated_at ? `<span class="badge badge-muted">${escapeHtml(String(d.updated_at).split(' ')[0])}</span>` : ''}
          </div>
          <div class="doc-card-actions">
            <button class="btn btn-primary" type="button" onclick="openDocPreviewModal('${escapeJsSingle(d.title)}','${escapeJsSingle(d.preview_url || d.view_url)}','${escapeJsSingle(d.download_url || d.view_url)}')"><i class="bi bi-eye"></i> Xem trực tiếp</button>
            <a class="btn btn-ghost" href="${safeUrl(d.download_url || d.view_url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-download"></i> Tải về</a>
          </div>
        </article>`;
    }).join('') + '</div>';
}

async function showPublicDocumentsPortal(forceRefresh = false) {
  const ws = document.getElementById('parent-workspace-body');
  if (!ws) return;
  const cats = ['Chuyên đề', 'Đề cương ôn tập', 'Bài giảng', 'Đề tham khảo', 'Hình học', 'Tài liệu khác'];
  ws.innerHTML = `
    <div class="portal-subhead">
      <div><h3><i class="bi bi-folder2-open" style="color:#047857;"></i> Thư viện Tài liệu (Google Drive)</h3><div class="mini-note">Tài liệu trung tâm công bố cho phụ huynh và học sinh.</div></div>
      <button class="btn btn-outline btn-sm" onclick="loadPublicDocuments(true)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
    </div>
    <div class="doc-filter-bar">
      <input id="pub-doc-search" type="search" placeholder="Tìm tên tài liệu, chuyên đề..." value="${escapeHtml(PUBLIC_DOCS_STATE.term)}" oninput="applyPublicDocFilter()">
      <select id="pub-doc-grade" onchange="applyPublicDocFilter()">
        <option value="">Tất cả khối</option>
        ${(KHOI || [6, 7, 8, 9, 10, 11, 12]).map(k => `<option value="${k}" ${PUBLIC_DOCS_STATE.grade === String(k) ? 'selected' : ''}>Toán ${k}</option>`).join('')}
        <option value="Chung" ${PUBLIC_DOCS_STATE.grade === 'Chung' ? 'selected' : ''}>Dùng chung</option>
      </select>
      <select id="pub-doc-cat" onchange="applyPublicDocFilter()">
        <option value="">Tất cả danh mục</option>
        ${cats.map(c => `<option value="${escapeHtml(c)}" ${PUBLIC_DOCS_STATE.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
      </select>
    </div>
    <div id="pub-doc-list"><div class="portal-empty-state"><i class="bi bi-cloud-download"></i>Đang tải danh sách tài liệu công bố...</div></div>`;
  await loadPublicDocuments(forceRefresh);
}

async function loadPublicDocuments(forceRefresh = false) {
  const container = document.getElementById('pub-doc-list');
  try {
    if (forceRefresh || !PUBLIC_DOCS_CACHE) {
      const r = await callAPI('getPublicDocuments', {}, 'GET');
      PUBLIC_DOCS_CACHE = Array.isArray(r.data?.items) ? r.data.items : [];
    }
    applyPublicDocFilter();
  } catch (e) {
    if (container) container.innerHTML = `<div class="portal-empty-state"><i class="bi bi-exclamation-triangle"></i><b>Không tải được thư viện tài liệu</b><div class="mini-note">${escapeHtml(e.message || '')}</div></div>`;
  }
}

function applyPublicDocFilter() {
  PUBLIC_DOCS_STATE.grade = document.getElementById('pub-doc-grade')?.value || '';
  PUBLIC_DOCS_STATE.category = document.getElementById('pub-doc-cat')?.value || '';
  PUBLIC_DOCS_STATE.term = document.getElementById('pub-doc-search')?.value.trim() || '';
  const container = document.getElementById('pub-doc-list');
  if (container) container.innerHTML = renderFilteredDocumentCardsHtml_(PUBLIC_DOCS_CACHE || [], PUBLIC_DOCS_STATE);
}

function openDocPreviewModal(title, previewUrl, downloadUrl) {
  const modal = document.getElementById('modal-doc-preview');
  if (!modal) return;
  document.getElementById('doc-preview-title').textContent = title || 'Xem tài liệu';
  const frame = document.getElementById('doc-preview-iframe');
  frame.src = safeUrl(previewUrl);
  const dl = document.getElementById('doc-preview-download');
  const openTab = document.getElementById('doc-preview-open');
  if (dl) dl.href = safeUrl(downloadUrl || previewUrl);
  if (openTab) openTab.href = safeUrl(previewUrl);
  modal.style.display = 'flex';
}

function closeDocPreviewModal() {
  const modal = document.getElementById('modal-doc-preview');
  const frame = document.getElementById('doc-preview-iframe');
  if (frame) frame.src = 'about:blank';
  if (modal) modal.style.display = 'none';
}

async function loadPublicSchedule(grade = 'all', forceRefresh = false) {
  grade = String(grade || 'all').trim();
  const isAll = grade === 'all' || !(KHOI || []).map(String).includes(grade);
  const activeKey = isAll ? 'all' : grade;
  document.querySelectorAll('[data-schedule-grade]').forEach(b => b.classList.toggle('active', b.dataset.scheduleGrade === activeKey));
  try {
    let boot = await loadPublicBootstrap_(forceRefresh);
    let rows = Array.isArray(boot?.schedules) ? boot.schedules : [];
    if (!isAll) {
      rows = rows.filter(x => String(x.grade) === grade);
      if (!rows.length) {
        const r = await callAPI('getPublicSchedule', { grade }, 'GET');
        rows = Array.isArray(r.data) ? r.data : [];
      }
    }
    const target = document.getElementById('public-schedule-results');
    if (!target) return;
    if (!rows.length) {
      target.className = 'portal-empty-state';
      target.innerHTML = isAll
        ? `<i class="bi bi-calendar-x"></i><b>Hiện chưa có lịch học nào trong Google Sheet.</b>`
        : `<i class="bi bi-calendar-x"></i>Hiện chưa cập nhật thời khóa biểu Khối ${escapeHtml(grade)}.`;
      return;
    }
    target.className = 'schedule-card-grid';
    target.innerHTML = rows.map(x => {
      const sessions = Array.isArray(x.sessions) ? x.sessions : [];
      const open = /đang nhận|dang nhan/i.test(String(x.status || ''));
      return `<article class="schedule-class-card"><div class="schedule-class-head"><b>${escapeHtml(x.class_info || `K${x.grade}-${x.class}`)}</b><span class="badge ${open ? 'badge-success' : 'badge-muted'}">${escapeHtml(x.status || 'Đã cập nhật')}</span></div>${sessions.map((b, i) => `<div class="schedule-line"><i class="bi bi-calendar-event"></i><b>Buổi ${i + 1}:</b> ${escapeHtml(b.day || '--')} · ${escapeHtml(b.start_time || '--')}${b.end_time ? ' – ' + escapeHtml(b.end_time) : ''}</div>`).join('')}<div class="schedule-line"><i class="bi bi-hourglass-split"></i>${sessions.length || x.sessions_per_week || 0} buổi/tuần · 1 giờ 30 phút/buổi</div><div class="schedule-line"><i class="bi bi-person-video3"></i>GV: ${escapeHtml(x.teacher || '--')} · Phòng: ${escapeHtml(x.room || '--')}</div></article>`;
    }).join('');
  } catch (e) {
    const target = document.getElementById('public-schedule-results');
    if (target) { target.className = 'portal-empty-state'; target.innerHTML = escapeHtml(e.message || 'Không tải được lịch học.'); }
  }
}

async function renderParentContactAndRegister_(ws) {
  let boot = {};
  try { boot = await loadPublicBootstrap_(false); } catch (_e) {}
  const phone = boot.center_phone || '0972466347';
  const addr = boot.center_address || '30/11D Phước Tường, Phước Long, Nam Nha Trang';
  const guide = boot.registration_guide_text || 'Quý phụ huynh vui lòng để lại thông tin. Trung tâm sẽ liên hệ tư vấn sớm nhất.';
  ws.innerHTML = `
    <div class="portal-subhead"><h3><i class="bi bi-telephone-fill" style="color:#047857;"></i> Liên hệ Trung tâm Toán An Phúc</h3></div>
    <div class="ap-account-grid">
      <div class="sub-card" style="margin-top:0;">
        <h4>Thông tin liên hệ trực tiếp</h4>
        <div class="ap-contact-lines">
          <div><i class="bi bi-person-badge"></i> Phụ trách: <b>Thầy Lê Quốc Hải</b></div>
          <div><i class="bi bi-telephone-fill"></i> Hotline: <a href="tel:${escapeHtml(phone)}"><b>${escapeHtml(phone)}</b></a></div>
          <div><i class="bi bi-chat-dots-fill"></i> Zalo: <a href="https://zalo.me/${escapeHtml(phone)}" target="_blank" rel="noopener"><b>Nhắn tin Zalo ↗</b></a></div>
          <div><i class="bi bi-geo-alt-fill"></i> Địa chỉ: <span>${escapeHtml(addr)}</span></div>
        </div>
      </div>
      <div class="sub-card" style="margin-top:0;">
        <h4>Đăng ký tư vấn học mới</h4>
        <div class="mini-note" style="margin-bottom:10px;">${escapeHtml(guide)}</div>
        <div class="registration-form-grid">
          <input id="pub-reg-name" type="text" placeholder="Họ tên học sinh (*)">
          <select id="pub-reg-grade"><option value="">-- Khối muốn đăng ký (*) --</option>${(KHOI || [6, 7, 8, 9, 10, 11, 12]).map(k => `<option value="${k}">Khối ${k}</option>`).join('')}</select>
          <input id="pub-reg-phone" type="tel" inputmode="numeric" placeholder="SĐT phụ huynh / Zalo (*)">
          <input id="pub-reg-note" type="text" placeholder="Học lực / Nguyện vọng">
          <input id="pub-reg-website" class="honeypot-field" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn btn-success full" onclick="submitPublicRegistration()"><i class="bi bi-send-check"></i> Gửi đăng ký</button>
        </div>
      </div>
    </div>`;
}

async function submitPublicRegistration() {
  const student_name = document.getElementById('pub-reg-name')?.value.trim() || '';
  const grade = document.getElementById('pub-reg-grade')?.value || '';
  const parent_phone = document.getElementById('pub-reg-phone')?.value.trim() || '';
  const note = document.getElementById('pub-reg-note')?.value.trim() || '';
  const website = document.getElementById('pub-reg-website')?.value || '';
  if (!student_name || !grade || !parent_phone) return showToast('Vui lòng nhập Họ tên, Khối và SĐT phụ huynh.', 'error');
  loading(true);
  try {
    const r = await callAPI('submitRegistration', { student_name, grade, parent_phone, note, website }, 'POST');
    const x = r.data || {};
    const ws = document.getElementById('parent-workspace-body');
    if (ws) {
      ws.innerHTML = `<div class="portal-empty-state"><i class="bi bi-check-circle-fill" style="color:#047857;"></i><b>Đã gửi đăng ký thành công</b><div style="margin-top:6px;">Trung tâm đã nhận hồ sơ của <b>${escapeHtml(student_name)}</b> - Khối ${escapeHtml(grade)}.</div><div class="mini-note" style="margin-top:8px;">Mã đăng ký: ${escapeHtml(x.reg_id || '--')}. Giáo viên sẽ liên hệ qua Zalo/SĐT ${escapeHtml(parent_phone)} sớm nhất.</div></div>`;
    }
    showToast('Đã gửi đăng ký đến Trung tâm.');
  } catch (e) {
    showError(e);
  } finally {
    loading(false);
  }
}
