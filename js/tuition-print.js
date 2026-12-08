// ============================================================================
// AN PHUC EDUCATION V5.0 - MAU IN THONG BAO HOC PHI A5 & A4 (GIU NGUYEN V4.32)
// Kho A5 doc: 148 x 210 mm. Kho A4 ngang: 297 x 210 mm (2 phieu A5 + duong cat).
// Tai nguyen goc: logo_in_A5.png (34mm) & chu_ky_quoc_hai.png (49x15mm).
// ============================================================================
let NOTICE_DATA = [];
let NOTICE_SELECTED = new Set();
let NOTICE_CONTEXT = null;

const NOTICE_LETTER_DEFAULT =
  'Kính mong Quý Phụ huynh vui lòng kiểm tra và sắp xếp hoàn tất khoản học phí trên trong thời gian thuận tiện.\n\n' +
  'Nếu Quý Phụ huynh đã hoàn tất học phí, xin vui lòng bỏ qua thông báo này và liên hệ Trung tâm để đối chiếu thông tin.\n\n' +
  'Trung tâm chân thành cảm ơn sự quan tâm, phối hợp và đồng hành của Quý Phụ huynh!';

function noticeResetLetter() {
  document.getElementById('notice-letter').value = NOTICE_LETTER_DEFAULT;
}

function noticeMoney(v) {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Number(v) || 0) + ' đ';
}

function noticeFilters() {
  return {
    month: Number(document.getElementById('tk-thang').value),
    year: Number(document.getElementById('tk-nam').value),
    grade: document.getElementById('tk-khoi').value,
    className: document.getElementById('tk-lop').value,
    status: 'UNPAID'
  };
}

function noticeFilterKey(f) {
  return [f.month, f.year, f.grade, f.className, f.status].join('|');
}

function noticeMonthIsEligible_(student, month, year) {
  const raw = student.enrollment_date || student.created_at;
  if (!raw) return true;
  let dt = null;
  if (raw instanceof Date && Number.isFinite(raw.getTime())) dt = raw;
  else {
    const t = String(raw).trim();
    let a = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (a) dt = new Date(Number(a[1]), Number(a[2]) - 1, Number(a[3]));
    else {
      a = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (a) dt = new Date(Number(a[3]), Number(a[2]) - 1, Number(a[1]));
      else dt = new Date(t);
    }
  }
  if (!dt || !Number.isFinite(dt.getTime())) return false;
  const end = new Date(Number(year), Number(month), 0, 23, 59, 59, 999);
  return dt.getTime() <= end.getTime();
}

function noticeRowsFromReport_(bundle, filters) {
  const stat = bundle?.data?.statistics;
  if (!stat || !Array.isArray(stat.unpaid_list)) {
    throw new Error('API báo cáo không cung cấp danh sách học sinh chưa đóng. Kiểm tra bản Google Apps Script đang triển khai.');
  }
  const warnings = [], seen = new Set(), rows = [];
  for (const s of stat.unpaid_list) {
    const id = String(s.student_id || '').trim();
    if (!id) { warnings.push('Có học sinh trong báo cáo thiếu mã học sinh.'); continue; }
    if (seen.has(id)) { warnings.push('Mã học sinh ' + id + ' bị trùng trong dữ liệu báo cáo.'); continue; }
    seen.add(id);
    if (String(s.grade || '') !== String(filters.grade || s.grade || '')) continue;
    if (filters.className && String(s.class || '').trim().toUpperCase() !== String(filters.className).trim().toUpperCase()) continue;
    if (!noticeMonthIsEligible_(s, filters.month, filters.year)) continue;
    const due = Number(s.expected_fee);
    if (!Number.isFinite(due) || due <= 0) {
      warnings.push('Chưa có mức học phí hợp lệ cho ' + String(s.name || id) + ' (' + id + ').');
      continue;
    }
    rows.push({
      student_id: id,
      name: String(s.name || ''),
      grade: String(s.grade || ''),
      class: String(s.class || ''),
      class_info: String(s.class_info || ('K' + s.grade + '-' + s.class)),
      month: filters.month,
      year: filters.year,
      expected_amount: due,
      paid_amount: 0,
      remaining_amount: due,
      status: 'UNPAID'
    });
  }
  rows.sort((a, b) => Number(a.grade) - Number(b.grade) || a.class.localeCompare(b.class, 'vi') || a.name.localeCompare(b.name, 'vi'));
  return { rows, warnings, source: 'report' };
}

