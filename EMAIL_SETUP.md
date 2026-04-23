# TaskFlow Password Reset Setup

## Backend Email Integration with Node.js + Gmail

This guide will help you set up the password reset email feature using Node.js and Gmail.

---

## 1️⃣ Get Gmail App Password

You need a **Gmail App Password** (not your regular password) for security.

### Steps:

1. Go to **Google Account**: https://myaccount.google.com/
2. Click **Security** (left menu)
3. Enable **2-Step Verification** (if not already enabled)
4. Go back to Security → **App passwords**
5. Select **Mail** and **Windows Computer**
6. Google will generate a 16-character password
7. **Copy this password** (you'll need it in step 3)

---

## 2️⃣ Install Node.js Dependencies

Open PowerShell/Terminal in your project folder and run:

```bash
npm install
```

This installs:
- `express` — Web server
- `nodemailer` — Email sending
- `cors` — Cross-origin requests

---

## 3️⃣ Set Environment Variables

### Option A: PowerShell (Windows)

```powershell
$env:GMAIL_EMAIL = "your-email@gmail.com"
$env:GMAIL_PASSWORD = "your-16-char-app-password"
npm start
```

### Option B: Command Prompt (Windows)

```cmd
set GMAIL_EMAIL=your-email@gmail.com
set GMAIL_PASSWORD=your-16-char-app-password
npm start
```

### Option C: Create a `.env` file (recommended)

Create `.env` in your project root:

```
GMAIL_EMAIL=your-email@gmail.com
GMAIL_PASSWORD=your-16-char-app-password
```

Then install dotenv:
```bash
npm install dotenv
```

Update `server.js` top line to:
```javascript
require('dotenv').config();
```

---

## 4️⃣ Start the Server

```bash
npm start
```

You should see:
```
TaskFlow server running on http://localhost:3000
```

---

## 5️⃣ Test It

1. Open your app at `http://localhost:3000/taskflow/` (if serving static files)
2. Or keep the frontend at `file://` and the server will accept CORS requests
3. Click "Forgot password?" 
4. Enter your test Gmail account email
5. Check your inbox for the reset link

---

## 🐛 Troubleshooting

### "Failed to send email"
- Check that `GMAIL_EMAIL` and `GMAIL_PASSWORD` are set correctly
- Make sure 2-Step Verification is enabled on your Google Account
- Verify you used an **App Password**, not your regular password

### "Cannot POST /send-reset-email"
- Make sure the server is running (`npm start`)
- Check that it says `listening on http://localhost:3000`

### CORS Error
- Make sure `cors` package is installed
- Restart the server after installing

### Port already in use
Change PORT in `server.js` from `3000` to another number like `3001`:
```javascript
const PORT = 3001;
```

---

## 📧 Features

✅ Send password reset emails via Gmail  
✅ Token-based reset links (expires in 1 hour)  
✅ Beautiful password reset form  
✅ Full validation (8+ chars, 1 number, 1 uppercase)  
✅ CORS enabled for frontend requests  

---

## 🚀 For Production

Before deploying:

1. Use a proper email service like **SendGrid** or **AWS SES**
2. Store credentials in secure environment variables
3. Deploy server to **Heroku**, **Railway**, or **Render**
4. Update frontend `fetch()` URLs to your server domain
5. Use HTTPS for secure communication

---

**Questions?** Check the console output for error details!
