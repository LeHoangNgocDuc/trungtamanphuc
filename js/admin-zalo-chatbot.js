// ============================================================================
// AN PHÚC EDUCATION V5.8 - DUYỆT LIÊN KẾT ZALO PHỤ HUYNH & PHÂN QUYỀN GIÁO VIÊN
// Không chứa khóa bí mật. Toàn bộ thao tác phê duyệt/thu hồi kiểm tra quyền tại Backend.
// ============================================================================

(function () {
  let _chatbotUiBound = false;

  const REQ_STATUS_MAP = {
    PENDING: { label: 'Chờ duyệt', cls: 'badge-warning' },
    APPROVED: { label: 'Đã phê duyệt', cls: 'badge-success' },
    REJECTED: { label: 'Đã từ chối', cls: 'badge-danger' },
  };

  function setStatusLive_(id, text, isError) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || '';
    el.className = 'text-xs ' + (isError ? 'text-danger' : 'text-success');
  }

  function renderAccessRequests_(data) {
    const tbody = document.getElementById('zcb-requests-body');
    const badge = document.getElementById('zcb-req-pending-badge');
    const linksBody = document.getElementById('zcb-active-links-body');
    const items = Array.isArray(data?.items) ? data.items : [];
    const activeLinks = Array.isArray(data?.active_links) ? data.active_links : [];
    const pendingCount = Number(data?.pending_count || 0);

    if (badge) {
      badge.textContent = `${pendingCount} chờ duyệt`;
      badge.className = 'badge ' + (pendingCount > 0 ? 'badge-warning' : 'badge-muted');
    }

    if (tbody) {
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Chưa có yêu cầu liên kết Zalo nào từ phụ huynh.</td></tr>';
      } else {
        tbody.innerHTML = items.map((r) => {
          const meta = REQ_STATUS_MAP[r.status] || { label: r.status || '—', cls: 'badge-muted' };
          const actions = r.status === 'PENDING'
            ? `<div class="flex flex-wrap gap-1">
                 <button type="button" class="btn btn-xs btn-success" data-zcb-action="approve-req" data-req-id="${escapeHtml(r.request_id)}">Xác minh &amp; Phê duyệt</button>
                 <button type="button" class="btn btn-xs btn-danger" data-zcb-action="reject-req" data-req-id="${escapeHtml(r.request_id)}">Từ chối</button>
               </div>`
            : `<span class="text-xs text-muted">${escapeHtml(r.reviewed_by || 'Đã xử lý')}</span>`;
          return `
            <tr>
              <th>${escapeHtml(r.student_name || '—')}</th>
              <td>${escapeHtml(r.class_info || '—')}</td>
              <td>${escapeHtml(r.sender_name || 'Không tên')}</td>
              <td>${escapeHtml(r.created_at || '—')}</td>
              <td><span class="badge ${meta.cls}">${escapeHtml(meta.label)}</span></td>
              <td>${actions}</td>
            </tr>`;
        }).join('');
      }
    }

    if (linksBody) {
      if (!activeLinks.length) {
        linksBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có tài khoản Zalo phụ huynh nào được liên kết.</td></tr>';
      } else {
        linksBody.innerHTML = activeLinks.map((l) => `
          <tr>
            <th>${escapeHtml(l.student_name || l.student_id)}</th>
            <td>${escapeHtml(l.class_info || '—')}</td>
            <td><code>${escapeHtml(l.zalo_user_id || l.zalo_thread_id || '—')}</code></td>
            <td>${escapeHtml(l.verified_at || '—')}</td>
            <td><button type="button" class="btn btn-xs btn-outline" data-zcb-action="revoke-link" data-link-id="${escapeHtml(l.contact_link_id)}">Thu hồi</button></td>
          </tr>`).join('');
      }
    }
  }

  function renderAuthorizedTeachers_(data) {
    const tbody = document.getElementById('zcb-teachers-body');
    if (!tbody) return;
    const items = Array.isArray(data?.items) ? data.items : [];
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Chưa có giáo viên nào được cấp quyền Chatbot Zalo.</td></tr>';
      return;
    }
    tbody.innerHTML = items.map((t) => {
      const statusBadge = t.active
        ? '<span class="badge badge-success">Đang hoạt động</span>'
        : '<span class="badge badge-danger">Đã thu hồi</span>';
      const classText = t.allowed_class_ids === '*' ? 'Toàn trung tâm (*)' : t.allowed_class_ids;
      return `
        <tr>
          <th>${escapeHtml(t.teacher_name || '—')}</th>
          <td>${escapeHtml(t.registered_phone || '—')}</td>
          <td><code>${escapeHtml(t.zalo_user_id || '—')}</code></td>
          <td>${escapeHtml(classText || '—')}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-outline" data-zcb-action="edit-teacher"
                data-tid="${escapeHtml(t.teacher_id)}"
                data-name="${escapeHtml(t.teacher_name)}"
                data-phone="${escapeHtml(t.registered_phone)}"
                data-zuid="${escapeHtml(t.zalo_user_id)}"
                data-classes="${escapeHtml(t.allowed_class_ids)}"
                data-role="${escapeHtml(t.role || 'TEACHER')}">Sửa</button>
              <button type="button" class="btn btn-xs ${t.active ? 'btn-danger' : 'btn-success'}"
                data-zcb-action="toggle-teacher"
                data-tid="${escapeHtml(t.teacher_id)}"
                data-next-active="${t.active ? 'false' : 'true'}">${t.active ? 'Thu hồi' : 'Bật lại'}</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function bindEventsOnce_() {
    if (_chatbotUiBound) return;
    _chatbotUiBound = true;

    const root = document.getElementById('tab-zalo');
    if (root) {
      root.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-zcb-action]');
        if (!btn) return;
        const action = btn.dataset.zcbAction;

        if (action === 'approve-req') {
          const reqId = btn.dataset.reqId;
          if (!reqId) return;
          if (!confirm('Xác nhận đã kiểm tra thông tin phụ huynh và phê duyệt liên kết Zalo này?')) return;
          btn.disabled = true;
          try {
            await callAPI('approveZaloAccessRequest', { request_id: reqId }, 'POST');
            setStatusLive_('zcb-req-status', 'Đã phê duyệt liên kết và xếp hàng tin chào mừng gửi phụ huynh.', false);
            showToast('Đã phê duyệt liên kết Zalo phụ huynh.');
            await loadZaloChatbotAdminPanels();
          } catch (err) {
            setStatusLive_('zcb-req-status', err.message || 'Không phê duyệt được yêu cầu.', true);
            showError(err);
            btn.disabled = false;
          }
        } else if (action === 'reject-req') {
          const reqId = btn.dataset.reqId;
          if (!reqId) return;
          const reason = prompt('Nhập lý do từ chối yêu cầu liên kết:', 'Không khớp thông tin phụ huynh đã đăng ký');
          if (reason === null) return;
          btn.disabled = true;
          try {
            await callAPI('rejectZaloAccessRequest', { request_id: reqId, reason }, 'POST');
            setStatusLive_('zcb-req-status', 'Đã từ chối yêu cầu liên kết.', false);
            showToast('Đã từ chối yêu cầu liên kết.');
            await loadZaloChatbotAdminPanels();
          } catch (err) {
            setStatusLive_('zcb-req-status', err.message || 'Lỗi từ chối yêu cầu.', true);
            showError(err);
            btn.disabled = false;
          }
        } else if (action === 'revoke-link') {
          const linkId = btn.dataset.linkId;
          if (!linkId) return;
          if (!confirm('Thu hồi quyền tra cứu của tài khoản Zalo phụ huynh này?')) return;
          btn.disabled = true;
          try {
            await callAPI('deleteZaloContactLink', { contact_link_id: linkId }, 'POST');
            showToast('Đã thu hồi liên kết phụ huynh.');
            await loadZaloChatbotAdminPanels();
          } catch (err) {
            showError(err);
            btn.disabled = false;
          }
        } else if (action === 'edit-teacher') {
          const f = document.getElementById('zcb-teacher-form');
          if (!f) return;
          f.elements.teacher_id.value = btn.dataset.tid || '';
          f.elements.teacher_name.value = btn.dataset.name || '';
          f.elements.registered_phone.value = btn.dataset.phone || '';
          f.elements.zalo_user_id.value = btn.dataset.zuid || '';
          f.elements.allowed_class_ids.value = btn.dataset.classes || '';
          f.elements.role.value = btn.dataset.role || 'TEACHER';
          const details = document.getElementById('zcb-teacher-details');
          if (details) details.open = true;
          f.elements.teacher_name.focus();
        } else if (action === 'toggle-teacher') {
          const tid = btn.dataset.tid;
          const nextActive = btn.dataset.nextActive === 'true';
          if (!tid) return;
          const msg = nextActive
            ? 'Kích hoạt lại quyền tra cứu Chatbot cho giáo viên này?'
            : 'Thu hồi quyền tra cứu Chatbot của giáo viên này ngay lập tức?';
          if (!confirm(msg)) return;
          btn.disabled = true;
          try {
            await callAPI('toggleZaloAuthorizedTeacher', { teacher_id: tid, active: nextActive }, 'POST');
            showToast(nextActive ? 'Đã kích hoạt lại quyền giáo viên.' : 'Đã thu hồi quyền giáo viên.');
            await loadZaloChatbotAdminPanels();
          } catch (err) {
            showError(err);
            btn.disabled = false;
          }
        }
      });
    }

    const form = document.getElementById('zcb-teacher-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const payload = {
          teacher_id: form.elements.teacher_id.value.trim(),
          teacher_name: form.elements.teacher_name.value.trim(),
          registered_phone: form.elements.registered_phone.value.trim(),
          zalo_user_id: form.elements.zalo_user_id.value.trim(),
          allowed_class_ids: form.elements.allowed_class_ids.value.trim(),
          role: form.elements.role.value || 'TEACHER',
          permissions: form.elements.role.value === 'ADMIN' ? 'READ_CLASS,QUICK_RECORD' : 'READ_CLASS',
          active: true,
        };
        if (!payload.teacher_name || !payload.zalo_user_id || !payload.allowed_class_ids) {
          setStatusLive_('zcb-teacher-status', 'Vui lòng nhập đầy đủ Tên giáo viên, Zalo User ID và Các lớp phụ trách.', true);
          return;
        }
        if (submitBtn) submitBtn.disabled = true;
        try {
          await callAPI('saveZaloAuthorizedTeacher', payload, 'POST');
          form.reset();
          form.elements.teacher_id.value = '';
          setStatusLive_('zcb-teacher-status', 'Đã lưu phân quyền Chatbot giáo viên.', false);
          showToast('Đã lưu quyền Chatbot giáo viên.');
          await loadZaloChatbotAdminPanels();
        } catch (err) {
          setStatusLive_('zcb-teacher-status', err.message || 'Không lưu được thông tin giáo viên.', true);
          showError(err);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }
  }

  async function loadZaloChatbotAdminPanels() {
    bindEventsOnce_();
    try {
      const [reqRes, tchRes] = await Promise.all([
        callAPI('getZaloAccessRequests', {}, 'GET'),
        callAPI('getZaloAuthorizedTeachers', {}, 'GET'),
      ]);
      renderAccessRequests_(reqRes?.data || {});
      renderAuthorizedTeachers_(tchRes?.data || {});
    } catch (_e) {
      // Im lặng khi backend chưa cập nhật V5.8
    }
  }

  window.loadZaloChatbotAdminPanels = loadZaloChatbotAdminPanels;
})();
