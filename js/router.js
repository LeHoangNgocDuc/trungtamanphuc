// ============================================================================
// AN PHUC EDUCATION V5.5 - FOUR-PORTAL ROUTER & PORTAL SHELL SWITCHER
// Routes:
//   /                      -> Trang chủ 4 cổng (Giáo viên - Phụ huynh - Học sinh - Smart Hình Học V3)
//   /giao-vien             -> Cổng Giáo viên
//   /phu-huynh             -> Cổng Phụ huynh
//   /hoc-sinh              -> Cổng Học sinh (Trang học tập)
//   /hoc-sinh/ngan-hang-de -> Ngân hàng đề Toán
//   /hoc-sinh/ket-qua      -> Kết quả học tập
//   /hoc-sinh/tai-lieu     -> Thư viện tài liệu
//   /smart-hinh-hoc/       -> Cổng 4 độc lập: Smart Hình Học V3
// Legacy paths (/hoc-sinh/ve-hinh) & hashes (#landing, #parent, #admin) mapped cleanly without 404.
// ============================================================================

window.CURRENT_PORTAL = 'landing';

function setPortalDocumentTitle_(portal) {
  const base = 'TRUNG TÂM TOÁN AN PHÚC';
  if (portal === 'teacher') document.title = `Cổng Giáo viên — ${base}`;
  else if (portal === 'parent') document.title = `Cổng Phụ huynh — ${base}`;
  else if (portal === 'student') document.title = `Cổng Học sinh — ${base}`;
  else document.title = `${base} — Nền tảng Quản lý & Học tập Trực tuyến`;
}

function parsePortalRoute_(pathname, hash) {
  const cleanPath = String(pathname || '/').replace(/\/+$/, '') || '/';
  const h = String(hash || '').toLowerCase();

  if (cleanPath === '/giao-vien' || cleanPath.startsWith('/giao-vien/')) {
    const sub = cleanPath.slice('/giao-vien'.length).replace(/^\/+/, '');
    return { portal: 'teacher', subRoute: sub || '' };
  }
  if (cleanPath === '/phu-huynh' || cleanPath.startsWith('/phu-huynh/')) {
    const sub = cleanPath.slice('/phu-huynh'.length).replace(/^\/+/, '');
    return { portal: 'parent', subRoute: sub || '' };
  }
  if (cleanPath === '/hoc-sinh' || cleanPath.startsWith('/hoc-sinh/')) {
    const sub = cleanPath.slice('/hoc-sinh'.length).replace(/^\/+/, '');
    return { portal: 'student', subRoute: sub || '' };
  }

  // Legacy V5.0/V5.1 hash compatibility
  if (h === '#admin' || h === '#giao-vien') return { portal: 'teacher', subRoute: '' };
  if (h === '#parent' || h === '#phu-huynh') return { portal: 'parent', subRoute: '' };
  if (h === '#student' || h === '#hoc-sinh') return { portal: 'student', subRoute: '' };
  return { portal: 'landing', subRoute: '' };
}

function normalizeStudentSubRoute_(subRoute) {
  const s = String(subRoute || '').toLowerCase();
  if (s === 'ngan-hang-de') return 'bank';
  if (s === 'ket-qua') return 'results';
  if (s === 'tai-lieu') return 'documents';
  if (s === 'bai-can-lam') return 'todo';
  if (s === 'da-hoan-thanh') return 'done';
  if (s === 'tai-khoan') return 'account';
  return 'home';
}

function studentTabToPath_(tabId) {
  switch (tabId) {
    case 'bank': return '/hoc-sinh/ngan-hang-de';
    case 'results': return '/hoc-sinh/ket-qua';
    case 'documents': return '/hoc-sinh/tai-lieu';
    default: return '/hoc-sinh';
  }
}