function noticeSetLoading_(message, kind) {
  const el = document.getElementById('notice-summary');
  if (el) {
    el.textContent = message;
    el.classList.toggle('warn', kind === 'error');
  }
}

async function loadTuitionNoticeRows() {
  const btn = document.getElementById('notice-load-btn');
  try {
    if (!isAdminAuthenticated()) throw new Error('Vui lòng đăng nhập quyền giáo viên.');
    const filters = noticeFilters();
    if (!Number.isInteger(filters.month) || filters.month < 1 || filters.month > 12 ||
        !Number.isInteger(filters.year) || filters.year < 2000 || filters.year > 2100) {
      throw new Error('Tháng/năm không hợp lệ.');
    }
    const now = new Date();
    if (filters.year * 12 + filters.month > now.getFullYear() * 12 + now.getMonth() + 1) {
      throw new Error('Không in thông báo cho tháng trong tương lai.');
    }
    NOTICE_DATA = []; NOTICE_CONTEXT = null; NOTICE_SELECTED.clear();
    noticeSetLoading_('Đang lấy danh sách học sinh chưa đóng học phí tháng ' + filters.month + '/' + filters.year + '...');
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    loading(true);
    let data, source = 'notice-api', fallbackReason = '';
    try {
      const response = await callAPI('getTuitionNoticeRows', { ...filters, _refresh: Date.now() });
      data = response?.data;
      if (!data || !Array.isArray(data.rows)) throw new Error('API thông báo trả về dữ liệu không đúng cấu trúc.');
    } catch (e) {
      const message = String(e?.message || e);
      if (!/ACTION_NOT_FOUND|action (không|khong) t(o|ồ)n t(a|ạ)i|API thông báo trả về dữ liệu không đúng cấu trúc|không hỗ trợ|unsupported/i.test(message)) throw e;
      fallbackReason = message;
      noticeSetLoading_('API in thông báo chưa có trên máy chủ. Đang đọc dữ liệu từ Báo cáo học phí...');
      const bundle = await callAPI('getReportBundle', { ...filters, months: String(filters.month), _refresh: Date.now() });
      data = noticeRowsFromReport_(bundle, filters);
      source = 'report';
    }
    NOTICE_DATA = data.rows;
    NOTICE_CONTEXT = { filters, key: noticeFilterKey(filters), warnings: Array.isArray(data.warnings) ? data.warnings : [], loaded_at: Date.now(), source };
    NOTICE_SELECTED = new Set(NOTICE_DATA.map(s => String(s.student_id)));
    noticeRenderRows();
    if (source === 'report') {
      const el = document.getElementById('notice-summary');
      if (el) el.textContent += ' Nguồn: Báo cáo học phí hiện có (tương thích Apps Script cũ).';
      console.info('[V5.0] Tuition notice used reporting fallback:', fallbackReason);
    }
  } catch (e) {
    NOTICE_DATA = []; NOTICE_CONTEXT = null; NOTICE_SELECTED.clear();
    noticeRenderRows();
    const reason = String(e?.message || e || 'Lỗi không xác định');
    noticeSetLoading_('Không thể lấy danh sách: ' + reason + ' Kiểm tra kết nối, đăng nhập giáo viên hoặc cập nhật bản triển khai Apps Script.', 'error');
    showError(e);
  } finally {
    if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
    loading(false);
  }
}

