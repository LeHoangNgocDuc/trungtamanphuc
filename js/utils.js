// AN PHUC EDUCATION V5.0 - Shared Utilities & Lazy CDN Loaders
const KHOI = [6, 7, 8, 9, 10, 11, 12];
const SCORE_XLSX_CDN = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
const SCORE_CAPTURE_CDN = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
const NOTICE_JSPDF_CDN = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';
const CDN_LIB_PROMISES = new Map();

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeJsSingle(value) {
  return String(value ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\r\n]+/g, ' ');
}

function safeUrl(value) {
  try {
    const u = new URL(String(value || ''));
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '#';
  } catch (e) {
    return '#';
  }
}

function todayLocalISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateVN(v) {
  if (!v) return '--';
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : escapeHtml(v);
}

function formatMoneyVN(amount) {
  const n = Number(amount || 0);
  return Number.isFinite(n) ? n.toLocaleString('vi-VN') : '0';
}

function isStudentFeeExempt(student) {
  if (!student) return false;
  if (student.fee_exempt === true) return true;
  const s = String(student.fee_exempt || '').trim().toLowerCase();
  return ['true', '1', 'yes', 'có', 'co', 'mien phi', 'miễn phí', 'exempt'].includes(s);
}

function getStudentStatus(student) {
  const s = String((student && student.student_status) || '').trim().toLowerCase();
  if (['nghi tam thoi', 'nghỉ tạm thời', 'paused', 'pause', 'tam nghi', 'tạm nghỉ', 'inactive'].includes(s)) {
    return 'Nghỉ tạm thời';
  }
  return 'Đang học';
}

function isStudentPaused(student) {
  return getStudentStatus(student) === 'Nghỉ tạm thời';
}

function compareVietnameseName(a, b) {
  const aName = typeof a === 'string' ? a.trim() : String((a && a.name) || '').trim();
  const bName = typeof b === 'string' ? b.trim() : String((b && b.name) || '').trim();
  const aParts = aName ? aName.split(/\s+/) : [];
  const bParts = bName ? bName.split(/\s+/) : [];
  const aFirst = (aParts[aParts.length - 1] || '').toLowerCase();
  const bFirst = (bParts[bParts.length - 1] || '').toLowerCase();
  const firstDiff = aFirst.localeCompare(bFirst, 'vi');
  if (firstDiff) return firstDiff;
  const fullDiff = aName.toLowerCase().localeCompare(bName.toLowerCase(), 'vi');
  if (fullDiff) return fullDiff;
  const gradeDiff = (parseInt(a && a.grade, 10) || 0) - (parseInt(b && b.grade, 10) || 0);
  if (gradeDiff) return gradeDiff;
  return String((a && a.class) || '').localeCompare(String((b && b.class) || ''), 'vi');
}

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return 'Google Drive';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function loading(show) {
  const el = document.getElementById('loader');
  if (el) el.style.display = show ? 'block' : 'none';
}

let TOAST_TIMER = null;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  const icon = type === 'success' ? '<i class="bi bi-check-circle-fill"></i> ' : '<i class="bi bi-exclamation-triangle-fill"></i> ';
  t.innerHTML = icon + escapeHtml(msg);
  t.className = `${type} show`;
  clearTimeout(TOAST_TIMER);
  TOAST_TIMER = setTimeout(() => {
    t.className = t.className.replace('show', '').trim();
  }, 4200);
}

function showError(e) {
  showToast((e && e.message) ? e.message : String(e || 'Có lỗi xảy ra'), 'error');
}

function loadExternalLibrary_(globalName, url, errorMessage) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  if (CDN_LIB_PROMISES.has(globalName)) return CDN_LIB_PROMISES.get(globalName);
  const pending = new Promise((resolve, reject) => {
    const existing = Array.from(document.scripts).find(x => x.src === url);
    const script = existing || document.createElement('script');
    let done = false;
    function ok() {
      if (done) return;
      if (!window[globalName]) return fail();
      done = true;
      resolve(window[globalName]);
    }
    function fail() {
      if (done) return;
      done = true;
      CDN_LIB_PROMISES.delete(globalName);
      reject(new Error(errorMessage || `Không tải được thư viện ${globalName}. Kiểm tra kết nối Internet.`));
    }
    if (window[globalName]) { ok(); return; }
    script.addEventListener('load', ok, { once: true });
    script.addEventListener('error', fail, { once: true });
    if (!existing) {
      script.src = url;
      script.defer = true;
      document.head.appendChild(script);
    }
    if (existing && document.readyState === 'complete') {
      setTimeout(() => { if (!done) { if (window[globalName]) ok(); else fail(); } }, 4000);
    }
  });
  CDN_LIB_PROMISES.set(globalName, pending);
  return pending;
}

function ensureXlsxLib() {
  return loadExternalLibrary_('XLSX', SCORE_XLSX_CDN, 'Không tải được thư viện Excel (SheetJS).');
}

function ensureHtml2CanvasLib() {
  return loadExternalLibrary_('html2canvas', SCORE_CAPTURE_CDN, 'Không tải được thư viện xuất ảnh.');
}

async function noticeEnsureJsPdf() {
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
  const mod = await loadExternalLibrary_('jspdf', NOTICE_JSPDF_CDN, 'Không tải được công cụ PDF. Hãy dùng nút In và chọn Save as PDF.');
  if (!mod || !mod.jsPDF) throw new Error('Thư viện tạo PDF không sẵn sàng.');
  return mod.jsPDF;
}

function updateLop(sk, sl) {
  const k = document.getElementById(sk)?.value;
  const l = document.getElementById(sl);
  if (!l) return;
  l.innerHTML = '<option value="">-- Chọn Lớp --</option>';
  if (!k) return;
  const kv = parseInt(k, 10);
  if (kv >= 6 && kv <= 9) ['A', 'B', 'C'].forEach(x => l.add(new Option('Lớp ' + x, x)));
  else l.add(new Option('Lớp Chung', 'Chung'));
}

function populateSmartYearSelect(selectId, opts = {}) {
  const ys = document.getElementById(selectId);
  if (!ys) return;
  const includeAll = Boolean(opts.includeAll);
  const allLabel = opts.allLabel || 'Mọi năm';
  const prefix = opts.prefix || '';
  const defaultCurrent = opts.defaultCurrent !== false;
  const showHint = Boolean(opts.showHint);
  const cy = new Date().getFullYear();
  const years = [cy - 1, cy, cy + 1];

  const prevVal = ys.value;
  ys.innerHTML = '';
  if (includeAll) {
    ys.add(new Option(allLabel, ''));
  }
  years.forEach(y => {
    const label = `${prefix}${y}${showHint && y === cy ? ' (Năm nay)' : ''}`;
    ys.add(new Option(label, String(y)));
  });

  if (prevVal && (years.includes(Number(prevVal)) || (includeAll && prevVal === ''))) {
    ys.value = prevVal;
  } else {
    ys.value = includeAll && !defaultCurrent ? '' : String(cy);
  }
}

function initDateSel(mId, yId) {
  const ms = document.getElementById(mId);
  const ys = document.getElementById(yId);
  if (ms && ms.options.length === 0) {
    for (let i = 1; i <= 12; i++) ms.add(new Option('Tháng ' + i, i));
    ms.value = new Date().getMonth() + 1;
  }
  if (ys && ys.options.length === 0) {
    populateSmartYearSelect(yId, { prefix: '', defaultCurrent: true, showHint: true });
  }
}

async function copyTextSafe(value) {
  if (!value) throw new Error('Chưa có nội dung để sao chép.');
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = value;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('Trình duyệt chưa cho phép sao chép.');
}
