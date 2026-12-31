#!/usr/bin/env tsx
/**
 * Mailtrap Delivery Test Script
 *
 * Usage:
 *   npx tsx scripts/test-mailtrap.ts --to=test@example.com --provider=smtp
 *   npx tsx scripts/test-mailtrap.ts --to=test@example.com --provider=api
 *   npx tsx scripts/test-mailtrap.ts --to=test@example.com --provider=mailjet
 *
 * Environment variables required (per provider):
 *   SMTP:  MAILTRAP_SMTP_HOST, MAILTRAP_SMTP_PORT, MAILTRAP_SMTP_USER, MAILTRAP_SMTP_PASS
 *   API:   MAILTRAP_API_TOKEN
 *   Mailjet: MJ_APIKEY_PUBLIC, MJ_APIKEY_PRIVATE
 *
 * All providers use: MAILTRAP_FROM_EMAIL, MAILTRAP_FROM_NAME
 */

import { config } from "dotenv";
config({ path: "C:/Users/OWNER/Documents/GitHub/achizzyfx-academy/apps/api/.env" });

import nodemailer from "nodemailer";

const PLACEHOLDER_PATTERN = /^(?:\?+|…+|\.{3,}|your[_-].*|<.*>|changeme|placeholder)$/i;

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

type ProviderKind = "mailtrap-smtp" | "mailtrap-api" | "mailjet";

interface ProviderConfig {
  kind: ProviderKind;
  host?: string;
  port?: number;
  user?: string;
  pass?: string;
  token?: string;
  apiUrl?: string;
  apiKey?: string;
  apiSecret?: string;
  fromEmail: string;
  fromName: string;
}

function resolveProvider(): ProviderConfig | null {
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

async function sendTestEmail(provider: ProviderConfig, to: string): Promise<void> {
  const subject = "✅ AchizzyFX Academy — Mailtrap Test Delivery";
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;background:#0a1410;color:#e0e0e0;padding:32px;border-radius:12px">
      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:24px;font-weight:700;color:#D4AF37">AchizzyFX</span>
        <span style="font-size:12px;color:#93A29B;display:block;margin-top:4px">TRADING ACADEMY</span>
      </div>
      <p style="font-size:16px;color:#34d399;margin-bottom:16px">Test email delivered successfully! 🎉</p>
      <p style="font-size:14px;color:#93A29B">Provider: <strong>${provider.kind}</strong></p>
      <p style="font-size:14px;color:#93A29B">Timestamp: ${new Date().toISOString()}</p>
      <div style="text-align:center;margin-top:24px">
        <a href="https://academy.achizzyfx.com/portal" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#F0D98C,#D4AF37);color:#07130D;font-weight:700;text-decoration:none;border-radius:24px">Enter the Desk</a>
      </div>
    </div>
  `;

  if (provider.kind === "mailtrap-smtp") {
    const transporter = nodemailer.createTransport({
      host: provider.host!,
      port: provider.port!,
      secure: provider.port === 465,
      auth: { user: provider.user!, pass: provider.pass! },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    try {
      await transporter.sendMail({
        from: { name: provider.fromName, address: provider.fromEmail },
        to,
        subject,
        html,
      });
      console.log(`✅ SMTP: Email sent to ${to}`);
    } finally {
      transporter.close();
    }
  } else if (provider.kind === "mailtrap-api") {
    const res = await fetch(provider.apiUrl!, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${provider.token!}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: { email: provider.fromEmail, name: provider.fromName },
        to: [{ email: to }],
        subject,
        html,
        category: "Academy Test",
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Mailtrap API error ${res.status}: ${body.slice(0, 500)}`);
    }
    console.log(`✅ Mailtrap API: Email sent to ${to}`);
  } else if (provider.kind === "mailjet") {
    const auth = Buffer.from(`${provider.apiKey}:${provider.apiSecret}`).toString("base64");
    const res = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Messages: [{
          From: { Email: provider.fromEmail, Name: provider.fromName },
          To: [{ Email: to }],
          Subject: subject,
          HTMLPart: html,
        }],
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Mailjet error ${res.status}: ${body.slice(0, 500)}`);
    }
    console.log(`✅ Mailjet: Email sent to ${to}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const to = args.find(a => a.startsWith("--to="))?.split("=")[1];
  const providerArg = args.find(a => a.startsWith("--provider="))?.split("=")[1] as ProviderKind | undefined;

  if (!to) {
    console.error("Usage: npx tsx scripts/test-mailtrap.ts --to=test@example.com [--provider=smtp|api|mailjet]");
    process.exit(1);
  }

  const provider = providerArg ? { kind: providerArg } as ProviderConfig : resolveProvider();

  if (!provider) {
    console.error("❌ No valid mail provider configured. Check your .env file.");
    console.error("Required (one of):");
    console.error("  SMTP:  MAILTRAP_SMTP_HOST, MAILTRAP_SMTP_USER, MAILTRAP_SMTP_PASS");
    console.error("  API:   MAILTRAP_API_TOKEN");
    console.error("  Mailjet: MJ_APIKEY_PUBLIC, MJ_APIKEY_PRIVATE");
    process.exit(1);
  }

  // If provider was specified via --provider, merge with resolved config
  if (providerArg) {
    const resolved = resolveProvider();
    if (!resolved || resolved.kind !== providerArg) {
      console.error(`❌ Provider "${providerArg}" not configured in .env`);
      process.exit(1);
    }
    Object.assign(provider, resolved);
  }

  console.log(`📧 Testing ${provider.kind} delivery to ${to}...`);
  console.log(`   From: ${provider.fromName} <${provider.fromEmail}>`);

  try {
    await sendTestEmail(provider, to);
    console.log("✅ Test completed successfully!");
  } catch (err) {
    console.error("❌ Test failed:", err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

main();