function noticeRenderRows() {
  const body = document.getElementById('notice-list'), summary = document.getElementById('notice-summary');
  if (!body || !summary) return;
  const selected = NOTICE_DATA.filter(x => NOTICE_SELECTED.has(String(x.student_id)));
  const total = selected.reduce((s, x) => s + Number(x.remaining_amount || 0), 0);
  const problems = NOTICE_CONTEXT?.warnings || [];
  summary.classList.toggle('warn', problems.length > 0);
  summary.textContent = NOTICE_CONTEXT
    ? `Đã tìm thấy ${NOTICE_DATA.length} học sinh chưa đóng; chọn ${selected.length} học sinh, tổng ${noticeMoney(total)}.${problems.length ? ' CẢNH BÁO dữ liệu: ' + problems[0] + ' (tổng ' + problems.length + ' cảnh báo).' : ''}`
    : 'Chưa tải được danh sách. Chọn bộ lọc và bấm Lấy danh sách.';
  if (!NOTICE_DATA.length) {
    document.getElementById('notice-all').checked = false;
    body.innerHTML = '<tr><td colspan="7" class="notice-empty">' + (NOTICE_CONTEXT ? 'Không có học sinh chưa đóng phù hợp với tháng/lớp đã chọn.' : 'Chưa có dữ liệu; bấm Lấy danh sách để tải.') + '</td></tr>';
    return;
  }
  body.innerHTML = NOTICE_DATA.map((x, i) => `<tr><td><input type="checkbox" aria-label="Chọn học sinh ${escapeHtml(x.name)}" data-notice-id="${escapeHtml(x.student_id)}" onchange="noticeToggleStudent(this)" ${NOTICE_SELECTED.has(String(x.student_id)) ? 'checked' : ''}></td><td><b>${i + 1}. ${escapeHtml(x.name)}</b></td><td>${escapeHtml(x.class_info)}</td><td>${noticeMoney(x.expected_amount)}</td><td>${noticeMoney(x.paid_amount)}</td><td style="font-weight:800;color:#b91c1c">${noticeMoney(x.remaining_amount)}</td><td>Chưa đóng</td></tr>`).join('');
  document.getElementById('notice-all').checked = selected.length === NOTICE_DATA.length;
}

function noticeToggleStudent(cb) {
  const id = String(cb.dataset.noticeId);
  if (cb.checked) NOTICE_SELECTED.add(id);
  else NOTICE_SELECTED.delete(id);
  noticeRenderRows();
}

function noticeSelectAll(yes) {
  NOTICE_SELECTED = yes ? new Set(NOTICE_DATA.map(x => String(x.student_id))) : new Set();
  noticeRenderRows();
}

function noticeAssertCurrent() {
  if (!isAdminAuthenticated()) throw new Error('Vui lòng đăng nhập giáo viên.');
  if (!NOTICE_CONTEXT) throw new Error('Hãy bấm Lấy danh sách trước khi in.');
  if (Date.now() - Number(NOTICE_CONTEXT.loaded_at || 0) > 120000) {
    throw new Error('Danh sách học phí cần cập nhật. Hãy bấm Lấy danh sách lại trước khi in.');
  }
  if (noticeFilterKey(noticeFilters()) !== NOTICE_CONTEXT.key) {
    throw new Error('Bộ lọc tháng/lớp đã thay đổi. Hãy lấy lại danh sách trước khi in.');
  }
  const rows = NOTICE_DATA.filter(s => NOTICE_SELECTED.has(String(s.student_id)));
  if (!rows.length) throw new Error('Chưa chọn học sinh nào để in.');
  if (NOTICE_CONTEXT.warnings.length) throw new Error('Dữ liệu học phí có cảnh báo. Hãy kiểm tra Google Sheets trước khi in.');
  const letter = document.getElementById('notice-letter').value.trim();
  if (!letter) throw new Error('Lời nhắn chung không được để trống.');
  if (letter.length > 700) throw new Error('Lời nhắn quá dài để in trọn trên A5. Vui lòng rút gọn còn dưới 700 ký tự.');
  return { rows, letter, mode: document.getElementById('notice-mode').value, month: NOTICE_CONTEXT.filters.month, year: NOTICE_CONTEXT.filters.year };
}

function noticeSignature(asset) {
  return `<img class="signature" alt="Chữ ký đồ họa Quốc Hải" src="${noticeEscape(asset)}">`;
}

