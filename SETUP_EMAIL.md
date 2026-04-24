# Fix OTP Email Not Received — Step by Step

## The most common cause: Wrong password in .env

You need a Gmail APP PASSWORD — NOT your regular Gmail login password.
Gmail blocks direct login from apps for security reasons.

═══════════════════════════════════════════════════════
STEP 1 — Enable 2-Step Verification on Gmail
═══════════════════════════════════════════════════════

1. Go to: https://myaccount.google.com/security
2. Click "2-Step Verification"
3. Follow the steps to turn it ON
   (This is required before App Passwords work)

═══════════════════════════════════════════════════════
STEP 2 — Generate an App Password
═══════════════════════════════════════════════════════

1. Go to: https://myaccount.google.com/apppasswords
   (Or search "App passwords" in your Google account)
2. Select app: "Mail"
3. Select device: "Windows Computer" (or any)
4. Click GENERATE
5. You get a 16-character password like: abcd efgh ijkl mnop

IMPORTANT: Copy this password immediately — Google shows it only once.

═══════════════════════════════════════════════════════
STEP 3 — Add to server/.env
═══════════════════════════════════════════════════════

Open server/.env and add:

  EMAIL_USER=shikhart042@gmail.com
  EMAIL_PASS=abcdefghijklmnop        ← 16 chars, NO spaces

DO NOT use your regular Gmail password here.
DO NOT put quotes around the values.

═══════════════════════════════════════════════════════
STEP 4 — Restart the server
═══════════════════════════════════════════════════════

  Ctrl+C  (stop server)
  npm run dev  (restart)

Look at the terminal — you should see:
  ✅ Email service ready — sending from: shikhart042@gmail.com

If you see ❌ Invalid login → App Password is wrong, regenerate it.

═══════════════════════════════════════════════════════
STEP 5 — Test email is working
═══════════════════════════════════════════════════════

Open your browser and go to:
  http://localhost:5000/api/auth/test-email?to=shikhart042@gmail.com

You should get: { "success": true, "message": "Test email sent..." }
Check your inbox (and SPAM folder).

═══════════════════════════════════════════════════════
Common errors and fixes
═══════════════════════════════════════════════════════

❌ "Invalid login" or "Username and Password not accepted"
   → You used your Gmail login password instead of App Password
   → Go back to Step 2 and generate an App Password

❌ "ECONNREFUSED" or "Connection refused"
   → Server can't reach Gmail SMTP
   → Check your internet connection
   → Try turning off VPN if you have one

❌ Email received in SPAM folder
   → Normal for development — mark as "Not spam"
   → In production, use a proper domain email

❌ "EMAIL_USER and EMAIL_PASS are not set"
   → .env file not saved properly
   → Make sure you saved the file and restarted the server
