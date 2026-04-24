
function renderUpcoming() {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nw = nextWeek.toISOString().split('T')[0];

  const filtered = tasks
    .filter(t => !t.completed && t.deadline && t.deadline >= today() && t.deadline <= nw)
    .sort((a, b) => a.deadline < b.deadline ? -1 : 1);

  const el = document.getElementById('upcoming-tasks');
  el.innerHTML = filtered.length
    ? filtered.map(t => taskCardHTML(t)).join('')
    : emptyHTML('Nothing due in the next 7 days');
}

function refreshPage() {
  renderUpcoming();
}

window.addEventListener('DOMContentLoaded', function() {
  renderUpcoming();
});
