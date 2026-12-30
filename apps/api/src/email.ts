import nodemailer from "nodemailer";

const PLACEHOLDER_PATTERN = /^(?:\?+|…+|\.{3,}|your[_-].*|<.*>|changeme|placeholder)$/i;

/** Treats Railway/example placeholder values as unset so they can't look like real credentials. */
function envValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value || PLACEHOLDER_PATTERN.test(value)) return undefined;
  return value;
}

function fromAddress() {
  return {
    email: envValue("MAILTRAP_FROM_EMAIL") || envValue("MAILJET_FROM_EMAIL") || "noreply@achizzyfx.com",
    name: envValue("MAILTRAP_FROM_NAME") || envValue("MAILJET_FROM_NAME") || "AchizzyFX Academy",
  };
}

type MailProvider =
  | { kind: "mailtrap-smtp"; host: string; port: number; user: string; pass: string; fromEmail: string; fromName: string }
  | { kind: "mailtrap-api"; token: string; apiUrl: string; fromEmail: string; fromName: string }
  | { kind: "mailjet"; apiKey: string; apiSecret: string; fromEmail: string; fromName: string };

function resolveProvider(): MailProvider | null {
  const from = fromAddress();
  const smtpHost = envValue("MAILTRAP_SMTP_HOST");
  const smtpUser = envValue("MAILTRAP_SMTP_USER");
  const smtpPass = envValue("MAILTRAP_SMTP_PASS");

  if (smtpHost && smtpUser && smtpPass) {
    const parsedPort = Number(envValue("MAILTRAP_SMTP_PORT") ?? "");
    const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535
      ? parsedPort
      : smtpHost.includes("sandbox") ? 2525 : 587;
    return {
      kind: "mailtrap-smtp",
      host: smtpHost,
      port,
      user: smtpUser,
      pass: smtpPass,
      fromEmail: from.email,
      fromName: from.name,
    };
  }

  const mailtrapToken = envValue("MAILTRAP_API_TOKEN");
  if (mailtrapToken) {
    return {
      kind: "mailtrap-api",
      token: mailtrapToken,
      apiUrl: envValue("MAILTRAP_API_URL") || "https://send.api.mailtrap.io/api/send",
      fromEmail: from.email,
      fromName: from.name,
    };
  }

  const apiKey = envValue("MJ_APIKEY_PUBLIC");
  const apiSecret = envValue("MJ_APIKEY_PRIVATE");
  if (apiKey && apiSecret) {
    return { kind: "mailjet", apiKey, apiSecret, fromEmail: from.email, fromName: from.name };
  }

  return null;
}

/** Lets a route refuse to create an account it could never verify. */
export function isEmailConfigured(): boolean {
  return resolveProvider() !== null;
}

function mailSendFailed() {
  return Object.assign(new Error("The mail provider rejected this message. Try again shortly."), {
    statusCode: 502,
    code: "EMAIL_SEND_FAILED",
  });
}

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

async function sendViaMailtrapSmtp(
  config: Extract<MailProvider, { kind: "mailtrap-smtp" }>,
  params: EmailPayload
): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  try {
    await transporter.sendMail({
      from: { name: config.fromName, address: config.fromEmail },
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[email] Mailtrap SMTP error: ${message}`);
    throw mailSendFailed();
  } finally {
    transporter.close();
  }
}

async function sendViaMailtrapApi(
  config: Extract<MailProvider, { kind: "mailtrap-api" }>,
  params: EmailPayload
): Promise<void> {
  const res = await fetch(config.apiUrl, {
    method: "POST",
    headers: {
      "Api-Token": config.token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: { email: config.fromEmail, name: config.fromName },
      to: [{ email: params.to }],
      subject: params.subject,
      html: params.html,
      category: "Academy Auth",
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`[email] Mailtrap API error ${res.status}: ${body.slice(0, 500)}`);
    throw mailSendFailed();
  }
}

async function sendViaMailjet(
  config: Extract<MailProvider, { kind: "mailjet" }>,
  params: EmailPayload
): Promise<void> {
  const auth = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString("base64");
  const res = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Messages: [{
        From: { Email: config.fromEmail, Name: config.fromName },
        To: [{ Email: params.to }],
        Subject: params.subject,
        HTMLPart: params.html,
      }],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`[email] Mailjet error ${res.status}: ${body.slice(0, 500)}`);
    throw mailSendFailed();
  }
}

async function sendEmail({
  to,
  subject,
  html,
  strict = false,
}: EmailPayload & { strict?: boolean }): Promise<boolean> {
  const provider = resolveProvider();
  if (!provider) {
    const message = "No valid mail provider configured — set MAILTRAP_SMTP_HOST/USER/PASS or MAILTRAP_API_TOKEN (placeholder values are ignored)";
    console.error(`[email] ${message}`);
    if (strict) {
      throw Object.assign(new Error("Email delivery is not configured on this service."), {
        statusCode: 503,
        code: "EMAIL_NOT_CONFIGURED",
      });
    }
    return false;
  }

  const params: EmailPayload = { to, subject, html };
  try {
    if (provider.kind === "mailtrap-smtp") await sendViaMailtrapSmtp(provider, params);
    else if (provider.kind === "mailtrap-api") await sendViaMailtrapApi(provider, params);
    else await sendViaMailjet(provider, params);
    return true;
  } catch (err) {
    if (strict && (err as { statusCode?: number }).statusCode) throw err;
    console.error("[email] Send failed:", err);
    if (strict) {
      throw Object.assign(new Error("The mail provider is unreachable. Try again shortly."), {
        statusCode: 502,
        code: "EMAIL_SEND_FAILED",
      });
    }
    return false;
  }
}

export async function sendOtpEmail(email: string, code: string, purpose: string): Promise<boolean> {
  const purposeLabel = purpose === "REGISTER" ? "verify your email"
    : purpose === "RESET_PASSWORD" ? "reset your password"
    : "verify your identity";

  return sendEmail({
    to: email,
    strict: true,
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
