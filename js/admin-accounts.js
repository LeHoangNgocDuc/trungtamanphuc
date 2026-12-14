// ============================================================================
// AN PHUC EDUCATION V5.3 - ADMIN MODULE: QUẢN LÝ TÀI KHOẢN HỌC SINH
// ============================================================================

window.ADMIN_ACCOUNTS_CACHE = [];

async function loadAdminStudentAccounts() {
  const grade = document.getElementById('acc-filter-grade')?.value || '';
  const className = document.getElementById('acc-filter-class')?.value || '';
  const filter = document.getElementById('acc-filter-status')?.value || 'all';
  const q = document.getElementById('acc-search-q')?.value.trim() || '';

  const tbody = document.getElementById('acc-table-body');
  if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Đang tải danh sách tài khoản học sinh...</td></tr>';

  try {
    const res = await callAPI('getStudentAccountsAdmin', { grade, className, filter, q }, 'GET');
    const d = res?.data || {};
    const sum = d.summary || {};
    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setText('acc-sum-total', String(sum.total_students ?? 0));
    setText('acc-sum-ok', String(sum.provisioned_count ?? 0));
    setText('acc-sum-none', String(sum.unprovisioned_count ?? 0));
    setText('acc-sum-dup', `${sum.duplicate_count ?? 0} • Khóa: ${sum.locked_count ?? 0} • Lượt ĐN: ${sum.total_logins ?? 0}`);

    const items = Array.isArray(d.items) ? d.items : [];
    window.ADMIN_ACCOUNTS_CACHE = items;
    if (!tbody) return;
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không có học sinh nào khớp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map((s, idx) => {
      const accBadge = !s.has_account
        ? '<span class="badge badge-warn">Chưa có tài khoản</span>'
        : s.status === 'LOCKED'
        ? '<span class="badge badge-danger" style="background:#fee2e2;color:#b91c1c;">Đang khóa</span>'
        : '<span class="badge badge-success">Hoạt động</span>';
      const dupBadge = s.duplicate_code_warning ? ' <span class="badge badge-warn">Trùng mã</span>' : '';
      const lastLogin = s.last_login_at ? s.last_login_at : 'Chưa đăng nhập';

      const btns = [];
      if (!s.has_account) {
        btns.push(`<button type="button" class="btn btn-xs btn-primary" onclick="provisionOneStudentAccount('${escapeJsSingle(s.student_id)}')">Cấp TK</button>`);
      } else {
        btns.push(`<button type="button" class="btn btn-xs btn-outline" onclick="resetOneStudentAccountPin('${escapeJsSingle(s.student_id)}')">Đặt lại PIN</button>`);
        btns.push(`<button type="button" class="btn btn-xs ${s.status === 'LOCKED' ? 'btn-success' : 'btn-danger-ghost'}" onclick="toggleOneStudentAccountLock('${escapeJsSingle(s.student_id)}','${s.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED'}')">${s.status === 'LOCKED' ? 'Mở khóa' : 'Khóa'}</button>`);
      }
      btns.push(`<button type="button" class="btn btn-xs btn-secondary" onclick="promptTransferStudentClass('${escapeJsSingle(s.student_id)}','${escapeJsSingle(s.name)}','${escapeJsSingle(s.grade)}','${escapeJsSingle(s.class)}')">Chuyển lớp</button>`);

      return `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td><strong>${escapeHtml(s.name)}</strong><div class="mini-note">${escapeHtml(s.student_status || '')}</div></td>
          <td><span class="badge badge-primary">${escapeHtml(s.class_code || (s.grade + s.class))}</span></td>
          <td>${s.login_code ? `<code>${escapeHtml(s.login_code)}</code>` : '<span class="text-muted">--</span>'}${dupBadge}</td>
          <td>${accBadge}</td>
          <td class="mini-note">${Number(s.login_count || 0)} lượt<br>${escapeHtml(lastLogin)}</td>
          <td class="text-right"><div class="row-actions">${btns.join('')}</div></td>
        </tr>`;
    }).join('');
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function provisionOneStudentAccount(studentId) {
  const customPin = prompt('ĐỂ TRỐNG để cấp tự động bằng 4 số cuối SĐT phụ huynh (hoặc nhập mật khẩu riêng ≥ 4 ký tự):');
  if (customPin === null) return;
  loading(true);
  try {
    const res = await callAPI('provisionStudentAccount', { student_id: studentId, custom_pin: customPin.trim() }, 'POST');
    const d = res?.data || {};
    showCreatedAccountsSummary_([d], 'Đã cấp tài khoản học sinh');
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function batchProvisionAllCenterAccounts() {
  if (!confirm('Tự động cấp tài khoản cho TẤT CẢ học sinh đang học chưa có tài khoản toàn trung tâm? Mật khẩu mặc định là 4 số cuối SĐT phụ huynh.')) return;
  loading(true);
  try {
    const res = await callAPI('provisionAllStudentAccounts', {}, 'POST');
    const d = res?.data || {};
    const list = Array.isArray(d.accounts) ? d.accounts : [];
    if (!list.length) {
      showToast(`Toàn bộ học sinh đang học đều đã có tài khoản (bỏ qua ${d.skipped_count || 0} em).`);
    } else {
      showCreatedAccountsSummary_(list, `Đã cấp tự động ${list.length} tài khoản học sinh toàn trung tâm`);
    }
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function batchProvisionClassAccounts() {
  const grade = document.getElementById('acc-filter-grade')?.value || '';
  const className = document.getElementById('acc-filter-class')?.value || '';
  if (!grade || !className) {
    return batchProvisionAllCenterAccounts();
  }
  const customPin = prompt(`Cấp tài khoản cho toàn bộ HS chưa có TK lớp ${grade}-${className}.\nĐỂ TRỐNG để dùng 4 số cuối SĐT phụ huynh (hoặc nhập mật khẩu chung ≥ 4 ký tự):`);
  if (customPin === null) return;
  loading(true);
  try {
    const res = await callAPI('provisionClassStudentAccounts', { grade, className, custom_pin: customPin.trim() }, 'POST');
    const d = res?.data || {};
    const list = Array.isArray(d.accounts) ? d.accounts : [];
    if (!list.length) {
      showToast(`Tất cả học sinh lớp ${grade}-${className} đều đã có tài khoản (bỏ qua ${d.skipped_count || 0} em).`);
    } else {
      showCreatedAccountsSummary_(list, `Đã cấp ${list.length} tài khoản lớp ${grade}-${className}`);
    }
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function resetOneStudentAccountPin(studentId) {
  const newPin = prompt('Nhập mật khẩu/PIN mới (≥ 4 ký tự) hoặc ĐỂ TRỐNG để tự sinh 6 số mới:');
  if (newPin === null) return;
  loading(true);
  try {
    const res = await callAPI('resetStudentAccountPin', { student_id: studentId, new_pin: newPin.trim() }, 'POST');
    const d = res?.data || {};
    showCreatedAccountsSummary_([{
      name: d.name,
      class_code: d.class_code,
      login_code: d.login_code,
      initial_pin: d.new_pin
    }], 'Đã đặt lại mật khẩu/PIN mới');
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function toggleOneStudentAccountLock(studentId, nextStatus) {
  loading(true);
  try {
    await callAPI('toggleStudentAccountLock', { student_id: studentId, status: nextStatus }, 'POST');
    showToast(nextStatus === 'LOCKED' ? 'Đã khóa tài khoản học sinh.' : 'Đã mở khóa tài khoản học sinh.');
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function promptTransferStudentClass(studentId, name, curGrade, curClass) {
  const newGrade = prompt(`Chuyển lớp cho ${name} (hiện tại: K${curGrade}-${curClass}).\nNhập KHỐI mới (6, 7, 8, 9, 10, 11, 12):`, String(curGrade || ''));
  if (!newGrade) return;
  const newClass = prompt(`Nhập TÊN LỚP mới (VD: A_Nâng cao, B_Cơ bản, 8A...):`, String(curClass || ''));
  if (!newClass) return;
  loading(true);
  try {
    const res = await callAPI('transferStudentClassAccount', {
      student_id: studentId,
      new_grade: newGrade.trim(),
      new_class: newClass.trim()
    }, 'POST');
    const d = res?.data || {};
    showToast(`Đã chuyển ${d.name} sang ${d.new_class_code} (giữ nguyên toàn bộ lịch sử bài làm)!`);
    await loadAdminStudentAccounts();
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

function showCreatedAccountsSummary_(accounts, title) {
  const box = document.getElementById('acc-provision-result');
  if (!box) return;
  const lines = accounts.map((a, i) => `${i + 1}. ${a.name} (${a.class_code}) — Mã HS: ${a.login_code} | Mật khẩu/PIN: ${a.initial_pin}`);
  box.style.display = 'block';
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <strong style="color:#065f46;"><i class="bi bi-check-circle-fill"></i> ${escapeHtml(title)}</strong>
      <div class="flex gap-2">
        <button type="button" class="btn btn-xs btn-primary" onclick="copyCreatedAccountsText()"><i class="bi bi-clipboard"></i> Sao chép danh sách</button>
        <button type="button" class="btn btn-xs btn-outline" onclick="document.getElementById('acc-provision-result').style.display='none'">Ẩn</button>
      </div>
    </div>
    <textarea id="acc-created-copy-area" rows="${Math.min(10, Math.max(2, accounts.length + 1))}" readonly style="font-family:monospace;font-size:12.5px;">${escapeHtml(lines.join('\n'))}</textarea>`;
}

function copyCreatedAccountsText() {
  const el = document.getElementById('acc-created-copy-area');
  if (!el) return;
  el.select();
  try {
    navigator.clipboard?.writeText(el.value);
    showToast('Đã sao chép danh sách tài khoản!');
  } catch (_e) {
    document.execCommand('copy');
    showToast('Đã sao chép!');
  }
}
