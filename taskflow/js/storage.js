
function getUsers() {
  return JSON.parse(localStorage.getItem('tf_users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('tf_users', JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('tf_current') || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem('tf_current', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('tf_current');
}

function getTasks(email) {
  return JSON.parse(localStorage.getItem('tf_tasks_' + email) || '[]');
}

function saveTasks(email, tasks) {
  localStorage.setItem('tf_tasks_' + email, JSON.stringify(tasks));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
