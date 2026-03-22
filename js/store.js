/* ═══════════════════════════════════════
   STORE — taskforge/js/store.js
   State management + localStorage persistence
═══════════════════════════════════════ */

const Store = (() => {
  const STORAGE_KEY = 'taskforge_tasks_v3';
  /* ── State ── */
  let _tasks = [];

  /* ── Load from localStorage or use seed data ── */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      _tasks = raw ? JSON.parse(raw) : [...DEFAULT_TASKS];
    } catch {
      _tasks = [...DEFAULT_TASKS];
    }
  }

  /* ── Persist ── */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_tasks));
    } catch {
      console.warn('TaskForge: localStorage write failed.');
    }
  }

  /* ── CRUD ── */
  function getAll()       { return [..._tasks]; }
  function getById(id)    { return _tasks.find(t => t.id === id) || null; }

  function add(taskData) {
    const task = {
      id: 't' + Date.now() + Math.random().toString(36).slice(2, 6),
      createdAt: Date.now(),
      ...taskData,
    };
    _tasks.unshift(task);
    save();
    return task;
  }

  function update(id, changes) {
    const idx = _tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    _tasks[idx] = { ..._tasks[idx], ...changes, updatedAt: Date.now() };
    save();
    return _tasks[idx];
  }

  function remove(id) {
    const before = _tasks.length;
    _tasks = _tasks.filter(t => t.id !== id);
    if (_tasks.length !== before) { save(); return true; }
    return false;
  }

  function clearDone() {
    _tasks = _tasks.filter(t => t.status !== 'done');
    save();
  }

  function reset() {
    _tasks = [...DEFAULT_TASKS];
    save();
  }

  /* ── Queries ── */
  function getByStatus(status)   { return _tasks.filter(t => t.status === status); }
  function getByAssignee(id)     { return _tasks.filter(t => t.assignee === id); }
  function getByPriority(p)      { return _tasks.filter(t => t.priority === p); }
  function getByTag(tag)         { return _tasks.filter(t => t.tag === tag); }

  function getStats() {
    const total      = _tasks.length;
    const done       = _tasks.filter(t => t.status === 'done').length;
    const inprogress = _tasks.filter(t => t.status === 'inprogress').length;
    const todo       = _tasks.filter(t => t.status === 'todo').length;
    const high       = _tasks.filter(t => t.priority === 'high').length;
    const medium     = _tasks.filter(t => t.priority === 'medium').length;
    const low        = _tasks.filter(t => t.priority === 'low').length;
    const pct        = total ? Math.round((done / total) * 100) : 0;
    const totalHrs   = _tasks.reduce((s, t) => s + (parseFloat(t.estimate) || 0), 0);
    const doneHrs    = _tasks.filter(t => t.status === 'done').reduce((s, t) => s + (parseFloat(t.estimate) || 0), 0);
    const overdue    = _tasks.filter(t => {
      if (t.status === 'done' || !t.due) return false;
      return t.due < new Date().toISOString().slice(0, 10);
    }).length;
    return { total, done, inprogress, todo, high, medium, low, pct, totalHrs, doneHrs, overdue };
  }

  /* ── Sort ── */
  function sorted(tasks, by = 'created') {
    return [...tasks].sort((a, b) => {
      switch (by) {
        case 'due':
          if (!a.due && !b.due) return 0;
          if (!a.due) return 1;
          if (!b.due) return -1;
          return a.due.localeCompare(b.due);
        case 'priority':
          return (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'created':
        default:
          return (b.createdAt || 0) - (a.createdAt || 0);
      }
    });
  }

  load();

  return {
    load, save, getAll, getById,
    add, update, remove, clearDone, reset,
    getByStatus, getByAssignee, getByPriority, getByTag,
    getStats, sorted,
  };
})();
