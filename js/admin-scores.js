/**
 * AN PHUC EDUCATION V5.0 - Score Studio & Score Media Module
 * Nhap diem (15P / DINH_KY / THI_THU_10), Excel Import/Export, Poster PNG,
 * Gui Zalo PH nhom >=9 / <=5 & Xem truoc / Duyet gui Nhom Zalo (Score Media).
 */

window.SCORE_ROWS = [];
window.SCORE_DIRTY = false;
window.SCORE_FILTER_MODE = 'all';
window.SCORE_MEDIA_STATE = { draft_id: '', group_id: '', group_name: '', png_b64: '', excel_b64: '', pollTimer: null };

function scoreTypeLabel(testType) {
  const t = String(testType || '').toUpperCase();
  if (t === '15P') return 'Kiểm tra 15 phút';
  if (t === 'DINH_KY') return 'Kiểm tra định kỳ';
  if (t === 'THI_THU_10') return 'Thi thử vào 10';
  return t;
}

function getScoreContext() {
  return {
    grade: document.getElementById('ds-khoi')?.value || '',
    className: document.getElementById('ds-lop')?.value || '',
    test_date: document.getElementById('ds-date')?.value || todayLocalISO(),
    test_type: document.getElementById('ds-type')?.value || '15P',
    test_title: document.getElementById('ds-title')?.value.trim() || ''
  };
}

function scoreSuggestTitle() {
  const ctx = getScoreContext();
  const titleEl = document.getElementById('ds-title');
  if (!titleEl) return;
  const parts = ctx.test_date.split('-');
  const dStr = parts.length === 3 ? `${parts[2]}/${parts[1]}` : ctx.test_date;
  titleEl.value = `${scoreTypeLabel(ctx.test_type)} (${dStr})`;
}

async function loadScoreClass() {
  const dateEl = document.getElementById('ds-date');
  if (dateEl && !dateEl.value) dateEl.value = todayLocalISO();
  const titleEl = document.getElementById('ds-title');
  if (titleEl && !titleEl.value.trim()) scoreSuggestTitle();

  const ctx = getScoreContext();
  const tbody = document.getElementById('ds-table-body');
  if (!tbody) return;
  if (!ctx.grade || !ctx.className) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Vui lòng chọn Khối và Lớp.</td></tr>';
    return;
  }
  tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Đang tải bảng điểm...</td></tr>';

  try {
    const res = await callAPI('getScoresByClass', ctx, 'GET');
    const items = (Array.isArray(res?.data) ? res.data : []).slice().sort(compareVietnameseName);
    window.SCORE_ROWS = items.map(r => ({ ...r }));
    window.SCORE_DIRTY = false;
    renderScoreTable();
    updateScoreAnalytics();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function setScoreFilterMode(mode, btnEl) {
  window.SCORE_FILTER_MODE = mode;
  document.querySelectorAll('.ds-filter-chip').forEach(b => b.classList.toggle('active', b.dataset.filter === mode));
  if (btnEl) btnEl.classList.add('active');
  renderScoreTable();
}

function renderScoreTable() {
  const tbody = document.getElementById('ds-table-body');
  if (!tbody) return;
  const mode = window.SCORE_FILTER_MODE || 'all';
  const rows = (window.SCORE_ROWS || []).filter(r => {
    const sc = r.score === '' || r.score === null || r.score === undefined ? NaN : Number(r.score);
    if (mode === 'high') return Number.isFinite(sc) && sc >= 9;
    if (mode === 'low') return Number.isFinite(sc) && sc <= 5;
    if (mode === 'missing') return !Number.isFinite(sc);
    return true;
  });

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Không có học sinh nào khớp bộ lọc điểm.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(r => {
    const idx = window.SCORE_ROWS.findIndex(x => x.student_id === r.student_id);
    const sc = r.score === '' || r.score === null || r.score === undefined ? '' : String(r.score);
    const num = Number(sc);
    const badge = sc === '' ? '<span class="badge badge-neutral">Chưa nhập</span>'
      : num >= 9 ? '<span class="badge badge-success">Xuất sắc ≥9</span>'
      : num <= 5 ? '<span class="badge badge-danger">Cần củng cố ≤5</span>'
      : '<span class="badge badge-primary">Đạt</span>';
    return `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td>
          <div class="fw-700">${escapeHtml(r.name)}</div>
          <div class="text-xs text-muted">${escapeHtml(r.parent_phone || r.zalo_name || 'Chưa có Zalo')}</div>
        </td>
        <td>
          <input type="number" step="0.25" min="0" max="10" class="form-input form-input-sm ds-score-inp" data-idx="${idx}" value="${escapeHtml(sc)}" placeholder="0 - 10" onchange="onScoreCellChange(${idx}, this.value)">
        </td>
        <td>${badge}</td>
        <td>
          <input type="text" class="form-input form-input-sm ds-comment-inp" data-idx="${idx}" value="${escapeHtml(r.comment || '')}" placeholder="Nhận xét giáo viên..." oninput="onScoreCommentChange(${idx}, this.value)">
        </td>
        <td class="text-right">
          <button type="button" class="btn btn-sm btn-outline" onclick="applyQuickScoreComment(${idx})">Gợi ý NX</button>
        </td>
      </tr>`;
  }).join('');
}

function onScoreCellChange(idx, val) {
  if (!window.SCORE_ROWS[idx]) return;
  const trimmed = String(val || '').trim();
  if (trimmed === '') {
    window.SCORE_ROWS[idx].score = '';
  } else {
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 0 || n > 10) {
      showToast('Điểm phải nằm trong khoảng 0 đến 10.', 'warning');
      return;
    }
    window.SCORE_ROWS[idx].score = n;
  }
  window.SCORE_DIRTY = true;
  updateScoreAnalytics();
  renderScoreTable();
}

