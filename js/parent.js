// AN PHUC EDUCATION V5.1 - Parent Portal, Student Portal & Public Google Drive Library
let CHAT_STATE = { mode: null, candidate: null };
let CHAT_SEND_BUSY = false;
let PUBLIC_PORTAL_READY = false;
let CURRENT_PARENT_SERVICE = 'home';

const PUBLIC_BOOTSTRAP_KEY = 'ap_public_bootstrap_v50';
const PUBLIC_BOOTSTRAP_TTL = 5 * 60 * 1000;
const FAMILY_SESSION_KEY = 'ap_family_session_v51';
let PUBLIC_BOOTSTRAP = null;
let PUBLIC_BOOTSTRAP_PROMISE = null;
let STUDENT_PORTAL_DATA = null;
let FAMILY_CLASS_STUDENTS = [];

let PUBLIC_DOCS_CACHE = null;
let PUBLIC_DOCS_STATE = { grade: '', category: '', term: '' };
let PUBLIC_DOC_SEARCH_TIMER = null;

function getSavedFamilySession_() {
  try {
    const raw = localStorage.getItem(FAMILY_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.portal_token ? parsed : null;
  } catch (_e) {
    return null;
  }
}

function saveFamilySession_(token, meta) {
  if (!token) return;
  try {
    localStorage.setItem(FAMILY_SESSION_KEY, JSON.stringify({
      portal_token: String(token),
      name: String((meta && meta.name) || ''),
      class_info: String((meta && meta.class_info) || ''),
      saved_at: Date.now()
    }));
  } catch (_e) {}
}

function clearSavedFamilySession_() {
  STUDENT_PORTAL_DATA = null;
  try { localStorage.removeItem(FAMILY_SESSION_KEY); } catch (_e) {}
}

function initPublicChat() {
  const body = document.getElementById('chat-body');
  if (!body) return;
  renderParentWelcome_();
  if (getApiUrl()) {
    loadPublicBootstrap_(false).catch(() => {});
    setTimeout(() => checkPublicBackend_(false), 120);
  } else {
    checkPublicBackend_(false);
  }
}

function renderParentWelcome_() {
  activateParentTab_('home');
  updateParentChatFormVisibility_('home');
  resetChatState();
  const geomUrl = window.ANPHUC_CONFIG?.SMART_GEOMETRY_URL || './smart-hinh-hoc/';
  setParentWorkspaceHtml_(`
    <div style="max-width:740px;margin:10px auto;text-align:center;padding:24px 18px;border:1px solid #dbeafe;border-radius:20px;background:linear-gradient(145deg,#fff,#f2f8ff);">
      <div style="width:62px;height:62px;border-radius:18px;margin:0 auto 12px;background:#dbeafe;color:#155ba4;display:flex;align-items:center;justify-content:center;font-size:28px;">
        <i class="bi bi-mortarboard-fill"></i>
      </div>
      <h3 style="color:#072042;font-size:21px;font-weight:800;">Xin chào Quý phụ huynh &amp; các em học sinh</h3>
      <p style="color:#586b82;font-size:13.5px;max-width:540px;margin:8px auto 18px;">
        Tra cứu học tập &amp; học phí bảo mật, xem toàn bộ tài liệu đã công bố trên Google Drive, xem thời khóa biểu, đăng ký học và luyện dựng hình Toán THCS 6–9.
      </p>
      <div class="doc-grid" style="text-align:left;">
        <button class="doc-card" style="cursor:pointer;border-color:#0f766e;background:#f0fdfa;" onclick="selectParentService('student')">
          <div class="doc-card-head"><div class="doc-file-icon excel"><i class="bi bi-mortarboard-fill"></i></div><div><div class="doc-card-title">Cổng Học sinh &amp; Làm đề</div><div class="doc-card-desc">Bài giao, kết quả &amp; anphuckiemtra</div></div></div>
        </button>
        <button class="doc-card" style="cursor:pointer;border-color:#a7f3d0;" onclick="selectParentService('lookup')">
          <div class="doc-card-head"><div class="doc-file-icon excel"><i class="bi bi-search"></i></div><div><div class="doc-card-title">Tra cứu Phụ huynh</div><div class="doc-card-desc">Điểm lớp, trực tuyến &amp; học phí</div></div></div>
        </button>
        <button class="doc-card" style="cursor:pointer;border-color:#bfdbfe;" onclick="selectParentService('documents')">
          <div class="doc-card-head"><div class="doc-file-icon word"><i class="bi bi-folder2-open"></i></div><div><div class="doc-card-title">Thư viện tài liệu Drive</div><div class="doc-card-desc">Xem &amp; tải tài liệu đã công bố</div></div></div>
        </button>
        <button class="doc-card" style="cursor:pointer;border-color:#fde68a;" onclick="selectParentService('schedule')">
          <div class="doc-card-head"><div class="doc-file-icon other"><i class="bi bi-calendar3"></i></div><div><div class="doc-card-title">Thời khóa biểu lớp</div><div class="doc-card-desc">Lịch học theo khối 6–12</div></div></div>
        </button>
        <a class="doc-card" style="text-decoration:none;border-color:#ddd6fe;" href="${escapeHtml(geomUrl)}">
          <div class="doc-card-head"><div class="doc-file-icon img"><i class="bi bi-compass"></i></div><div><div class="doc-card-title">Smart Hình Học V3 ↗</div><div class="doc-card-desc">144 bài dựng hình Toán 6–9</div></div></div>
        </a>
      </div>
    </div>
  `);
}

function addChatBubble(text, who = 'bot', html = false) {
  const body = document.getElementById('chat-body');
  if (!body) return null;
  const row = document.createElement('div');
  row.className = 'chat-row ' + who;
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  if (html) bubble.innerHTML = text;
  else bubble.textContent = text;
  row.appendChild(bubble);
  body.appendChild(row);
  body.scrollTop = body.scrollHeight;
  return bubble;
}

function setParentWorkspaceHtml_(html) {
  const body = document.getElementById('chat-body');
  if (!body) return;
  body.innerHTML = html;
  body.scrollTop = 0;
}

function clearParentWorkspace_() {
  const body = document.getElementById('chat-body');
  if (body) { body.innerHTML = ''; body.scrollTop = 0; }
}

function activateParentTab_(service) {
  CURRENT_PARENT_SERVICE = service;
  document.querySelectorAll('[data-parent-service], [data-service]').forEach(btn => {
    const val = btn.dataset.parentService || btn.dataset.service || '';
    const norm = val === 'register' ? 'registration' : val;
    btn.classList.toggle('active', norm === service);
  });
}

function updateParentChatFormVisibility_(service) {
  const dock = document.getElementById('parent-chat-dock');
  if (dock) dock.style.display = ['student', 'lookup', 'documents', 'registration'].includes(service) ? 'none' : 'block';
}

function selectParentService(service) {
  if (service === 'register') service = 'registration';
  service = ['home', 'student', 'lookup', 'documents', 'schedule', 'registration'].includes(service) ? service : 'home';
  activateParentTab_(service);
  updateParentChatFormVisibility_(service);
  clearParentWorkspace_();
  resetChatState();
  const input = document.getElementById('chat-input');
  if (input) {
    input.placeholder = service === 'schedule'
      ? 'Hỏi nhanh về lịch học...'
      : 'Nhập tên học sinh hoặc câu hỏi dành cho Trung tâm...';
  }
  if (service === 'home') renderParentWelcome_();
  else if (service === 'student') openFamilyPortalFlow_('student');
  else if (service === 'lookup') openFamilyPortalFlow_('parent');
  else if (service === 'documents') showPublicDocumentsPortal();
  else if (service === 'schedule') showScheduleChoices();
  else if (service === 'registration') showRegistrationGuide();
}

function ensureParentService_(service) {
  if (CURRENT_PARENT_SERVICE !== service) {
    activateParentTab_(service);
    updateParentChatFormVisibility_(service);
    clearParentWorkspace_();
    resetChatState();
  } else {
    updateParentChatFormVisibility_(service);
  }
}

function resetChatState() {
  CHAT_STATE = { mode: null, candidate: null };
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
    } catch (e) {}
  }
  PUBLIC_BOOTSTRAP_PROMISE = (async () => {
    const r = await callAPI('getPublicBootstrap', {}, 'GET');
    PUBLIC_BOOTSTRAP = r.data || {};
    try { sessionStorage.setItem(PUBLIC_BOOTSTRAP_KEY, JSON.stringify({ saved_at: Date.now(), data: PUBLIC_BOOTSTRAP })); } catch (e) {}
    return PUBLIC_BOOTSTRAP;
  })();
  try { return await PUBLIC_BOOTSTRAP_PROMISE; } finally { PUBLIC_BOOTSTRAP_PROMISE = null; }
}

