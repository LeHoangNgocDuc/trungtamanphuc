// ============================================================================
// AN PHUC EDUCATION V5.3 - CỔNG HỌC SINH ĐỘC LẬP
// Quyền riêng tư tuyệt đối: KHÔNG hiển thị học phí, SĐT phụ huynh, quản trị hay dữ liệu HS khác.
// Menu 8 mục:
//   1. home (Trang học tập)          2. bank (Ngân hàng đề Toán)
//   3. todo (Bài cần làm)             4. done (Bài đã hoàn thành)
//   5. results (Kết quả học tập)      6. geometry (Smart Hình Học V3)
//   7. documents (Thư viện tài liệu)  8. account (Tài khoản của em)
// ============================================================================

const STUDENT_SESSION_KEY = 'ap_student_session_v53';
let STUDENT_SESSION_DATA = null;
let STUDENT_ACTIVE_TAB = 'home';
let STUDENT_DOCS_CACHE = null;
let STUDENT_DOCS_STATE = { grade: '', category: '', term: '' };
let STUDENT_CLASS_LIST_CACHE = [];

function getSavedStudentSession_() {
  try {
    const raw = localStorage.getItem(STUDENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.portal_token ? parsed : null;
  } catch (_e) {
    return null;
  }
}

function saveStudentSession_(token, stuMeta) {
  if (!token) return;
  try {
    localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify({
      portal_token: String(token),
      name: String((stuMeta && stuMeta.name) || ''),
      class_info: String((stuMeta && stuMeta.class_info) || ''),
      saved_at: Date.now()
    }));
  } catch (_e) {}
}

function clearSavedStudentSession_() {
  STUDENT_SESSION_DATA = null;
  try { localStorage.removeItem(STUDENT_SESSION_KEY); } catch (_e) {}
}

async function initStudentPortal(initialTab = 'home') {
  STUDENT_ACTIVE_TAB = initialTab || 'home';
  const saved = getSavedStudentSession_();

  if (STUDENT_SESSION_DATA && STUDENT_SESSION_DATA.portal_token) {
    renderStudentShellAuthenticated_(STUDENT_ACTIVE_TAB);
    return;
  }

  if (saved && saved.portal_token) {
    const loginView = document.getElementById('student-login-view');
    const authView = document.getElementById('student-dashboard-view');
    if (loginView) loginView.style.display = 'block';
    if (authView) authView.style.display = 'none';
    if (loginView) {
      loginView.innerHTML = `
        <div class="portal-auth-card student">
          <div class="portal-empty-state">
            <i class="bi bi-shield-check" style="color:#4f46e5;"></i>
            <b>Đang khôi phục phiên học tập của ${escapeHtml(saved.name || 'học sinh')}...</b>
            <div class="mini-note" style="margin-top:6px;">Đang đồng bộ cây đề Toán từ Ngân hàng đề chính thức.</div>
          </div>
        </div>`;
    }
    try {
      const r = await callAPI('publicRestoreFamilySession', {
        portal_token: saved.portal_token,
        mode: 'student'
      }, 'POST');
      const d = r?.data || {};
      if (d.portal_token) saveStudentSession_(d.portal_token, d.student);
      STUDENT_SESSION_DATA = d;
      renderStudentShellAuthenticated_(STUDENT_ACTIVE_TAB);
      return;
    } catch (_e) {
      clearSavedStudentSession_();
    }
  }

  await renderStudentLoginScreen_();
}

