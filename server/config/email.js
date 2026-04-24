// REPLACE: server/config/email.js
// Fix: Resend free plan can only send to verified email addresses
// Solution: In dev mode, OTP is logged in terminal + sent to your own email

const https = require('https');

const sendOtpEmail = async ({ to, firstName, otp }) => {
  const apiKey    = process.env.RESEND_API_KEY;
  const devEmail  = process.env.DEV_EMAIL; // your own verified email

  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not set in server/.env');
  }

  // Resend free plan restriction:
  // Without a verified domain, you can ONLY send to your own Resend account email
  // So in dev: we send to DEV_EMAIL and log OTP in terminal
  const recipient = devEmail || to;
  const isDev     = !devEmail || devEmail !== to;

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#F8F8FC;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0"
        style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E8E8F0;">
        <tr>
          <td style="background:#1A1A2E;padding:24px 40px;text-align:center;">
            <span style="font-size:22px;font-weight:800;color:#ffffff;">
              Campus<span style="color:#F5A623;">Kart</span>
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px 28px;">
            <h2 style="margin:0 0 10px;font-size:20px;color:#1A1A2E;font-weight:700;">
              Password Reset OTP
            </h2>
            ${isDev ? `<p style="margin:0 0 16px;font-size:12px;color:#EF4444;background:#FFF5F5;
              border:1px solid #FCA5A5;border-radius:8px;padding:10px 14px;">
              <strong>Dev Mode:</strong> OTP requested for ${to}
            </p>` : ''}
            <p style="margin:0 0 24px;font-size:14px;color:#4B4D6B;line-height:1.6;">
              Hi ${firstName}, use the OTP below to reset your Campus Kart password.
              Valid for <strong>10 minutes</strong>.
            </p>
            <div style="background:#F8F8FC;border:2px dashed #F5A623;border-radius:12px;
                        padding:28px;text-align:center;margin-bottom:24px;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:700;color:#8B8DA0;
                         text-transform:uppercase;letter-spacing:2px;">
                One-Time Password
              </p>
              <div style="font-size:44px;font-weight:800;color:#1A1A2E;
                           letter-spacing:14px;font-family:'Courier New',monospace;">
                ${otp}
              </div>
              <p style="margin:10px 0 0;font-size:12px;color:#8B8DA0;">
                Expires in 10 minutes
              </p>
            </div>
            <p style="margin:0;font-size:13px;color:#8B8DA0;">
              If you did not request this, please ignore this email.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 40px;text-align:center;border-top:1px solid #E8E8F0;">
            <p style="margin:0;font-size:12px;color:#8B8DA0;">
              Campus Kart — Student Marketplace
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const payload = JSON.stringify({
    from:    'Campus Kart <onboarding@resend.dev>',
    to:      [recipient],
    subject: `${otp} — Campus Kart Password Reset OTP`,
    html,
    text: `Your Campus Kart OTP: ${otp}\nValid for 10 minutes.`,
  });

  await new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.resend.com',
        path:     '/emails',
        method:   'POST',
        headers:  {
          Authorization:    `Bearer ${apiKey}`,
          'Content-Type':   'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(data));
          } else {
            let parsed = {};
            try { parsed = JSON.parse(data); } catch (_) {}
            reject(new Error(`Resend ${res.statusCode}: ${parsed.message || data}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });

  // Always log OTP in terminal for dev/testing
  console.log('\n══════════════════════════════════════');
  console.log(`📧  OTP for ${to}`);
  console.log(`🔑  Code: ${otp}`);
  if (isDev) console.log(`📬  Sent to: ${recipient} (dev mode)`);
  console.log('══════════════════════════════════════\n');
};

const verifyEmailConnection = () => {
  if (!process.env.RESEND_API_KEY) {
    console.warn('⚠️  RESEND_API_KEY not set — OTP emails will fail.');
  } else {
    console.log('✅ Resend email service ready.');
    if (!process.env.DEV_EMAIL) {
      console.warn('   ℹ️  DEV_EMAIL not set. OTP will be logged in terminal only.');
      console.warn('   Add DEV_EMAIL=your@gmail.com to .env to receive emails.');
    }
  }
};

module.exports = { sendOtpEmail, verifyEmailConnection };