function showTypingIndicator_() {
  const body = document.getElementById('chat-body');
  if (!body) return null;
  const row = document.createElement('div');
  row.className = 'chat-row bot typing-row';
  row.innerHTML = '<div class="chat-bubble typing-bubble"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>';
  body.appendChild(row);
  body.scrollTop = body.scrollHeight;
  return row;
}

function hideTypingIndicator_(row) {
  if (row && row.parentNode) row.remove();
}

async function withTyping_(fn) {
  const row = showTypingIndicator_();
  const started = Date.now();
  try { return await fn(); }
  finally {
    const wait = Math.max(0, 260 - (Date.now() - started));
    if (wait) await new Promise(r => setTimeout(r, wait));
    hideTypingIndicator_(row);
  }
}

function startParentLookup() {
  ensureParentService_('lookup');
  openFamilyPortalFlow_('parent');
}

async function openFamilyPortalFlow_(mode, forceLogin = false) {
  const isStudent = mode === 'student';
  const saved = forceLogin ? null : getSavedFamilySession_();
  if (saved && saved.portal_token) {
    setParentWorkspaceHtml_(`
      <div class="portal-empty-state">
        <i class="bi bi-shield-check" style="color:#0f766e;"></i>
        <b>Đang tự động đăng nhập ${escapeHtml(saved.name || 'học sinh')} (${escapeHtml(saved.class_info || '')})...</b>
        <div class="mini-note" style="margin-top:6px;">Đang đồng bộ dữ liệu học tập và kết quả kiểm tra mới nhất.</div>
      </div>`);
    try {
      const r = await callAPI('publicRestoreFamilySession', {
        portal_token: saved.portal_token,
        mode: isStudent ? 'student' : 'parent',
        school_year_start: currentSchoolYearStart()
      }, 'POST');
      const d = r?.data || {};
      if (d.portal_token) saveFamilySession_(d.portal_token, isStudent ? d.student : d.parent_data);
      if (isStudent) renderStudentPortalDashboard_(d);
      else renderVerifiedParentCard(d.parent_data || d);
      return;
    } catch (_e) {
      clearSavedFamilySession_();
    }
  }
  await renderFamilyLoginCard_(isStudent ? 'student' : 'parent');
}

async function renderFamilyLoginCard_(mode) {
  const isStudent = mode === 'student';
  setParentWorkspaceHtml_(`
    <div style="max-width:520px;margin:8px auto;padding:22px 20px;border:1px solid #dbeafe;border-radius:18px;background:#fff;box-shadow:0 8px 24px rgba(15,23,42,.05);">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
        <div style="width:46px;height:46px;border-radius:12px;background:${isStudent ? '#0f766e' : '#155ba4'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;">
          <i class="bi ${isStudent ? 'bi-mortarboard-fill' : 'bi-person-vcard-fill'}"></i>
        </div>
        <div>
          <h3 style="margin:0;font-size:18px;color:#072042;font-weight:800;">${isStudent ? 'Đăng nhập Cổng Học sinh & Ngân hàng đề' : 'Đăng nhập Tra cứu Phụ huynh'}</h3>
          <div class="mini-note">Chọn lớp → Chọn họ tên → Nhập <b>4 số cuối SĐT phụ huynh</b></div>
        </div>
      </div>

      <form onsubmit="submitFamilyLogin(event, '${isStudent ? 'student' : 'parent'}')" style="display:flex;flex-direction:column;gap:12px;">
        <div class="row" style="margin:0;">
          <label for="fam-class-select" style="font-size:13px;font-weight:700;color:#1e293b;">1. Chọn Lớp</label>
          <select id="fam-class-select" onchange="onFamilyClassChange()" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;">
            <option value="">Đang tải danh sách lớp...</option>
          </select>
        </div>
        <div class="row" style="margin:0;">
          <label for="fam-student-name-input" style="font-size:13px;font-weight:700;color:#1e293b;">2. Nhập Tên học sinh (có dấu hoặc không dấu)</label>
          <input id="fam-student-name-input" type="text" autocomplete="off" placeholder="Đang tải danh sách lớp..." oninput="onFamilyStudentNameInput()" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;">
          <input type="hidden" id="fam-student-id-selected">
          <div id="fam-student-picked-hint" class="mini-note" style="margin-top:4px;color:#047857;font-weight:600;display:none;"></div>
          <div id="fam-student-suggestions" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
        </div>
        <div class="row" style="margin:0;">
          <label for="fam-pin-input" style="font-size:13px;font-weight:700;color:#1e293b;">3. Mã xác thực / Mật khẩu (4 số cuối SĐT phụ huynh)</label>
          <input id="fam-pin-input" type="password" inputmode="numeric" maxlength="10" autocomplete="current-password" placeholder="Nhập 4 số cuối số điện thoại phụ huynh" required style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;">
          <div class="mini-note" style="margin-top:4px;">Có thể nhập 4 số cuối (hoặc đủ 10 số) SĐT đã đăng ký.</div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#334155;cursor:pointer;">
          <input type="checkbox" id="fam-remember-cb" checked style="width:16px;height:16px;">
          <span>Lưu đăng nhập trên thiết bị này (lần sau không cần nhập lại)</span>
        </label>
        <div id="fam-login-error" class="text-xs text-danger" style="display:none;font-weight:600;"></div>
        <button type="submit" id="fam-login-btn" class="btn btn-primary" style="width:100%;justify-content:center;padding:11px;${isStudent ? 'background:#0f766e;border-color:#0f766e;' : ''}">
          <i class="bi bi-box-arrow-in-right"></i> ${isStudent ? 'Vào Cổng Học sinh' : 'Xem hồ sơ học tập & học phí'}
        </button>
      </form>
      <div class="mini-note" style="margin-top:12px;text-align:center;">
        Chưa cập nhật SĐT hoặc cần hỗ trợ? Liên hệ Thầy Hải: <b>0972.466.347</b>
      </div>
    </div>`);

  try {
    const res = await callAPI('publicListClassesAndStudents', {}, 'GET');
    const classes = Array.isArray(res?.data?.classes) ? res.data.classes : [];
    const clsEl = document.getElementById('fam-class-select');
    if (!clsEl) return;
    if (!classes.length) {
      clsEl.innerHTML = '<option value="">Chưa có lớp nào trong hệ thống</option>';
      return;
    }
    clsEl.innerHTML = '<option value="">-- Chọn lớp của em --</option>' + classes.map(c =>
      `<option value="${escapeHtml(c.code)}">${escapeHtml(c.label || ('Lớp ' + c.code))}</option>`
    ).join('');
    const firstNonEmpty = classes.find(c => Number(c.count || 0) > 0) || classes[0];
    if (firstNonEmpty) {
      clsEl.value = firstNonEmpty.code;
      await onFamilyClassChange();
    }
  } catch (err) {
    const clsEl = document.getElementById('fam-class-select');
    if (clsEl) clsEl.innerHTML = `<option value="">Lỗi tải lớp: ${escapeHtml(err.message || '')}</option>`;
  }
}