function onScoreCommentChange(idx, val) {
  if (!window.SCORE_ROWS[idx]) return;
  window.SCORE_ROWS[idx].comment = String(val || '');
  window.SCORE_DIRTY = true;
}

function applyQuickScoreComment(idx) {
  const r = window.SCORE_ROWS[idx];
  if (!r) return;
  const n = Number(r.score);
  if (!Number.isFinite(n)) {
    showToast('Vui lòng nhập điểm trước khi gợi ý nhận xét.', 'warning');
    return;
  }
  r.comment = n >= 9
    ? 'Nắm chắc kiến thức, trình bày bài rất tốt!'
    : n >= 7
      ? 'Làm bài khá tốt, chú ý kiểm tra lại bước tính toán.'
      : n > 5
        ? 'Đạt mức cơ bản, cần luyện thêm các dạng bài nâng cao.'
        : 'Cần ôn tập kỹ phần kiến thức cơ bản và làm bổ sung bài tập.';
  window.SCORE_DIRTY = true;
  renderScoreTable();
}

function updateScoreAnalytics() {
  const scored = (window.SCORE_ROWS || []).map(r => Number(r.score)).filter(Number.isFinite);
  const total = window.SCORE_ROWS.length;
  const avg = scored.length ? (scored.reduce((a, b) => a + b, 0) / scored.length).toFixed(2) : '—';
  const high = scored.filter(x => x >= 9).length;
  const low = scored.filter(x => x <= 5).length;
  const max = scored.length ? Math.max(...scored) : '—';
  const el = document.getElementById('ds-kpi-strip');
  if (el) {
    el.innerHTML = `
      <span>Sĩ số: <strong>${total}</strong></span>
      <span>Đã nhập: <strong>${scored.length}/${total}</strong></span>
      <span>Điểm TB: <strong>${avg}</strong></span>
      <span>Cao nhất: <strong>${max}</strong></span>
      <span>Giỏi (≥9): <strong class="text-success">${high}</strong></span>
      <span>Cần nhắc (≤5): <strong class="text-danger">${low}</strong></span>`;
  }
}

