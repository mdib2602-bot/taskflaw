# 📧 TaskFlow Password Reset Setup

TaskFlow uses **Nodemailer** with **Gmail** to handle password reset verification codes.

## 🚀 Instant Setup
The project is currently configured with hardcoded credentials for evaluation. You can test the password reset feature immediately without any setup.

## 🛠️ How to Customize (For your own Email)

If you want to use your own Gmail account for sending verification codes:

### 1. Generate a Gmail App Password
You need a **16-character App Password** (not your regular Gmail password).
1. Go to your [Google Account Security Settings](https://myaccount.google.com/security).
2. Enable **2-Step Verification**.
3. Search for **"App passwords"** in the top search bar.
4. Select **"Mail"** and **"Windows Computer"** (or "Other").
5. Copy the generated 16-character code.

### 2. Update `server.js`
Open `server.js` and update the constants at the top:

```javascript
const GMAIL_EMAIL = 'your-email@gmail.com';
const GMAIL_PASSWORD = 'your-16-char-app-password';
```

---

## 🔍 How the Verification Flow Works

1. **Request**: User enters their email on the "Forgot Password" page.
2. **Generation**: The server generates a random 6-digit code.
3. **Dispatch**: Nodemailer sends an HTML email with the code to the user.
4. **Verification**: User enters the code. If it matches and hasn't expired (10 min), the server generates a one-time `resetToken`.
5. **Update**: User enters a new password. The server verifies the `resetToken` and updates the database.

## 🐛 Troubleshooting

- **"Invalid Login"**: Ensure you are using an **App Password**, not your account password.
- **"Network Error"**: Ensure the backend server is running (`node server.js`).
- **"User not found"**: Ensure the email entered matches an existing account in your MongoDB database.

---
*Developed for TaskFlow — Nebula Glass Edition*