async function onFamilyClassChange() {
  const cls = document.getElementById('fam-class-select')?.value || '';
  const nameEl = document.getElementById('fam-student-name-input');
  const idEl = document.getElementById('fam-student-id-selected');
  const hintEl = document.getElementById('fam-student-picked-hint');
  const sugEl = document.getElementById('fam-student-suggestions');

  FAMILY_CLASS_STUDENTS = [];
  if (idEl) idEl.value = '';
  if (nameEl) { nameEl.value = ''; nameEl.disabled = !cls; }
  if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  if (sugEl) sugEl.innerHTML = '';

  if (!cls) {
    if (nameEl) nameEl.placeholder = 'Vui lòng chọn lớp trước...';
    return;
  }
  if (nameEl) nameEl.placeholder = 'Đang tải danh sách lớp...';
  try {
    const res = await callAPI('publicListClassesAndStudents', { class_code: cls }, 'GET');
    const students = Array.isArray(res?.data?.students) ? res.data.students : [];
    FAMILY_CLASS_STUDENTS = students;
    if (nameEl) {
      nameEl.placeholder = students.length
        ? 'Nhập họ tên hoặc tên (có dấu / không dấu, VD: Gia Han)...'
        : `Lớp ${cls} chưa có học sinh`;
    }
  } catch (err) {
    if (nameEl) nameEl.placeholder = `Lỗi tải lớp: ${err.message || ''}`;
  }
}

function findMatchingClassStudents_(rawQuery) {
  const q = normalizeChatText(rawQuery);
  if (!q) return [];
  const compactQ = q.replace(/\s+/g, '');
  const qTokens = q.split(' ').filter(Boolean);
  const scored = [];
  for (const s of FAMILY_CLASS_STUDENTS) {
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
      if (qTokens.length && qTokens.every(t => fullTokens.some(p => p === t || p.startsWith(t) || p.includes(t)))) {
        score = 750;
      }
    }
    if (score >= 0) scored.push({ student: s, score });
  }
  scored.sort((a, b) => (b.score - a.score) || compareVietnameseName(a.student, b.student));
  return scored.map(x => x.student);
}

function pickFamilyStudent_(studentId, name) {
  const idEl = document.getElementById('fam-student-id-selected');
  const nameEl = document.getElementById('fam-student-name-input');
  const hintEl = document.getElementById('fam-student-picked-hint');
  const sugEl = document.getElementById('fam-student-suggestions');
  if (idEl) idEl.value = studentId || '';
  if (nameEl) nameEl.value = name || '';
  if (hintEl) {
    hintEl.textContent = `✓ Đã chọn: ${name}`;
    hintEl.style.display = 'block';
  }
  if (sugEl) sugEl.innerHTML = '';
  document.getElementById('fam-pin-input')?.focus();
}

function onFamilyStudentNameInput() {
  const val = document.getElementById('fam-student-name-input')?.value || '';
  const idEl = document.getElementById('fam-student-id-selected');
  const hintEl = document.getElementById('fam-student-picked-hint');
  const sugEl = document.getElementById('fam-student-suggestions');
  if (idEl) idEl.value = '';
  if (hintEl) { hintEl.style.display = 'none'; hintEl.textContent = ''; }
  if (!sugEl) return;

  const q = normalizeChatText(val);
  if (!q) {
    sugEl.innerHTML = '';
    return;
  }
  const matches = findMatchingClassStudents_(val);
  if (!matches.length) {
    sugEl.innerHTML = '<span class="text-xs text-muted">Không thấy tên khớp trong lớp này — thử gõ ngắn gọn hơn.</span>';
    return;
  }
  const exactFull = matches.filter(m => normalizeChatText(m.name) === q);
  if (matches.length === 1 || exactFull.length === 1) {
    const target = exactFull.length === 1 ? exactFull[0] : matches[0];
    if (idEl) idEl.value = target.student_id;
    if (hintEl) {
      hintEl.textContent = `✓ Khớp: ${target.name}`;
      hintEl.style.display = 'block';
    }
  }
  sugEl.innerHTML = matches.slice(0, 8).map(m =>
    `<button type="button" class="btn btn-xs btn-outline" style="font-size:12px;padding:4px 9px;" onclick="pickFamilyStudent_('${escapeJsSingle(m.student_id)}','${escapeJsSingle(m.name)}')">${escapeHtml(m.name)}</button>`
  ).join('');
}

