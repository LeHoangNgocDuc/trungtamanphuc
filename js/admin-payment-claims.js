// ============================================================================
// AN PHÚC EDUCATION V5.7 - ẢNH CHUYỂN KHOẢN, ĐỐI SOÁT HỌC PHÍ & TRẠNG THÁI BOT ZCA
// Không chứa khóa bí mật. Ảnh chuyển khoản chỉ tải theo yêu cầu khi giáo viên mở chi tiết.
// ============================================================================

window.currentPaymentClaims = [];
window.activeClaimDetail = null;
window.claimConfirmInFlight = false;

const CLAIM_STATUS_META = {
  RECEIVED: { label: 'Vừa nhận', cls: 'badge-info' },
  IMAGE_PROCESSING: { label: 'Đang đọc ảnh', cls: 'badge-info' },
  NEEDS_MATCHING: { label: 'Cần bổ sung', cls: 'badge-warning' },
  PENDING_RECONCILIATION: { label: 'Chờ đối soát', cls: 'badge-warning' },
  VERIFIED: { label: 'Đã xác nhận', cls: 'badge-success' },
  REJECTED: { label: 'Đã từ chối', cls: 'badge-danger' },
  DUPLICATE: { label: 'Nghi trùng', cls: 'badge-muted' },
  ERROR: { label: 'Lỗi xử lý', cls: 'badge-danger' },
};

function claimStatusBadge_(status) {
  const s = String(status || '').trim().toUpperCase();
  const meta = CLAIM_STATUS_META[s] || { label: s || 'Không rõ', cls: 'badge-muted' };
  return `<span class="badge ${meta.cls}">${escapeHtml(meta.label)}</span>`;
}

function initClaimDialogLightDismissFallback_() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const dialog = document.getElementById('dialog-payment-claim-detail');
  if (!dialog || dialog.dataset.ldFallback === '1') return;
  dialog.dataset.ldFallback = '1';
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
  dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
}

function initClaimSubTabDates_() {
  const mSel = document.getElementById('clm-filter-month');
  const ySel = document.getElementById('clm-filter-year');
  if (mSel && mSel.options.length <= 1) {
    for (let i = 1; i <= 12; i++) mSel.add(new Option(`Tháng ${i}`, String(i)));
  }
  if (ySel && ySel.options.length <= 1) {
    populateSmartYearSelect('clm-filter-year', { includeAll: true, allLabel: 'Mọi năm', prefix: '', defaultCurrent: false, showHint: true });
  }
}

function switchTuitionSubTab(subTab) {
  const isClaims = subTab === 'claims';
  const btnTuition = document.getElementById('hp-subtab-tuition');
  const btnClaims = document.getElementById('hp-subtab-claims');
  const panelTuition = document.getElementById('hp-panel-tuition');
  const panelClaims = document.getElementById('hp-panel-claims');

  if (btnTuition) {
    btnTuition.setAttribute('aria-selected', isClaims ? 'false' : 'true');
    btnTuition.tabIndex = isClaims ? -1 : 0;
  }
  if (btnClaims) {
    btnClaims.setAttribute('aria-selected', isClaims ? 'true' : 'false');
    btnClaims.tabIndex = isClaims ? 0 : -1;
  }
  if (panelTuition) panelTuition.hidden = isClaims;
  if (panelClaims) panelClaims.hidden = !isClaims;

  if (isClaims) {
    initClaimSubTabDates_();
    loadPaymentClaims();
  }
}

function renderPaymentClaimKpis_(kpis) {
  const k = kpis || {};
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val ?? 0); };
  setTxt('clm-kpi-received', k.received ?? 0);
  setTxt('clm-kpi-pending', k.pending_reconciliation ?? 0);
  setTxt('clm-kpi-verified', k.verified ?? 0);
  setTxt('clm-kpi-needs', k.needs_matching ?? 0);
  setTxt('clm-kpi-duplicate', k.duplicate ?? 0);
  setTxt('clm-kpi-receipts', k.receipts_pending ?? 0);

  const badge = document.getElementById('hp-claims-tab-badge');
  const waitingTotal = Number(k.pending_reconciliation || 0) + Number(k.needs_matching || 0);
  if (badge) {
    badge.textContent = String(waitingTotal);
    badge.style.display = waitingTotal > 0 ? 'inline-flex' : 'none';
  }
}

