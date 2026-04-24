
const currentUser = getCurrentUser();
const token = getToken();
if (!currentUser || !token) {
  window.location.href = '../index.html';
}

let tasks = [];

async function loadTasks() {
  try {
    tasks = await apiGetTasks();
    if (typeof refreshPage === 'function') {
      refreshPage();
    }
    updateBadge();
  } catch (error) {
    console.error("Failed to load tasks:", error);
    if (error.message.includes('Access denied')) {
      handleLogout();
    }
  }
}

// Load tasks when script starts
loadTasks();

(function initSidebar() {
  const initials = currentUser.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const avatarEl = document.getElementById('sidebar-avatar');
  const nameEl = document.getElementById('sidebar-name');
  if (avatarEl) avatarEl.textContent = initials;
  if (nameEl) nameEl.textContent = currentUser.name.split(' ')[0];

  updateBadge();
})();

function updateBadge() {
  const badge = document.getElementById('badge-pending');
  if (badge) {
    badge.textContent = tasks.filter(t => !t.completed).length;
  }
}


function today() {
  return new Date().toISOString().split('T')[0];
}

function isOverdue(d) {
  return d && d < today();
}

function daysUntil(d) {
  return Math.ceil((new Date(d) - new Date(today())) / 86400000);
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}


function toast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => { t.className = 'toast'; }, 2800);
}