async function submitFamilyLogin(event, mode) {
  if (event) event.preventDefault();
  const isStudent = mode === 'student';
  let studentId = document.getElementById('fam-student-id-selected')?.value || '';
  const typedName = String(document.getElementById('fam-student-name-input')?.value || '').trim();
  const pin = String(document.getElementById('fam-pin-input')?.value || '').trim();
  const remember = Boolean(document.getElementById('fam-remember-cb')?.checked);
  const errEl = document.getElementById('fam-login-error');
  const btn = document.getElementById('fam-login-btn');

  if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
  if (!studentId) {
    const matches = findMatchingClassStudents_(typedName);
    const q = normalizeChatText(typedName);
    const exactFull = matches.filter(m => normalizeChatText(m.name) === q);
    if (matches.length === 1) {
      studentId = matches[0].student_id;
    } else if (exactFull.length === 1) {
      studentId = exactFull[0].student_id;
    } else if (matches.length > 1) {
      const sugEl = document.getElementById('fam-student-suggestions');
      if (sugEl) {
        sugEl.innerHTML = matches.slice(0, 8).map(m =>
          `<button type="button" class="btn btn-xs btn-outline" style="font-size:12px;padding:4px 9px;" onclick="pickFamilyStudent_('${escapeJsSingle(m.student_id)}','${escapeJsSingle(m.name)}')">${escapeHtml(m.name)}</button>`
        ).join('');
      }
      if (errEl) {
        errEl.textContent = 'Có nhiều học sinh trùng tên trong lớp, vui lòng bấm chọn đúng họ tên đầy đủ ở trên.';
        errEl.style.display = 'block';
      }
      return;
    } else {
      if (errEl) {
        errEl.textContent = 'Không tìm thấy học sinh khớp trong lớp này. Hãy kiểm tra lại Lớp hoặc gõ tên (có dấu/không dấu đều được).';
        errEl.style.display = 'block';
      }
      return;
    }
  }
  if (!pin) {
    if (errEl) { errEl.textContent = 'Vui lòng nhập 4 số cuối SĐT phụ huynh.'; errEl.style.display = 'block'; }
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const action = isStudent ? 'publicVerifyStudentPortal' : 'publicVerifyStudentPhone';
    const r = await callAPI(action, {
      student_id: studentId,
      parent_phone: pin,
      school_year_start: currentSchoolYearStart()
    }, 'POST');
    const d = r?.data || {};
    const token = d.portal_token || d.student_portal_token || '';
    if (remember && token) {
      saveFamilySession_(token, isStudent ? d.student : d);
    } else if (!remember) {
      clearSavedFamilySession_();
    }
    if (isStudent) {
      renderStudentPortalDashboard_(d);
    } else {
      renderVerifiedParentCard(d);
    }
  } catch (e) {
    if (errEl) {
      errEl.textContent = e?.message || 'Xác thực không thành công.';
      errEl.style.display = 'block';
    } else {
      showError(e);
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

function logoutFamilyPortal(mode) {
  clearSavedFamilySession_();
  renderFamilyLoginCard_(mode === 'parent' ? 'parent' : 'student');
}

function chooseParentCandidate(studentId, name, classInfo, maskedPhone) {
  CHAT_STATE = { mode: 'lookup_phone', candidate: { student_id: studentId, name, class_info: classInfo, masked_phone: maskedPhone } };
  addChatBubble(`Đã chọn ${name} (${classInfo}). Vui lòng nhập 4 số cuối SĐT phụ huynh đã đăng ký để xác nhận.`);
  document.getElementById('chat-input')?.focus();
}

async function handleParentName(name) {
  try {
    const r = await withTyping_(() => callAPI('publicFindStudentByName', { student_name: name }, 'GET'));
    const rows = Array.isArray(r.data) ? r.data : [];
    if (!rows.length) {
      addChatBubble('Chưa tìm thấy học sinh phù hợp. Quý phụ huynh có thể nhập ngắn hơn hoặc thêm họ/tên đệm để tìm chính xác hơn.');
      return;
    }
    if (rows.length === 1) {
      const x = rows[0];
      chooseParentCandidate(x.student_id, x.name, x.class_info, x.masked_phone || '');
      return;
    }
    const html = '<b>Tìm thấy nhiều học sinh phù hợp. Vui lòng chọn đúng tên và lớp:</b><div class="chat-quick">' +
      rows.map(x => `<button onclick="chooseParentCandidate('${escapeJsSingle(x.student_id)}','${escapeJsSingle(x.name)}','${escapeJsSingle(x.class_info)}','${escapeJsSingle(x.masked_phone || '')}')"><b>${escapeHtml(x.name)}</b> · ${escapeHtml(x.class_info)}${x.masked_phone ? ` · ${escapeHtml(x.masked_phone)}` : ''}</button>`).join('') +
      '</div>';
    addChatBubble(html, 'bot', true);
    CHAT_STATE.mode = 'choose_candidate';
  } catch (e) {
    addChatBubble(escapeHtml(e.message || 'Không thể tìm học sinh lúc này.'), 'bot', true);
  }
}

function currentSchoolYearStart() {
  const n = new Date();
  return n.getMonth() + 1 >= 9 ? n.getFullYear() : n.getFullYear() - 1;
}

async function handleParentPhone(phone) {
  const c = CHAT_STATE.candidate;
  if (!c) return startParentLookup();
  try {
    const r = await withTyping_(() => callAPI('publicVerifyStudentPhone', {
      student_id: c.student_id,
      parent_phone: phone,
      school_year_start: currentSchoolYearStart()
    }, 'POST'));
    const d = r.data || {};
    if (d.portal_token) saveFamilySession_(d.portal_token, d);
    renderVerifiedParentCard(d);
    resetChatState();
  } catch (e) {
    addChatBubble(escapeHtml(e.message || 'Số điện thoại không khớp.'), 'bot', true);
  }
}

function renderOnlineExamSectionHtml_(online, isStudentMode) {
  if (!online || online.configured === false) {
    return `<div class="student-report-section"><div class="student-section-title"><i class="bi bi-journal-check"></i> Kết quả Kiểm tra Trực tuyến (anphuckiemtra.vercel.app)</div><div class="mini-note">Hệ thống kiểm tra trực tuyến chưa bật kết nối API từ Quản trị. Sau khi giáo viên nhập khóa kết nối, toàn bộ bài giao &amp; kết quả sẽ hiển thị tại đây.</div></div>`;
  }
  if (online.available === false) {
    return `<div class="student-report-section"><div class="student-section-title"><i class="bi bi-journal-check"></i> Kết quả Kiểm tra Trực tuyến</div><div class="mini-note" style="color:#b45309;">Tạm chưa đồng bộ được từ anphuckiemtra: ${escapeHtml(online.error || 'Vui lòng thử làm mới lại sau.')}</div></div>`;
  }

  const st = online.stats || {};
  const rankObj = online.classRank || {};
  const rankText = rankObj.rank && !rankObj.insufficientData
    ? `Hạng ${rankObj.rank}/${rankObj.totalRanked}`
    : 'Chưa đủ dữ liệu';
  const progressText = st.progressPercent !== null && st.progressPercent !== undefined ? `${st.progressPercent}%` : '--';
  const avgOnlineText = st.averageScore10 !== null && st.averageScore10 !== undefined ? `${st.averageScore10}/10` : '--';

  const pendingList = [...(online.overdueAssigned || []), ...(online.pendingAssigned || [])];
  const pendingHtml = pendingList.length
    ? pendingList.map(ex => {
        const dueStr = ex.dueAt ? new Date(ex.dueAt).toLocaleString('vi-VN') : 'Không giới hạn';
        const badge = ex.isOverdue
          ? '<span class="badge badge-danger" style="background:#fee2e2;color:#b91c1c;">Quá hạn</span>'
          : '<span class="badge badge-warn">Cần làm</span>';
        const btnHtml = isStudentMode
          ? `<button type="button" class="btn btn-sm btn-primary" onclick="launchStudentAssignedExam('${escapeJsSingle(ex.examId)}')">Làm bài ngay ↗</button>`
          : '';
        return `<div class="tuition-item" style="align-items:center;gap:8px;"><div><b>${escapeHtml(ex.title)}</b> ${badge}<div class="mini-note">${escapeHtml(ex.examCode || '')} • ${ex.durationMinutes || 60} phút • Hạn: ${escapeHtml(dueStr)}</div></div>${btnHtml}</div>`;
      }).join('')
    : '<div class="mini-note" style="color:#047857;"><i class="bi bi-check-circle-fill"></i> Không còn bài được giao nào chưa hoàn thành.</div>';

  const attempts = Array.isArray(online.completedAttempts) ? online.completedAttempts : [];
  const attemptsHtml = attempts.length
    ? `<div class="table-responsive"><table style="min-width:460px;"><thead><tr><th>Đề kiểm tra</th><th>Lần</th><th>Điểm (thang 10)</th><th>Nộp lúc</th></tr></thead><tbody>${attempts.slice(0, 15).map(a => {
        const dt = a.submittedAt ? new Date(a.submittedAt).toLocaleString('vi-VN') : '--';
        return `<tr><td><b>${escapeHtml(a.examTitle || a.examCode || '')}</b></td><td>Lần ${Number(a.attemptNumber || 1)}</td><td><span class="score-chip ${Number(a.scaled10) >= 8 ? 'score-high' : Number(a.scaled10) >= 6.5 ? 'score-mid' : 'score-low'}">${escapeHtml(a.scaled10)}</span></td><td class="mini-note">${escapeHtml(dt)}</td></tr>`;
      }).join('')}</tbody></table></div>`
    : '<div class="mini-note">Chưa có bài kiểm tra trực tuyến nào được công bố điểm.</div>';

  return `
    <div class="student-report-section">
      <div class="student-section-title"><i class="bi bi-journal-check"></i> Ngân hàng đề trực tuyến (anphuckiemtra.vercel.app)</div>
      <div class="student-mini-stats" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));margin-bottom:12px;">
        <div class="student-mini-stat blue"><span>Bài đã làm</span><strong>${Number(st.totalCompletedAttempts || 0)}</strong></div>
        <div class="student-mini-stat warn"><span>Chưa làm / Quá hạn</span><strong>${Number(st.pendingAssignedCount || 0) + Number(st.overdueCount || 0)}${Number(st.overdueCount || 0) > 0 ? ` (${st.overdueCount} quá hạn)` : ''}</strong></div>
        <div class="student-mini-stat violet"><span>Tiến độ • Điểm TB</span><strong>${escapeHtml(progressText)} • ${escapeHtml(avgOnlineText)}</strong></div>
        <div class="student-mini-stat blue"><span>Xếp hạng trong lớp</span><strong>${escapeHtml(rankText)}</strong></div>
      </div>
      <div style="margin-bottom:12px;">
        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:6px;">Bài được giao (${Number(st.assignedTotal || 0)} bài):</div>
        ${pendingHtml}
      </div>
      <div>
        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:6px;">Lịch sử bài đã làm (điểm đã công bố):</div>
        ${attemptsHtml}
      </div>
    </div>`;
}

function renderStudentPortalDashboard_(d) {
  STUDENT_PORTAL_DATA = d || {};
  const s = d.student || {};
  const online = d.online_exams || {};
  const portalUrl = safeUrl(d.sso_launch_url || d.portal_url || online.portal_url || 'https://anphuckiemtra.vercel.app');
  const geomUrl = window.ANPHUC_CONFIG?.SMART_GEOMETRY_URL || './smart-hinh-hoc/';
  const statusBadges = [
    isStudentPaused(s) ? '<span class="badge badge-warn" style="margin-left:6px;">Nghỉ tạm thời</span>' : '',
    isStudentFeeExempt(s) ? '<span class="badge badge-muted" style="margin-left:6px;">Miễn học phí</span>' : ''
  ].filter(Boolean).join('');

  setParentWorkspaceHtml_(`
    <div class="student-report-card">
      <div class="student-report-head" style="flex-wrap:wrap;gap:10px;">
        <div>
          <h3><i class="bi bi-mortarboard-fill" style="color:#0f766e;"></i> ${escapeHtml(s.name || 'Học sinh')}${statusBadges}</h3>
          <div class="student-report-meta">Lớp: <b>${escapeHtml(s.exam_class_code || s.class_info || '')}</b> • Tài khoản liên kết tự động với Ngân hàng đề</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-outline" onclick="refreshStudentPortalSummary_()"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="selectParentService('lookup')"><i class="bi bi-person-vcard"></i> Cổng Phụ huynh</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="logoutFamilyPortal('student')"><i class="bi bi-box-arrow-right"></i> Đổi học sinh</button>
        </div>
      </div>

      <div class="student-report-section" style="display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn btn-primary" href="${portalUrl}" target="_blank" rel="noopener" style="background:#0f766e;border-color:#0f766e;">
          <i class="bi bi-journal-arrow-up"></i> Vào Ngân hàng đề chính thức (anphuckiemtra) ↗
        </a>
        <a class="btn btn-outline" href="${escapeHtml(geomUrl)}"><i class="bi bi-compass"></i> Smart Hình Học V3</a>
        <button type="button" class="btn btn-outline" onclick="selectParentService('documents')"><i class="bi bi-folder2-open"></i> Thư viện Tài liệu Drive</button>
      </div>

      ${renderOnlineExamSectionHtml_(online, true)}
    </div>`);
}

async function refreshStudentPortalSummary_() {
  const saved = getSavedFamilySession_();
  const token = (STUDENT_PORTAL_DATA && (STUDENT_PORTAL_DATA.portal_token || STUDENT_PORTAL_DATA.student_portal_token)) || (saved && saved.portal_token);
  if (!token) {
    renderFamilyLoginCard_('student');
    return;
  }
  loading(true);
  try {
    const r = await callAPI('publicRefreshStudentPortalSummary', { student_portal_token: token }, 'POST');
    const d = r?.data || {};
    STUDENT_PORTAL_DATA = Object.assign({}, STUDENT_PORTAL_DATA || {}, {
      online_exams: d.online_exams || {},
      sso_launch_url: d.sso_launch_url || STUDENT_PORTAL_DATA?.sso_launch_url
    });
    renderStudentPortalDashboard_(STUDENT_PORTAL_DATA);
    showToast('Đã làm mới kết quả kiểm tra!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function launchStudentAssignedExam(examId) {
  const saved = getSavedFamilySession_();
  const token = (STUDENT_PORTAL_DATA && (STUDENT_PORTAL_DATA.portal_token || STUDENT_PORTAL_DATA.student_portal_token)) || (saved && saved.portal_token);
  if (!token) {
    showToast('Phiên Cổng Học sinh đã hết hạn. Vui lòng đăng nhập lại.', 'warning');
    renderFamilyLoginCard_('student');
    return;
  }
  loading(true);
  try {
    const r = await callAPI('publicGetStudentExamLaunch', { student_portal_token: token, exam_id: examId }, 'POST');
    const url = r?.data?.launch_url;
    if (!url) throw new Error('Không tạo được liên kết vào phòng thi.');
    window.open(url, '_blank', 'noopener');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function renderVerifiedParentCard(s) {
  const att = s.attendance || {}, scores = Array.isArray(s.scores) ? s.scores : [], scoreSummary = s.score_summary || {};
  const latest = scoreSummary.latest || scores[0] || null;
  const avg = scoreSummary.average !== null && scoreSummary.average !== undefined ? Number(scoreSummary.average) : null;
  const scoreMetric = avg !== null && !Number.isNaN(avg) ? avg.toFixed(avg % 1 ? 2 : 1) : (latest && latest.score !== '' ? String(latest.score) : '--');
  const scheduleHtml = (s.schedule || []).length
    ? (s.schedule || []).map(x => {
        const sessions = Array.isArray(x.sessions) ? x.sessions : [];
        return `<div class="student-schedule-card"><div class="student-schedule-row"><b>${escapeHtml(x.class_info || s.class_info || 'Lịch học')}</b><span>${sessions.length || x.sessions_per_week || 0} buổi/tuần · 1 giờ 30 phút/buổi</span></div>${sessions.map((b, i) => `<div class="student-schedule-row"><span><i class="bi bi-calendar-event"></i> Buổi ${i + 1}: <b>${escapeHtml(b.day || '--')}</b></span><span><i class="bi bi-clock"></i> ${escapeHtml(b.start_time || '--')}${b.end_time ? ' – ' + escapeHtml(b.end_time) : ''}</span></div>`).join('')}<div class="student-schedule-row"><span>GV: ${escapeHtml(x.teacher || '--')}</span><span>Phòng: ${escapeHtml(x.room || '--')}</span></div></div>`;
      }).join('')
    : '<div class="mini-note">Chưa cập nhật thời khóa biểu của lớp.</div>';

  const scoreRows = scores.length
    ? scores.slice(0, 12).map(x => {
        const n = Number(x.score);
        const cls = Number.isFinite(n) ? (n >= 8 ? 'score-high' : n >= 6.5 ? 'score-mid' : 'score-low') : 'score-mid';
        return `<tr><td>${escapeHtml(formatDateVN(x.test_date))}</td><td><b>${escapeHtml(x.test_title || x.test_type_label || 'Bài kiểm tra')}</b><div class="mini-note">${escapeHtml(x.test_type_label || '')}</div></td><td><span class="score-chip ${cls}">${escapeHtml(x.score ?? '--')}</span></td><td>${escapeHtml(x.comment || '--')}</td></tr>`;
      }).join('')
    : '<tr><td colspan="4" style="text-align:center;color:#64748B">Chưa có điểm kiểm tra.</td></tr>';

  const history = Array.isArray(s.tuition?.history) && s.tuition.history.length ? s.tuition.history : null;
  const paid = history || (Array.isArray(s.tuition?.paid) ? s.tuition.paid : []);
  const unpaid = Array.isArray(s.tuition?.unpaid) ? s.tuition.unpaid : [];
  const paidHtml = paid.length
    ? paid.map(x => `<div class="tuition-item"><span><i class="bi bi-check-circle-fill" style="color:#047857"></i> Tháng ${escapeHtml(x.label || x.key || '')}${x.method ? ` <span class="badge badge-muted">${x.method === 'CK' ? 'CK' : 'TM'}</span>` : ''}</span><span><b>${Number(x.amount || 0).toLocaleString('vi-VN')}đ</b><br><span class="mini-note">${escapeHtml(String(x.paid_at || '').split(' ')[0] || '')}</span></span></div>`).join('')
    : '<div class="mini-note">Chưa có lịch sử đóng học phí được ghi nhận.</div>';
  const unpaidHtml = unpaid.length
    ? unpaid.map(x => `<div class="tuition-item"><span><span class="badge badge-warn">Chưa đóng</span> ${escapeHtml(x.label || x.key || '')}</span><b>${Number(x.amount || 0).toLocaleString('vi-VN')}đ</b></div>`).join('')
    : '<div class="mini-note" style="color:#047857"><i class="bi bi-check-circle-fill"></i> Không có tháng chưa đóng.</div>';

  const statusBadges = [
    isStudentPaused(s) ? '<span class="badge badge-warn" style="margin-left:6px;">Nghỉ tạm thời</span>' : '',
    isStudentFeeExempt(s) ? '<span class="badge badge-muted" style="margin-left:6px;">Miễn học phí</span>' : ''
  ].filter(Boolean).join('');

  const onlineExamHtml = renderOnlineExamSectionHtml_(s.online_exams, false);

  const html = `<div class="student-report-card">
    <div class="student-report-head" style="flex-wrap:wrap;gap:10px;">
      <div><h3>${escapeHtml(s.name || 'Học sinh')}${statusBadges}</h3><div class="student-report-meta">Ngày nhập học: ${escapeHtml(formatDateVN(s.enrollment_date || ''))} · Năm học ${escapeHtml(s.school_year || '')} · <span class="student-class-badge">${escapeHtml(s.class_info || '')}</span></div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-outline" onclick="openFamilyPortalFlow_('parent', false)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
        <button type="button" class="btn btn-sm btn-outline" onclick="selectParentService('student')"><i class="bi bi-mortarboard"></i> Cổng Học sinh</button>
        <button type="button" class="btn btn-sm btn-outline" onclick="logoutFamilyPortal('parent')"><i class="bi bi-box-arrow-right"></i> Đổi HS</button>
      </div>
    </div>
    <div class="student-report-section"><div class="student-section-title"><i class="bi bi-calendar-week"></i> Lịch học hiện tại</div>${scheduleHtml}</div>
    <div class="student-report-section"><div class="student-mini-stats"><div class="student-mini-stat blue"><span>Tổng số buổi</span><strong>${Number(att.total_sessions || 0)}</strong></div><div class="student-mini-stat warn"><span>Số buổi vắng</span><strong>${Number(att.total_absent || 0)}</strong></div><div class="student-mini-stat violet"><span>${avg !== null ? 'Điểm trung bình lớp' : 'Điểm mới nhất'}</span><strong>${escapeHtml(scoreMetric)}</strong></div></div></div>
    ${onlineExamHtml}
    <div class="student-report-section"><div class="student-section-title"><i class="bi bi-graph-up-arrow"></i> Bảng điểm giáo viên nhập (Score Studio)</div><div class="table-responsive"><table style="min-width:460px;"><thead><tr><th>Ngày</th><th>Bài kiểm tra</th><th>Điểm</th><th>Nhận xét</th></tr></thead><tbody>${scoreRows}</tbody></table></div></div>
    <div class="student-report-section"><div class="student-section-title"><i class="bi bi-wallet2"></i> Lịch sử đóng học phí &amp; Công nợ</div><div class="tuition-grid"><div class="tuition-panel tuition-paid"><h4><i class="bi bi-check-circle-fill"></i> Lịch sử đã đóng (${paid.length})</h4>${paidHtml}</div><div class="tuition-panel tuition-unpaid"><h4><i class="bi bi-bell"></i> Chưa đóng (${unpaid.length})</h4>${unpaidHtml}</div></div></div>
  </div>`;
  setParentWorkspaceHtml_(html);
}

// ==========================================================================
// THƯ VIỆN TÀI LIỆU GOOGLE DRIVE CÔNG BỐ CHO PHỤ HUYNH (V5.0)
// ==========================================================================
function docIconMeta_(mime, fileName) {
  const m = String(mime || '').toLowerCase();
  const n = String(fileName || '').toLowerCase();
  if (m.includes('pdf') || n.endsWith('.pdf')) return { cls: 'pdf', icon: 'bi-file-earmark-pdf-fill', label: 'PDF' };
  if (m.includes('word') || m.includes('document') || n.endsWith('.doc') || n.endsWith('.docx')) return { cls: 'word', icon: 'bi-file-earmark-word-fill', label: 'Word' };
  if (m.includes('sheet') || m.includes('excel') || n.endsWith('.xls') || n.endsWith('.xlsx')) return { cls: 'excel', icon: 'bi-file-earmark-excel-fill', label: 'Excel' };
  if (m.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/.test(n)) return { cls: 'img', icon: 'bi-file-earmark-image-fill', label: 'Ảnh' };
  return { cls: 'other', icon: 'bi-file-earmark-text-fill', label: 'Tài liệu' };
}

async function showPublicDocumentsPortal(forceRefresh = false) {
  ensureParentService_('documents');
  const cats = ['Chuyên đề', 'Đề cương ôn tập', 'Bài giảng', 'Đề tham khảo', 'Hình học', 'Tài liệu khác'];
  setParentWorkspaceHtml_(`
    <div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <h3 style="font-size:20px;color:#072042;font-weight:800;"><i class="bi bi-folder2-open" style="color:#155ba4;"></i> Thư viện Tài liệu Học tập (Google Drive)</h3>
          <p class="mini-note">Tất cả tài liệu đã được giáo viên công bố. Phụ huynh và học sinh xem trực tuyến hoặc tải về miễn phí.</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="loadPublicDocuments(true)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div class="doc-filter-bar">
        <input id="pub-doc-search" type="search" placeholder="Tìm tên tài liệu, chuyên đề..." value="${escapeHtml(PUBLIC_DOCS_STATE.term)}" oninput="schedulePublicDocFilter()">
        <select id="pub-doc-grade" onchange="applyPublicDocFilter()">
          <option value="">Tất cả khối</option>
          ${KHOI.map(k => `<option value="${k}" ${PUBLIC_DOCS_STATE.grade === String(k) ? 'selected' : ''}>Khối ${k}</option>`).join('')}
          <option value="Chung" ${PUBLIC_DOCS_STATE.grade === 'Chung' ? 'selected' : ''}>Dùng chung</option>
        </select>
        <select id="pub-doc-cat" onchange="applyPublicDocFilter()">
          <option value="">Tất cả danh mục</option>
          ${cats.map(c => `<option value="${escapeHtml(c)}" ${PUBLIC_DOCS_STATE.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
        </select>
        <button class="btn btn-primary" onclick="applyPublicDocFilter()"><i class="bi bi-funnel"></i> Lọc</button>
      </div>
      <div id="pub-doc-list"><div class="portal-empty-state"><i class="bi bi-cloud-download"></i>Đang tải danh sách tài liệu công bố...</div></div>
    </div>
  `);
  await loadPublicDocuments(forceRefresh);
}

function schedulePublicDocFilter() {
  clearTimeout(PUBLIC_DOC_SEARCH_TIMER);
  PUBLIC_DOC_SEARCH_TIMER = setTimeout(applyPublicDocFilter, 250);
}

function applyPublicDocFilter() {
  PUBLIC_DOCS_STATE.grade = document.getElementById('pub-doc-grade')?.value || '';
  PUBLIC_DOCS_STATE.category = document.getElementById('pub-doc-cat')?.value || '';
  PUBLIC_DOCS_STATE.term = document.getElementById('pub-doc-search')?.value.trim() || '';
  renderPublicDocumentsList_();
}

async function loadPublicDocuments(forceRefresh = false) {
  const container = document.getElementById('pub-doc-list');
  try {
    if (forceRefresh || !PUBLIC_DOCS_CACHE) {
      const r = await callAPI('getPublicDocuments', {}, 'GET');
      PUBLIC_DOCS_CACHE = Array.isArray(r.data?.items) ? r.data.items : [];
    }
    renderPublicDocumentsList_();
  } catch (e) {
    if (container) {
      container.innerHTML = `<div class="portal-empty-state"><i class="bi bi-exclamation-triangle"></i><b>Không tải được thư viện tài liệu</b><div class="mini-note" style="margin-top:6px;">${escapeHtml(e.message || String(e))}</div></div>`;
    }
  }
}

function renderPublicDocumentsList_() {
  const container = document.getElementById('pub-doc-list');
  if (!container) return;
  const all = Array.isArray(PUBLIC_DOCS_CACHE) ? PUBLIC_DOCS_CACHE : [];
  const g = PUBLIC_DOCS_STATE.grade;
  const cat = PUBLIC_DOCS_STATE.category;
  const term = normalizeChatText(PUBLIC_DOCS_STATE.term);

  const filtered = all.filter(d => {
    if (g && String(d.grade) !== g && String(d.grade) !== 'Chung') return false;
    if (cat && String(d.category).toLowerCase() !== cat.toLowerCase()) return false;
    if (term) {
      const hay = normalizeChatText([d.title, d.description, d.category, d.file_name].join(' '));
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="portal-empty-state"><i class="bi bi-folder-x"></i><b>Chưa có tài liệu phù hợp</b><div class="mini-note" style="margin-top:6px;">Thử đổi bộ lọc khối hoặc từ khóa khác.</div></div>`;
    return;
  }

  container.innerHTML = `<div class="mini-note" style="margin-bottom:10px;">Hiển thị <b>${filtered.length}</b> tài liệu đã công bố.</div><div class="doc-grid">` +
    filtered.map(d => {
      const ico = docIconMeta_(d.mime_type, d.file_name);
      const gradeBadge = d.grade === 'Chung' ? 'Dùng chung' : `Khối ${escapeHtml(d.grade)}`;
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
        </article>
      `;
    }).join('') + '</div>';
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

// ==========================================================================
// THỜI KHÓA BIỂU & ĐĂNG KÝ HỌC MỚI
// ==========================================================================
async function showScheduleChoices() {
  ensureParentService_('schedule');
  resetChatState();
  CHAT_STATE.mode = 'schedule';
  setParentWorkspaceHtml_(`
    <div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <h3 style="font-size:20px;color:#072042;font-weight:800;"><i class="bi bi-calendar3" style="color:#0f766e;"></i> Thời khóa biểu Trung tâm</h3>
          <p class="mini-note">Xem tất cả các lớp hoặc lọc theo từng khối. Mỗi buổi học kéo dài 1 giờ 30 phút.</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="loadPublicSchedule('all', true)"><i class="bi bi-arrow-clockwise"></i> Làm mới</button>
      </div>
      <div class="schedule-grade-pills">
        <button class="active" data-schedule-grade="all" onclick="loadPublicSchedule('all')">Tất cả khối</button>
        ${KHOI.map(k => `<button data-schedule-grade="${k}" onclick="loadPublicSchedule('${k}')">Khối ${k}</button>`).join('')}
      </div>
      <div id="public-schedule-results" class="portal-empty-state"><i class="bi bi-hourglass-split"></i>Đang tải thời khóa biểu các lớp...</div>
    </div>
  `);
  await loadPublicSchedule('all', false);
}

async function loadPublicSchedule(grade = 'all', forceRefresh = false) {
  grade = String(grade || 'all').trim();
  const isAll = grade === 'all' || !KHOI.map(String).includes(grade);
  const activeKey = isAll ? 'all' : grade;
  document.querySelectorAll('[data-schedule-grade]').forEach(b => b.classList.toggle('active', b.dataset.scheduleGrade === activeKey));
  try {
    let boot = await withTyping_(() => loadPublicBootstrap_(forceRefresh));
    if (!forceRefresh && (!Array.isArray(boot?.schedules) || !boot.schedules.length)) {
      boot = await loadPublicBootstrap_(true);
    }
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
        ? `<i class="bi bi-calendar-x"></i><b>Hiện chưa có lịch học nào trong Google Sheet (sheet Schedules đang trống).</b><div class="mini-note" style="margin-top:6px;">Giáo viên vui lòng vào Cổng Quản trị → Phát TL &amp; Lịch học để thêm thời khóa biểu cho các lớp.</div>`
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
    if (target) {
      target.className = 'portal-empty-state';
      target.innerHTML = `<i class="bi bi-exclamation-triangle"></i>${escapeHtml(e.message || 'Không tải được lịch học.')}`;
    }
  }
}

async function showRegistrationGuide() {
  ensureParentService_('registration');
  resetChatState();
  try {
    const boot = await withTyping_(() => loadPublicBootstrap_(false));
    const guide = boot?.registration_guide_text || 'Quý phụ huynh vui lòng để lại thông tin. Trung tâm sẽ liên hệ tư vấn sớm nhất.';
    setParentWorkspaceHtml_(`
      <div>
        <h3 style="font-size:20px;color:#072042;font-weight:800;"><i class="bi bi-clipboard2-check" style="color:#b45309;"></i> Đăng ký học mới</h3>
        <p class="mini-note" style="margin-bottom:12px;">Điền thông tin ngắn gọn, Trung tâm sẽ chủ động liên hệ qua Zalo/SĐT.</p>
        <div class="registration-guide">${escapeHtml(guide).replace(/\n/g, '<br>')}</div>
        <div class="registration-form-grid">
          <input id="pub-reg-name" type="text" placeholder="Họ tên học sinh (*)">
          <select id="pub-reg-grade"><option value="">-- Khối muốn đăng ký (*) --</option>${KHOI.map(k => `<option value="${k}">Khối ${k}</option>`).join('')}</select>
          <input id="pub-reg-phone" type="tel" inputmode="numeric" placeholder="SĐT phụ huynh / Zalo (*)">
          <input id="pub-reg-note" type="text" placeholder="Học lực / Nguyện vọng">
          <input id="pub-reg-website" class="honeypot-field" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn btn-success full" onclick="submitPublicRegistration()"><i class="bi bi-send-check"></i> Gửi đăng ký</button>
        </div>
        <div class="mini-note" style="margin-top:10px;">Hồ sơ được lưu tại Trung tâm và thông báo được đưa vào hàng đợi Zalo để giáo viên liên hệ.</div>
      </div>
    `);
  } catch (e) {
    setParentWorkspaceHtml_(`<div class="portal-empty-state"><i class="bi bi-exclamation-triangle"></i>${escapeHtml(e.message || 'Không tải được thông tin đăng ký.')}</div>`);
  }
}

async function submitPublicRegistration() {
  const student_name = document.getElementById('pub-reg-name')?.value.trim() || '';
  const grade = document.getElementById('pub-reg-grade')?.value || '';
  const parent_phone = document.getElementById('pub-reg-phone')?.value.trim() || '';
  const note = document.getElementById('pub-reg-note')?.value.trim() || '';
  const website = document.getElementById('pub-reg-website')?.value || '';
  if (!student_name || !grade || !parent_phone) return showToast('Vui lòng nhập Họ tên, Khối và SĐT phụ huynh.', 'error');
  try {
    const r = await withTyping_(() => callAPI('submitRegistration', { student_name, grade, parent_phone, note, website }, 'POST'));
    const x = r.data || {};
    setParentWorkspaceHtml_(`<div class="portal-empty-state"><i class="bi bi-check-circle-fill" style="color:#047857;"></i><b>Đã gửi đăng ký thành công</b><div style="margin-top:6px;">Trung tâm đã nhận hồ sơ của <b>${escapeHtml(student_name)}</b> - Khối ${escapeHtml(grade)}.</div><div class="mini-note" style="margin-top:8px;">Mã đăng ký: ${escapeHtml(x.reg_id || '--')}. Giáo viên sẽ liên hệ qua Zalo/SĐT ${escapeHtml(parent_phone)} sớm nhất.</div></div>`);
    showToast(x.duplicate ? 'Đăng ký này vừa được gửi trước đó.' : 'Đã gửi đăng ký đến Trung tâm.');
  } catch (e) {
    showError(e);
  }
}

async function sendChatMessage() {
  if (CHAT_SEND_BUSY) return;
  const input = document.getElementById('chat-input');
  const text = input?.value.trim() || '';
  if (!text) return;
  const form = input?.closest('form');
  const sendBtn = form?.querySelector('button[type="submit"]');
  CHAT_SEND_BUSY = true;
  if (sendBtn) sendBtn.disabled = true;
  if (input) input.disabled = true;
  input.value = '';
  addChatBubble(text, 'user');
  try {
    if (CHAT_STATE.mode === 'lookup_name') { await handleParentName(text); return; }
    if (CHAT_STATE.mode === 'lookup_phone') { await handleParentPhone(text); return; }
    if (CHAT_STATE.mode === 'schedule' && /^(6|7|8|9|10|11|12)$/.test(text)) { await loadPublicSchedule(text); return; }
    const norm = normalizeChatText(text);
    if (/tai lieu|de cuong|bai giang|chuyen de|pdf|drive/.test(norm)) { await showPublicDocumentsPortal(); return; }
    if (/hinh hoc|ve hinh|compa|thuoc|eke/.test(norm)) { window.location.href = window.ANPHUC_CONFIG?.SMART_GEOMETRY_URL || './smart-hinh-hoc/'; return; }
    if (/thoi khoa bieu|lich hoc|khoi\s*\d+|lop\s*\d+/.test(norm)) {
      ensureParentService_('schedule');
      const mm = norm.match(/(?:khoi|lop)\s*(6|7|8|9|10|11|12)/);
      if (mm) await loadPublicSchedule(mm[1]);
      else await showScheduleChoices();
      return;
    }
    if (/dang ky|xin hoc|tu van/.test(norm)) { ensureParentService_('registration'); await showRegistrationGuide(); return; }
    if (/tra cuu|ket qua|diem|hoc phi|con toi/.test(norm)) { ensureParentService_('lookup'); startParentLookup(); return; }
    addChatBubble('Trợ lý An Phúc hỗ trợ: <b>Tra cứu học tập &amp; học phí</b>, <b>Thư viện tài liệu</b>, <b>Thời khóa biểu</b>, <b>Đăng ký học</b> và <b>Smart Hình Học</b>. Vui lòng chọn nút chức năng hoặc liên hệ SĐT/Zalo <b>0972466347</b>.', 'bot', true);
  } finally {
    CHAT_SEND_BUSY = false;
    if (sendBtn) sendBtn.disabled = false;
    if (input) { input.disabled = false; input.focus(); }
  }
}
