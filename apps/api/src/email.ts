const MJ_API_URL = "https://api.mailjet.com/v3.1/send";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail({ to, subject, html }: SendEmailParams): Promise<boolean> {
  const apiKey = process.env.MJ_APIKEY_PUBLIC;
  const apiSecret = process.env.MJ_APIKEY_PRIVATE;
  const fromEmail = process.env.MAILJET_FROM_EMAIL || "noreply@achizzyfx.com";
  const fromName = process.env.MAILJET_FROM_NAME || "AchizzyFX Academy";

  if (!apiKey || !apiSecret) {
    console.error("[email] Mailjet credentials missing — set MJ_APIKEY_PUBLIC and MJ_APIKEY_PRIVATE");
    return false;
  }

  try {
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
    const res = await fetch(MJ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Messages: [{
          From: { Email: fromEmail, Name: fromName },
          To: [{ Email: to }],
          Subject: subject,
          HTMLPart: html,
        }],
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`[email] Mailjet error ${res.status}: ${body}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] Send failed:", err);
    return false;
  }
}

export async function sendOtpEmail(email: string, code: string, purpose: string): Promise<boolean> {
  const purposeLabel = purpose === "REGISTER" ? "verify your email"
    : purpose === "RESET_PASSWORD" ? "reset your password"
    : purpose === "LINK_TELEGRAM" ? "link your Telegram account"
    : "verify your identity";

  return sendEmail({
    to: email,
    subject: `${code} — ${purposeLabel}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;background:#0a1410;color:#e0e0e0;padding:32px;border-radius:12px">
        <div style="text-align:center;margin-bottom:24px">
          <span style="font-size:24px;font-weight:700;color:#D4AF37">AchizzyFX</span>
          <span style="font-size:12px;color:#93A29B;display:block;margin-top:4px">TRADING ACADEMY</span>
        </div>
        <p style="font-size:14px;color:#93A29B;margin-bottom:16px">Use this code to ${purposeLabel}:</p>
        <div style="text-align:center;padding:20px;background:rgba(212,175,55,0.08);border:1px solid rgba(212,175,55,0.2);border-radius:8px;margin-bottom:16px">
          <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#D4AF37;font-family:monospace">${code}</span>
        </div>
        <p style="font-size:12px;color:#666">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(email: string, firstName: string): Promise<boolean> {
  return sendEmail({
    to: email,
    subject: "Welcome to AchizzyFX Academy",
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;background:#0a1410;color:#e0e0e0;padding:32px;border-radius:12px">
        <div style="text-align:center;margin-bottom:24px">
          <span style="font-size:24px;font-weight:700;color:#D4AF37">AchizzyFX</span>
          <span style="font-size:12px;color:#93A29B;display:block;margin-top:4px">TRADING ACADEMY</span>
        </div>
        <p style="font-size:16px">Welcome${firstName ? `, ${firstName}` : ""}!</p>
        <p style="font-size:14px;color:#93A29B">Your account is ready. Start your trading education journey with structured courses, interactive drills, and XP-tracked progress.</p>
        <div style="text-align:center;margin-top:24px">
          <a href="https://academy.achizzyfx.com/portal" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#F0D98C,#D4AF37);color:#07130D;font-weight:700;text-decoration:none;border-radius:24px">Enter the Desk</a>
        </div>
      </div>
    `,
  });
}

export async function sendAutoPasswordEmail(email: string, password: string): Promise<boolean> {
  return sendEmail({
    to: email,
    subject: "Your AchizzyFX Academy password",
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;background:#0a1410;color:#e0e0e0;padding:32px;border-radius:12px">
        <div style="text-align:center;margin-bottom:24px">
          <span style="font-size:24px;font-weight:700;color:#D4AF37">AchizzyFX</span>
          <span style="font-size:12px;color:#93A29B;display:block;margin-top:4px">TRADING ACADEMY</span>
        </div>
        <p style="font-size:14px;color:#93A29B">Your account was created via Telegram. Here is your auto-generated password:</p>
        <div style="text-align:center;padding:16px;background:rgba(212,175,55,0.08);border:1px solid rgba(212,175,55,0.2);border-radius:8px;margin:16px 0">
          <code style="font-size:18px;color:#D4AF37;word-break:break-all">${password}</code>
        </div>
        <p style="font-size:12px;color:#666">Change this password after your first login. This email will not be sent again.</p>
      </div>
    `,
  });
}