async function renderStudentLoginScreen_() {
  const loginView = document.getElementById('student-login-view');
  const authView = document.getElementById('student-dashboard-view');
  if (authView) authView.style.display = 'none';
  if (!loginView) return;
  loginView.style.display = 'block';

  const phone = window.PUBLIC_BOOTSTRAP?.center_phone || '0972466347';
  loginView.innerHTML = `
    <div class="portal-auth-card student">
      <div class="portal-auth-head">
        <div class="portal-auth-icon student"><i class="bi bi-mortarboard-fill"></i></div>
        <div>
          <h2>Đăng nhập Cổng Học sinh</h2>
          <p class="mini-note">Chọn lớp → Chọn tên (có dấu hoặc không dấu) → Nhập <b>4 số cuối SĐT</b></p>
        </div>
      </div>

      <form onsubmit="submitStudentLogin_(event)" class="portal-auth-form">
        <div class="row" style="margin:0;">
          <label for="stu-class-select">1. Chọn lớp của em *</label>
          <select id="stu-class-select" onchange="onStudentClassChange_()" required>
            <option value="">Đang tải danh sách lớp...</option>
          </select>
        </div>
        <div class="row" style="margin:0;">
          <label for="stu-name-input">2. Chọn / Nhập tên học sinh (tiếng Việt có dấu hoặc không dấu) *</label>
          <input id="stu-name-input" type="text" autocomplete="off" placeholder="Đang tải danh sách lớp..." oninput="onStudentNameInput_()" onfocus="onStudentNameInput_(true)">
          <input type="hidden" id="stu-id-selected">
          <div id="stu-picked-hint" class="mini-note" style="margin-top:4px;color:#047857;font-weight:700;display:none;"></div>
          <div id="stu-name-suggestions" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;max-height:175px;overflow-y:auto;"></div>
        </div>
        <div class="row" style="margin:0;">
          <label for="stu-pin-input">3. Mật khẩu (4 số cuối SĐT phụ huynh) *</label>
          <input id="stu-pin-input" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Nhập 4 số cuối số điện thoại phụ huynh" required>
        </div>
        <label class="inline-check" style="margin:2px 0;">
          <input type="checkbox" id="stu-login-remember" checked style="width:16px;height:16px;">
          <span>Lưu đăng nhập trên thiết bị này</span>
        </label>
        <div id="stu-login-error" class="login-inline-error"></div>
        <button type="submit" id="stu-login-btn" class="btn btn-primary" style="width:100%;justify-content:center;background:linear-gradient(135deg,#2563eb,#4f46e5);border:0;">
          <i class="bi bi-box-arrow-in-right"></i> Đăng nhập Học sinh
        </button>
      </form>

      <div class="portal-auth-help">
        <div>Tài khoản được cấp tự động theo SĐT phụ huynh. Cần hỗ trợ? Liên hệ Thầy Hải: <b>0972.466.347</b></div>
        <div class="portal-auth-contact-btns">
          <a class="btn btn-xs btn-outline" href="tel:${escapeHtml(phone)}"><i class="bi bi-telephone-fill"></i> Gọi ${escapeHtml(phone)}</a>
          <a class="btn btn-xs btn-outline" href="https://zalo.me/${escapeHtml(phone)}" target="_blank" rel="noopener"><i class="bi bi-chat-dots-fill"></i> Nhắn Zalo Trung tâm</a>
          <button type="button" class="btn btn-xs btn-outline" onclick="navigateToPortal('/')"><i class="bi bi-house"></i> Về trang chủ</button>
        </div>
      </div>
    </div>`;

  try {
    const res = await callAPI('publicListClassesAndStudents', {}, 'GET');
    const classes = Array.isArray(res?.data?.classes) ? res.data.classes : [];
    const clsEl = document.getElementById('stu-class-select');
    if (!clsEl) return;
    if (!classes.length) {
      clsEl.innerHTML = '<option value="">Chưa có lớp nào trong hệ thống</option>';
      return;
    }
    clsEl.innerHTML = '<option value="">-- Chọn lớp đang học --</option>' + classes.map(c =>
      `<option value="${escapeHtml(c.code)}">${escapeHtml(c.label || ('Lớp ' + c.code))}</option>`
    ).join('');
    const firstNonEmpty = classes.find(c => Number(c.count || 0) > 0) || classes[0];
    if (firstNonEmpty) {
      clsEl.value = firstNonEmpty.code;
      await onStudentClassChange_();
    }
  } catch (err) {
    const clsEl = document.getElementById('stu-class-select');
    if (clsEl) clsEl.innerHTML = `<option value="">Lỗi tải danh sách lớp: ${escapeHtml(err.message || '')}</option>`;
  }
}

