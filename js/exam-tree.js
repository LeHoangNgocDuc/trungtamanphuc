// ============================================================================
// AN PHUC EDUCATION V5.2/V5.3 - UNIFIED EXAM TREE, STATS, RECOMMENDATIONS & RANKING UI
// Used cleanly inside BOTH Cổng Học sinh (mode = 'student') & Cổng Phụ huynh (mode = 'parent', read-only).
// Never exposes other students' private scores/names and never renders exam-taking controls in Parent mode.
// ============================================================================

const EXAM_TREE_UI_STATE = {
  student: {
    statusFilter: 'all',
    categoryFilter: 'all',
    chapterFilter: '',
    search: '',
    chartFilter: 'all',
    chartChapter: '',
    treeData: null,
    portalToken: '',
    portalUrl: 'https://anphuckiemtra.vercel.app'
  },
  parent: {
    statusFilter: 'all',
    categoryFilter: 'all',
    chapterFilter: '',
    search: '',
    chartFilter: 'all',
    chartChapter: '',
    treeData: null,
    portalToken: '',
    portalUrl: 'https://anphuckiemtra.vercel.app'
  }
};

function getExamTreeExpandedSet_(mode) {
  const key = `ap_v52_expanded_${mode === 'parent' ? 'parent' : 'student'}`;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return new Set(JSON.parse(raw));
  } catch (_e) {}
  return new Set();
}

