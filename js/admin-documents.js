/**
 * AN PHUC EDUCATION V5.0 - Google Drive Document Library Admin Module
 * Quan ly Thu vien Tai lieu cho Phu huynh:
 * - Cau hinh thu muc Google Drive (folder_id)
 * - Upload tai lieu <= 15 MB hoac gan link Drive san co
 * - Cong bo (PUBLISHED) / Go xuong Nhap (DRAFT), ghim noi bat, xem truoc & xoa
 */

window.ADMIN_DOC_ITEMS = [];
window.ADMIN_DOC_SELECTED_FILE = null;
window.ADMIN_DOC_SEARCH_TIMER = null;

async function initAdminDocumentsTab() {
  await Promise.all([loadDocumentLibraryConfig(), loadAdminDocuments()]);
}

async function loadDocumentLibraryConfig() {
  const statusEls = [document.getElementById('lib-folder-status'), document.getElementById('st-doc-folder-status')].filter(Boolean);
  const inpEls = [document.getElementById('lib-folder-id'), document.getElementById('st-doc-folder-id')].filter(Boolean);
  try {
    const res = await callAPI('getDocumentLibraryConfig', {}, 'GET');
    const c = res?.data || {};
    inpEls.forEach(inp => { if (c.folder_id !== undefined) inp.value = c.folder_id || ''; });
    const html = c.folder_id
      ? `Thư mục Drive: <a href="${safeUrl(c.folder_url)}" target="_blank" rel="noopener"><strong>${escapeHtml(c.folder_name || c.folder_id)}</strong> ↗</a> (ID: <code>${escapeHtml(c.folder_id)}</code>) • Đã công bố: <strong>${c.published_docs ?? 0}</strong>/${c.total_docs ?? 0}`
      : '<span class="text-warning">Chưa liên kết thư mục Drive riêng (hệ thống sẽ tự tạo <code>AN_PHUC_THU_VIEN_TAI_LIEU</code> khi tải file lên lần đầu hoặc bấm Lưu với ô trống để khởi tạo ngay).</span>';
    statusEls.forEach(el => { el.innerHTML = html; });
  } catch (err) {
    statusEls.forEach(el => { el.innerHTML = `<span class="text-danger">${escapeHtml(err.message)}</span>`; });
  }
}