function noticeEscape(v) {
  return escapeHtml(String(v ?? ''));
}

function noticePageCard(x, opt) {
  const showFull = opt.mode === 'full';
  const m = noticeEscape(opt.month), y = noticeEscape(opt.year);
  const letter = opt.letter.split(/\n\s*\n/).filter(Boolean).map(p => `<p>${noticeEscape(p).replace(/\n/g, '<br>')}</p>`).join('');
  return `<article class="notice-card"><header class="notice-brand"><img src="${noticeEscape(opt.logo)}" alt="Logo An Phúc Education"><div class="notice-brandtext"><strong>TRUNG TÂM TOÁN AN PHÚC</strong><small>Vững kiến thức. Chắc tương lai.</small></div></header><div class="notice-rule"></div>
    <h1>THÔNG BÁO HỌC PHÍ</h1><h2>Tháng ${m} năm ${y}</h2>
    <p class="notice-greeting"><b>Kính gửi: Quý Phụ huynh học sinh!</b></p>
    <p>Trung tâm Toán An Phúc xin trân trọng thông báo thông tin học phí của học sinh:</p>
    <div class="notice-details"><div><b>Họ và tên:</b><b>${noticeEscape(x.name)}</b></div><div><b>Lớp:</b><span>${noticeEscape(x.class_info)}</span></div><div><b>Học phí tháng:</b><span>${m}/${y}</span></div>
    ${showFull ? `<div><b>Học phí phải thu:</b><span>${noticeMoney(x.expected_amount)}</span></div><div><b>Số tiền đã đóng:</b><span>${noticeMoney(x.paid_amount)}</span></div>` : ''}
    <div class="notice-due"><b>HỌC PHÍ CÒN LẠI:</b><strong>${noticeMoney(x.remaining_amount)}</strong></div></div>
    <div class="notice-message">${letter}</div>
    <footer><div class="notice-place">Nha Trang, ngày ${noticeEscape(opt.date.d)} tháng ${noticeEscape(opt.date.m)} năm ${noticeEscape(opt.date.y)}</div><b>ĐẠI DIỆN TRUNG TÂM</b>${noticeSignature(opt.signature)}<strong>Lê Quốc Hải</strong></footer>
  </article>`;
}