function saveExamTreeExpandedSet_(mode, set) {
  const key = `ap_v52_expanded_${mode === 'parent' ? 'parent' : 'student'}`;
  try {
    sessionStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch (_e) {}
}

function ensureAutoExpandExamTree_(mode, treeData) {
  if (!treeData) return;
  const set = getExamTreeExpandedSet_(mode);
  if (set.size === 0) {
    if (treeData.autoExpandNodeKey) set.add(treeData.autoExpandNodeKey);
    const tracks = Array.isArray(treeData.tree?.specialTracks) ? treeData.tree.specialTracks : [];
    tracks.forEach(tr => { if (tr && tr.nodeKey) set.add(tr.nodeKey); });
    if (set.size > 0) saveExamTreeExpandedSet_(mode, set);
  }
}

function normalizeSearchVietnamese_(v) {
  return String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim()
    .toLowerCase();
}

function formatScoreDisplay_(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '--';
  return Number(val).toFixed(1).replace('.', ',');
}

function rankBadgeHtml_(rankObj) {
  if (!rankObj || rankObj.insufficientData) {
    return '<span class="ap-rank-pill muted">Chưa đủ dữ liệu xếp hạng</span>';
  }
  const tier = rankObj.tierLabel ? `<span class="ap-tier-badge tier-${escapeHtml(rankObj.tier || 'other')}">${escapeHtml(rankObj.tierLabel)}</span>` : '';
  const tent = rankObj.tentative ? ' <span class="mini-note">(Tạm tính)</span>' : '';
  return `<span class="ap-rank-pill">${escapeHtml(rankObj.displayRank)}</span> ${tier}${tent}`;
}

function statusPillHtml_(ex) {
  const code = ex.statusCode || 'practice';
  const clsMap = {
    done: 'ap-st-done',
    pending_release: 'ap-st-wait',
    in_progress: 'ap-st-progress',
    overdue: 'ap-st-overdue',
    not_started: 'ap-st-todo',
    locked: 'ap-st-locked',
    exempt: 'ap-st-exempt',
    practice: 'ap-st-practice'
  };
  const cls = clsMap[code] || 'ap-st-practice';
  const labels = Array.isArray(ex.statusBadges) && ex.statusBadges.length
    ? ex.statusBadges
    : [ex.statusLabel || 'Chưa làm'];
  return labels.map((lbl, i) => `<span class="ap-st-badge ${i === 0 ? cls : 'ap-st-sub'}">${escapeHtml(lbl)}</span>`).join(' ');
}

function buildExamDashboardCardsHtml_(treeData) {
  if (!treeData || treeData.configured === false) {
    return `<div class="ap-sync-warn"><i class="bi bi-plug"></i><div><b>Chưa kết nối Ngân hàng đề chính thức</b><div class="mini-note">Giáo viên cần cấu hình INTEGRATION_API_KEY cho anphuckiemtra.vercel.app trong mục Cài đặt.</div></div></div>`;
  }
  if (treeData.available === false) {
    return `<div class="ap-sync-warn"><i class="bi bi-exclamation-triangle-fill"></i><div><b>Dữ liệu chưa được cập nhật</b><div class="mini-note">${escapeHtml(treeData.error || 'Tạm chưa kết nối được tới anphuckiemtra.vercel.app. Vui lòng thử lại sau ít phút.')}</div></div></div>`;
  }

  const d = treeData.dashboard || {};
  const avgText = d.averageScore10 !== null && d.averageScore10 !== undefined
    ? `${formatScoreDisplay_(d.averageScore10)}/10`
    : '--';
  const bankPct = d.bankProgressPercent !== undefined ? `${d.bankProgressPercent}%` : '0%';
  const mandPct = d.mandatoryProgressPercent !== null && d.mandatoryProgressPercent !== undefined
    ? `${d.mandatoryProgressPercent}% (${d.mandatoryCompletedCount || 0}/${d.mandatoryTotalCount || 0})`
    : 'Chưa giao bài bắt buộc';

  return `
    <div class="ap-kpi-grid-6">
      <div class="ap-kpi-box blue"><span>Tổng số đề hiển thị</span><strong>${Number(d.totalExams || 0)}</strong></div>
      <div class="ap-kpi-box emerald"><span>Số đề đã làm</span><strong>${Number(d.completedExams || 0)}</strong></div>
      <div class="ap-kpi-box slate"><span>Số đề chưa làm</span><strong>${Number(d.uncompletedExams || 0)}</strong></div>
      <div class="ap-kpi-box warn"><span>Bắt buộc chưa hoàn thành</span><strong>${Number(d.mandatoryPendingCount || 0)}</strong></div>
      <div class="ap-kpi-box violet"><span>Điểm trung bình</span><strong>${escapeHtml(avgText)}</strong></div>
      <div class="ap-kpi-box navy">
        <span>Tiến độ hoàn thành</span>
        <strong>${escapeHtml(bankPct)}</strong>
        <small class="mini-note">Bắt buộc: ${escapeHtml(mandPct)}</small>
      </div>
    </div>
    <div class="ap-rank-strip">
      <div class="ap-rank-card">
        <span class="ap-rank-label"><i class="bi bi-trophy-fill" style="color:#d97706;"></i> Xếp hạng trong lớp</span>
        <div class="ap-rank-value">${rankBadgeHtml_(treeData.overallClassRank)}</div>
      </div>
      <div class="ap-rank-card">
        <span class="ap-rank-label"><i class="bi bi-award-fill" style="color:#1d4ed8;"></i> Xếp hạng trong khối</span>
        <div class="ap-rank-value">${rankBadgeHtml_(treeData.overallGradeRank)}</div>
      </div>
    </div>`;
}

function buildRecommendedExamsHtml_(treeData, mode, portalToken) {
  if (!treeData || treeData.available !== true) return '';
  const isStudent = mode === 'student';
  const list = Array.isArray(treeData.recommendedExams) ? treeData.recommendedExams : [];
  const heading = isStudent ? 'GỢI Ý ĐỀ NÊN LÀM TIẾP THEO' : 'BÀI CON CẦN HOÀN THÀNH';

  if (treeData.allCompleted) {
    return `
      <div class="ap-rec-section all-done">
        <div class="ap-rec-head"><i class="bi bi-stars" style="color:#047857;"></i> <span>${heading}</span></div>
        <div class="ap-all-done-box">
          <strong>Xuất sắc! Đã hoàn thành toàn bộ các đề được mở trong khối này.</strong>
          <div class="mini-note">Hãy xem lại những bài điểm chưa cao ở mục Kết quả học tập để củng cố kiến thức vững chắc hơn.</div>
        </div>
      </div>`;
  }

  if (!list.length) return '';

  return `
    <div class="ap-rec-section">
      <div class="ap-rec-head"><i class="bi bi-lightning-charge-fill" style="color:#d97706;"></i> <span>${heading} (${list.length} đề)</span></div>
      <div class="ap-rec-grid">
        ${list.map(ex => {
          const scopeLabel = ex.contentCategory === 'periodic'
            ? (ex.periodicTerm || 'Định kỳ')
            : [ex.chapterName, ex.lessonName].filter(Boolean).join(' • ') || 'Thường xuyên';
          const actionBtn = isStudent
            ? `<button type="button" class="btn btn-sm btn-primary" onclick="launchUnifiedExamSso('${escapeJsSingle(ex.examId)}','${escapeJsSingle(portalToken)}')">${escapeHtml(ex.actionLabel || 'Làm bài ngay')} ↗</button>`
            : `<button type="button" class="btn btn-sm btn-outline" onclick="openUnifiedExamDetailModal('${escapeJsSingle(ex.examId)}','parent')">Xem chi tiết</button>`;
          return `
            <article class="ap-rec-card ${ex.isRequired ? 'mandatory' : ''}">
              <div class="ap-rec-title" onclick="openUnifiedExamDetailModal('${escapeJsSingle(ex.examId)}','${escapeJsSingle(mode)}')">${escapeHtml(ex.title)}</div>
              <div class="ap-rec-meta">${escapeHtml(scopeLabel)} · ${Number(ex.durationMinutes || 60)} phút</div>
              <div class="ap-rec-reason"><i class="bi bi-info-circle"></i> ${escapeHtml(ex.reason || '')}</div>
              <div class="ap-rec-foot">
                <div>${statusPillHtml_(ex)}</div>
                ${actionBtn}
              </div>
            </article>`;
        }).join('')}
      </div>
    </div>`;
}

function buildInlineSvgScoreChart_(points) {
  if (!points || points.length === 0) {
    return '<div class="mini-note" style="padding:18px;text-align:center;">Chưa có dữ liệu điểm trong phạm vi lọc đang chọn.</div>';
  }
  const w = 600, h = 190, padL = 34, padR = 16, padT = 18, padB = 30;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const stepX = points.length > 1 ? innerW / (points.length - 1) : 0;

  const coords = points.map((pt, i) => {
    const x = points.length === 1 ? padL + innerW / 2 : padL + i * stepX;
    const clamped = Math.max(0, Math.min(10, Number(pt.score10 || 0)));
    const y = padT + innerH - (clamped / 10) * innerH;
    return { x, y, score: clamped, title: pt.title, date: pt.submittedAt };
  });

  const polyline = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const yTicks = [0, 5, 8, 10].map(val => {
    const y = padT + innerH - (val / 10) * innerH;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3 3" /><text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>`;
  }).join('');

  const dots = coords.map((c, idx) => {
    const shortDt = c.date ? new Date(c.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) : `#${idx + 1}`;
    return `<g>
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#1d4ed8" stroke="#fff" stroke-width="2"><title>${escapeHtml(c.title)}: ${c.score}/10 (${shortDt})</title></circle>
      <text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#0f2747">${c.score}</text>
      ${points.length <= 12 ? `<text x="${c.x.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="9.5" fill="#64748b">${escapeHtml(shortDt)}</text>` : ''}
    </g>`;
  }).join('');

  return `
    <div class="ap-svg-chart-wrap">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Biểu đồ điểm kiểm tra theo thời gian">
        ${yTicks}
        ${coords.length > 1 ? `<polyline fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round" points="${polyline}" />` : ''}
        ${dots}
      </svg>
    </div>`;
}

function buildAnalyticsAndProgressHtml_(treeData, mode) {
  if (!treeData || treeData.available !== true) return '';
  const st = EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'];
  const allPoints = Array.isArray(treeData.scoreTimeline) ? treeData.scoreTimeline : [];
  const chapterStats = Array.isArray(treeData.chapterStats) ? treeData.chapterStats : [];
  const chapNames = Array.from(new Set(chapterStats.filter(c => c.category === 'regular').map(c => c.label)));

  const filteredPts = allPoints.filter(p => {
    if (st.chartFilter === 'HK1' && p.semesterKey !== 'HK1') return false;
    if (st.chartFilter === 'HK2' && p.semesterKey !== 'HK2') return false;
    if (st.chartFilter === 'regular' && p.contentCategory !== 'regular') return false;
    if (st.chartFilter === 'periodic' && p.contentCategory !== 'periodic') return false;
    if (st.chartChapter && p.chapterName !== st.chartChapter) return false;
    return true;
  });

  const scopeAvg = filteredPts.length
    ? (filteredPts.reduce((s, p) => s + Number(p.score10 || 0), 0) / filteredPts.length).toFixed(2)
    : null;

  return `
    <div class="ap-analytics-grid">
      <div class="ap-analytics-card">
        <div class="ap-analytics-head">
          <strong><i class="bi bi-graph-up"></i> Biểu đồ điểm theo thời gian</strong>
          ${scopeAvg !== null ? `<span class="badge badge-info">TB phạm vi lọc: ${escapeHtml(String(scopeAvg).replace('.', ','))}/10 (${filteredPts.length} đề)</span>` : ''}
        </div>
        <div class="ap-chip-scroll">
          ${[
            { k: 'all', lbl: 'Toàn bộ' },
            { k: 'HK1', lbl: 'Học kỳ I' },
            { k: 'HK2', lbl: 'Học kỳ II' },
            { k: 'regular', lbl: 'Kiểm tra thường xuyên' },
            { k: 'periodic', lbl: 'Kiểm tra định kỳ' }
          ].map(f => `<button type="button" class="ap-chip ${st.chartFilter === f.k && !st.chartChapter ? 'active' : ''}" onclick="setExamChartFilter_('${escapeJsSingle(mode)}','${f.k}','')">${f.lbl}</button>`).join('')}
          ${chapNames.length ? `<select class="ap-chip-select" onchange="setExamChartFilter_('${escapeJsSingle(mode)}','all',this.value)"><option value="">-- Theo chương --</option>${chapNames.map(c => `<option value="${escapeHtml(c)}" ${st.chartChapter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select>` : ''}
        </div>
        ${buildInlineSvgScoreChart_(filteredPts)}
      </div>

      <div class="ap-analytics-card">
        <div class="ap-analytics-head"><strong><i class="bi bi-bar-chart-steps"></i> Tiến độ &amp; Điểm TB theo Chương / Kỳ</strong></div>
        <div class="ap-chap-bars">
          ${chapterStats.length ? chapterStats.map(c => `
            <div class="ap-chap-bar-item">
              <div class="ap-chap-bar-top">
                <span class="ap-chap-name">${escapeHtml(c.label)}</span>
                <span class="ap-chap-nums">${c.completedExams}/${c.totalExams} đề${c.averageScore10 !== null ? ` · TB <b>${formatScoreDisplay_(c.averageScore10)}</b>` : ''}</span>
              </div>
              <div class="ap-progress-track"><div class="ap-progress-fill" style="width:${Number(c.progressPercent || 0)}%"></div></div>
            </div>`).join('') : '<div class="mini-note">Chưa có chương hoặc kỳ kiểm tra nào được công bố cho khối này.</div>'}
        </div>
      </div>
    </div>`;
}

function examMatchesTreeFilter_(ex, st) {
  if (st.statusFilter === 'done' && ex.statusCode !== 'done' && ex.statusCode !== 'pending_release') return false;
  if (st.statusFilter === 'undone' && (ex.statusCode === 'done' || ex.statusCode === 'pending_release' || ex.statusCode === 'exempt')) return false;
  if (st.statusFilter === 'mandatory_pending' && (!ex.isRequired || ex.isExempt || ex.statusCode === 'done' || ex.statusCode === 'pending_release')) return false;
  const isSpecialTrack = ex.grade === 'TS10' || ex.grade === 'TNTHPT';
  if (st.categoryFilter === 'regular' && (isSpecialTrack || ex.contentCategory !== 'regular')) return false;
  if (st.categoryFilter === 'periodic' && (isSpecialTrack || ex.contentCategory !== 'periodic')) return false;
  if (st.categoryFilter === 'special' && !isSpecialTrack) return false;
  if (st.chapterFilter) {
    if (st.chapterFilter.startsWith('special:')) {
      if (`special:${ex.grade}` !== st.chapterFilter) return false;
    } else {
      if (isSpecialTrack) return false;
      if (ex.contentCategory === 'regular' && ex.chapterName !== st.chapterFilter) return false;
      if (ex.contentCategory === 'periodic' && ex.periodicTerm !== st.chapterFilter) return false;
      if (ex.contentCategory === 'unclassified') return false;
    }
  }
  if (st.search) {
    const q = normalizeSearchVietnamese_(st.search);
    const hay = normalizeSearchVietnamese_([ex.title, ex.examCode, ex.chapterName, ex.lessonName, ex.periodicTerm, ex.grade].join(' '));
    if (!hay.includes(q)) return false;
  }
  return true;
}

function renderTreeExamRowHtml_(ex, mode, portalToken) {
  const isStudent = mode === 'student';
  const updatedStr = ex.uploadedAt ? new Date(ex.uploadedAt).toLocaleDateString('vi-VN') : '';
  const dueStr = ex.dueAt ? ` · Hạn ${new Date(ex.dueAt).toLocaleDateString('vi-VN')}` : '';
  const attStr = ex.attemptCount > 0 ? ` · ${ex.attemptCount} lượt nộp` : '';
  const scoreChip = ex.statusCode === 'done' && ex.officialScore10 !== null
    ? `<span class="score-chip ${ex.officialScore10 >= 8 ? 'score-high' : ex.officialScore10 >= 6.5 ? 'score-mid' : 'score-low'}">${formatScoreDisplay_(ex.officialScore10)}đ</span>`
    : '';

  const actionButtons = [];
  actionButtons.push(`<button type="button" class="btn btn-sm btn-outline" onclick="openUnifiedExamDetailModal('${escapeJsSingle(ex.examId)}','${escapeJsSingle(mode)}')"><i class="bi bi-eye"></i> Chi tiết</button>`);
  if (isStudent && !ex.isLocked && !ex.isExempt && (ex.statusCode !== 'done' || ex.allowRetake)) {
    const btnText = ex.hasInProgress ? 'Tiếp tục làm' : ex.statusCode === 'done' ? 'Làm lại' : 'Làm bài ↗';
    actionButtons.push(`<button type="button" class="btn btn-sm btn-primary" onclick="launchUnifiedExamSso('${escapeJsSingle(ex.examId)}','${escapeJsSingle(portalToken)}')">${btnText}</button>`);
  }

  return `
    <div class="ap-tree-exam-row ${ex.statusCode}">
      <div class="ap-tree-exam-main" onclick="openUnifiedExamDetailModal('${escapeJsSingle(ex.examId)}','${escapeJsSingle(mode)}')">
        <div class="ap-tree-exam-title-line">
          <span class="ap-round-tag">Đề lần ${Number(ex.nodeUploadRound || 1)}</span>
          <strong>${escapeHtml(ex.title)}</strong>
          ${scoreChip}
        </div>
        <div class="ap-tree-exam-meta">
          <span>${Number(ex.durationMinutes || 60)} phút · ${Number(ex.questionCount || 0)} câu</span>
          ${updatedStr ? `<span>· Cập nhật ${escapeHtml(updatedStr)}</span>` : ''}
          <span>${escapeHtml(dueStr)}${escapeHtml(attStr)}</span>
        </div>
        <div class="ap-tree-exam-badges">${statusPillHtml_(ex)}</div>
      </div>
      <div class="ap-tree-exam-actions">${actionButtons.join('')}</div>
    </div>`;
}

function renderUnifiedExamTreeWorkspace_(containerId, treeData, opts) {
  const container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
  if (!container) return;

  const mode = opts?.mode === 'parent' ? 'parent' : 'student';
  const st = EXAM_TREE_UI_STATE[mode];
  if (treeData) st.treeData = treeData;
  else treeData = st.treeData;

  if (opts?.portalToken) st.portalToken = opts.portalToken;
  if (treeData?.portal_url) st.portalUrl = treeData.portal_url;
  if (opts?.initialStatusFilter) st.statusFilter = opts.initialStatusFilter;
  if (opts?.initialCategoryFilter) st.categoryFilter = opts.initialCategoryFilter;

  ensureAutoExpandExamTree_(mode, treeData);

  if (!treeData || treeData.configured === false || treeData.available === false) {
    container.innerHTML = buildExamDashboardCardsHtml_(treeData);
    return;
  }

  const expandedSet = getExamTreeExpandedSet_(mode);
  const tree = treeData.tree || { regular: [], periodic: [], unclassified: [] };
  const regularNodes = Array.isArray(tree.regular) ? tree.regular : [];
  const periodicNodes = Array.isArray(tree.periodic) ? tree.periodic : [];
  const specialTracks = Array.isArray(tree.specialTracks) ? tree.specialTracks : [];
  const unclassifiedNodes = Array.isArray(tree.unclassified) ? tree.unclassified : [];

  const chapterOpts = [
    ...regularNodes.map(c => ({ v: c.chapterName, lbl: `Chương ${c.chapterNumber}: ${c.chapterName}` })),
    ...periodicNodes.map(p => ({ v: p.term, lbl: p.label })),
    ...specialTracks.map(tr => ({ v: tr.nodeKey, lbl: tr.label }))
  ];

  // Build Regular HTML
  let regularHtml = '';
  for (const chap of regularNodes) {
    const directMatched = (chap.directExams || []).filter(ex => examMatchesTreeFilter_(ex, st));
    const lessonsMatched = (chap.lessons || []).map(l => ({
      ...l,
      exams: (l.exams || []).filter(ex => examMatchesTreeFilter_(ex, st))
    })).filter(l => l.exams.length > 0);

    if (directMatched.length === 0 && lessonsMatched.length === 0) continue;

    const isOpen = expandedSet.has(chap.nodeKey) || Boolean(st.search) || st.statusFilter !== 'all';
    const undoneInChap = Math.max(0, chap.totalExams - chap.completedExams);
    regularHtml += `
      <div class="ap-tree-node">
        <button type="button" class="ap-tree-chap-head" onclick="toggleExamTreeNode_('${mode}','${escapeJsSingle(chap.nodeKey)}','${escapeJsSingle(container.id)}')">
          <div class="ap-tree-chap-title">
            <i class="bi ${isOpen ? 'bi-chevron-down' : 'bi-chevron-right'}"></i>
            <span>${escapeHtml(chap.chapterName)}</span>
          </div>
          <div class="ap-tree-chap-counts">
            <span class="ap-count-pill done">${chap.completedExams}/${chap.totalExams} đã làm</span>
            ${undoneInChap > 0 ? `<span class="ap-count-pill pending">${undoneInChap} chưa làm</span>` : ''}
          </div>
        </button>
        <div class="ap-tree-chap-body" style="display:${isOpen ? 'block' : 'none'};">
          ${directMatched.map(ex => renderTreeExamRowHtml_(ex, mode, st.portalToken)).join('')}
          ${lessonsMatched.map(les => `
            <div class="ap-tree-lesson">
              <div class="ap-tree-lesson-head">
                <i class="bi bi-journal-text"></i>
                <strong>${escapeHtml(les.lessonName)}</strong>
                <span class="mini-note">(${les.completedExams}/${les.totalExams} đề)</span>
              </div>
              <div class="ap-tree-lesson-exams">
                ${les.exams.map(ex => renderTreeExamRowHtml_(ex, mode, st.portalToken)).join('')}
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  // Build Periodic HTML
  let periodicHtml = '';
  for (const pNode of periodicNodes) {
    const matched = (pNode.exams || []).filter(ex => examMatchesTreeFilter_(ex, st));
    if (!matched.length) continue;
    const isOpen = expandedSet.has(pNode.nodeKey) || Boolean(st.search) || st.statusFilter !== 'all';
    periodicHtml += `
      <div class="ap-tree-node">
        <button type="button" class="ap-tree-chap-head periodic" onclick="toggleExamTreeNode_('${mode}','${escapeJsSingle(pNode.nodeKey)}','${escapeJsSingle(container.id)}')">
          <div class="ap-tree-chap-title">
            <i class="bi ${isOpen ? 'bi-chevron-down' : 'bi-chevron-right'}"></i>
            <span>${escapeHtml(pNode.label)}</span>
          </div>
          <div class="ap-tree-chap-counts">
            <span class="ap-count-pill done">${pNode.completedExams}/${pNode.totalExams} đã làm</span>
          </div>
        </button>
        <div class="ap-tree-chap-body" style="display:${isOpen ? 'block' : 'none'};">
          ${matched.map(ex => renderTreeExamRowHtml_(ex, mode, st.portalToken)).join('')}
        </div>
      </div>`;
  }

  // Build Special Exam-Prep Tracks (TS10 for Grade 9, TNTHPTQG for Grade 12)
  let specialHtml = '';
  for (const tr of specialTracks) {
    const matched = (tr.exams || []).filter(ex => examMatchesTreeFilter_(ex, st));
    if (!matched.length) continue;
    const isOpen = expandedSet.has(tr.nodeKey) || Boolean(st.search) || st.statusFilter !== 'all' || st.categoryFilter === 'special';
    const undoneCount = Math.max(0, Number(tr.totalExams || 0) - Number(tr.completedExams || 0));
    specialHtml += `
      <div class="ap-tree-node">
        <button type="button" class="ap-tree-chap-head special" onclick="toggleExamTreeNode_('${mode}','${escapeJsSingle(tr.nodeKey)}','${escapeJsSingle(container.id)}')">
          <div class="ap-tree-chap-title">
            <i class="bi ${isOpen ? 'bi-chevron-down' : 'bi-chevron-right'}"></i>
            <span>${escapeHtml(tr.label)}</span>
          </div>
          <div class="ap-tree-chap-counts">
            <span class="ap-count-pill done">${tr.completedExams}/${tr.totalExams} đã làm</span>
            ${undoneCount > 0 ? `<span class="ap-count-pill pending">${undoneCount} chưa làm</span>` : ''}
          </div>
        </button>
        <div class="ap-tree-chap-body" style="display:${isOpen ? 'block' : 'none'};">
          ${matched.map(ex => renderTreeExamRowHtml_(ex, mode, st.portalToken)).join('')}
        </div>
      </div>`;
  }

  const unclassMatched = unclassifiedNodes.filter(ex => examMatchesTreeFilter_(ex, st));
  const otherHistory = Array.isArray(treeData.otherGradeHistory) ? treeData.otherGradeHistory : [];
  const headingTitle = tree.displayTitle || tree.gradeLabel || '';
  const prepHeadingLabel = specialTracks.map(tr => tr.shortLabel).join(' / ');

  container.innerHTML = `
    <div class="ap-exam-workspace" data-tree-container="${escapeHtml(container.id)}">
      ${opts?.showDashboard !== false ? buildExamDashboardCardsHtml_(treeData) : ''}
      ${opts?.showRecommendations !== false ? buildRecommendedExamsHtml_(treeData, mode, st.portalToken) : ''}
      ${opts?.showAnalytics === true ? buildAnalyticsAndProgressHtml_(treeData, mode) : ''}

      <div class="ap-tree-panel">
        <div class="ap-tree-toolbar">
          <div>
            <h4 class="ap-tree-heading"><i class="bi bi-diagram-3-fill"></i> CÂY ĐỀ ${escapeHtml(String(headingTitle).toUpperCase())}</h4>
            <div class="mini-note">Nguồn chính thức từ anphuckiemtra.vercel.app • Giữ đầy đủ đề đã làm và chưa làm</div>
          </div>
          <div class="ap-tree-expand-btns">
            <button type="button" class="btn btn-xs btn-outline" onclick="expandAllExamTreeNodes_('${mode}',true,'${escapeJsSingle(container.id)}')"><i class="bi bi-arrows-expand"></i> Mở toàn bộ cây</button>
            <button type="button" class="btn btn-xs btn-outline" onclick="expandAllExamTreeNodes_('${mode}',false,'${escapeJsSingle(container.id)}')"><i class="bi bi-arrows-collapse"></i> Thu gọn</button>
          </div>
        </div>

        <div class="ap-tree-search-row">
          <input type="search" value="${escapeHtml(st.search)}" placeholder="Tìm nhanh tên đề, bài học..." oninput="setExamTreeSearch_('${mode}',this.value,'${escapeJsSingle(container.id)}')">
          <select onchange="setExamTreeChapterFilter_('${mode}',this.value,'${escapeJsSingle(container.id)}')">
            <option value="">-- Tất cả Chương / Kỳ --</option>
            ${chapterOpts.map(o => `<option value="${escapeHtml(o.v)}" ${st.chapterFilter === o.v ? 'selected' : ''}>${escapeHtml(o.lbl)}</option>`).join('')}
          </select>
        </div>

        <div class="ap-chip-scroll">
          ${[
            { k: 'all', lbl: 'Tất cả' },
            { k: 'done', lbl: 'Đã làm' },
            { k: 'undone', lbl: 'Chưa làm' },
            { k: 'mandatory_pending', lbl: 'Cần hoàn thành' }
          ].map(f => `<button type="button" class="ap-chip ${st.statusFilter === f.k ? 'active' : ''}" onclick="setExamTreeStatusFilter_('${mode}','${f.k}','${escapeJsSingle(container.id)}')">${f.lbl}</button>`).join('')}
          ${[
            { k: 'all', lbl: 'Mọi hình thức' },
            { k: 'regular', lbl: 'Kiểm tra thường xuyên' },
            { k: 'periodic', lbl: 'Kiểm tra định kỳ' },
            ...(specialTracks.length ? [{ k: 'special', lbl: `Luyện thi ${prepHeadingLabel}` }] : [])
          ].map(f => `<button type="button" class="ap-chip ${st.categoryFilter === f.k ? 'active-blue' : ''}" onclick="setExamTreeCatFilter_('${mode}','${f.k}','${escapeJsSingle(container.id)}')">${escapeHtml(f.lbl)}</button>`).join('')}
        </div>

        <div class="ap-tree-groups">
          ${regularHtml ? `<div class="ap-tree-group-label">A. KIỂM TRA THƯỜNG XUYÊN</div>${regularHtml}` : ''}
          ${periodicHtml ? `<div class="ap-tree-group-label">B. KIỂM TRA ĐỊNH KỲ</div>${periodicHtml}` : ''}
          ${specialHtml ? `<div class="ap-tree-group-label">C. LUYỆN THI ${escapeHtml(prepHeadingLabel)}</div>${specialHtml}` : ''}
          ${unclassMatched.length ? `<div class="ap-tree-group-label">${specialHtml ? 'D' : 'C'}. ĐỀ BỔ SUNG KHÁC</div>${unclassMatched.map(ex => renderTreeExamRowHtml_(ex, mode, st.portalToken)).join('')}` : ''}
          ${!regularHtml && !periodicHtml && !specialHtml && !unclassMatched.length ? '<div class="portal-empty-state"><i class="bi bi-journal-x"></i><b>Không có đề nào khớp bộ lọc hoặc khối này chưa công bố đề.</b></div>' : ''}
        </div>
      </div>

      ${otherHistory.length ? `
        <div class="ap-tree-panel" style="margin-top:14px;">
          <h4 class="ap-tree-heading"><i class="bi bi-clock-history"></i> Lịch sử bài làm ở khối trước (${otherHistory.length} đề)</h4>
          <div class="table-responsive">
            <table style="min-width:440px;">
              <thead><tr><th>Khối</th><th>Tên đề</th><th>Điểm chính thức</th><th>Lượt nộp</th></tr></thead>
              <tbody>
                ${otherHistory.map(h => `
                  <tr style="cursor:pointer;" onclick="openUnifiedExamDetailModal('${escapeJsSingle(h.examId)}','${escapeJsSingle(mode)}')">
                    <td><span class="badge badge-muted">${escapeHtml(h.gradeLabel || h.grade)}</span></td>
                    <td><b>${escapeHtml(h.title)}</b></td>
                    <td>${h.scoreReleased && h.officialScore10 !== null ? `<span class="score-chip score-mid">${formatScoreDisplay_(h.officialScore10)}</span>` : '<span class="mini-note">Chờ công bố</span>'}</td>
                    <td>${Number(h.attemptCount || 1)} lượt</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}
    </div>`;
}

function toggleExamTreeNode_(mode, nodeKey, containerId) {
  const set = getExamTreeExpandedSet_(mode);
  if (set.has(nodeKey)) set.delete(nodeKey);
  else set.add(nodeKey);
  saveExamTreeExpandedSet_(mode, set);
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function expandAllExamTreeNodes_(mode, expand, containerId) {
  const set = new Set();
  const data = EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'].treeData;
  if (expand && data?.tree) {
    (data.tree.regular || []).forEach(c => set.add(c.nodeKey));
    (data.tree.periodic || []).forEach(p => set.add(p.nodeKey));
    (data.tree.specialTracks || []).forEach(tr => set.add(tr.nodeKey));
  }
  saveExamTreeExpandedSet_(mode, set);
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function setExamTreeStatusFilter_(mode, val, containerId) {
  EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'].statusFilter = val;
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function setExamTreeCatFilter_(mode, val, containerId) {
  EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'].categoryFilter = val;
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function setExamTreeChapterFilter_(mode, val, containerId) {
  EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'].chapterFilter = val;
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function setExamTreeSearch_(mode, val, containerId) {
  EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'].search = val;
  renderUnifiedExamTreeWorkspace_(containerId, null, { mode });
}

function setExamChartFilter_(mode, filterKey, chapVal) {
  const st = EXAM_TREE_UI_STATE[mode === 'parent' ? 'parent' : 'student'];
  st.chartFilter = filterKey || 'all';
  st.chartChapter = chapVal || '';
  const el = document.querySelector('[data-tree-container]')?.parentElement;
  if (el?.id) renderUnifiedExamTreeWorkspace_(el.id, null, { mode, showAnalytics: true });
}

async function launchUnifiedExamSso(examId, tokenOverride) {
  const token = tokenOverride || EXAM_TREE_UI_STATE.student.portalToken;
  if (!token) {
    showToast('Vui lòng đăng nhập Cổng Học sinh để mở bài làm.', 'warning');
    return;
  }
  loading(true);
  try {
    const r = await callAPI('publicGetStudentExamLaunch', { student_portal_token: token, exam_id: examId }, 'POST');
    const url = r?.data?.launch_url;
    if (!url) throw new Error('Không tạo được liên kết vào phòng thi.');
    window.open(url, '_blank', 'noopener');
  } catch (err) {
    showError(err);
  } finally {
    loading(false);
  }
}

async function openUnifiedExamDetailModal(examId, mode) {
  const cleanMode = mode === 'parent' ? 'parent' : 'student';
  const st = EXAM_TREE_UI_STATE[cleanMode];
  const modal = document.getElementById('modal-exam-detail');
  const bodyEl = document.getElementById('exam-detail-body');
  const titleEl = document.getElementById('exam-detail-title');
  if (!modal || !bodyEl) return;

  if (titleEl) titleEl.textContent = 'Đang tải thông tin đề kiểm tra...';
  bodyEl.innerHTML = '<div class="portal-empty-state"><i class="bi bi-hourglass-split"></i>Đang đồng bộ chi tiết và xếp hạng...</div>';
  modal.style.display = 'flex';

  try {
    const res = await callAPI('publicGetStudentExamDetail', {
      portal_token: st.portalToken,
      exam_id: examId
    }, 'POST');
    const d = res?.data || {};
    const ex = d.exam || {};
    const off = d.officialResult || null;
    const atts = Array.isArray(d.attempts) ? d.attempts : [];

    if (titleEl) titleEl.textContent = ex.title || 'Chi tiết đề kiểm tra';

    const scopeStr = ex.periodicTermLabel || [ex.chapterName, ex.lessonName].filter(Boolean).join(' • ') || 'Ngân hàng đề';
    const submittedStr = off?.submittedAt ? new Date(off.submittedAt).toLocaleString('vi-VN') : '--';

    const resultSectionHtml = !off
      ? `<div class="ap-detail-block">
           <h4>KẾT QUẢ</h4>
           <div class="mini-note">${escapeHtml(d.notice || 'Chưa có kết quả được công bố cho đề này.')}</div>
         </div>`
      : `<div class="ap-detail-block">
           <h4>KẾT QUẢ ĐÃ CÔNG BỐ</h4>
           <div class="ap-detail-kpis">
             <div class="ap-detail-kpi"><span>Điểm chính thức</span><strong>${formatScoreDisplay_(off.scaled10)} / 10</strong></div>
             <div class="ap-detail-kpi"><span>Điểm gốc / Thang</span><strong>${escapeHtml(off.totalScore)} / ${escapeHtml(off.maxScore)}</strong></div>
             <div class="ap-detail-kpi"><span>Số câu đúng / sai</span><strong>${Number(off.correctCount || 0)} đúng · ${Number(off.wrongCount || 0)} sai</strong></div>
             <div class="ap-detail-kpi"><span>Thời gian làm</span><strong>${Math.max(1, Math.round(Number(off.completedSeconds || 0) / 60))} phút</strong></div>
           </div>
           ${d.classRank && !d.classRank.insufficientData ? `<div class="mini-note" style="margin-top:8px;">Trung bình nhóm lớp: <b>${formatScoreDisplay_(d.classRank.groupAverage10)}</b> · Cao nhất nhóm lớp: <b>${formatScoreDisplay_(d.classRank.groupMax10)}</b></div>` : ''}
           ${Array.isArray(off.teacherComments) && off.teacherComments.length ? `<div class="ap-teacher-note"><b>Nhận xét giáo viên:</b> ${escapeHtml(off.teacherComments.join('; '))}</div>` : ''}
         </div>
         <div class="ap-detail-block">
           <h4>XẾP HẠNG</h4>
           <div class="ap-rank-strip">
             <div class="ap-rank-card"><span class="ap-rank-label">Vị trí trong lớp</span><div class="ap-rank-value">${rankBadgeHtml_(d.classRank)}</div></div>
             <div class="ap-rank-card"><span class="ap-rank-label">Vị trí trong khối</span><div class="ap-rank-value">${rankBadgeHtml_(d.gradeRank)}</div></div>
           </div>
           <div class="mini-note" style="margin-top:6px;">Cập nhật lúc: ${escapeHtml(d.classRank?.updatedAt ? new Date(d.classRank.updatedAt).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN'))}</div>
         </div>`;

    const attemptsHtml = atts.length
      ? `<div class="ap-detail-block">
           <h4>LỊCH SỬ CÁC LƯỢT LÀM (${atts.length})</h4>
           <div class="table-responsive">
             <table style="min-width:380px;">
               <thead><tr><th>Lượt</th><th>Điểm</th><th>Nộp lúc</th></tr></thead>
               <tbody>${atts.map(a => `
                 <tr>
                   <td>Lần ${Number(a.attemptNumber || 1)}${a.isOfficial ? ' <span class="badge badge-info">Tính điểm</span>' : ''}</td>
                   <td>${a.scoreReleased ? `<b>${formatScoreDisplay_(a.scaled10)}/10</b>` : '<span class="mini-note">Chờ công bố</span>'}</td>
                   <td class="mini-note">${escapeHtml(a.submittedAt ? new Date(a.submittedAt).toLocaleString('vi-VN') : '--')}</td>
                 </tr>`).join('')}
               </tbody>
             </table>
           </div>
         </div>`
      : '';

    const startBtnHtml = cleanMode === 'student' && ex.canStart
      ? `<button type="button" class="btn btn-primary" onclick="closeUnifiedExamDetailModal();launchUnifiedExamSso('${escapeJsSingle(ex.examId)}','${escapeJsSingle(st.portalToken)}')"><i class="bi bi-pencil-square"></i> ${ex.hasInProgress ? 'Tiếp tục làm bài ↗' : ex.attemptCount > 0 ? 'Làm lại bài ↗' : 'Bắt đầu làm bài ↗'}</button>`
      : '';

    bodyEl.innerHTML = `
      <div class="ap-detail-block">
        <h4>THÔNG TIN ĐỀ</h4>
        <div class="ap-detail-info-grid">
          <div><span>Khối</span><b>${escapeHtml(ex.gradeLabel || ex.grade || '--')}</b></div>
          <div><span>Phân loại</span><b>${escapeHtml(scopeStr)}</b></div>
          <div><span>Thời lượng</span><b>${Number(ex.durationMinutes || 60)} phút (${Number(ex.questionCount || 0)} câu)</b></div>
          <div><span>Trạng thái</span><b>${escapeHtml(ex.statusLabel || '--')}</b></div>
          <div><span>Số lần làm</span><b>${Number(ex.attemptCount || 0)} lần</b></div>
          <div><span>Ngày nộp gần nhất</span><b>${escapeHtml(submittedStr)}</b></div>
        </div>
      </div>
      ${resultSectionHtml}
      ${attemptsHtml}
      <div class="ap-detail-footer">
        <button type="button" class="btn btn-outline" onclick="closeUnifiedExamDetailModal()"><i class="bi bi-arrow-left"></i> Quay lại cây đề</button>
        ${startBtnHtml}
      </div>`;
  } catch (err) {
    bodyEl.innerHTML = `<div class="portal-empty-state"><i class="bi bi-exclamation-triangle"></i><b>${escapeHtml(err?.message || 'Không tải được chi tiết đề')}</b></div>`;
  }
}

function closeUnifiedExamDetailModal() {
  const modal = document.getElementById('modal-exam-detail');
  if (modal) modal.style.display = 'none';
}