async function onStudentClassChange_() {
  const cls = document.getElementById('stu-class-select')?.value || '';
  const nameEl = document.getElementById('stu-name-input');
  const idEl = document.getElementById('stu-id-selected');
  const hintEl = document.getElementById('stu-picked-hint');
  const sugEl = document.getElementById('stu-name-suggestions');

  STUDENT_CLASS_LIST_CACHE = [];
  if (idEl) idEl.value = '';
  if (nameEl) { nameEl.value = ''; nameEl.disabled = !cls; }
  if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  if (sugEl) sugEl.innerHTML = '';

  if (!cls) return;
  if (nameEl) nameEl.placeholder = 'Đang tải danh sách lớp...';
  try {
    const res = await callAPI('publicListClassesAndStudents', { class_code: cls }, 'GET');
    STUDENT_CLASS_LIST_CACHE = Array.isArray(res?.data?.students) ? res.data.students : [];
    if (nameEl) {
      nameEl.placeholder = STUDENT_CLASS_LIST_CACHE.length
        ? 'Gõ tên (VD: Gia Han hoặc Gia Hân) hoặc bấm chọn tên bên dưới...'
        : `Lớp ${cls} chưa có học sinh`;
    }
    onStudentNameInput_(true);
  } catch (err) {
    if (nameEl) nameEl.placeholder = `Lỗi tải lớp: ${err.message || ''}`;
  }
}

