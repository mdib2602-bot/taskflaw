
function switchTab(tab) {
  const isLogin = (tab === 'login');

  document.getElementById('form-login').style.display = isLogin ? 'block' : 'none';
  document.getElementById('form-register').style.display = isLogin ? 'none' : 'block';

  document.getElementById('tab-login').classList.toggle('active', isLogin);
  document.getElementById('tab-register').classList.toggle('active', !isLogin);

  document.getElementById('auth-heading').textContent = isLogin
    ? 'Welcome back'
    : 'Create account';

  document.getElementById('auth-sub').textContent = isLogin
    ? 'Sign in to access your study dashboard'
    : 'Start organising your academic life';

  hideError();
}

function showError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}

function hideError() {
  document.getElementById('auth-error').style.display = 'none';
}

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    return showError('Please fill in all fields.');
  }

  try {
    const data = await apiLogin(email, password);
    setToken(data.token);
    setCurrentUser(data.user);
    window.location.href = 'pages/dashboard.html';
  } catch (error) {
    showError(error.message || 'Invalid email or password.');
  }
}

async function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const countryCode = document.getElementById('reg-country-code').value;
  const phone = document.getElementById('reg-phone').value.trim();
  const password = document.getElementById('reg-password').value;
  const passwordConfirm = document.getElementById('reg-password-confirm').value;

  if (!name || !email || !phone || !password || !passwordConfirm) {
    return showError('Please fill in all fields.');
  }

  const allowedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'live.com', 'protonmail.com'];
  const emailDomain = email.split('@')[1];
  if (!allowedDomains.includes(emailDomain)) {
    return showError('Email must be from Gmail, Yahoo, Hotmail, Outlook, iCloud, Live, or ProtonMail.');
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return showError('Phone number must be between 7 and 15 digits.');
  }

  if (password.length < 8) {
    return showError('Password must be at least 8 characters.');
  }

  if (!/\d/.test(password)) {
    return showError('Password must contain at least one number.');
  }

  if (!/[A-Z]/.test(password)) {
    return showError('Password must contain at least one uppercase letter.');
  }

  if (password !== passwordConfirm) {
    return showError('Passwords do not match.');
  }

  try {
    const data = await apiRegister(name, email, countryCode + ' ' + phone, password);
    setToken(data.token);
    setCurrentUser(data.user);

    hideError();
    document.getElementById('reg-name').value = '';
    document.getElementById('reg-email').value = '';
    document.getElementById('reg-phone').value = '';
    document.getElementById('reg-password').value = '';
    document.getElementById('reg-password-confirm').value = '';

    // Automatically log in and go to dashboard
    window.location.href = 'pages/dashboard.html';
  } catch (error) {
    showError(error.message || 'An error occurred during registration.');
  }
}


document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');

    if (loginForm && loginForm.style.display !== 'none') {
      handleLogin();
    } else if (registerForm && registerForm.style.display !== 'none') {
      handleRegister();
    }
  }
});