function pushCleanUrl_(path) {
  const target = String(path || '/');
  try {
    if (window.location.pathname !== target || window.location.hash) {
      history.pushState({ path: target }, '', target);
    }
  } catch (_e) {}
}

function replaceCleanUrl_(path) {
  const target = String(path || '/');
  try {
    if (window.location.pathname !== target || window.location.hash) {
      history.replaceState({ path: target }, '', target);
    }
  } catch (_e) {}
}

function navigateToPortal(path, options) {
  const opts = options || {};
  if (opts.replace) replaceCleanUrl_(path);
  else pushCleanUrl_(path);
  return applyPortalRoute_(path, '');
}

async function applyPortalRoute_(pathname, hash) {
  const parsed = parsePortalRoute_(pathname !== undefined ? pathname : window.location.pathname, hash !== undefined ? hash : window.location.hash);
  const landing = document.getElementById('role-landing');
  const teacherEl = document.getElementById('admin-app');
  const parentEl = document.getElementById('parent-portal');
  const studentEl = document.getElementById('student-portal');
  if (!landing || !teacherEl || !parentEl || !studentEl) return;

  if (parsed.portal === 'teacher') {
    if (!isAdminAuthenticated()) {
      const valid = typeof validateStoredAdminSession === 'function' ? await validateStoredAdminSession() : false;
      if (!valid) {
        // Show landing cleanly while prompting Teacher login modal (never mix dashboards)
        landing.style.display = 'flex';
        teacherEl.style.display = 'none';
        parentEl.style.display = 'none';
        studentEl.style.display = 'none';
        window.CURRENT_PORTAL = 'landing';
        if (typeof openAdminAuthOrPortal === 'function') openAdminAuthOrPortal();
        return;
      }
    }
    window.CURRENT_PORTAL = 'teacher';
    setPortalDocumentTitle_('teacher');
    landing.style.display = 'none';
    parentEl.style.display = 'none';
    studentEl.style.display = 'none';
    teacherEl.style.display = 'block';
    if (typeof changeTab === 'function') {
      await changeTab(window.currentAdminTab || 'overview');
    }
    return;
  }

  if (parsed.portal === 'parent') {
    window.CURRENT_PORTAL = 'parent';
    setPortalDocumentTitle_('parent');
    landing.style.display = 'none';
    teacherEl.style.display = 'none';
    studentEl.style.display = 'none';
    parentEl.style.display = 'block';
    if (typeof initParentPortal === 'function') {
      await initParentPortal();
    }
    return;
  }

  if (parsed.portal === 'student') {
    if (String(parsed.subRoute || '').toLowerCase() === 've-hinh') {
      window.location.href = '/smart-hinh-hoc/';
      return;
    }
    window.CURRENT_PORTAL = 'student';
    setPortalDocumentTitle_('student');
    landing.style.display = 'none';
    teacherEl.style.display = 'none';
    parentEl.style.display = 'none';
    studentEl.style.display = 'block';
    const targetTab = normalizeStudentSubRoute_(parsed.subRoute);
    if (typeof initStudentPortal === 'function') {
      await initStudentPortal(targetTab);
    }
    return;
  }

  // Landing page: ZERO API requests to Google Sheets / Exam Bank / Geometry
  window.CURRENT_PORTAL = 'landing';
  setPortalDocumentTitle_('landing');
  landing.style.display = 'flex';
  teacherEl.style.display = 'none';
  parentEl.style.display = 'none';
  studentEl.style.display = 'none';
}

// Backward-compatible wrapper so legacy callers keep working
async function switchAppMode(mode = 'landing') {
  if (mode === 'admin' || mode === 'teacher') return navigateToPortal('/giao-vien');
  if (mode === 'parent') return navigateToPortal('/phu-huynh');
  if (mode === 'student') return navigateToPortal('/hoc-sinh');
  return navigateToPortal('/');
}

window.addEventListener('popstate', () => {
  applyPortalRoute_(window.location.pathname, window.location.hash);
});
