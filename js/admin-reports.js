/**
 * AN PHUC EDUCATION V5.0 - Reports & Situation Analytics Module
 * Doanh thu TM/CK, Bao cao buoi day theo lop (+ cau hinh nhom Zalo lop),
 * Danh sach chua dong / No 2 thang / Vang 2K lien tiep, Xuat Excel CK,
 * va Bao cao tinh hinh hoc tap & hoc phi nhieu thang.
 */

window.CURRENT_REPORT_BUNDLE = null;
window.CURRENT_SITUATION_ROWS = [];

async function loadReportBundle() {
  const month = document.getElementById('tk-thang')?.value;
  const year = document.getElementById('tk-nam')?.value;
  const grade = document.getElementById('tk-khoi')?.value || '';
  const className = document.getElementById('tk-lop')?.value || '';
  if (!month || !year) return;

  try {
    const res = await callAPI('getReportBundle', { month, year, grade, className }, 'GET');
    const bundle = res?.data || {};
    window.CURRENT_REPORT_BUNDLE = bundle;
    const st = bundle.statistics || {};
    const lessons = Array.isArray(bundle.lesson_report) ? bundle.lesson_report : [];

    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setText('tk-kpi-total', formatMoneyVN(st.total_revenue || 0));
    setText('tk-kpi-cash', formatMoneyVN(st.cash_total || 0));
    setText('tk-kpi-transfer', formatMoneyVN(st.transfer_total || 0));
    setText('tk-kpi-paid-ratio', `${st.paid_count ?? 0}/${st.total_students ?? 0} HS`);
    setText('tk-kpi-unpaid2', `${(st.unpaid_two_months_list || []).length} HS`);
    setText('tk-kpi-absent2k', `${(st.absent_list || []).length} HS`);

    renderLessonReportTable_(lessons);
    renderReportSubTables_(st);
  } catch (err) {
    showError(err);
  }
}

function renderLessonReportTable_(lessons) {
  const tbody = document.getElementById('tk-lesson-body');
  if (!tbody) return;
  if (!lessons.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Tháng này chưa ghi nhận buổi dạy nào.</td></tr>';
    return;
  }
  tbody.innerHTML = lessons.map(item => `
    <tr>
      <td><span class="badge badge-primary">${escapeHtml(item.class_name)}</span></td>
      <td><strong>${item.total_sessions} buổi</strong></td>
      <td class="text-xs text-muted">${escapeHtml(item.dates_str || '—')}</td>
      <td>
        <span class="text-sm">${item.zalo_name ? escapeHtml(item.zalo_name) : '<span class="text-danger">Chưa gắn nhóm</span>'}</span>
        <button class="btn btn-xs btn-outline ml-2" onclick="promptClassZaloGroup('${escapeJsSingle(item.grade)}','${escapeJsSingle(item.class_code)}','${escapeJsSingle(item.zalo_name || '')}')">Sửa nhóm</button>
      </td>
      <td class="text-right">
        <button class="btn btn-sm btn-primary" onclick="sendSingleClassLesson('${escapeJsSingle(item.grade)}','${escapeJsSingle(item.class_code)}')">Gửi Zalo lớp</button>
      </td>
    </tr>`).join('');
}

