/* ═══════════════════════════════════════
   UI — taskforge/js/ui.js
   Rendering, Modal, Detail Panel, Toast
═══════════════════════════════════════ */

/* ─────────────────────────────────────
   TOAST
───────────────────────────────────── */
const Toast = (() => {
  const container = () => document.getElementById('toast-container');

  const icons = { success: '✓', danger: '✕', info: '→', warn: '⚠' };

  function show(msg, type = 'success', duration = 2800) {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${icons[type] || '•'}</span> ${escHtml(msg)}`;
    container().appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.35s ease forwards';
      el.addEventListener('animationend', () => el.remove());
    }, duration);
  }

  return { show };
})();

/* ─────────────────────────────────────
   HELPERS
───────────────────────────────────── */
function escHtml(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function getMember(id)    { return MEMBERS.find(m => m.id === id) || null; }
function todayStr()       { return new Date().toISOString().slice(0, 10); }

function avatarHTML(member, size = '') {
  if (!member) return '';
  return `<div class="avatar${size ? ' avatar-' + size : ''}" style="background:${member.color}20;color:${member.color}">${member.initials}</div>`;
}

function tagHTML(tag)      { return `<span class="tag tag-${tag}">${tag}</span>`; }
function priorityHTML(p)   { return `<span class="pri-badge pri-${p}">${p}</span>`; }
function statusHTML(s)     {
  const labels = { todo:'To Do', inprogress:'In Progress', done:'Done' };
  return `<span class="status-badge status-${s}">${labels[s]||s}</span>`;
}

/* ─────────────────────────────────────
   MAIN UI MODULE
───────────────────────────────────── */
const TaskUI = (() => {

  /* ── State ── */
  let currentFilter   = 'all';
  let priorityFilter  = 'all';
  let tagFilter       = 'all';
  let defaultStatus   = 'todo';
  let editingId       = null;
  let viewMode        = 'board'; // 'board' | 'list'

  /* ── FILTER + PRIORITY ── */
  function setFilter(f, btn) {
    currentFilter = f;
    document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const titles = {
      all:'All Tasks', todo:'To Do', inprogress:'In Progress', done:'Done',
      high:'High Priority', medium:'Medium Priority', low:'Low Priority',
    };
    const subs = {
      all:'Manage and track your team\'s work',
      todo:'Tasks waiting to be started',
      inprogress:'Tasks currently being worked on',
      done:'Completed tasks',
      high:'Tasks requiring immediate attention',
      medium:'Standard priority tasks',
      low:'Low urgency tasks',
    };
    document.getElementById('page-title').textContent = titles[f] || f;
    document.getElementById('page-sub').textContent   = subs[f] || '';
    renderAll();
  }

  function setPriority(p, btn) {
    priorityFilter = p;
    document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAll();
  }

  function setTagFilter(tag) {
    tagFilter = tag;
    renderAll();
  }

  /* ── VIEW TOGGLE ── */
  function toggleView() {
    viewMode = viewMode === 'board' ? 'list' : 'board';
    const btn = document.getElementById('view-toggle-btn');
    document.getElementById('kanban-board').classList.toggle('hidden', viewMode === 'list');
    document.getElementById('list-view').classList.toggle('hidden', viewMode === 'board');
    btn.textContent = viewMode === 'board' ? '⊞ Board' : '☰ List';
    renderAll();
  }

  /* ── FILTER TASKS ── */
  function getFiltered() {
    const q        = (document.getElementById('global-search')?.value || '').toLowerCase().trim();
    const sortBy   = document.getElementById('sort-select')?.value || 'created';
    let tasks      = Store.getAll();

    // status / priority sidebar filter
    if      (['todo','inprogress','done'].includes(currentFilter)) tasks = tasks.filter(t => t.status   === currentFilter);
    else if (['high','medium','low'].includes(currentFilter))      tasks = tasks.filter(t => t.priority === currentFilter);

    // top filter-bar priority
    if (priorityFilter !== 'all') tasks = tasks.filter(t => t.priority === priorityFilter);

    // tag filter
    if (tagFilter !== 'all') tasks = tasks.filter(t => t.tag === tagFilter);

    // search
    if (q) tasks = tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.desc || '').toLowerCase().includes(q) ||
      (getMember(t.assignee)?.name || '').toLowerCase().includes(q) ||
      t.tag.toLowerCase().includes(q)
    );

    return Store.sorted(tasks, sortBy);
  }

  /* ── RENDER ALL ── */
  function renderAll() {
    const visible = getFiltered();
    if (viewMode === 'board') renderBoard(visible);
    else                      renderList(visible);
    renderSidebar();
    renderProgress();
    renderMiniStats();
  }

  /* ── RENDER BOARD ── */
  function renderBoard(visible) {
    ['todo', 'inprogress', 'done'].forEach(status => {
      const colTasks = visible.filter(t => t.status === status);
      const body     = document.getElementById('body-' + status);
      body.innerHTML = colTasks.map(t => cardHTML(t)).join('') +
        `<button class="add-task-inline" onclick="TaskUI.openModal('${status}')">＋ Add task</button>`;
      document.getElementById('col-cnt-' + status).textContent = colTasks.length;
    });

    // Header counts
    const all = Store.getAll();
    document.getElementById('hdr-total').textContent = all.length;
    document.getElementById('hdr-done').textContent  = all.filter(t => t.status === 'done').length;
  }

  /* ── CARD HTML ── */
  function cardHTML(t) {
    const m       = getMember(t.assignee);
    const today   = todayStr();
    const overdue = t.due && t.due < today && t.status !== 'done';
    const isDone  = t.status === 'done';

    return `
    <div class="task-card priority-${t.priority}" data-id="${t.id}"
         draggable="true"
         ondragstart="DragDrop.start(event,'${t.id}')"
         ondragend="DragDrop.end(event)">

      <div class="card-top">
        <div class="card-title${isDone ? ' card-done-title' : ''}" onclick="TaskUI.openDetail('${t.id}')">
          ${isDone ? '<span class="card-check">✓</span>' : ''}${escHtml(t.title)}
        </div>
        <div class="card-actions">
          <button class="card-action view"  onclick="TaskUI.openDetail('${t.id}')" title="View">⊙</button>
          <button class="card-action edit"  onclick="TaskUI.openModal(null,'${t.id}')" title="Edit">✎</button>
          <button class="card-action del"   onclick="TaskUI.deleteTask('${t.id}')" title="Delete">✕</button>
        </div>
      </div>

      ${t.desc ? `<div class="card-desc">${escHtml(t.desc)}</div>` : ''}

      <div class="card-meta">
        <div class="card-tags">
          ${tagHTML(t.tag)}
          ${priorityHTML(t.priority)}
        </div>
      </div>

      <div class="card-bottom" style="margin-top:8px">
        ${t.due ? `<div class="card-due${overdue ? ' overdue' : ''}">📅 ${t.due}${overdue ? ' ⚠' : ''}</div>` : ''}
        ${t.estimate ? `<div class="card-estimate">⏱ ${t.estimate}h</div>` : ''}
        ${m ? `<div class="card-assignee">
          ${avatarHTML(m, 'sm')}
          <span class="assign-name">${m.name.split(' ')[0]}</span>
        </div>` : ''}
      </div>
    </div>`;
  }

  /* ── RENDER LIST ── */
  function renderList(visible) {
    const body  = document.getElementById('list-body');
    const today = todayStr();

    if (!visible.length) {
      body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted);font-family:var(--font-mono);font-size:0.8rem">No tasks found</td></tr>`;
      return;
    }

    body.innerHTML = visible.map(t => {
      const m       = getMember(t.assignee);
      const overdue = t.due && t.due < today && t.status !== 'done';
      return `
      <tr>
        <td>
          <div class="task-title-cell">${escHtml(t.title)}</div>
          ${t.desc ? `<div class="task-desc-cell">${escHtml(t.desc)}</div>` : ''}
        </td>
        <td>${m ? `<div style="display:flex;align-items:center;gap:7px">${avatarHTML(m,'sm')}<span style="font-size:0.8rem">${m.name}</span></div>` : '<span style="color:var(--muted);font-size:0.75rem">—</span>'}</td>
        <td>${statusHTML(t.status)}</td>
        <td>${priorityHTML(t.priority)}</td>
        <td>${tagHTML(t.tag)}</td>
        <td><span class="${overdue ? 'card-due overdue' : 'card-due'}" style="font-size:0.78rem">${t.due || '—'}</span></td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="TaskUI.openDetail('${t.id}')" title="View">⊙</button>
            <button class="btn btn-ghost btn-sm btn-icon" onclick="TaskUI.openModal(null,'${t.id}')" title="Edit">✎</button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="TaskUI.deleteTask('${t.id}')" title="Delete">✕</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  /* ── SIDEBAR COUNTS ── */
  function renderSidebar() {
    const s = Store.getStats();
    document.getElementById('cnt-all').textContent        = s.total;
    document.getElementById('cnt-todo').textContent       = s.todo;
    document.getElementById('cnt-inprogress').textContent = s.inprogress;
    document.getElementById('cnt-done').textContent       = s.done;
    document.getElementById('cnt-high').textContent       = s.high;
    document.getElementById('cnt-medium').textContent     = s.medium;
    document.getElementById('cnt-low').textContent        = s.low;

    // Member task counts
    const ml = document.getElementById('member-list');
    ml.innerHTML = MEMBERS.map(m => {
      const cnt = Store.getByAssignee(m.id).length;
      return `
      <div class="member-item">
        ${avatarHTML(m)}
        <span class="member-name">${m.name}</span>
        <span class="member-task-cnt">${cnt}</span>
      </div>`;
    }).join('');

    // Tag filters
    const tfl = document.getElementById('tag-filter-list');
    const tagColors = { dev:'#60a5fa', design:'#a78bfa', qa:'#fbbf24', bug:'#f87171', feature:'#4ade80' };
    tfl.innerHTML = ['all', ...TAGS].map(tag => {
      const cnt    = tag === 'all' ? Store.getAll().length : Store.getByTag(tag).length;
      const active = tagFilter === tag ? 'active' : '';
      return `
      <button class="tag-filter-btn ${active}" onclick="TaskUI.setTagFilter('${tag}')">
        <span style="width:8px;height:8px;border-radius:50%;background:${tag === 'all' ? 'var(--muted)' : tagColors[tag]};display:inline-block;flex-shrink:0"></span>
        ${tag === 'all' ? 'All Tags' : tag}
        <span style="margin-left:auto;font-family:var(--font-mono);font-size:0.65rem;color:var(--muted)">${cnt}</span>
      </button>`;
    }).join('');
  }

  /* ── PROGRESS ── */
  function renderProgress() {
    const s = Store.getStats();
    document.getElementById('prog-done').textContent       = s.done;
    document.getElementById('prog-inprogress').textContent = s.inprogress;
    document.getElementById('prog-todo').textContent       = s.todo;
    document.getElementById('prog-fill').style.width       = s.pct + '%';
    document.getElementById('prog-pct').textContent        = s.pct + '%';
  }

  /* ── MINI STATS ── */
  function renderMiniStats() {
    const s   = Store.getStats();
    const ms  = document.getElementById('mini-stats');
    const rows = [
      { label: 'Completion', val: s.pct + '%', fill: s.pct, color: 'var(--success)' },
      { label: 'Overdue',    val: s.overdue,   fill: s.total ? (s.overdue/s.total*100) : 0, color: 'var(--danger)' },
      { label: 'Est. Hours', val: s.totalHrs + 'h', fill: s.totalHrs ? (s.doneHrs/s.totalHrs*100) : 0, color: 'var(--accent2)' },
    ];
    ms.innerHTML = rows.map(r => `
      <div class="mini-stat-row">
        <span class="mini-stat-label">${r.label}</span>
        <div class="mini-stat-bar-wrap">
          <div class="mini-stat-bar">
            <div class="mini-stat-fill" style="width:${Math.min(r.fill,100)}%;background:${r.color}"></div>
          </div>
          <span class="mini-stat-val">${r.val}</span>
        </div>
      </div>`).join('');
  }

  /* ─────────────────────────────────────
     MODAL
  ───────────────────────────────────── */
  function openModal(status, editId) {
    editingId     = editId || null;
    defaultStatus = status || 'todo';

    populateAssigneeDropdown();

    if (editId) {
      const t = Store.getById(editId);
      if (!t) return;
      document.getElementById('modal-heading').textContent = 'Edit Task';
      document.getElementById('modal-save-btn').textContent = 'Update Task';
      document.getElementById('f-title').value    = t.title;
      document.getElementById('f-desc').value     = t.desc || '';
      document.getElementById('f-assignee').value = t.assignee || '';
      document.getElementById('f-status').value   = t.status;
      document.getElementById('f-priority').value = t.priority;
      document.getElementById('f-tag').value      = t.tag;
      document.getElementById('f-due').value      = t.due || '';
      document.getElementById('f-estimate').value = t.estimate || '';
    } else {
      document.getElementById('modal-heading').textContent = 'New Task';
      document.getElementById('modal-save-btn').textContent = 'Save Task';
      document.getElementById('f-title').value    = '';
      document.getElementById('f-desc').value     = '';
      document.getElementById('f-assignee').value = '';
      document.getElementById('f-status').value   = defaultStatus;
      document.getElementById('f-priority').value = 'medium';
      document.getElementById('f-tag').value      = 'dev';
      document.getElementById('f-due').value      = '';
      document.getElementById('f-estimate').value = '';
      clearErrors();
    }

    document.getElementById('modal-overlay').classList.add('open');
    setTimeout(() => document.getElementById('f-title').focus(), 260);
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.remove('open');
    clearErrors();
    editingId = null;
  }

  function closeModalOnBg(e) {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  }

  function clearErrors() {
    document.getElementById('err-title').textContent = '';
  }

  function saveTask() {
    const title = document.getElementById('f-title').value.trim();
    if (!title) {
      document.getElementById('err-title').textContent = 'Title is required.';
      document.getElementById('f-title').focus();
      return;
    }
    clearErrors();

    const data = {
      title,
      desc:     document.getElementById('f-desc').value.trim(),
      assignee: document.getElementById('f-assignee').value,
      status:   document.getElementById('f-status').value,
      priority: document.getElementById('f-priority').value,
      tag:      document.getElementById('f-tag').value,
      due:      document.getElementById('f-due').value,
      estimate: parseFloat(document.getElementById('f-estimate').value) || 0,
    };

    if (editingId) {
      Store.update(editingId, data);
      Toast.show('Task updated ✓', 'success');
    } else {
      Store.add(data);
      Toast.show('Task created ✓', 'success');
    }

    closeModal();
    renderAll();
  }

  /* ─────────────────────────────────────
     DETAIL PANEL
  ───────────────────────────────────── */
  function openDetail(id) {
    const t = Store.getById(id);
    if (!t) return;

    const m     = getMember(t.assignee);
    const today = todayStr();
    const overdue = t.due && t.due < today && t.status !== 'done';

    document.getElementById('detail-panel').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px">
        <div>
          ${tagHTML(t.tag)}
        </div>
        <button class="close-btn" onclick="TaskUI.closeDetail()">✕</button>
      </div>

      <div class="detail-title">${escHtml(t.title)}</div>

      ${t.desc ? `<div class="detail-desc">${escHtml(t.desc)}</div>` : ''}

      <div class="detail-row">
        <span class="detail-key">Status</span>
        <span class="detail-val">${statusHTML(t.status)}</span>
      </div>
      <div class="detail-row">
        <span class="detail-key">Priority</span>
        <span class="detail-val">${priorityHTML(t.priority)}</span>
      </div>
      <div class="detail-row">
        <span class="detail-key">Assignee</span>
        <span class="detail-val">
          ${m ? `<div style="display:flex;align-items:center;gap:8px">${avatarHTML(m)}<span>${m.name}</span></div>` : '<span style="color:var(--muted)">Unassigned</span>'}
        </span>
      </div>
      <div class="detail-row">
        <span class="detail-key">Due Date</span>
        <span class="detail-val ${overdue ? 'card-due overdue' : ''}">${t.due || '—'}${overdue ? ' ⚠ Overdue' : ''}</span>
      </div>
      <div class="detail-row">
        <span class="detail-key">Estimate</span>
        <span class="detail-val">${t.estimate ? t.estimate + ' hrs' : '—'}</span>
      </div>
      <div class="detail-row">
        <span class="detail-key">Created</span>
        <span class="detail-val" style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text2)">${t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}</span>
      </div>

      <div class="detail-actions">
        <button class="btn btn-primary" onclick="TaskUI.closeDetail();TaskUI.openModal(null,'${t.id}')">✎ Edit Task</button>
        <button class="btn btn-ghost" onclick="TaskUI.cycleStatus('${t.id}')">↻ Next Status</button>
        <button class="btn btn-danger" onclick="TaskUI.closeDetail();TaskUI.deleteTask('${t.id}')">✕ Delete</button>
      </div>`;

    document.getElementById('detail-overlay').classList.add('open');
  }

  function closeDetail() {
    document.getElementById('detail-overlay').classList.remove('open');
  }

  function closeDetailOnBg(e) {
    if (e.target === document.getElementById('detail-overlay')) closeDetail();
  }

  /* ─────────────────────────────────────
     ACTIONS
  ───────────────────────────────────── */
  function deleteTask(id) {
    if (Store.remove(id)) {
      Toast.show('Task deleted', 'danger');
      renderAll();
    }
  }

  function cycleStatus(id) {
    const t   = Store.getById(id);
    if (!t) return;
    const cycle = { todo: 'inprogress', inprogress: 'done', done: 'todo' };
    const next  = cycle[t.status];
    Store.update(id, { status: next });
    const labels = { todo:'To Do', inprogress:'In Progress', done:'Done' };
    Toast.show(`Status → ${labels[next]}`, 'info');
    renderAll();
    openDetail(id); // refresh panel
  }

  function clearDone() {
    const cnt = Store.getByStatus('done').length;
    if (!cnt) { Toast.show('No completed tasks to clear', 'warn'); return; }
    Store.clearDone();
    Toast.show(`Cleared ${cnt} completed task${cnt > 1 ? 's' : ''}`, 'info');
    renderAll();
  }

  /* ─────────────────────────────────────
     HELPERS
  ───────────────────────────────────── */
  function populateAssigneeDropdown() {
    const sel = document.getElementById('f-assignee');
    sel.innerHTML = '<option value="">Unassigned</option>' +
      MEMBERS.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  }

  return {
    setFilter, setPriority, setTagFilter,
    toggleView,
    renderAll,
    openModal, closeModal, closeModalOnBg, saveTask,
    openDetail, closeDetail, closeDetailOnBg,
    deleteTask, cycleStatus, clearDone,
  };
})();
