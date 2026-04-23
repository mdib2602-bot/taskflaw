function hideError() {
  document.getElementById('auth-error').style.display = 'none';
}

function showError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
  document.getElementById('auth-success').style.display = 'none';
}

function showSuccess(msg) {
  const el = document.getElementById('auth-success');
  el.textContent = msg;
  el.style.display = 'block';
  document.getElementById('auth-error').style.display = 'none';
}

let currentEmail = '';
let currentResetToken = '';

async function handleSendCode() {
  const email = document.getElementById('reset-email').value.trim();

  if (!email) {
    return showError('Please enter your email address.');
  }

  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user) {
    return showError('No account found with this email address.');
  }

  try {
    const response = await fetch('http://localhost:3000/send-verification-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (data.success) {
      currentEmail = email;
      hideError();
      showSuccess('✓ Verification code sent! Check your email.');
      
      document.getElementById('step-email').style.display = 'none';
      document.getElementById('step-verification').style.display = 'block';
      document.getElementById('step-new-password').style.display = 'none';
      
      document.getElementById('verification-code').focus();
    } else {
      showError(data.error || 'Failed to send code');
    }
  } catch (error) {
    showError('Server error. Make sure backend is running on localhost:3000');
  }
}

async function handleVerifyCode() {
  const code = document.getElementById('verification-code').value.trim();

  if (!code || code.length !== 6) {
    return showError('Please enter the 6-digit code.');
  }

  try {
    const response = await fetch('http://localhost:3000/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: currentEmail, code })
    });

    const data = await response.json();

    if (data.success) {
      currentResetToken = data.token;
      hideError();
      showSuccess('✓ Code verified! Set your new password.');
      
      document.getElementById('step-email').style.display = 'none';
      document.getElementById('step-verification').style.display = 'none';
      document.getElementById('step-new-password').style.display = 'block';
      
      document.getElementById('new-password').focus();
    } else {
      showError(data.error || 'Invalid code');
    }
  } catch (error) {
    showError('Server error. Make sure backend is running.');
  }
}

async function handleResetPassword() {
  const newPassword = document.getElementById('new-password').value;
  const confirmPassword = document.getElementById('confirm-password').value;

  if (!newPassword || !confirmPassword) {
    return showError('Please fill in both password fields.');
  }

  if (newPassword !== confirmPassword) {
    return showError('Passwords do not match.');
  }

  if (newPassword.length < 8) {
    return showError('Password must be at least 8 characters.');
  }

  if (!/\d/.test(newPassword)) {
    return showError('Password must contain at least one number.');
  }

  if (!/[A-Z]/.test(newPassword)) {
    return showError('Password must contain at least one uppercase letter.');
  }

  try {
    const response = await fetch('http://localhost:3000/update-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: currentEmail, token: currentResetToken, newPassword })
    });

    const data = await response.json();

    if (data.success) {
      hideError();
      showSuccess('✓ Password reset successful! Redirecting to login...');
      
      setTimeout(() => {
        window.location.href = '../index.html';
      }, 2000);
    } else {
      showError(data.error || 'Failed to reset password');
    }
  } catch (error) {
    showError('Server error. Make sure backend is running.');
  }
}

function backToEmail() {
  currentEmail = '';
  currentResetToken = '';
  hideError();
  document.getElementById('step-email').style.display = 'block';
  document.getElementById('step-verification').style.display = 'none';
  document.getElementById('step-new-password').style.display = 'none';
  document.getElementById('reset-email').value = '';
  document.getElementById('verification-code').value = '';
  document.getElementById('new-password').value = '';
  document.getElementById('confirm-password').value = '';
  document.getElementById('reset-email').focus();
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    if (document.getElementById('step-email').style.display !== 'none') {
      handleSendCode();
    } else if (document.getElementById('step-verification').style.display !== 'none') {
      handleVerifyCode();
    } else if (document.getElementById('step-new-password').style.display !== 'none') {
      handleResetPassword();
    }
  }
});