async function saveScoreSheet(sendMode = 'none') {
  const ctx = getScoreContext();
  if (!ctx.grade || !ctx.className || !ctx.test_date || !ctx.test_title) {
    showToast('Vui lòng nhập đầy đủ Khối, Lớp, Ngày kiểm tra và Tên bài kiểm tra.', 'warning');
    return false;
  }
  if (!window.SCORE_ROWS.length) {
    showToast('Bảng điểm đang trống.', 'warning');
    return false;
  }
  const records = window.SCORE_ROWS.map(r => ({
    student_id: r.student_id,
    score: r.score === '' || r.score === null || r.score === undefined ? '' : Number(r.score),
    comment: String(r.comment || '').trim()
  }));

  loading(true);
  try {
    const res = await callAPI('saveScores', {
      ...ctx,
      send_mode: sendMode,
      skip_weak: !!document.getElementById('ds-skip-weak')?.checked,
      min_score: Number(document.getElementById('ds-min-score')?.value || 5),
      records
    }, 'POST');
    const d = res?.data || {};
    window.SCORE_DIRTY = false;
    clearClientApiCache();
    showToast(`Đã lưu ${d.saved ?? 0} bản ghi điểm${d.queued ? ` • Xếp hàng ${d.queued} tin Zalo` : ''}!`);
    await loadScoreClass();
    return true;
  } catch (err) {
    showError(err);
    return false;
  } finally {
    loading(false);
  }
}

