/* ═══════════════════════════════════════
   APP — taskforge/js/app.js
   Bootstrap, keyboard shortcuts, global events
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Initial render ── */
  TaskUI.renderAll();

  /* ── Keyboard shortcuts ── */
  document.addEventListener('keydown', e => {

    // Ctrl/Cmd + K → open new task modal
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      TaskUI.openModal();
    }

    // Escape → close any open overlay
    if (e.key === 'Escape') {
      TaskUI.closeModal();
      TaskUI.closeDetail();
    }

    // Ctrl/Cmd + F → focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
      e.preventDefault();
      document.getElementById('global-search')?.focus();
    }
  });

  /* ── Live search ── */
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => TaskUI.renderAll());
  }

  /* ── Sort change ── */
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => TaskUI.renderAll());
  }

  /* ── Confirm before leaving with unsaved tasks ── */
  // (no unsaved state needed since we auto-save to localStorage)

  console.log(
    '%cTaskForge v2.0%c loaded — %d tasks from store',
    'color:#f0c040;font-weight:bold;font-size:1.1rem',
    'color:#9ca3af',
    Store.getAll().length
  );
});
