const API_URL = 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('tf_token');
}

function setToken(token) {
  localStorage.setItem('tf_token', token);
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('tf_current') || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem('tf_current', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('tf_current');
  localStorage.removeItem('tf_token');
}

function handleLogout() {
  clearCurrentUser();
  // If we are already on index.html, just reload, else navigate to it.
  if (window.location.pathname.endsWith('index.html')) {
    window.location.reload();
  } else {
    window.location.href = '../index.html';
  }
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API Error');
  }
  return data;
}

// Auth Wrappers
async function apiLogin(email, password) {
  return await apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

async function apiRegister(name, email, phone, password) {
  return await apiFetch('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password })
  });
}

// Password Reset Wrappers
async function apiSendResetCode(email) {
  return await apiFetch('/send-verification-code', {
    method: 'POST',
    body: JSON.stringify({ email })
  });
}

async function apiVerifyCode(email, code) {
  return await apiFetch('/verify-code', {
    method: 'POST',
    body: JSON.stringify({ email, code })
  });
}

async function apiUpdatePassword(email, token, newPassword) {
  return await apiFetch('/update-password', {
    method: 'POST',
    body: JSON.stringify({ email, token, newPassword })
  });
}

// Task Wrappers
async function apiGetTasks() {
  return await apiFetch('/tasks');
}

async function apiCreateTask(taskData) {
  return await apiFetch('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  });
}

async function apiUpdateTask(id, taskData) {
  return await apiFetch(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  });
}

async function apiDeleteTask(id) {
  return await apiFetch(`/tasks/${id}`, {
    method: 'DELETE'
  });
}
