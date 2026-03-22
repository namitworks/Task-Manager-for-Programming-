/* ═══════════════════════════════════════
   DRAG & DROP — taskforge/js/drag.js
═══════════════════════════════════════ */

const DragDrop = (() => {
  let _dragId = null;

  function start(event, taskId) {
    _dragId = taskId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', taskId);
    // Slight delay so the card renders the dragging state
    setTimeout(() => {
      const el = document.querySelector(`.task-card[data-id="${taskId}"]`);
      if (el) el.classList.add('dragging');
    }, 0);
  }

  function end(event) {
    const el = document.querySelector('.task-card.dragging');
    if (el) el.classList.remove('dragging');
    _dragId = null;
  }

  function over(event, status) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const col = document.getElementById('col-' + status);
    if (col) col.classList.add('drag-over');
  }

  function leave(event) {
    event.currentTarget.classList.remove('drag-over');
  }

  function drop(event, newStatus) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');

    const id = _dragId || event.dataTransfer.getData('text/plain');
    if (!id) return;

    const task = Store.getById(id);
    if (!task || task.status === newStatus) return;

    Store.update(id, { status: newStatus });

    const labels = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
    Toast.show(`Moved to ${labels[newStatus]}`, 'info');
    TaskUI.renderAll();
    _dragId = null;
  }

  return { start, end, over, leave, drop };
})();