function escHTML(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function emptyHTML(msg) {
  return `
    <div class="empty-state">
      <div class="empty-icon">📋</div>
      <div class="empty-title">${msg}</div>
      <div class="empty-sub">Click "+ New Task" to get started</div>
    </div>`;
}

/* ── TASK CARD RENDERING ──────────────────────── */

/**
 * Category badge colour map.
 */
const catBg = { Assignment: '#E1F5EE', Exam: '#FCEBEB', Project: '#FAEEDA', Reading: '#EAF3DE', Lab: '#E6F1FB', Other: '#F1EFE8' };
const catText = { Assignment: '#085041', Exam: '#791F1F', Project: '#633806', Reading: '#27500A', Lab: '#0C447C', Other: '#444441' };

function taskCardHTML(task) {
  const overdue = isOverdue(task.deadline) && !task.completed;
  const du = daysUntil(task.deadline);
  const cat = task.category || 'Other';

  let deadlineBadge = '';
  if (task.completed) {
    deadlineBadge = '<span class="badge badge-done">✓ Completed</span>';
  } else if (overdue) {
    deadlineBadge = `<span class="badge badge-overdue">⚠ Overdue · ${formatDate(task.deadline)}</span>`;
  } else if (du === 0) {
    deadlineBadge = '<span class="badge badge-today">Due Today</span>';
  } else if (du === 1) {
    deadlineBadge = '<span class="badge badge-deadline">Due Tomorrow</span>';
  } else if (task.deadline) {
    deadlineBadge = `<span class="badge badge-deadline">📅 ${formatDate(task.deadline)}</span>`;
  }

  return `
    <div class="task-card${task.completed ? ' done' : ''}" id="tc-${task.id}">
      <div class="priority-dot priority-${task.priority || 'medium'}"></div>
      <div class="task-check${task.completed ? ' checked' : ''}" onclick="toggleTask('${task.id}')"></div>
      <div class="task-body">
        <div class="task-title">${escHTML(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escHTML(task.description)}</div>` : ''}
        <div class="task-meta">
          ${deadlineBadge}
          <span class="badge" style="background:${catBg[cat]};color:${catText[cat]}">${cat}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn"        onclick="openEditModal('${task.id}')" title="Edit">✎</button>
        <button class="icon-btn delete" onclick="askDelete('${task.id}')"    title="Delete">✕</button>
      </div>
    </div>`;
}

/* ── TASK OPERATIONS ──────────────────────────── */

/**
 * Toggle a task's completed state, then persist and refresh.
 * @param {string} id
 */
async function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const originalDone = task.completed;
  task.completed = !task.completed;

  // Optimistic UI update
  updateBadge();
  if (typeof refreshPage === 'function') refreshPage();

  try {
    await apiUpdateTask(id, { completed: task.completed });
    toast(task.completed ? 'Marked as complete!' : 'Marked as pending');
  } catch (error) {
    // Revert on failure
    task.completed = originalDone;
    updateBadge();
    if (typeof refreshPage === 'function') refreshPage();
    toast('Error updating task', 'error');
  }
}


let editingId = null;

function openModal(editId) {
  editingId = editId || null;
  document.getElementById('modal-title').textContent = editId ? 'Edit Task' : 'Add New Task';

  if (editId) {
    const t = tasks.find(x => x.id === editId);
    document.getElementById('task-title-input').value = t.title;
    document.getElementById('task-desc-input').value = t.description || '';
    document.getElementById('task-deadline-input').value = t.deadline || '';
    document.getElementById('task-priority-input').value = t.priority || 'medium';
    document.getElementById('task-category-input').value = t.category || 'Assignment';
  } else {
    document.getElementById('task-title-input').value = '';
    document.getElementById('task-desc-input').value = '';
    document.getElementById('task-deadline-input').value = '';
    document.getElementById('task-priority-input').value = 'medium';
    document.getElementById('task-category-input').value = 'Assignment';
  }

  document.getElementById('task-modal').classList.add('open');
  setTimeout(() => document.getElementById('task-title-input').focus(), 200);
}

function openEditModal(id) { openModal(id); }

function closeModal() {
  document.getElementById('task-modal').classList.remove('open');
  editingId = null;
}

async function saveTask() {
  const titleInput = document.getElementById('task-title-input');
  const deadlineInput = document.getElementById('task-deadline-input');

  const title = titleInput.value.trim();
  const desc = document.getElementById('task-desc-input').value.trim();
  const deadline = deadlineInput.value;
  const priority = document.getElementById('task-priority-input').value;
  const category = document.getElementById('task-category-input').value;

  if (!title) {
    titleInput.style.borderColor = 'var(--red)';
    titleInput.focus();
    return;
  }
  if (!deadline) {
    deadlineInput.style.borderColor = 'var(--red)';
    deadlineInput.focus();
    return;
  }

  try {
    if (editingId) {
      await apiUpdateTask(editingId, { title, description: desc, deadline, priority, category });
      toast('Task updated ✓');
    } else {
      await apiCreateTask({ title, description: desc, deadline, priority, category });
      toast('Task added ✓');
    }

    closeModal();
    await loadTasks(); // Refresh from server
  } catch (error) {
    toast('Error saving task', 'error');
  }
}


let deleteId = null;

function askDelete(id) {
  deleteId = id;
  document.getElementById('confirm-modal').classList.add('open');
}

function closeConfirm() {
  document.getElementById('confirm-modal').classList.remove('open');
  deleteId = null;
}

async function confirmDelete() {
  try {
    await apiDeleteTask(deleteId);
    toast('Task deleted', 'error');
    closeConfirm();
    await loadTasks(); // Refresh from server
  } catch (error) {
    toast('Error deleting task', 'error');
  }
}


document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeModal();
    closeConfirm();
  }
  if (e.key === 'Enter' && document.getElementById('task-modal').classList.contains('open')) {
    if (document.activeElement.tagName !== 'TEXTAREA') saveTask();
  }
});

const taskModalEl = document.getElementById('task-modal');
if (taskModalEl) {
  taskModalEl.addEventListener('click', e => {
    if (e.target === taskModalEl) closeModal();
  });
}

const confirmModalEl = document.getElementById('confirm-modal');
if (confirmModalEl) {
  confirmModalEl.addEventListener('click', e => {
    if (e.target === confirmModalEl) closeConfirm();
  });
}

function handleLogout() {
  clearCurrentUser();
  window.location.href = '../index.html';
}



