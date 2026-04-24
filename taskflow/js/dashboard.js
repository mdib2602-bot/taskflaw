

(function setGreeting() {
  const hour   = new Date().getHours();
  const greet  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const first  = currentUser.name.split(' ')[0];

  document.getElementById('greet-title').textContent = `${greet}, ${first}!`;
  document.getElementById('greet-sub').textContent   = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
})();

function refreshStats() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.completed).length;
  const pending = total - done;
  const overdue = tasks.filter(t => !t.completed && isOverdue(t.deadline)).length;
  const pct     = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('stat-total').textContent   = total;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-overdue').textContent = overdue;
  document.getElementById('stat-done').textContent    = done;
  document.getElementById('progress-pct').textContent = pct + '%';
  document.getElementById('progress-fill').style.width = pct + '%';
}

function renderDashboard() {
  const upcoming = tasks
    .filter(t => !t.completed)
    .sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1)
    .slice(0, 5);

  const el = document.getElementById('dashboard-tasks');
  el.innerHTML = upcoming.length
    ? upcoming.map(t => taskCardHTML(t)).join('')
    : emptyHTML('No pending tasks');
}

function refreshPage() {
  refreshStats();
  renderDashboard();
}

window.addEventListener('DOMContentLoaded', function() {
  refreshPage();
});