async function sendScoreParentHighlights(kind) {
  if (window.SCORE_DIRTY) {
    const ok = await saveScoreSheet('none');
    if (!ok) return;
  }
  const ctx = getScoreContext();
  const label = kind === 'high' ? 'học sinh ≥ 9 điểm' : kind === 'low' ? 'học sinh ≤ 5 điểm' : 'nhóm ≥ 9 và ≤ 5 điểm';
  if (!confirm(`Xếp hàng gửi tin nhắn Zalo RIÊNG cho phụ huynh ${label}?`)) return;
  const records = window.SCORE_ROWS.map(r => ({
    student_id: r.student_id,
    score: r.score === '' || r.score === null || r.score === undefined ? '' : Number(r.score),
    comment: String(r.comment || '').trim()
  }));
  loading(true);
  try {
    const res = await callAPI('queueScoreParentHighlights', { ...ctx, kind, records }, 'POST');
    const d = res?.data || {};
    showToast(`Đủ điều kiện: ${d.eligible ?? 0} • Đã xếp hàng: ${d.queued ?? 0} • Thiếu SĐT: ${d.missing_contact ?? 0}.`);
    loadDashboardStats();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

/* ==================== EXCEL TEMPLATE / IMPORT / EXPORT ==================== */

async function downloadScoreTemplate() {
  if (!window.SCORE_ROWS.length) {
    showToast('Vui lòng tải danh sách lớp trước khi xuất file mẫu.', 'warning');
    return;
  }
  const XLSX = await ensureXlsxLib();
  const ctx = getScoreContext();
  const wsData = [
    ['Ma_HS', 'Ho_Ten', 'Lop', 'Diem', 'Nhan_Xet'],
    ...window.SCORE_ROWS.map(r => [r.student_id, r.name, `${ctx.grade}${ctx.className}`, r.score === '' ? '' : r.score, r.comment || ''])
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [{ wch: 16 }, { wch: 26 }, { wch: 10 }, { wch: 10 }, { wch: 36 }];
  XLSX.utils.book_append_sheet(wb, ws, 'BangDiem');
  XLSX.writeFile(wb, `BangDiem_${ctx.grade}${ctx.className}_${ctx.test_date}.xlsx`);
  showToast('Đã xuất file Excel bảng điểm!');
}

async function importScoreExcel(inputEl) {
  const file = inputEl?.files?.[0];
  if (!file) return;
  try {
    const XLSX = await ensureXlsxLib();
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    let matched = 0;
    const byId = new Map(window.SCORE_ROWS.map(r => [String(r.student_id).trim().toUpperCase(), r]));
    const byName = new Map(window.SCORE_ROWS.map(r => [String(r.name).trim().toLowerCase(), r]));

    rows.forEach(row => {
      const idKey = String(row.Ma_HS || row.student_id || row['Mã HS'] || '').trim().toUpperCase();
      const nameKey = String(row.Ho_Ten || row.name || row['Họ tên'] || '').trim().toLowerCase();
      const target = byId.get(idKey) || byName.get(nameKey);
      if (!target) return;
      const rawScore = row.Diem ?? row.score ?? row['Điểm'];
      if (rawScore !== '' && rawScore !== undefined && rawScore !== null) {
        const val = Number(String(rawScore).replace(',', '.'));
        if (Number.isFinite(val) && val >= 0 && val <= 10) {
          target.score = val;
          matched++;
        }
      }
      const cmt = row.Nhan_Xet ?? row.comment ?? row['Nhận xét'];
      if (cmt !== undefined && String(cmt).trim() !== '') target.comment = String(cmt).trim();
    });
    window.SCORE_DIRTY = true;
    renderScoreTable();
    updateScoreAnalytics();
    showToast(`Đã nhập dữ liệu từ Excel cho ${matched} học sinh. Hãy bấm "Lưu bảng điểm" để ghi vào Google Sheets!`);
  } catch (err) {
    showError(err);
  } finally {
    if (inputEl) inputEl.value = '';
  }
}

/* ==================== SCORE STUDIO POSTER PNG & SCORE MEDIA MODAL ==================== */

function buildScorePosterDom_() {
  const ctx = getScoreContext();
  const scored = window.SCORE_ROWS.filter(r => Number.isFinite(Number(r.score)) && r.score !== '')
    .slice().sort((a, b) => Number(b.score) - Number(a.score));
  const avg = scored.length ? (scored.reduce((s, r) => s + Number(r.score), 0) / scored.length).toFixed(2) : '—';
  const parts = ctx.test_date.split('-');
  const dText = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : ctx.test_date;

  const host = document.getElementById('score-poster-stage');
  if (!host) return null;
  host.innerHTML = `
    <div id="score-poster-card" class="score-poster-card">
      <div class="score-poster-head">
        <div>
          <div class="score-poster-brand">AN PHÚC EDUCATION • BẢNG VÀNG KẾT QUẢ</div>
          <h3>${escapeHtml(ctx.test_title)}</h3>
          <div class="score-poster-meta">Lớp Toán ${escapeHtml(ctx.grade + ctx.className)} • Ngày ${escapeHtml(dText)} • Sĩ số có điểm: ${scored.length} • ĐTB: ${avg}</div>
        </div>
      </div>
      <table class="score-poster-table">
        <thead><tr><th>#</th><th>Học sinh</th><th>Điểm</th><th>Nhận xét</th></tr></thead>
        <tbody>
          ${scored.map((r, i) => {
            const v = Number(r.score);
            const cls = v >= 9 ? 'sp-high' : v <= 5 ? 'sp-low' : '';
            return `<tr class="${cls}"><td>${i + 1}</td><td><strong>${escapeHtml(r.name)}</strong></td><td><strong>${v}</strong></td><td>${escapeHtml(r.comment || (v >= 9 ? 'Xuất sắc' : 'Cần cố gắng'))}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="score-poster-foot">Trung tâm Toán An Phúc • Ghi nhận & đồng hành cùng Quý Phụ huynh</div>
    </div>`;
  return document.getElementById('score-poster-card');
}

async function generateScorePosterPngBase64_() {
  const card = buildScorePosterDom_();
  if (!card) throw new Error('Không tìm thấy khung tạo ảnh bảng điểm.');
  const h2c = await ensureHtml2CanvasLib();
  const canvas = await h2c(card, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
  const dataUrl = canvas.toDataURL('image/png');
  return dataUrl.split(',')[1] || '';
}

async function exportScorePosterPng() {
  try {
    loading(true);
    const b64 = await generateScorePosterPngBase64_();
    const ctx = getScoreContext();
    const a = document.createElement('a');
    a.href = 'data:image/png;base64,' + b64;
    a.download = `BangDiem_${ctx.grade}${ctx.className}_${ctx.test_date}.png`;
    a.click();
    showToast('Đã tải xuống ảnh PNG bảng điểm!');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function generateScoreExcelBase64_() {
  const XLSX = await ensureXlsxLib();
  const ctx = getScoreContext();
  const wsData = [
    ['STT', 'Ma_HS', 'Ho_Ten', 'Lop', 'Diem', 'Nhan_Xet'],
    ...window.SCORE_ROWS.map((r, i) => [i + 1, r.student_id, r.name, `${ctx.grade}${ctx.className}`, r.score === '' ? '' : Number(r.score), r.comment || ''])
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  XLSX.utils.book_append_sheet(wb, ws, 'KetQua');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
}

function buildScoreGroupSummaryMessage_() {
  const ctx = getScoreContext();
  const scored = window.SCORE_ROWS.filter(r => r.score !== '' && Number.isFinite(Number(r.score)));
  const dText = ctx.test_date.split('-').reverse().join('/');
  const top = scored.filter(r => Number(r.score) >= 9).map(r => `${r.name} (${r.score})`);
  const lines = [
    `📊 [KẾT QUẢ ${scoreTypeLabel(ctx.test_type).toUpperCase()} - LỚP ${ctx.grade}${ctx.className}]`,
    `Bài: ${ctx.test_title} (${dText})`,
    `Số HS có điểm: ${scored.length}/${window.SCORE_ROWS.length}`
  ];
  if (top.length) lines.push(`🌟 Tuyên dương (≥9 điểm): ${top.join(', ')}`);
  lines.push('Chi tiết bảng điểm được đính kèm bên dưới. Trân trọng! — Trung tâm An Phúc Education.');
  return lines.join('\n');
}

async function openScoreGroupPreviewModal() {
  if (window.SCORE_DIRTY) {
    const ok = await saveScoreSheet('none');
    if (!ok) return;
  }
  const modal = document.getElementById('score-media-modal');
  if (!modal) return;
  const ctx = getScoreContext();
  loading(true);
  try {
    const destRes = await callAPI('getScoreReportDestination', { grade: ctx.grade, className: ctx.className }, 'GET');
    const dest = destRes?.data || {};
    const msg = buildScoreGroupSummaryMessage_();
    const pngB64 = await generateScorePosterPngBase64_();
    const excelB64 = await generateScoreExcelBase64_();

    window.SCORE_MEDIA_STATE = {
      draft_id: '',
      group_id: dest.group_id || '',
      group_name: dest.group_name || '',
      png_b64: pngB64,
      excel_b64: excelB64,
      pollTimer: null
    };

    document.getElementById('sm-group-target').textContent = `${dest.group_name || 'Chưa cấu hình'} (${dest.group_id || '—'})`;
    document.getElementById('sm-message-box').value = msg;
    document.getElementById('sm-png-preview').src = 'data:image/png;base64,' + pngB64;
    document.getElementById('sm-status-box').innerHTML = '<span class="badge badge-neutral">Chưa duyệt gửi</span>';
    document.getElementById('sm-approve-btn').disabled = false;
    modal.style.display = 'flex';
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function closeScoreMediaModal() {
  if (window.SCORE_MEDIA_STATE.pollTimer) {
    clearInterval(window.SCORE_MEDIA_STATE.pollTimer);
    window.SCORE_MEDIA_STATE.pollTimer = null;
  }
  const modal = document.getElementById('score-media-modal');
  if (modal) modal.style.display = 'none';
}

async function approveAndSendScoreGroup() {
  const ctx = getScoreContext();
  const state = window.SCORE_MEDIA_STATE;
  if (!state.group_id) {
    showToast('Lớp này chưa cấu hình nhóm Zalo nhận báo cáo điểm.', 'warning');
    return;
  }
  const sendText = !!document.getElementById('sm-opt-text')?.checked;
  const sendPng = !!document.getElementById('sm-opt-png')?.checked;
  const sendExcel = !!document.getElementById('sm-opt-excel')?.checked;
  const message = document.getElementById('sm-message-box')?.value.trim() || '';
  if (!sendText && !sendPng && !sendExcel) {
    showToast('Vui lòng chọn ít nhất một nội dung cần gửi.', 'warning');
    return;
  }
  const records = window.SCORE_ROWS.map(r => ({
    student_id: r.student_id,
    score: r.score === '' || r.score === null || r.score === undefined ? '' : Number(r.score),
    comment: String(r.comment || '').trim()
  }));

  const btn = document.getElementById('sm-approve-btn');
  if (btn) btn.disabled = true;
  loading(true);
  try {
    const reqId = `sm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const prep = await callAPI('prepareScoreGroupReport', {
      grade: ctx.grade,
      className: ctx.className,
      group_id: state.group_id,
      request_id: reqId,
      send_text: sendText,
      send_png: sendPng,
      send_excel: sendExcel,
      message,
      test_date: ctx.test_date,
      test_type: ctx.test_type,
      test_title: ctx.test_title,
      records,
      png_base64: sendPng ? state.png_b64 : '',
      png_filename: `BangDiem_${ctx.grade}${ctx.className}_${ctx.test_date}.png`,
      excel_base64: sendExcel ? state.excel_b64 : '',
      excel_filename: `BangDiem_${ctx.grade}${ctx.className}_${ctx.test_date}.xlsx`
    }, 'POST');
    const draftId = prep?.data?.draft_id;
    state.draft_id = draftId;
    const app = await callAPI('approveScoreGroupReport', { draft_id: draftId, group_id: state.group_id }, 'POST');
    const jobId = app?.data?.job_id || draftId;
    updateScoreMediaStatusBadge_(app?.data || { status: 'QUEUED' });
    showToast('Đã duyệt lệnh gửi báo cáo điểm vào nhóm Zalo!');

    if (window.SCORE_MEDIA_STATE.pollTimer) clearInterval(window.SCORE_MEDIA_STATE.pollTimer);
    window.SCORE_MEDIA_STATE.pollTimer = setInterval(() => pollScoreMediaStatus_(jobId), 3500);
  } catch (err) {
    if (btn) btn.disabled = false;
    showError(err);
  } finally {
    loading(false);
  }
}

async function pollScoreMediaStatus_(jobId) {
  try {
    const res = await callAPI('getScoreGroupSendStatus', { job_id: jobId }, 'GET');
    const d = res?.data;
    if (!d) return;
    updateScoreMediaStatusBadge_(d);
    const st = String(d.status || '').toUpperCase();
    if (['SENT', 'SENT_CONFIRMED', 'FAILED', 'FAILED_PRE_SEND', 'PARTIAL', 'UNKNOWN', 'REVIEW_REQUIRED', 'CANCELLED'].includes(st)) {
      clearInterval(window.SCORE_MEDIA_STATE.pollTimer);
      window.SCORE_MEDIA_STATE.pollTimer = null;
    }
  } catch (_e) { /* retry next tick */ }
}

function scoreCompBadge_(label, val) {
  const s = String(val || '').toUpperCase();
  if (!s || s === 'NONE' || s === 'NOT_REQUESTED') return '';
  const cls = (s === 'SENT_CONFIRMED' || s === 'SENT') ? 'badge-success' : (s === 'FAILED_PRE_SEND' || s === 'FAILED') ? 'badge-danger' : 'badge-warning';
  const txt = (s === 'SENT_CONFIRMED' || s === 'SENT') ? 'OK' : s === 'FAILED_PRE_SEND' ? 'Lỗi trước gửi' : s === 'REVIEW_REQUIRED' ? 'Cần kiểm tra' : s;
  return `<span class="badge ${cls}" style="font-size:11px;">${escapeHtml(label)}: ${escapeHtml(txt)}</span>`;
}

function updateScoreMediaStatusBadge_(d) {
  const el = document.getElementById('sm-status-box');
  if (!el) return;
  const st = String(d.status || '').toUpperCase();
  const cls = (st === 'SENT' || st === 'SENT_CONFIRMED') ? 'badge-success'
    : (st === 'FAILED' || st === 'FAILED_PRE_SEND') ? 'badge-danger'
    : (st === 'REVIEW_REQUIRED' || st === 'UNKNOWN' || st === 'PARTIAL') ? 'badge-warning'
    : 'badge-info';
  const labelMap = {
    SENT: 'Đã gửi', SENT_CONFIRMED: 'Đã xác nhận gửi',
    FAILED: 'Thất bại', FAILED_PRE_SEND: 'Lỗi trước gửi',
    REVIEW_REQUIRED: 'Cần kiểm tra thủ công', UNKNOWN: 'Cần kiểm tra',
    PARTIAL: 'Gửi một phần', QUEUED: 'Đang chờ gửi', PROCESSING: 'Đang xử lý'
  };
  const compHtml = [
    scoreCompBadge_('Text', d.text_status),
    scoreCompBadge_('PNG', d.png_status),
    scoreCompBadge_('Excel', d.excel_status)
  ].filter(Boolean).join(' ');
  const errTxt = d.last_error_public || d.last_error || '';
  el.innerHTML = `<span class="badge ${cls}">${escapeHtml(labelMap[st] || st)}</span> ${compHtml} ${errTxt ? `<span class="text-xs text-danger ml-2">${escapeHtml(errTxt)}</span>` : ''}`;
}

function copyScoreSummaryText() {
  copyTextSafe(buildScoreGroupSummaryMessage_());
}