function findMatchingStudentList_(rawQuery) {
  const q = normalizeChatText(rawQuery);
  if (!q) return STUDENT_CLASS_LIST_CACHE.slice();
  const compactQ = q.replace(/\s+/g, '');
  const qTokens = q.split(' ').filter(Boolean);
  const scored = [];
  for (const s of STUDENT_CLASS_LIST_CACHE) {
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

function pickStudentLoginCandidate_(studentId, name) {
  const idEl = document.getElementById('stu-id-selected');
  const nameEl = document.getElementById('stu-name-input');
  const hintEl = document.getElementById('stu-picked-hint');
  const sugEl = document.getElementById('stu-name-suggestions');
  if (idEl) idEl.value = studentId || '';
  if (nameEl) nameEl.value = name || '';
  if (hintEl) { hintEl.textContent = `✓ Đã chọn: ${name}`; hintEl.style.display = 'block'; }
  if (sugEl) sugEl.innerHTML = '';
  document.getElementById('stu-pin-input')?.focus();
}

function onStudentNameInput_(showAllWhenEmpty = false) {
  const val = document.getElementById('stu-name-input')?.value || '';
  const idEl = document.getElementById('stu-id-selected');
  const hintEl = document.getElementById('stu-picked-hint');
  const sugEl = document.getElementById('stu-name-suggestions');
  if (!showAllWhenEmpty || !idEl?.value) {
    if (idEl) idEl.value = '';
    if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  }
  if (!sugEl) return;

  const q = normalizeChatText(val);
  if (!q && !showAllWhenEmpty) {
    sugEl.innerHTML = '';
    return;
  }
  const matches = findMatchingStudentList_(val);
  if (!matches.length) {
    sugEl.innerHTML = '<span class="text-xs text-muted">Không thấy tên khớp trong lớp này — thử gõ ngắn gọn hơn (có dấu/không dấu đều được).</span>';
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
    `<button type="button" class="btn btn-xs btn-outline" onclick="pickStudentLoginCandidate_('${escapeJsSingle(m.student_id)}','${escapeJsSingle(m.name)}')">${escapeHtml(m.name)}</button>`
  ).join('');
}

async function submitStudentLogin_(event) {
  if (event) event.preventDefault();
  let studentId = document.getElementById('stu-id-selected')?.value || '';
  const typedName = String(document.getElementById('stu-name-input')?.value || '').trim();
  const pin = String(document.getElementById('stu-pin-input')?.value || '').trim();
  const remember = Boolean(document.getElementById('stu-login-remember')?.checked);
  const errEl = document.getElementById('stu-login-error');
  const btn = document.getElementById('stu-login-btn');

  if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
  if (!studentId) {
    const matches = findMatchingStudentList_(typedName);
    const q = normalizeChatText(typedName);
    const exactFull = matches.filter(m => normalizeChatText(m.name) === q);
    if (typedName && matches.length === 1) studentId = matches[0].student_id;
    else if (exactFull.length === 1) studentId = exactFull[0].student_id;
    else if (matches.length > 1) {
      if (errEl) { errEl.textContent = 'Vui lòng bấm chọn đúng tên học sinh trong danh sách phía trên.'; errEl.style.display = 'block'; }
      return;
    } else {
      if (errEl) { errEl.textContent = 'Không tìm thấy tên học sinh khớp trong lớp này.'; errEl.style.display = 'block'; }
      return;
    }
  }
  if (!pin || pin.length < 4) {
    if (errEl) { errEl.textContent = 'Vui lòng nhập mật khẩu (4 số cuối SĐT phụ huynh).'; errEl.style.display = 'block'; }
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const res = await callAPI('publicVerifyStudentPortal', {
      student_id: studentId,
      parent_phone: pin
    }, 'POST');
    const d = res?.data || {};
    const token = d.portal_token || d.student_portal_token || '';
    if (!token) throw new Error('Không nhận được phiên đăng nhập Học sinh.');
    if (remember) saveStudentSession_(token, d.student);
    else clearSavedStudentSession_();
    STUDENT_SESSION_DATA = d;
    renderStudentShellAuthenticated_(STUDENT_ACTIVE_TAB || 'home');
  } catch (err) {
    if (errEl) {
      errEl.textContent = err?.message || 'Đăng nhập không thành công.';
      errEl.style.display = 'block';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

function logoutStudentPortal() {
  clearSavedStudentSession_();
  EXAM_TREE_UI_STATE.student.treeData = null;
  EXAM_TREE_UI_STATE.student.portalToken = '';
  navigateToPortal('/');
}

function renderStudentShellAuthenticated_(tabId) {
  const loginView = document.getElementById('student-login-view');
  const authView = document.getElementById('student-dashboard-view');
  if (loginView) loginView.style.display = 'none';
  if (authView) authView.style.display = 'block';

  const d = STUDENT_SESSION_DATA || {};
  const s = d.student || {};
  const headerName = document.getElementById('stu-header-account');
  if (headerName) {
    headerName.textContent = `${s.name || 'Học sinh'} (${s.exam_class_code || s.class_info || ''})`;
  }
  selectStudentMenuTab(tabId || STUDENT_ACTIVE_TAB || 'home', false);
}

function toggleStudentMoreMenu_(forceClose = false) {
  const sheet = document.getElementById('stu-mobile-more-sheet');
  if (!sheet) return;
  if (forceClose) { sheet.style.display = 'none'; return; }
  sheet.style.display = sheet.style.display === 'flex' ? 'none' : 'flex';
}

function selectStudentMenuTab(tabId, updateUrl = true) {
  STUDENT_ACTIVE_TAB = tabId || 'home';
  toggleStudentMoreMenu_(true);

  document.querySelectorAll('[data-stu-tab]').forEach(el => {
    el.classList.toggle('active', el.dataset.stuTab === STUDENT_ACTIVE_TAB);
  });

  if (updateUrl && typeof pushCleanUrl_ === 'function') {
    pushCleanUrl_(studentTabToPath_(STUDENT_ACTIVE_TAB));
  }

  const ws = document.getElementById('student-workspace-body');
  if (!ws) return;

  const d = STUDENT_SESSION_DATA || {};
  const s = d.student || {};
  const treeData = d.exam_tree || {};
  const token = d.portal_token || d.student_portal_token || '';
  const curYear = typeof currentSchoolYearStart === 'function' ? currentSchoolYearStart() : new Date().getFullYear();
  const schoolYearStr = `${curYear}–${curYear + 1}`;
  const gradeLabel = treeData?.tree?.gradeLabel || `Toán ${s.grade || ''}`;

  if (STUDENT_ACTIVE_TAB === 'home') {
    const portalUrl = safeUrl(d.sso_launch_url || d.portal_url || 'https://anphuckiemtra.vercel.app');
    ws.innerHTML = `
      <div class="stu-welcome-banner">
        <div>
          <h2>Xin chào, ${escapeHtml(s.name || 'Học sinh')}!</h2>
          <div class="stu-welcome-meta">Lớp <b>${escapeHtml(s.exam_class_code || s.class_info || '')}</b> · Khối ${escapeHtml(s.grade || '')} · Năm học ${escapeHtml(schoolYearStr)}</div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <a class="btn btn-sm btn-primary" href="${portalUrl}" target="_blank" rel="noopener"><i class="bi bi-journal-arrow-up"></i> Mở Web Làm Bài ↗</a>
          <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentExamTreeData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới dữ liệu</button>
        </div>
      </div>
      <div id="stu-tree-home"></div>`;
    if (treeData && treeData.available !== undefined) {
      renderUnifiedExamTreeWorkspace_('stu-tree-home', treeData, {
        mode: 'student',
        portalToken: token,
        showDashboard: true,
        showRecommendations: true,
        showAnalytics: false,
        initialStatusFilter: 'all'
      });
    } else {
      document.getElementById('stu-tree-home').innerHTML = `
        <div class="ap-sync-warn">
          <i class="bi bi-info-circle-fill"></i>
          <div>
            <b>Backend Apps Script chưa nâng cấp lên bản V5.3 cây đề.</b>
            <div class="mini-note">Em vẫn có thể bấm nút <b>Mở Web Làm Bài ↗</b> ở trên để vào thẳng phòng thi anphuckiemtra. Giáo viên cập nhật Code.gs + Module_ExamIntegration.gs + Module_StudentAccounts.gs xong, toàn bộ cây đề khối ${escapeHtml(s.grade || '')} sẽ tự động hiển thị tại đây.</div>
          </div>
        </div>`;
    }
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'bank') {
    const portalUrl = safeUrl(d.sso_launch_url || d.portal_url || 'https://anphuckiemtra.vercel.app');
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-journal-code" style="color:#2563eb;"></i> Ngân hàng đề ${escapeHtml(gradeLabel)}</h3>
          <div class="mini-note">Nguồn chính thức từ anphuckiemtra.vercel.app • Tự động mở đúng khối ${escapeHtml(s.grade || '')}</div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentExamTreeData_()"><i class="bi bi-arrow-clockwise"></i> Cập nhật đề</button>
          <a class="btn btn-sm btn-primary" href="${portalUrl}" target="_blank" rel="noopener">Mở toàn trang phòng thi ↗</a>
        </div>
      </div>
      <div id="stu-tree-bank"></div>`;
    renderUnifiedExamTreeWorkspace_('stu-tree-bank', treeData, {
      mode: 'student',
      portalToken: token,
      showDashboard: false,
      showRecommendations: false,
      showAnalytics: false,
      initialStatusFilter: 'all'
    });
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'todo') {
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-list-check" style="color:#d97706;"></i> Bài cần làm</h3>
          <div class="mini-note">Tổng hợp các đề bắt buộc và đề em chưa hoàn thành trong khối ${escapeHtml(s.grade || '')}</div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentExamTreeData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div id="stu-tree-todo"></div>`;
    renderUnifiedExamTreeWorkspace_('stu-tree-todo', treeData, {
      mode: 'student',
      portalToken: token,
      showDashboard: false,
      showRecommendations: true,
      showAnalytics: false,
      initialStatusFilter: 'undone'
    });
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'done') {
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-check2-circle" style="color:#047857;"></i> Bài đã hoàn thành</h3>
          <div class="mini-note">Nhấn vào từng đề để xem điểm công bố, lịch sử lượt làm và xếp hạng Lớp – Khối</div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentExamTreeData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div id="stu-tree-done"></div>`;
    renderUnifiedExamTreeWorkspace_('stu-tree-done', treeData, {
      mode: 'student',
      portalToken: token,
      showDashboard: false,
      showRecommendations: false,
      showAnalytics: false,
      initialStatusFilter: 'done'
    });
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'results') {
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-graph-up-arrow" style="color:#4f46e5;"></i> Kết quả học tập &amp; Xếp hạng</h3>
          <div class="mini-note">Thống kê điểm trung bình theo chương, biểu đồ theo thời gian và xếp hạng Lớp – Khối</div>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentExamTreeData_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div id="stu-results-dash">${buildExamDashboardCardsHtml_(treeData)}${buildAnalyticsAndProgressHtml_(treeData, 'student')}</div>`;
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'geometry') {
    const geomUrl = safeUrl(window.ANPHUC_CONFIG?.SMART_GEOMETRY_URL || '/smart-hinh-hoc/');
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-compass-fill" style="color:#5b21b6;"></i> Smart Hình Học V3</h3>
          <div class="mini-note">144 bài dựng hình Toán THCS 6–9 với Thước, Ê-ke, Compa và từng bước trực quan</div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button type="button" class="btn btn-sm btn-outline" onclick="toggleStudentGeomFullscreen()"><i class="bi bi-arrows-fullscreen"></i> Toàn màn hình</button>
          <a class="btn btn-sm btn-primary" href="${geomUrl}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> Mở cửa sổ mới</a>
        </div>
      </div>
      <div class="ap-geom-frame-wrap" id="stu-geom-wrap">
        <iframe src="${geomUrl}" title="Smart Hình Học V3 — An Phúc Education" allow="fullscreen" loading="lazy"></iframe>
      </div>`;
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'documents') {
    renderStudentDocumentsView_(ws, String(s.grade || ''));
    return;
  }

  if (STUDENT_ACTIVE_TAB === 'account') {
    const phone = window.PUBLIC_BOOTSTRAP?.center_phone || '0972.466.347';
    ws.innerHTML = `
      <div class="portal-subhead">
        <div>
          <h3><i class="bi bi-person-badge-fill" style="color:#1d4ed8;"></i> Tài khoản của em</h3>
          <div class="mini-note">Quản lý thông tin học tập &amp; đổi mật khẩu cá nhân</div>
        </div>
      </div>
      <div class="ap-account-grid">
        <div class="sub-card" style="margin-top:0;">
          <h4 style="margin-bottom:10px;">Thông tin học sinh</h4>
          <div class="ap-detail-info-grid">
            <div><span>Họ và tên</span><b>${escapeHtml(s.name || '--')}</b></div>
            <div><span>Lớp</span><b>${escapeHtml(s.exam_class_code || s.class_info || '--')}</b></div>
            <div><span>Khối học</span><b>Khối ${escapeHtml(s.grade || '--')}</b></div>
            <div><span>Mã đăng nhập</span><b><code>${escapeHtml(s.login_code || '--')}</code></b></div>
            <div><span>Trạng thái</span><b>${escapeHtml(s.student_status || 'Đang học')}</b></div>
            <div><span>Năm học</span><b>${escapeHtml(schoolYearStr)}</b></div>
          </div>
          <div class="mini-note" style="margin-top:12px;">Cần cập nhật lớp hoặc hỗ trợ kỹ thuật, em liên hệ Thầy Hải qua SĐT/Zalo <b>${escapeHtml(phone)}</b>.</div>
        </div>

        <div class="sub-card" style="margin-top:0;">
          <h4 style="margin-bottom:10px;"><i class="bi bi-key"></i> Đổi mật khẩu / PIN</h4>
          <form onsubmit="submitStudentOwnPinChange(event)" style="display:flex;flex-direction:column;gap:10px;">
            <div class="row" style="margin:0;">
              <label for="stu-old-pw">Mật khẩu hiện tại *</label>
              <input id="stu-old-pw" type="password" autocomplete="current-password" required>
            </div>
            <div class="row" style="margin:0;">
              <label for="stu-new-pw">Mật khẩu mới (≥ 4 ký tự) *</label>
              <input id="stu-new-pw" type="password" minlength="4" maxlength="24" autocomplete="new-password" required>
            </div>
            <div id="stu-pin-msg" class="mini-note" style="display:none;"></div>
            <button type="submit" class="btn btn-primary"><i class="bi bi-check2-circle"></i> Lưu mật khẩu mới</button>
          </form>
        </div>
      </div>`;
  }
}

function toggleStudentGeomFullscreen() {
  const wrap = document.getElementById('stu-geom-wrap');
  if (!wrap) return;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else if (wrap.requestFullscreen) {
    wrap.requestFullscreen().catch(() => wrap.classList.toggle('expanded'));
  } else {
    wrap.classList.toggle('expanded');
  }
}

async function refreshStudentExamTreeData_() {
  const token = STUDENT_SESSION_DATA?.portal_token || STUDENT_SESSION_DATA?.student_portal_token || getSavedStudentSession_()?.portal_token;
  if (!token) return initStudentPortal('home');
  loading(true);
  try {
    const res = await callAPI('publicGetStudentExamTree', { portal_token: token, refresh: '1' }, 'POST');
    if (res?.data?.exam_tree) {
      STUDENT_SESSION_DATA.exam_tree = res.data.exam_tree;
      selectStudentMenuTab(STUDENT_ACTIVE_TAB, false);
      showToast('Đã cập nhật cây đề và kết quả mới nhất!');
    }
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function submitStudentOwnPinChange(event) {
  if (event) event.preventDefault();
  const token = STUDENT_SESSION_DATA?.portal_token || STUDENT_SESSION_DATA?.student_portal_token;
  const oldPw = document.getElementById('stu-old-pw')?.value || '';
  const newPw = document.getElementById('stu-new-pw')?.value || '';
  const msgEl = document.getElementById('stu-pin-msg');
  if (!token) return;
  loading(true);
  try {
    const res = await callAPI('publicChangeStudentOwnPin', {
      portal_token: token,
      old_password: oldPw,
      new_password: newPw
    }, 'POST');
    if (STUDENT_SESSION_DATA?.student) STUDENT_SESSION_DATA.student.must_change_pin = false;
    if (document.getElementById('stu-old-pw')) document.getElementById('stu-old-pw').value = '';
    if (document.getElementById('stu-new-pw')) document.getElementById('stu-new-pw').value = '';
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#047857';
      msgEl.textContent = res?.data?.message || 'Đã đổi mật khẩu thành công!';
    }
    showToast('Đã đổi mật khẩu học sinh!');
  } catch (err) {
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.color = '#dc2626';
      msgEl.textContent = err?.message || 'Đổi mật khẩu thất bại.';
    }
  } finally {
    loading(false);
  }
}

async function renderStudentDocumentsView_(ws, defaultGrade) {
  if (!STUDENT_DOCS_STATE.grade && defaultGrade) STUDENT_DOCS_STATE.grade = defaultGrade;
  const cats = ['Chuyên đề', 'Đề cương ôn tập', 'Bài giảng', 'Đề tham khảo', 'Hình học', 'Tài liệu khác'];
  ws.innerHTML = `
    <div class="portal-subhead">
      <div>
        <h3><i class="bi bi-folder2-open" style="color:#2563eb;"></i> Thư viện Tài liệu Học tập</h3>
        <div class="mini-note">Tất cả tài liệu đã công bố cho học sinh. Xem trực tuyến hoặc tải về miễn phí.</div>
      </div>
      <button type="button" class="btn btn-sm btn-outline" onclick="loadStudentDocumentsList_(true)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
    </div>
    <div class="doc-filter-bar">
      <input id="stu-doc-search" type="search" placeholder="Tìm tên tài liệu, chuyên đề..." value="${escapeHtml(STUDENT_DOCS_STATE.term)}" oninput="applyStudentDocFilter_()">
      <select id="stu-doc-grade" onchange="applyStudentDocFilter_()">
        <option value="">Tất cả khối</option>
        ${(KHOI || [6, 7, 8, 9, 10, 11, 12]).map(k => `<option value="${k}" ${STUDENT_DOCS_STATE.grade === String(k) ? 'selected' : ''}>Toán ${k}</option>`).join('')}
        <option value="Chung" ${STUDENT_DOCS_STATE.grade === 'Chung' ? 'selected' : ''}>Dùng chung</option>
      </select>
      <select id="stu-doc-cat" onchange="applyStudentDocFilter_()">
        <option value="">Tất cả danh mục</option>
        ${cats.map(c => `<option value="${escapeHtml(c)}" ${STUDENT_DOCS_STATE.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
      </select>
    </div>
    <div id="stu-doc-list"><div class="portal-empty-state"><i class="bi bi-cloud-download"></i>Đang tải thư viện tài liệu...</div></div>`;
  await loadStudentDocumentsList_(false);
}

async function loadStudentDocumentsList_(force = false) {
  const container = document.getElementById('stu-doc-list');
  try {
    if (force || !STUDENT_DOCS_CACHE) {
      const r = await callAPI('getPublicDocuments', {}, 'GET');
      STUDENT_DOCS_CACHE = Array.isArray(r?.data?.items) ? r.data.items : [];
    }
    applyStudentDocFilter_();
  } catch (e) {
    if (container) container.innerHTML = `<div class="portal-empty-state"><i class="bi bi-exclamation-triangle"></i><b>Không tải được tài liệu</b><div class="mini-note">${escapeHtml(e.message || '')}</div></div>`;
  }
}

function applyStudentDocFilter_() {
  STUDENT_DOCS_STATE.grade = document.getElementById('stu-doc-grade')?.value ?? STUDENT_DOCS_STATE.grade;
  STUDENT_DOCS_STATE.category = document.getElementById('stu-doc-cat')?.value ?? '';
  STUDENT_DOCS_STATE.term = document.getElementById('stu-doc-search')?.value.trim() ?? '';
  const container = document.getElementById('stu-doc-list');
  if (!container) return;
  const list = renderFilteredDocumentCardsHtml_(STUDENT_DOCS_CACHE || [], STUDENT_DOCS_STATE);
  container.innerHTML = list;
}

// Auto-refresh metadata silently when student returns to this tab after submitting an exam on anphuckiemtra
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && window.CURRENT_PORTAL === 'student' && STUDENT_SESSION_DATA?.portal_token) {
    callAPI('publicGetStudentExamTree', { portal_token: STUDENT_SESSION_DATA.portal_token, refresh: '1' }, 'POST')
      .then(res => {
        if (res?.data?.exam_tree) {
          STUDENT_SESSION_DATA.exam_tree = res.data.exam_tree;
          if (['home', 'bank', 'todo', 'done', 'results'].includes(STUDENT_ACTIVE_TAB)) {
            selectStudentMenuTab(STUDENT_ACTIVE_TAB, false);
          }
        }
      })
      .catch(() => {});
  }
});
