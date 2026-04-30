const API_URL = 'http://localhost:5001';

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
  // Navigate to the logout confirmation page
  if (window.location.pathname.endsWith('index.html')) {
     // Already on index, do nothing or show message
  } else {
    window.location.href = 'logout.html';
  }
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
  
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch (networkError) {
    // Server is not running or unreachable
    console.warn('Server unreachable:', networkError.message);
    throw new Error('Server is offline. Please start the backend server.');
  }
  
  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    console.error('Expected JSON but got:', text.substring(0, 100));
    throw new Error(`Server returned non-JSON response (${response.status}). Ensure the backend is running on the correct port.`);
  }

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