function noticePrintCSS(mode) {
  return `
  /* V4.32 - A5 ISO 148x210 mm, 2 x A5 panels on A4 landscape. */
  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{font-family:Arial,'Liberation Sans','Segoe UI',sans-serif;background:#fff;color:#101827;font-size:13.6px;-webkit-font-smoothing:auto}
  .notice-paper{width:${mode === 'a4' ? '297mm' : '148mm'};height:210mm;display:flex;flex-flow:row nowrap;break-after:page;page-break-after:always;overflow:hidden;position:relative;background:#fff}
  .notice-card{width:${mode === 'a4' ? '148.5mm' : '148mm'};height:210mm;flex:none;padding:7mm 8.5mm 7.5mm;display:flex;flex-direction:column;position:relative;background:#fff;overflow:hidden;line-height:1.47;color:#101827}
  .notice-card+.notice-card{border-left:0.22mm dashed #6b7280;padding-left:8.5mm}
  .notice-brand{display:flex;align-items:center;gap:4mm;min-height:34mm;height:34mm;flex:none}
  .notice-brand img{width:34mm;height:34mm;object-fit:contain;flex:none;display:block;image-rendering:auto}
  .notice-brandtext{min-width:0;flex:1;text-align:center}
  .notice-brandtext strong{display:block;font-size:15.3px;color:#083469;line-height:1.26;letter-spacing:0;font-weight:800}
  .notice-brandtext small{display:block;font-size:11.2px;color:#193c66;line-height:1.35;font-weight:700;margin-top:2.4mm}
  .notice-rule{height:0.45mm;background:#153f70;margin:1.7mm 0 2.8mm;flex:none}
  .notice-card h1{font-family:Arial,'Liberation Sans',sans-serif;font-size:20.5px;color:#082f63;letter-spacing:.12px;line-height:1.2;text-align:center;margin:0;font-weight:800;flex:none}
  .notice-card h2{font-size:13.3px;color:#283f5d;text-align:center;margin:1.1mm 0 3mm;font-weight:600;line-height:1.4;flex:none}
  .notice-card p{font-size:13.35px;line-height:1.52;margin:0 0 2.3mm;orphans:2;widows:2}
  .notice-card .notice-greeting{margin-bottom:2.5mm}
  .notice-details{margin:1.2mm 0 3mm;padding:2mm 3.1mm;background:#fff;border:0.32mm solid #93a4b7;border-radius:1.2mm;flex:none}
  .notice-details>div{display:flex;align-items:baseline;justify-content:space-between;gap:3mm;font-size:13.05px;line-height:1.44;padding:1mm 0}
  .notice-details>div>b:first-child{color:#1b304b;font-weight:700;flex:none}
  .notice-details>div>:last-child{text-align:right;overflow-wrap:anywhere}
  .notice-details .notice-due{border-top:0.27mm solid #9fb1c4;padding-top:2mm;margin-top:1.2mm;align-items:center;color:#073469;font-weight:800}
  .notice-due strong{font-size:15.4px;white-space:nowrap;color:#062f60}
  .notice-message{flex:none}
  .notice-message p{margin:0 0 2mm;font-size:13.15px;line-height:1.48;text-align:left}
  .notice-card footer{margin-top:auto;padding-top:2.2mm;text-align:center;display:flex;align-items:center;flex-direction:column;align-self:flex-end;min-width:61mm;max-width:100%;font-size:12px;line-height:1.36;flex:none}
  .notice-card footer .notice-place{font-size:11.5px;font-style:italic;white-space:nowrap;margin-bottom:1.6mm;color:#293e5b}
  .notice-card footer>b{font-size:12.2px;color:#111827}
  .notice-card footer .signature{width:49mm;height:15mm;object-fit:contain;margin:1mm auto 0}
  .notice-card footer>strong{font-size:13.6px;margin-top:0;color:#111827}
  .notice-toolbar{position:sticky;top:0;z-index:10;background:#0f3e71;color:white;padding:12px;text-align:center;display:flex;justify-content:center;align-items:center;gap:10px}
  .notice-toolbar button{padding:8px 13px;border:0;border-radius:6px;background:#fff;color:#0f3e71;font-weight:bold;cursor:pointer}
  .notice-pdf-host .notice-paper{margin:0!important;box-shadow:none!important}
  @page{size:${mode === 'a4' ? 'A4 landscape' : '148mm 210mm'};margin:0}
  @media screen{body{background:#e7edf5}.notice-paper{margin:15px auto;background:#fff;box-shadow:0 8px 35px #94a3b877}}
  @media print{html,body{width:auto;overflow:visible;background:#fff!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}.notice-toolbar{display:none!important}.notice-paper{margin:0!important;box-shadow:none!important}.notice-paper:last-child{break-after:auto;page-break-after:auto}}
  `;
}

function noticePagesHtml(c, format) {
  const logo = new URL('logo_in_A5.png', window.location.href).href;
  const now = new Date();
  const date = { d: String(now.getDate()).padStart(2, '0'), m: String(now.getMonth() + 1).padStart(2, '0'), y: now.getFullYear() };
  const signature = new URL('chu_ky_quoc_hai.png', window.location.href).href;
  const opt = { ...c, logo, signature, date };
  const pages = [];
  let count = 0;
  for (let i = 0; i < c.rows.length; i += (format === 'a4' ? 2 : 1)) {
    const chunk = c.rows.slice(i, i + (format === 'a4' ? 2 : 1));
    pages.push(`<div class="notice-paper">${chunk.map(x => noticePageCard(x, opt)).join('')}</div>`);
    count++;
  }
  return { pages, html: pages.join(''), count, format };
}

