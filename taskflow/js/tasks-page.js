
let currentFilter = 'all';

function setFilter(filter, el) {
  currentFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderAllTasks();
}

function renderAllTasks() {
  const search = (document.getElementById('task-search')?.value || '').toLowerCase();

  let filtered = [...tasks];

  if (currentFilter === 'pending')   filtered = filtered.filter(t => !t.completed);
  if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);
  if (currentFilter === 'high')      filtered = filtered.filter(t => t.priority === 'high');

  if (search) {
    filtered = filtered.filter(t =>
      (t.title + (t.description || '')).toLowerCase().includes(search)
    );
  }

  filtered.sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1);

  const el = document.getElementById('all-tasks');
  el.innerHTML = filtered.length
    ? filtered.map(t => taskCardHTML(t)).join('')
    : emptyHTML('No tasks found');

  // Update subtitle count
  const label = document.getElementById('tasks-count-label');
  if (label) {
    label.textContent = filtered.length + ' task' + (filtered.length !== 1 ? 's' : '');
  }
}

function refreshPage() {
  renderAllTasks();
}

window.addEventListener('DOMContentLoaded', function() {
  renderAllTasks();
});