async function saveDocumentLibraryFolder(inputId = 'lib-folder-id') {
  const folderId = document.getElementById(inputId)?.value.trim() || '';
  loading(true);
  try {
    const res = await callAPI('saveDocumentLibraryConfig', { folder_id: folderId }, 'POST');
    const d = res?.data || {};
    showToast(`Đã lưu cấu hình thư mục Drive: ${d.folder_name || d.folder_id}`);
    await loadDocumentLibraryConfig();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function scheduleAdminDocSearch() {
  clearTimeout(window.ADMIN_DOC_SEARCH_TIMER);
  window.ADMIN_DOC_SEARCH_TIMER = setTimeout(loadAdminDocuments, 260);
}

async function loadAdminDocuments() {
  const grade = document.getElementById('lib-filter-grade')?.value || '';
  const category = document.getElementById('lib-filter-cat')?.value || '';
  const status = document.getElementById('lib-filter-status')?.value || '';
  const term = document.getElementById('lib-search-term')?.value.trim() || '';
  const tbody = document.getElementById('lib-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Đang tải thư viện tài liệu...</td></tr>';

  try {
    const res = await callAPI('getAdminDocuments', { grade, category, status, term }, 'GET');
    const d = res?.data || {};
    const items = Array.isArray(d.items) ? d.items : [];
    window.ADMIN_DOC_ITEMS = items;

    const stats = d.stats || {};
    const statsEl = document.getElementById('lib-stats-strip');
    if (statsEl) {
      statsEl.innerHTML = `
        <span>Tổng tài liệu: <strong>${stats.total ?? items.length}</strong></span>
        <span>Đã công bố (PH xem được): <strong class="text-success">${stats.published ?? 0}</strong></span>
        <span>Bản nháp: <strong>${stats.draft ?? 0}</strong></span>`;
    }

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có tài liệu nào phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(doc => {
      const pub = String(doc.status || '').toUpperCase() === 'PUBLISHED';
      const encoded = encodeURIComponent(JSON.stringify(doc));
      return `
        <tr>
          <td>
            <div class="fw-700">${doc.is_pinned ? '📌 ' : ''}${escapeHtml(doc.title)}</div>
            <div class="text-xs text-muted">${escapeHtml(doc.file_name || '')} ${doc.file_size ? `• ${formatFileSize(doc.file_size)}` : ''}</div>
          </td>
          <td><span class="badge badge-primary">${doc.grade === 'Chung' || doc.grade === 'ALL' ? 'Dùng chung' : `Khối ${escapeHtml(doc.grade)}`}</span></td>
          <td><span class="badge badge-neutral">${escapeHtml(doc.category || 'Khác')}</span></td>
          <td>
            <span class="badge ${pub ? 'badge-success' : 'badge-warning'}">${pub ? 'Đã công bố' : 'Bản nháp'}</span>
          </td>
          <td class="text-xs text-muted">${escapeHtml(formatDateVN(doc.updated_at || doc.created_at || ''))}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="btn btn-sm btn-outline" onclick="openDocPreviewModal('${escapeJsSingle(doc.title)}','${escapeJsSingle(doc.preview_url || doc.view_url)}','${escapeJsSingle(doc.download_url || doc.view_url)}')">Xem</button>
              <button class="btn btn-sm ${pub ? 'btn-secondary' : 'btn-primary'}" onclick="togglePublishLibraryDoc('${escapeJsSingle(doc.doc_id)}','${pub ? 'DRAFT' : 'PUBLISHED'}')">${pub ? 'Gỡ xuống' : 'Công bố'}</button>
              <button class="btn btn-sm btn-outline" onclick="openEditLibraryDocModal(decodeURIComponent('${encoded}'))">Sửa</button>
              <button class="btn btn-sm btn-danger-ghost" onclick="deleteLibraryDoc('${escapeJsSingle(doc.doc_id)}','${escapeJsSingle(doc.title)}')">Xóa</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

function handleDocFileChosen(file) {
  if (!file) return;
  const maxBytes = 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    showToast(`Tệp "${file.name}" vượt quá giới hạn 15 MB (${formatFileSize(file.size)}). Hãy tải lên Drive trước rồi dán Link Drive.`, 'warning');
    return;
  }
  window.ADMIN_DOC_SELECTED_FILE = file;
  const infoEl = document.getElementById('lib-selected-file-info');
  if (infoEl) infoEl.innerHTML = `Đã chọn tệp: <strong>${escapeHtml(file.name)}</strong> (${formatFileSize(file.size)})`;
  const titleEl = document.getElementById('lib-up-title');
  if (titleEl && !titleEl.value.trim()) {
    titleEl.value = file.name.replace(/\.[^.]+$/, '');
  }
}

function fileToBase64_(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result || '');
      const idx = s.indexOf(',');
      resolve(idx >= 0 ? s.slice(idx + 1) : s);
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp từ máy tính.'));
    reader.readAsDataURL(file);
  });
}

async function submitUploadLibraryDocument() {
  const title = document.getElementById('lib-up-title')?.value.trim() || '';
  const description = document.getElementById('lib-up-desc')?.value.trim() || '';
  const grade = document.getElementById('lib-up-grade')?.value || 'Chung';
  const category = document.getElementById('lib-up-cat')?.value || 'Đề cương ôn tập';
  const status = document.getElementById('lib-up-publish')?.checked ? 'PUBLISHED' : 'DRAFT';
  const isPinned = !!document.getElementById('lib-up-pin')?.checked;
  const driveLink = document.getElementById('lib-up-drive-url')?.value.trim() || '';
  const file = window.ADMIN_DOC_SELECTED_FILE;

  if (!file && !driveLink) {
    showToast('Vui lòng chọn tệp từ máy tính (≤15 MB) hoặc dán đường dẫn Google Drive.', 'warning');
    return;
  }
  if (!title) {
    showToast('Vui lòng nhập Tên hiển thị tài liệu.', 'warning');
    return;
  }

  loading(true);
  try {
    let res;
    if (file) {
      const b64 = await fileToBase64_(file);
      res = await callAPI('uploadLibraryDocument', {
        title,
        description,
        grade,
        category,
        file_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        base64: b64,
        status,
        is_pinned: isPinned
      }, 'POST');
    } else {
      res = await callAPI('addLibraryDriveLink', {
        title,
        description,
        grade,
        category,
        drive_url: driveLink,
        status,
        is_pinned: isPinned
      }, 'POST');
    }
    const d = res?.data || {};
    window.ADMIN_DOC_SELECTED_FILE = null;
    if (document.getElementById('lib-up-file')) document.getElementById('lib-up-file').value = '';
    if (document.getElementById('lib-selected-file-info')) document.getElementById('lib-selected-file-info').textContent = 'Chưa chọn tệp nào (Tối đa 15 MB/tệp).';
    if (document.getElementById('lib-up-title')) document.getElementById('lib-up-title').value = '';
    if (document.getElementById('lib-up-desc')) document.getElementById('lib-up-desc').value = '';
    if (document.getElementById('lib-up-drive-url')) document.getElementById('lib-up-drive-url').value = '';

    clearClientApiCache();
    showToast(`Đã lưu tài liệu "${d.document?.title || title}"${d.sharing_warning ? ` (Lưu ý Drive: ${d.sharing_warning})` : '!'}`);
    await Promise.all([loadAdminDocuments(), loadDocumentLibraryConfig()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function togglePublishLibraryDoc(docId, nextStatus) {
  loading(true);
  try {
    const res = await callAPI('toggleLibraryDocumentPublish', { doc_id: docId, status: nextStatus }, 'POST');
    clearClientApiCache();
    const warn = res?.data?.sharing_warning;
    showToast(`${nextStatus === 'PUBLISHED' ? 'Đã công bố tài liệu cho Phụ huynh!' : 'Đã chuyển tài liệu về Bản nháp.'}${warn ? ` (${warn})` : ''}`);
    await Promise.all([loadAdminDocuments(), loadDocumentLibraryConfig()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function openEditLibraryDocModal(serializedDoc) {
  const modal = document.getElementById('modal-doc-edit');
  if (!modal) return;
  let doc = null;
  try { doc = typeof serializedDoc === 'string' ? JSON.parse(serializedDoc) : serializedDoc; } catch (_e) {}
  if (!doc) return;
  document.getElementById('doc-edit-id').value = doc.doc_id || '';
  document.getElementById('doc-edit-title').value = doc.title || '';
  document.getElementById('doc-edit-desc').value = doc.description || '';
  document.getElementById('doc-edit-grade').value = (doc.grade === 'ALL' ? 'Chung' : doc.grade) || 'Chung';
  document.getElementById('doc-edit-cat').value = doc.category || 'Đề cương ôn tập';
  document.getElementById('doc-edit-status').value = doc.status || 'PUBLISHED';
  document.getElementById('doc-edit-pin').checked = !!doc.is_pinned;
  modal.style.display = 'flex';
}

function closeEditLibraryDocModal() {
  const modal = document.getElementById('modal-doc-edit');
  if (modal) modal.style.display = 'none';
}

async function saveEditLibraryDoc(event) {
  if (event) event.preventDefault();
  const payload = {
    doc_id: document.getElementById('doc-edit-id').value,
    title: document.getElementById('doc-edit-title').value.trim(),
    description: document.getElementById('doc-edit-desc').value.trim(),
    grade: document.getElementById('doc-edit-grade').value,
    category: document.getElementById('doc-edit-cat').value,
    status: document.getElementById('doc-edit-status').value,
    is_pinned: !!document.getElementById('doc-edit-pin').checked
  };
  if (!payload.title) {
    showToast('Tên tài liệu không được trống.', 'warning');
    return;
  }
  loading(true);
  try {
    await callAPI('updateLibraryDocument', payload, 'POST');
    closeEditLibraryDocModal();
    clearClientApiCache();
    showToast('Đã cập nhật thông tin tài liệu!');
    await Promise.all([loadAdminDocuments(), loadDocumentLibraryConfig()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function deleteLibraryDoc(docId, title) {
  if (!confirm(`Xóa tài liệu "${title}" khỏi Thư viện?`)) return;
  const trashDrive = confirm('Bạn có muốn chuyển tệp gốc trong Google Drive vào Thùng rác luôn không?\n(Bấm OK để xóa cả Drive, Cancel để chỉ gỡ khỏi danh sách web)');
  loading(true);
  try {
    await callAPI('deleteLibraryDocument', { doc_id: docId, trash_drive_file: trashDrive }, 'POST');
    clearClientApiCache();
    showToast(`Đã xóa tài liệu "${title}".`);
    await Promise.all([loadAdminDocuments(), loadDocumentLibraryConfig()]);
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}