function noticeOpenPreview(format = 'a4', autoprint = false) {
  let context;
  try { context = noticeAssertCurrent(); } catch (e) { showError(e); return; }
  const pageData = noticePagesHtml(context, format);
  const popup = window.open('', '_blank');
  if (!popup) { showToast('Trình duyệt chặn cửa sổ xem trước. Hãy cho phép pop-up rồi thử lại.', 'error'); return; }
  const script = `<script>
    function noticePrintValidated(){
      const cards=Array.from(document.querySelectorAll('.notice-card'));
      if(cards.some(card=>card.scrollHeight>card.clientHeight+2)){
        alert('Nội dung bị tràn khổ A5. Vui lòng trở về trang quản lý và rút gọn lời nhắn trước khi in.');return;
      }
      window.print();
    }
    window.addEventListener('load',async()=>{
      try{
        await Promise.all(Array.from(document.images).map(img=>img.decode()));
        if(${autoprint ? 'true' : 'false'})noticePrintValidated();
      }catch(e){alert('Logo hoặc chữ ký chưa tải được. Vui lòng kiểm tra file ảnh trước khi in.');}
    },{once:true});
  <\/script>`;
  const page = `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Thong bao hoc phi ${context.month}-${context.year}</title><style>${noticePrintCSS(format)}</style></head><body><div class="notice-toolbar"><span>${pageData.count} trang - ${context.rows.length} học sinh</span><button onclick="noticePrintValidated()">In / Lưu PDF</button><button onclick="window.close()">Đóng</button></div>${pageData.html}${script}</body></html>`;
  popup.document.open();
  popup.document.write(page);
  popup.document.close();
}

async function noticeDownloadPdf(format = 'a4') {
  let host;
  try {
    const ctx = noticeAssertCurrent();
    if (ctx.rows.length > 120) throw new Error('Vui lòng chia thành từng đợt tối đa 120 học sinh để tránh trình duyệt hết bộ nhớ.');
    loading(true);
    showToast('Đang tạo PDF ' + format.toUpperCase() + '...');
    const [JsPdf, html2canvas] = await Promise.all([noticeEnsureJsPdf(), ensureHtml2CanvasLib()]);
    const data = noticePagesHtml(ctx, format);
    host = document.createElement('div');
    host.className = 'notice-pdf-host';
    host.style.cssText = 'position:fixed;left:0;top:0;width:297mm;z-index:-1000;pointer-events:none;background:#fff;';
    const style = document.createElement('style');
    style.textContent = noticePrintCSS(format);
    host.appendChild(style);
    document.body.appendChild(host);
    const pdf = new JsPdf({ orientation: format === 'a4' ? 'landscape' : 'portrait', unit: 'mm', format: format, compress: true });
    for (let i = 0; i < data.pages.length; i++) {
      const el = document.createElement('div');
      el.innerHTML = data.pages[i];
      host.appendChild(el);
      await Promise.all(Array.from(el.querySelectorAll('img')).map(img => img.decode().catch(() => {
        throw new Error('Không tải được logo hoặc chữ ký. Kiểm tra tài nguyên ảnh.');
      })));
      const node = el.querySelector('.notice-paper');
      if (Array.from(node.querySelectorAll('.notice-card')).some(card => card.scrollHeight > card.clientHeight + 2)) {
        throw new Error('Nội dung quá dài so với khổ A5. Vui lòng rút gọn lời nhắn trước khi xuất PDF.');
      }
      const canvas = await html2canvas(node, { backgroundColor: '#ffffff', scale: 2.65, useCORS: true, logging: false, windowWidth: 1600 });
      if (i) pdf.addPage(format, format === 'a4' ? 'landscape' : 'portrait');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, format === 'a4' ? 297 : 148, 210, undefined, 'FAST');
      el.remove();
    }
    pdf.save(`Thong_bao_hoc_phi_${ctx.month}_${ctx.year}_${ctx.rows.length}HS_${format.toUpperCase()}.pdf`);
    showToast('Đã xuất PDF ' + format.toUpperCase() + '.');
  } catch (e) {
    showError(e);
  } finally {
    if (host) host.remove();
    loading(false);
  }
}
