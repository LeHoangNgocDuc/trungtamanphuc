/**
 * AN PHUC EDUCATION V5.0 - Main Bootstrap & Navigation
 */

function populateGradeSelect(selectId, includeAll = true, defaultVal = '') {
  const el = document.getElementById(selectId);
  if (!el) return;
  el.innerHTML = includeAll ? '<option value="">-- Tất cả khối --</option>' : '<option value="">-- Chọn Khối --</option>';
  (KHOI || [6, 7, 8, 9, 10, 11, 12]).forEach(g => {
    el.add(new Option(`Khối ${g}`, String(g)));
  });
  if (defaultVal) el.value = String(defaultVal);
}

function initGradeAndClassPairs_() {
  const pairs = [
    { g: 'hs-filter-khoi', c: 'hs-filter-lop', all: true },
    { g: 'hs-input-grade', c: 'hs-input-class', all: false, def: '6' },
    { g: 'dd-khoi', c: 'dd-lop', all: false, def: '6' },
    { g: 'ds-khoi', c: 'ds-lop', all: false, def: '6' },
    { g: 'hp-filter-khoi', c: 'hp-filter-lop', all: true },
    { g: 'tl-filter-khoi', c: 'tl-filter-lop', all: true },
    { g: 'hw-khoi', c: 'hw-lop', all: false, def: '6' },
    { g: 'sc-khoi', c: 'sc-lop', all: false, def: '6' },
    { g: 'tk-khoi', c: 'tk-lop', all: true }
  ];
  pairs.forEach(p => {
    populateGradeSelect(p.g, p.all, p.def || '');
    updateLop(p.g, p.c);
    if (!p.all && document.getElementById(p.c)?.options.length > 1) {
      document.getElementById(p.c).selectedIndex = 1;
    }
    const gradeEl = document.getElementById(p.g);
    if (gradeEl) {
      gradeEl.addEventListener('change', () => updateLop(p.g, p.c));
    }
  });
}

function initSituationControls_() {
  const yearSel = document.getElementById('sit-year');
  const box = document.getElementById('sit-month-checks');
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;
  if (yearSel && yearSel.options.length === 0) {
    [curY, curY - 1, curY + 1].forEach(y => yearSel.add(new Option(`Năm ${y}`, String(y))));
    yearSel.value = String(curY);
  }
  if (box && !box.children.length) {
    let html = '';
    for (let m = 1; m <= 12; m++) {
      html += `
        <label class="month-check">
          <input type="checkbox" class="sit-month-cb" value="${m}" ${m === curM ? 'checked' : ''}>
          <span>T${m}</span>
        </label>`;
    }
    box.innerHTML = html;
  }
}

function initDocDropzone_() {
  const dz = document.getElementById('lib-dropzone');
  const fileInp = document.getElementById('lib-up-file');
  if (!dz || !fileInp) return;

  dz.addEventListener('click', () => fileInp.click());
  fileInp.addEventListener('change', () => {
    if (fileInp.files?.[0] && typeof handleDocFileChosen === 'function') {
      handleDocFileChosen(fileInp.files[0]);
    }
  });
  dz.addEventListener('dragover', e => {
    e.preventDefault();
    dz.classList.add('drag');
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', e => {
    e.preventDefault();
    dz.classList.remove('drag');
    const file = e.dataTransfer?.files?.[0];
    if (file && typeof handleDocFileChosen === 'function') handleDocFileChosen(file);
  });
}

async function switchAppMode(mode = 'landing') {
  const landing = document.getElementById('role-landing');
  const pub = document.getElementById('public-app');
  const adm = document.getElementById('admin-app');
  if (!landing || !pub || !adm) return;

  if (mode === 'admin' && !isAdminAuthenticated()) {
    const valid = await validateStoredAdminSession();
    if (!valid) {
      landing.style.display = 'flex';
      pub.style.display = 'none';
      adm.style.display = 'none';
      openAdminAuthOrPortal();
      return;
    }
  }

  landing.style.display = mode === 'landing' ? 'flex' : 'none';
  pub.style.display = mode === 'parent' ? 'block' : 'none';
  adm.style.display = mode === 'admin' ? 'block' : 'none';

  const targetHash = mode === 'parent' ? '#parent' : mode === 'admin' ? '#admin' : '#landing';
  if (window.location.hash !== targetHash) {
    try { history.replaceState(null, '', targetHash); } catch (_e) { window.location.hash = targetHash; }
  }

  if (mode === 'parent') {
    if (typeof initPublicChat === 'function') initPublicChat();
  } else if (mode === 'admin') {
    if (typeof changeTab === 'function') {
      await changeTab(window.currentAdminTab || 'hs');
    }
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  if (typeof renderMissingConfigBanner_ === 'function') renderMissingConfigBanner_();
  initGradeAndClassPairs_();
  initDateSel('hp-month', 'hp-year');
  initDateSel('tk-thang', 'tk-nam');
  initSituationControls_();
  initDocDropzone_();

  const ddDate = document.getElementById('dd-date');
  if (ddDate && !ddDate.value) ddDate.value = todayLocalISO();
  const dsDate = document.getElementById('ds-date');
  if (dsDate && !dsDate.value) dsDate.value = todayLocalISO();
  if (typeof noticeResetLetter === 'function') noticeResetLetter();

  const hash = String(window.location.hash || '').toLowerCase();
  if (hash === '#parent') {
    await switchAppMode('parent');
  } else if (hash === '#admin') {
    await switchAppMode('admin');
  } else {
    await switchAppMode('landing');
  }
});