async function refreshPaymentClaimsBadge() {
  try {
    const res = await callAPI('getPaymentClaims', { limit: 10 }, 'GET');
    if (res?.data?.kpis) renderPaymentClaimKpis_(res.data.kpis);
  } catch (_e) {
    // Im lặng khi backend chưa cập nhật module V5.7
  }
}

async function loadPaymentClaims() {
  initClaimSubTabDates_();
  const tbody = document.getElementById('clm-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Đang tải hồ sơ ảnh chuyển khoản...</td></tr>';

  const params = {
    status: document.getElementById('clm-filter-status')?.value || 'ALL',
    grade: document.getElementById('clm-filter-grade')?.value || '',
    className: document.getElementById('clm-filter-class')?.value || '',
    month: document.getElementById('clm-filter-month')?.value || '',
    year: document.getElementById('clm-filter-year')?.value || '',
    term: document.getElementById('clm-filter-term')?.value.trim() || '',
    limit: 100,
  };

  try {
    const res = await callAPI('getPaymentClaims', params, 'GET');
    const data = res?.data || {};
    const items = Array.isArray(data.items) ? data.items : [];
    window.currentPaymentClaims = items;
    renderPaymentClaimKpis_(data.kpis || {});

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">Chưa có hồ sơ ảnh chuyển khoản nào phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map((it) => {
      const stuText = it.student_name
        ? `<div class="fw-700">${escapeHtml(it.student_name)}</div><div class="text-xs text-muted">${escapeHtml(it.student_id)}</div>`
        : (it.candidate_student_ids?.length
          ? `<span class="text-xs text-warning">Nhiều gợi ý (${it.candidate_student_ids.length} HS)</span>`
          : '<span class="text-xs text-muted">Chưa xác định</span>');
      const amtText = it.claimed_amount > 0 ? `<strong>${formatMoneyVN(it.claimed_amount)} đ</strong>` : '<span class="text-muted">—</span>';
      const periodText = it.month && it.year ? `T${it.month}/${it.year}` : '—';
      const warnIcon = it.warnings?.length
        ? ` <span title="${escapeHtml(it.warnings.join('; '))}" style="color:#b45309;"><i class="bi bi-exclamation-triangle-fill"></i></span>`
        : '';

      return `
        <tr>
          <td data-label="Thời gian" class="text-xs">${escapeHtml(it.created_at || '—')}</td>
          <td data-label="Phụ huynh gửi">${escapeHtml(it.sender_name || '—')}</td>
          <td data-label="Học sinh">${stuText}</td>
          <td data-label="Lớp">${escapeHtml(it.class_info || '—')}</td>
          <td data-label="Số tiền AI" class="text-right num-col">${amtText}</td>
          <td data-label="Kỳ học phí">${escapeHtml(periodText)}</td>
          <td data-label="Mã giao dịch" class="text-xs" style="font-family:monospace;">${escapeHtml(it.transaction_ref || '—')}</td>
          <td data-label="Trạng thái">${claimStatusBadge_(it.status)}${warnIcon}</td>
          <td data-label="Thao tác">
            <button type="button" class="btn btn-sm btn-outline" onclick="openPaymentClaimDetail('${escapeJsSingle(it.claim_id)}')">
              <i class="bi bi-eye"></i> Xem &amp; Đối soát
            </button>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function toggleClaimImageZoom() {
  const img = document.getElementById('clm-detail-img');
  const btn = document.getElementById('clm-zoom-btn');
  if (!img) return;
  const zoomed = img.classList.toggle('is-zoomed');
  if (btn) btn.innerHTML = zoomed ? '<i class="bi bi-zoom-out"></i> Thu nhỏ' : '<i class="bi bi-zoom-in"></i> Phóng lớn';
}

function updateClaimBalancePreview() {
  const sel = document.getElementById('clm-input-student');
  const box = document.getElementById('clm-balance-preview');
  const data = window.activeClaimDetail;
  if (!sel || !box || !data) return;

  const sid = sel.value;
  const cand = (data.candidates || []).find((c) => c.student_id === sid);
  const cat = (data.students_catalog || []).find((c) => c.student_id === sid);
  const expected = Number((cand || cat)?.expected_fee || 0);
  const paid = Number((cand || cat)?.paid_amount || 0);
  const rem = expected > 0 ? Math.max(0, expected - paid) : 0;

  if (!sid) {
    box.innerHTML = '<span class="text-muted">Chọn học sinh để xem số phải thu, đã thu và còn thiếu.</span>';
    return;
  }
  box.innerHTML = `
    <div>Phải thu: <strong>${formatMoneyVN(expected)} đ</strong></div>
    <div>Đã thu: <strong class="text-success">${formatMoneyVN(paid)} đ</strong></div>
    <div>Còn thiếu: <strong class="${rem > 0 ? 'text-danger' : 'text-success'}">${formatMoneyVN(rem)} đ</strong></div>`;
}

async function openPaymentClaimDetail(claimId) {
  initClaimDialogLightDismissFallback_();
  const dialog = document.getElementById('dialog-payment-claim-detail');
  const body = document.getElementById('dialog-claim-body');
  if (!dialog || !body) return;

  body.innerHTML = '<div class="text-center text-muted py-4">Đang tải chi tiết hồ sơ đối soát...</div>';
  dialog.showModal();

  try {
    const detailRes = await callAPI('getPaymentClaimDetail', { claim_id: claimId }, 'GET');
    const data = detailRes?.data || {};
    const c = data.claim || {};
    window.activeClaimDetail = data;

    const isLocked = c.status === 'VERIFIED' || c.status === 'REJECTED';
    const studentOptions = (data.students_catalog || []).map((s) => {
      const selected = s.student_id === c.student_id ? 'selected' : '';
      const isCand = (data.candidates || []).some((x) => x.student_id === s.student_id);
      return `<option value="${escapeHtml(s.student_id)}" ${selected}>${isCand ? '★ ' : ''}${escapeHtml(s.name)} (${escapeHtml(s.class_info)} · ${escapeHtml(s.student_id)})</option>`;
    }).join('');

    const conf = c.field_confidences || {};
    const confChip = (key) => {
      const val = Number(conf[key] || 0);
      if (!val) return '<span class="claim-field-conf low">—</span>';
      const pct = Math.round(val * 100);
      const cls = pct >= 85 ? 'high' : pct >= 60 ? 'mid' : 'low';
      return `<span class="claim-field-conf ${cls}">${pct}%</span>`;
    };

    const warnHtml = c.warnings?.length
      ? `<div class="claim-warn-box"><strong><i class="bi bi-exclamation-triangle-fill"></i> Cảnh báo cần kiểm tra:</strong><ul>${c.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div>`
      : '';

    body.innerHTML = `
      <div class="claim-detail-grid">
        <div class="claim-img-col">
          <div class="claim-img-toolbar">
            <span class="text-xs fw-700">${escapeHtml(c.image_id || '')}</span>
            <button type="button" id="clm-zoom-btn" class="btn btn-xs btn-outline" onclick="toggleClaimImageZoom()"><i class="bi bi-zoom-in"></i> Phóng lớn</button>
          </div>
          <div class="claim-img-stage" id="clm-img-stage">
            <div class="text-sm text-muted py-4">Đang tải ảnh chuyển khoản riêng tư...</div>
          </div>
          <div class="text-xs text-muted mt-1">Người gửi Zalo: <strong>${escapeHtml(c.sender_name || '—')}</strong> · Mã tiếp nhận: <strong>${escapeHtml(c.claim_id)}</strong></div>
        </div>

        <div class="claim-info-col">
          <div class="flex items-center justify-between flex-wrap gap-2" style="margin-bottom:8px;">
            ${claimStatusBadge_(c.status)}
            <span class="text-xs text-muted">Độ tin cậy AI tổng: <strong>${Math.round(Number(c.confidence || 0) * 100)}%</strong> (${escapeHtml(c.extraction_status || '—')})</span>
          </div>
          ${warnHtml}
          <div class="claim-ai-kv">
            <div><span>Ngân hàng</span><b>${escapeHtml(c.bank_name || '—')} ${confChip('bank_name')}</b></div>
            <div><span>Ngày giờ GD</span><b>${escapeHtml(c.transaction_time || '—')} ${confChip('transaction_time')}</b></div>
            <div><span>Mã giao dịch</span><b style="font-family:monospace;">${escapeHtml(c.transaction_ref || '—')} ${confChip('transaction_ref')}</b></div>
            <div><span>Số tiền đọc</span><b>${c.claimed_amount ? formatMoneyVN(c.claimed_amount) + ' VNĐ' : '—'} ${confChip('amount')}</b></div>
            <div class="full"><span>Nội dung chuyển khoản</span><b>${escapeHtml(c.transfer_content || '—')} ${confChip('transfer_content')}</b></div>
          </div>

          <div class="claim-form-box">
            <div class="row">
              <label for="clm-input-student">Học sinh đối soát</label>
              <select id="clm-input-student" onchange="updateClaimBalancePreview()" ${isLocked ? 'disabled' : ''}>
                <option value="">-- Chọn học sinh --</option>
                ${studentOptions}
              </select>
            </div>
            <div id="clm-balance-preview" class="claim-balance-strip"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px;">
              <div class="row">
                <label for="clm-input-month">Tháng</label>
                <input type="number" id="clm-input-month" min="1" max="12" value="${escapeHtml(c.month || '')}" ${isLocked ? 'disabled' : ''}>
              </div>
              <div class="row">
                <label for="clm-input-year">Năm</label>
                <input type="number" id="clm-input-year" min="2020" max="2100" value="${escapeHtml(c.year || '')}" ${isLocked ? 'disabled' : ''}>
              </div>
              <div class="row">
                <label for="clm-input-amount">Số tiền thực nhận (đ)</label>
                <input type="number" id="clm-input-amount" min="0" step="1000" value="${escapeHtml(c.claimed_amount || '')}" ${isLocked ? 'disabled' : ''}>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="row">
                <label for="clm-input-ref">Mã GD ngân hàng</label>
                <input type="text" id="clm-input-ref" value="${escapeHtml(c.transaction_ref || '')}" ${isLocked ? 'disabled' : ''}>
              </div>
              <div class="row">
                <label for="clm-input-method">Hình thức</label>
                <select id="clm-input-method" ${isLocked ? 'disabled' : ''}>
                  <option value="CK" selected>Chuyển khoản (CK)</option>
                  <option value="TM">Tiền mặt (TM)</option>
                </select>
              </div>
            </div>
            <div class="row">
              <label for="clm-input-note">Ghi chú / Lý do (bắt buộc khi từ chối hoặc yêu cầu bổ sung)</label>
              <input type="text" id="clm-input-note" value="${escapeHtml(c.note || '')}" placeholder="Nhập ghi chú kiểm chứng ngân hàng..." ${isLocked ? 'disabled' : ''}>
            </div>
            ${!isLocked ? `
              <div class="row" style="margin-top:6px;">
                <label for="clm-opt-receipt-target">Nơi nhận biên lai Zalo</label>
                <select id="clm-opt-receipt-target">
                  <option value="PARENT_PHONE" selected>Gửi theo SĐT phụ huynh trong hồ sơ (khuyên dùng)</option>
                  <option value="SENDER_THREAD">Gửi về nick Zalo vừa gửi ảnh</option>
                  <option value="BOTH">Gửi cả SĐT phụ huynh &amp; nick gửi ảnh</option>
                </select>
              </div>
              <div class="flex flex-wrap gap-3 text-xs" style="margin-bottom:8px;">
                <label class="inline-check"><input type="checkbox" id="clm-opt-receipt" checked> Gửi biên lai chính thức qua Zalo</label>
                <label class="inline-check"><input type="checkbox" id="clm-opt-link"> Liên kết nick Zalo gửi ảnh này với học sinh (chỉ tick nếu đúng nick chính chủ phụ huynh)</label>
              </div>
            ` : `<div class="text-xs text-muted">Đã xử lý bởi: <strong>${escapeHtml(c.verified_by || '—')}</strong> lúc ${escapeHtml(c.verified_at || '—')}${c.tuition_id ? ` · Mã biên nhận: <strong>${escapeHtml(c.tuition_id)}</strong>` : ''}</div>`}
          </div>

          <div class="claim-actions-bar">
            ${!isLocked ? `
              <button type="button" id="clm-btn-confirm" class="btn btn-success btn-sm" onclick="confirmPaymentClaimUI('${escapeJsSingle(c.claim_id)}')"><i class="bi bi-check-circle-fill"></i> Xác nhận đã đối soát</button>
              <button type="button" class="btn btn-warning btn-sm" onclick="requestMoreInfoClaimUI('${escapeJsSingle(c.claim_id)}')"><i class="bi bi-question-circle"></i> Yêu cầu bổ sung</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="markDuplicateClaimUI('${escapeJsSingle(c.claim_id)}')"><i class="bi bi-files"></i> Đánh dấu trùng</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="rejectPaymentClaimUI('${escapeJsSingle(c.claim_id)}')"><i class="bi bi-x-circle"></i> Từ chối</button>
            ` : ''}
            <button type="button" class="btn btn-outline btn-sm" onclick="viewClaimStudentHistory()">Xem lịch sử GD</button>
          </div>
        </div>
      </div>`;

    updateClaimBalancePreview();

    // Tải ảnh chuyển khoản riêng tư theo yêu cầu
    const stage = document.getElementById('clm-img-stage');
    if (stage) {
      if (!c.has_image) {
        stage.innerHTML = '<div class="text-sm text-muted py-4">Hồ sơ này chưa có ảnh sao lưu trên Google Drive.</div>';
      } else {
        callAPI('getPaymentClaimImage', { claim_id: claimId }, 'GET')
          .then((imgRes) => {
            const url = imgRes?.data?.data_url;
            if (url && /^data:image\//i.test(url)) {
              stage.innerHTML = `<img id="clm-detail-img" class="claim-detail-img" src="${url}" alt="Ảnh chuyển khoản ${escapeHtml(claimId)}" onclick="toggleClaimImageZoom()">`;
            } else {
              stage.innerHTML = '<div class="text-sm text-muted py-4">Không giải mã được ảnh xem trước.</div>';
            }
          })
          .catch((e) => {
            stage.innerHTML = `<div class="text-sm text-danger py-4">${escapeHtml(e.message)}</div>`;
          });
      }
    }
  } catch (err) {
    body.innerHTML = `<div class="text-center text-danger py-4">${escapeHtml(err.message)}</div>`;
  }
}

async function confirmPaymentClaimUI(claimId) {
  if (window.claimConfirmInFlight) return;
  const studentId = document.getElementById('clm-input-student')?.value || '';
  const month = Number(document.getElementById('clm-input-month')?.value || 0);
  const year = Number(document.getElementById('clm-input-year')?.value || 0);
  const amount = Number(document.getElementById('clm-input-amount')?.value || 0);
  const transactionRef = document.getElementById('clm-input-ref')?.value.trim() || '';
  const method = document.getElementById('clm-input-method')?.value || 'CK';
  const note = document.getElementById('clm-input-note')?.value.trim() || '';
  const sendReceipt = Boolean(document.getElementById('clm-opt-receipt')?.checked);
  const receiptTarget = document.getElementById('clm-opt-receipt-target')?.value || 'PARENT_PHONE';
  const saveZaloLink = Boolean(document.getElementById('clm-opt-link')?.checked);

  if (!studentId || !month || !year || amount <= 0) {
    showToast('Vui lòng chọn Học sinh, Kỳ học phí và Số tiền thực nhận > 0.', 'warning');
    return;
  }
  if (!confirm(`Xác nhận đã KIỂM TRA TÀI KHOẢN NGÂN HÀNG thực nhận ${formatMoneyVN(amount)} VNĐ cho kỳ T${month}/${year}?\nHành động này sẽ ghi học phí vào Google Sheets${sendReceipt ? ' và xếp biên lai Zalo' : ''}.`)) return;

  const btn = document.getElementById('clm-btn-confirm');
  window.claimConfirmInFlight = true;
  if (btn) btn.disabled = true;
  loading(true);
  try {
    const clientRequestId = 'CLAIM_' + claimId;
    const res = await callAPI('confirmPaymentClaim', {
      claim_id: claimId,
      student_id: studentId,
      month,
      year,
      amount,
      method,
      transaction_ref: transactionRef,
      client_request_id: clientRequestId,
      note,
      send_receipt: sendReceipt,
      receipt_target: receiptTarget,
      save_zalo_link: saveZaloLink,
    }, 'POST');
    const tx = res?.data?.transaction || {};
    showToast(`Đã xác nhận thu ${formatMoneyVN(tx.amount || amount)} VNĐ (${tx.payment_status === 'PARTIAL' ? `Đóng một phần, còn ${formatMoneyVN(tx.remaining_amount)} đ` : 'Đã đóng đủ'}).`);
    document.getElementById('dialog-payment-claim-detail')?.close();
    clearClientApiCache();
    await Promise.all([
      loadPaymentClaims(),
      typeof loadTuitionStatus === 'function' ? loadTuitionStatus() : Promise.resolve(),
      typeof loadTuitionHistory === 'function' ? loadTuitionHistory() : Promise.resolve(),
    ]);
  } catch (err) {
    showError(err);
  } finally {
    window.claimConfirmInFlight = false;
    if (btn) btn.disabled = false;
    loading(false);
  }
}

async function requestMoreInfoClaimUI(claimId) {
  const note = document.getElementById('clm-input-note')?.value.trim() || 'Vui lòng gửi ảnh chụp rõ hơn kèm Họ tên và Lớp của học sinh.';
  loading(true);
  try {
    await callAPI('requestPaymentClaimMoreInfo', { claim_id: claimId, note, notify_parent: true }, 'POST');
    showToast('Đã chuyển trạng thái Cần bổ sung và xếp tin nhắc phụ huynh.');
    document.getElementById('dialog-payment-claim-detail')?.close();
    await loadPaymentClaims();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function markDuplicateClaimUI(claimId) {
  const note = document.getElementById('clm-input-note')?.value.trim() || 'Giáo viên đánh dấu giao dịch trùng';
  if (!confirm(`Đánh dấu hồ sơ ${claimId} là TRÙNG LẶP?`)) return;
  loading(true);
  try {
    await callAPI('markPaymentClaimDuplicate', { claim_id: claimId, note }, 'POST');
    showToast('Đã đánh dấu hồ sơ trùng.');
    document.getElementById('dialog-payment-claim-detail')?.close();
    await loadPaymentClaims();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function rejectPaymentClaimUI(claimId) {
  const note = document.getElementById('clm-input-note')?.value.trim() || '';
  if (!note) {
    showToast('Vui lòng nhập lý do từ chối vào ô Ghi chú.', 'warning');
    document.getElementById('clm-input-note')?.focus();
    return;
  }
  if (!confirm(`Từ chối hồ sơ ${claimId} với lý do: "${note}"?`)) return;
  loading(true);
  try {
    await callAPI('rejectPaymentClaim', { claim_id: claimId, reason: note }, 'POST');
    showToast('Đã từ chối hồ sơ đối soát.');
    document.getElementById('dialog-payment-claim-detail')?.close();
    await loadPaymentClaims();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function viewClaimStudentHistory() {
  const sid = document.getElementById('clm-input-student')?.value || '';
  if (!sid) return showToast('Chưa chọn học sinh.', 'warning');
  const sel = document.getElementById('clm-input-student');
  const label = sel?.options[sel.selectedIndex]?.text || sid;
  if (typeof openStudentTuitionHistory === 'function') {
    openStudentTuitionHistory(sid, label);
  }
}

/* ==================== TRẠNG THÁI BOT ZALO ZCA-JS ==================== */
async function loadZaloBotStatusPanel() {
  const card = document.getElementById('zalo-bot-status-card');
  if (!card) return;
  try {
    const res = await callAPI('getZaloBotStatus', {}, 'GET');
    const b = res?.data || {};
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v ?? '—'); };

    const onlineBadge = document.getElementById('zbot-online-badge');
    if (onlineBadge) {
      onlineBadge.className = 'badge ' + (b.online ? 'badge-success' : 'badge-danger');
      onlineBadge.textContent = b.online ? 'Bot Online' : 'Bot Offline';
    }
    const listenerBadge = document.getElementById('zbot-listener-badge');
    if (listenerBadge) {
      listenerBadge.className = 'badge ' + (b.listener_ready ? 'badge-success' : 'badge-muted');
      listenerBadge.textContent = b.listener_ready ? 'Listener sẵn sàng' : 'Listener chưa sẵn sàng';
    }

    setTxt('zbot-last-hb', b.last_heartbeat_at ? `${b.last_heartbeat_at}${b.heartbeat_age_sec != null ? ` (${b.heartbeat_age_sec}s trước)` : ''}` : 'Chưa nhận heartbeat');
    setTxt('zbot-waiting-cnt', b.queue_counts?.waiting ?? 0);
    setTxt('zbot-failed-cnt', b.queue_counts?.failed ?? 0);
    setTxt('zbot-review-cnt', b.queue_counts?.review_required ?? 0);
    setTxt('zbot-images-cnt', b.processed_images ?? 0);
    setTxt('zbot-secret-fp', b.bot_secret_configured ? b.bot_secret_fingerprint : 'Chưa cấu hình');

    const modeSel = document.getElementById('zbot-sender-mode-select');
    if (modeSel && b.sender_mode) modeSel.value = b.sender_mode;

    const alertEl = document.getElementById('zbot-security-alert');
    if (alertEl) {
      if (b.security_alert) {
        alertEl.style.display = 'block';
        alertEl.textContent = '⚠ ' + b.security_alert;
      } else {
        alertEl.style.display = 'none';
      }
    }
  } catch (_e) {
    const onlineBadge = document.getElementById('zbot-online-badge');
    if (onlineBadge) {
      onlineBadge.className = 'badge badge-muted';
      onlineBadge.textContent = 'Backend chưa bật V5.7';
    }
  } finally {
    if (typeof loadZaloChatbotAdminPanels === 'function') loadZaloChatbotAdminPanels();
  }
}

async function saveZaloSenderModeUI() {
  const mode = document.getElementById('zbot-sender-mode-select')?.value || 'LEGACY_PYTHON';
  if (!confirm(`Chuyển chế độ gửi Zalo (ZALO_SENDER_MODE) sang "${mode}"?\nHệ thống sẽ không tự chạy lại các tin cũ.`)) return;
  loading(true);
  try {
    const res = await callAPI('setZaloSenderMode', { mode }, 'POST');
    showToast(res?.data?.message || `Đã chuyển sang ${mode}.`);
    await loadZaloBotStatusPanel();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}
