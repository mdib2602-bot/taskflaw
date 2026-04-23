
function renderCompleted() {
  const filtered = tasks
    .filter(t => t.done)
    .sort((a, b) => (b.completedAt || '') > (a.completedAt || '') ? 1 : -1);

  const el = document.getElementById('completed-tasks');
  el.innerHTML = filtered.length
    ? filtered.map(t => taskCardHTML(t)).join('')
    : emptyHTML('No completed tasks yet');
}

function refreshPage() {
  renderCompleted();
}

window.addEventListener('DOMContentLoaded', function() {
  renderCompleted();
});