function renderReportSubTables_(st) {
  const paidBody = document.getElementById('tk-paid-body');
  if (paidBody) {
    const list = (st.paid_list || []).slice().sort(compareVietnameseName);
    paidBody.innerHTML = !list.length
      ? '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có học sinh đóng học phí tháng này.</td></tr>'
      : list.map((r, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
          <td>${formatMoneyVN(r.amount || 0)}</td>
          <td><span class="badge ${r.method === 'CK' ? 'badge-primary' : 'badge-success'}">${escapeHtml(r.method || '')}</span></td>
          <td class="text-xs text-muted">${escapeHtml(r.paid_at || '')}</td>
        </tr>`).join('');
  }

  const unpaidBody = document.getElementById('tk-unpaid-body');
  if (unpaidBody) {
    const list = (st.unpaid_list || []).slice().filter(r => !isStudentFeeExempt(r) && !isStudentPaused(r)).sort(compareVietnameseName);
    unpaidBody.innerHTML = !list.length
      ? '<tr><td colspan="4" class="text-center text-success py-3">Tất cả học sinh đều đã đóng đủ học phí tháng này!</td></tr>'
      : list.map((r, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
          <td>${escapeHtml(r.parent_phone || r.zalo_name || '—')}</td>
          <td>${formatMoneyVN(r.expected_fee || 0)}</td>
        </tr>`).join('');
  }

  const debt2Body = document.getElementById('tk-debt2-body');
  if (debt2Body) {
    const list = (st.unpaid_two_months_list || []).slice().filter(r => !isStudentFeeExempt(r) && !isStudentPaused(r)).sort(compareVietnameseName);
    debt2Body.innerHTML = !list.length
      ? '<tr><td colspan="4" class="text-center text-success py-3">Không có học sinh nợ liên tiếp từ 2 tháng.</td></tr>'
      : list.map((r, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
          <td>${escapeHtml(r.parent_phone || r.zalo_name || '—')}</td>
          <td><span class="badge badge-danger">${formatMoneyVN(r.expected_fee || 0)}/tháng</span></td>
        </tr>`).join('');
  }

  const k2Body = document.getElementById('tk-absent2k-body');
  if (k2Body) {
    const list = (st.absent_list || []).slice().filter(r => !isStudentPaused(r)).sort(compareVietnameseName);
    k2Body.innerHTML = !list.length
      ? '<tr><td colspan="4" class="text-center text-success py-3">Không có học sinh nghỉ không phép từ 2 buổi liên tiếp.</td></tr>'
      : list.map((r, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>${escapeHtml(r.name)} (${escapeHtml(r.class_info || '')})</td>
          <td><span class="badge badge-danger">${r.absent_count || 2} buổi K</span></td>
          <td class="text-xs">${escapeHtml(r.absent_dates || '')}</td>
        </tr>`).join('');
  }
}

async function promptClassZaloGroup(grade, classCodeVal, currentName) {
  const name = prompt(`Nhập tên nhóm Zalo chính xác của lớp ${grade}${classCodeVal}:`, currentName || `Toán ${grade}${classCodeVal}`);
  if (name === null) return;
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    showToast('Tên nhóm Zalo phải có ít nhất 2 ký tự.', 'warning');
    return;
  }
  loading(true);
  try {
    await callAPI('saveClassZaloGroup', { grade, className: classCodeVal, zalo_name: trimmed }, 'POST');
    clearClientApiCache();
    showToast(`Đã lưu nhóm Zalo "${trimmed}" cho lớp ${grade}${classCodeVal}.`);
    await loadReportBundle();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendSingleClassLesson(grade, classCodeVal) {
  const month = document.getElementById('tk-thang')?.value;
  const year = document.getElementById('tk-nam')?.value;
  if (!confirm(`Gửi báo cáo số buổi học tháng ${month}/${year} vào nhóm Zalo lớp ${grade}${classCodeVal}?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendClassLessonReport', { grade, className: classCodeVal, month, year }, 'POST');
    const d = res?.data || {};
    showToast(d.duplicate ? (d.message || 'Tin cùng tháng đang ở hàng đợi.') : `Đã xếp hàng gửi báo cáo lớp ${d.class_name} (${d.total_sessions} buổi).`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendAllClassLessons() {
  const month = document.getElementById('tk-thang')?.value;
  const year = document.getElementById('tk-nam')?.value;
  if (!confirm(`Gửi báo cáo tổng hợp số buổi học T${month}/${year} tới TẤT CẢ các nhóm lớp đã cấu hình Zalo?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendBulkClassLessonReports', { month, year }, 'POST');
    const d = res?.data || {};
    showToast(`Đã xếp hàng ${d.queued ?? 0} nhóm lớp (Chưa gắn nhóm: ${d.skipped_no_zalo ?? 0}, Trùng: ${d.duplicate ?? 0}).`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function exportPaidTransferExcel() {
  const st = window.CURRENT_REPORT_BUNDLE?.statistics;
  if (!st || !Array.isArray(st.paid_list)) {
    showToast('Vui lòng tải báo cáo tháng trước khi xuất Excel.', 'warning');
    return;
  }
  const month = document.getElementById('tk-thang')?.value;
  const year = document.getElementById('tk-nam')?.value;
  const ckRows = st.paid_list.filter(r => String(r.method || '').toUpperCase() === 'CK');
  if (!ckRows.length) {
    showToast('Tháng này chưa có giao dịch chuyển khoản nào.', 'warning');
    return;
  }
  const XLSX = await ensureXlsxLib();
  const wsData = [
    ['STT', 'Ma_HS', 'Ho_Ten', 'Lop', 'So_Tien', 'Hinh_Thuc', 'Thoi_Gian_Dong'],
    ...ckRows.map((r, i) => [i + 1, r.student_id, r.name, r.class_info || `${r.grade}${r.class}`, Number(r.amount || 0), 'CK', r.paid_at || ''])
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [{ wch: 6 }, { wch: 15 }, { wch: 24 }, { wch: 10 }, { wch: 14 }, { wch: 12 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'ChuyenKhoan');
  XLSX.writeFile(wb, `DoiSoat_ChuyenKhoan_T${month}_${year}.xlsx`);
  showToast(`Đã xuất ${ckRows.length} giao dịch chuyển khoản!`);
}

/* ==================== BAO CAO TINH HINH HOC TAP & HOC PHI NHIEU THANG ==================== */

function getSelectedSituationPeriods_() {
  const year = document.getElementById('sit-year')?.value || String(new Date().getFullYear());
  const checked = Array.from(document.querySelectorAll('.sit-month-cb:checked')).map(cb => Number(cb.value)).filter(Boolean);
  const months = checked.length ? checked : [Number(document.getElementById('tk-thang')?.value || (new Date().getMonth() + 1))];
  return {
    year,
    months: months.join(','),
    periods: months.map(m => `${year}-${String(m).padStart(2, '0')}`).join(',')
  };
}

async function loadSituationReport() {
  const grade = document.getElementById('tk-khoi')?.value || '';
  const className = document.getElementById('tk-lop')?.value || '';
  const term = document.getElementById('sit-search-term')?.value.trim() || '';
  const tbody = document.getElementById('sit-table-body');
  if (!tbody) return;
  if (!className && term.length < 2) {
    showToast('Vui lòng chọn Lớp hoặc nhập >= 2 ký tự tên/SĐT học sinh để xem báo cáo tình hình.', 'warning');
    return;
  }
  const sel = getSelectedSituationPeriods_();
  tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Đang tổng hợp dữ liệu nhiều tháng...</td></tr>';
  try {
    const res = await callAPI('getStudentSituationReport', {
      grade,
      className,
      term,
      year: sel.year,
      months: sel.months,
      periods: sel.periods
    }, 'GET');
    const items = (Array.isArray(res?.data) ? res.data : []).slice().sort(compareVietnameseName);
    window.CURRENT_SITUATION_ROWS = items;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Không tìm thấy học sinh phù hợp.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map((r, idx) => {
      const badges = [
        isStudentPaused(r) ? '<span class="badge badge-warning" style="margin-left:6px;">Nghỉ tạm thời</span>' : '',
        isStudentFeeExempt(r) ? '<span class="badge badge-info" style="margin-left:6px;">Miễn phí</span>' : ''
      ].filter(Boolean).join('');
      const feeBlock = isStudentFeeExempt(r)
        ? '<span class="badge badge-info">Miễn học phí</span>'
        : isStudentPaused(r)
          ? '<span class="badge badge-warning">Nghỉ tạm thời</span>'
          : `<div class="text-success">Đã đóng: ${escapeHtml(r.paid_months || '—')} (${formatMoneyVN(r.paid_total || 0)})</div>${r.unpaid_months ? `<div class="text-danger">Chưa đóng: ${escapeHtml(r.unpaid_months)} (${formatMoneyVN(r.unpaid_total || 0)})</div>` : ''}`;
      return `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td>
          <div class="fw-700">${escapeHtml(r.name)}${badges}</div>
          <div class="text-xs text-muted">${escapeHtml(r.class_info || '—')}</div>
        </td>
        <td class="text-xs">
          Có mặt: <strong>${r.present_count}/${r.total_sessions}</strong> • P: ${r.permitted_absence_count} • <span class="text-danger">K: ${r.unexcused_absence_count}</span>
        </td>
        <td class="text-xs">${feeBlock}</td>
        <td class="text-xs text-muted">${escapeHtml(r.scores_summary || 'Chưa có điểm')}</td>
        <td class="text-right">
          <div class="row-actions">
            <button class="btn btn-xs btn-outline" onclick="sendOneSituationZalo('${escapeJsSingle(r.student_id)}')">Gửi tình hình</button>
            ${r.unpaid_periods?.length && !isStudentFeeExempt(r) && !isStudentPaused(r) ? `<button class="btn btn-xs btn-primary" onclick="sendOneMultiMonthZalo('${escapeJsSingle(r.student_id)}')">Nhắc gộp</button>` : ''}
          </div>
        </td>
      </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function sendOneSituationZalo(studentId) {
  const sel = getSelectedSituationPeriods_();
  loading(true);
  try {
    await callAPI('sendStudentSituationReport', { student_id: studentId, year: sel.year, months: sel.months, periods: sel.periods }, 'POST');
    showToast(`Đã đưa báo cáo tình hình của ${studentId} vào hàng đợi Zalo.`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendBulkSituationZalo() {
  const grade = document.getElementById('tk-khoi')?.value || '';
  const className = document.getElementById('tk-lop')?.value || '';
  const term = document.getElementById('sit-search-term')?.value.trim() || '';
  if (!className && term.length < 2) {
    showToast('Vui lòng chọn Lớp hoặc nhập tìm kiếm trước khi gửi hàng loạt.', 'warning');
    return;
  }
  const sel = getSelectedSituationPeriods_();
  if (!confirm(`Gửi báo cáo tình hình tổng hợp (${sel.months}/${sel.year}) qua Zalo cho toàn bộ học sinh đang hiển thị?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendBulkStudentSituationReports', { grade, className, term, year: sel.year, months: sel.months, periods: sel.periods }, 'POST');
    const d = res?.data || {};
    showToast(`Đã xếp hàng ${d.queued ?? 0}/${d.total ?? 0} báo cáo tình hình.`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendOneMultiMonthZalo(studentId) {
  const sel = getSelectedSituationPeriods_();
  loading(true);
  try {
    const res = await callAPI('sendMultiMonthTuitionReminder', { student_id: studentId, year: sel.year, months: sel.months, periods: sel.periods }, 'POST');
    const d = res?.data || {};
    showToast(`Đã xếp hàng nhắc nợ gộp (${d.unpaid_months || ''}) cho ${studentId}.`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function sendBulkMultiMonthZalo() {
  const grade = document.getElementById('tk-khoi')?.value || '';
  const className = document.getElementById('tk-lop')?.value || '';
  const term = document.getElementById('sit-search-term')?.value.trim() || '';
  if (!className && term.length < 2) {
    showToast('Vui lòng chọn Lớp hoặc tìm kiếm trước khi gửi nhắc nợ gộp.', 'warning');
    return;
  }
  const sel = getSelectedSituationPeriods_();
  if (!confirm(`Gửi tin nhắc học phí gộp nhiều tháng (${sel.months}/${sel.year}) cho các em còn nợ?`)) return;
  loading(true);
  try {
    const res = await callAPI('sendBulkMultiMonthTuitionReminders', { grade, className, term, year: sel.year, months: sel.months, periods: sel.periods }, 'POST');
    const d = res?.data || {};
    showToast(`Đã xếp hàng ${d.queued ?? 0} tin nhắc nợ gộp.`);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}
