const subtitles = {
  email: 'Enter your email to receive a password reset link',
  verify: 'Enter the 6-digit code sent to your email',
  password: 'Choose a strong new password for your account'
};

function updateSubtitle(step) {
  const sub = document.querySelector('.auth-sub');
  if (sub) sub.textContent = subtitles[step];
}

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

  try {
    const data = await apiSendResetCode(email);

    if (data.success) {
      currentEmail = email;
      hideError();
      showSuccess('✓ Verification code sent! Check your email.');
      updateSubtitle('verify');

      document.getElementById('step-email').style.display = 'none';
      document.getElementById('step-verification').style.display = 'block';
      document.getElementById('step-new-password').style.display = 'none';

      document.getElementById('verification-code').focus();
    } else {
      showError(data.error || 'Failed to send code');
    }
  } catch (error) {
    showError('Server error. Make sure backend is running.');
  }
}

async function handleVerifyCode() {
  const code = document.getElementById('verification-code').value.trim();

  if (!code || code.length !== 6) {
    return showError('Please enter the 6-digit code.');
  }

  try {
    const data = await apiVerifyCode(currentEmail, code);

    if (data.success) {
      currentResetToken = data.token;
      hideError();
      showSuccess('✓ Code verified! Set your new password.');
      updateSubtitle('password');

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
    const data = await apiUpdatePassword(currentEmail, currentResetToken, newPassword);

    if (data.success) {
      hideError();
      showSuccess('✓ Password reset successful! Redirecting to login...');

      setTimeout(() => {
        window.location.href = '../index.html';
      }, 2000);
    } else {
      showError(data.error || 'Failed to update password');
    }
  } catch (error) {
    showError('Server error. Please try again.');
  }
}

function backToEmail() {
  currentEmail = '';
  currentResetToken = '';
  hideError();
  document.getElementById('auth-success').style.display = 'none';
  updateSubtitle('email');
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
