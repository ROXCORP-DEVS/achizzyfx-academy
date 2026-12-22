import { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and, sql } from "drizzle-orm";
import { createHmac } from "crypto";
import {
  hashPassword,
  verifyPassword,
  generateOtpCode,
  hashOtp,
  safeCompareOtp,
  generateRandomPassword,
} from "../crypto.js";
import { sendOtpEmail, sendWelcomeEmail, sendAutoPasswordEmail, isEmailConfigured } from "../email.js";
import { clearSessionCookie, setSessionCookie } from "../lib/session.js";
import { localAcademyActive } from "../lib/memberBridge.js";

/**
 * Signs the Academy's own 30-day token and attaches it as an HttpOnly cookie, so the web
 * portal is authenticated without any dependency on achizzyfx.com. The same string is
 * returned in the body for the Android/iOS clients, which keep sending it as a bearer.
 */
function issueSession(
  fastify: FastifyInstance,
  reply: FastifyReply,
  user: { id: string; email: string; role: string }
): string {
  const token = fastify.jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    { expiresIn: "30d" }
  );
  setSessionCookie(reply, token);
  return token;
}

function profilePayload(user: {
  id: string;
  email: string;
  fullName: string;
  role: string;
  tier: string;
  ibVerified: boolean;
  telegramLinked: boolean;
  telegramUserId: number | null;
  telegramUsername: string | null;
  emailVerifiedAt: Date | null;
  passwordHash: string | null;
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    tier: user.tier,
    ibVerified: user.ibVerified,
    telegramLinked: user.telegramLinked,
    telegramUserId: user.telegramUserId,
    telegramUsername: user.telegramUsername,
    emailVerified: !!user.emailVerifiedAt,
    // Members provisioned through the legacy main-site bridge have no local password yet;
    // the portal uses this to offer "set a password" instead of a failed sign-in.
    hasPassword: !!user.passwordHash,
  };
}


function verifyTelegramAuth(data: Record<string, string>, botToken: string): boolean {
  const { hash, ...fields } = data;
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const checkString = Object.keys(fields)
    .sort()
    .map((key) => `${key}=${fields[key]}`)
    .join("\n");
  const hmac = createHmac("sha256", secret).update(checkString).digest("hex");
  return hmac === hash;
}

async function createOtpRecord(email: string, purpose: string, userId?: string) {
  const code = generateOtpCode();
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.insert(schema.emailOtps).values({
    userId: userId || null,
    email: email.toLowerCase(),
    codeHash,
    purpose,
    expiresAt,
  });

  return code;
}

async function consumeOtp(email: string, purpose: string, code: string): Promise<{ valid: boolean; otpUserId?: string }> {
  const otp = await db.query.emailOtps.findFirst({
    where: and(
      eq(schema.emailOtps.email, email.toLowerCase()),
      eq(schema.emailOtps.purpose, purpose),
      sql`${schema.emailOtps.usedAt} IS NULL`,
      sql`${schema.emailOtps.expiresAt} > NOW()`
    ),
  });

  if (!otp) return { valid: false };

  const match = await safeCompareOtp(code, otp.codeHash);
  if (!match) return { valid: false };

  await db.update(schema.emailOtps)
    .set({ usedAt: new Date() })
    .where(eq(schema.emailOtps.id, otp.id));

  return { valid: true, otpUserId: otp.userId || undefined };
}

export async function authRoutes(fastify: FastifyInstance) {
  // ─── Telegram Login Widget Auth ────────────────────────────────────────────
  fastify.post("/api/v1/auth/telegram", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      id: z.string(),
      first_name: z.string(),
      last_name: z.string().optional(),
      username: z.string().optional(),
      photo_url: z.string().optional(),
      auth_date: z.string(),
      hash: z.string()
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      return reply.status(500).send({ error: "Server Error", message: "Telegram bot not configured." });
    }

    if (!verifyTelegramAuth(parsed.data, botToken)) {
      return reply.status(401).send({ error: "Unauthorized", message: "Invalid Telegram auth hash." });
    }

    const authDate = parseInt(parsed.data.auth_date);
    if (Math.floor(Date.now() / 1000) - authDate > 300) {
      return reply.status(401).send({ error: "Unauthorized", message: "Telegram auth expired." });
    }

    const { id, first_name, last_name, username } = parsed.data;
    const fullName = [first_name, last_name].filter(Boolean).join(" ");
    const telegramUserId = Number(id);

    let user = await db.query.users.findFirst({
      where: eq(schema.users.telegramUserId, telegramUserId)
    });

    if (!user) {
      user = await db.query.users.findFirst({
        where: eq(schema.users.telegramChatId, id)
      });
    }

    if (!user) {
      const email = username ? `${username}@telegram.local` : `tg_${id}@telegram.local`;
      const [newUser] = await db.insert(schema.users).values({
        email,
        fullName,
        telegramChatId: id,
        telegramUsername: username,
        telegramUserId,
        telegramLinked: true,
        telegramLinkedAt: new Date(),
        riskDisclaimerAcceptedAt: new Date()
      }).returning();
      user = newUser;

      await db.insert(schema.userGamification).values({
        userId: user.id,
        totalXp: 0,
        currentStreakDays: 1,
        longestStreakDays: 1,
        disciplineScore: "100",
        deskRank: "APPRENTICE"
      });
    } else {
      const updates: Record<string, unknown> = {
        fullName,
        telegramUsername: username,
      };
      if (!user.telegramUserId) {
        updates.telegramUserId = telegramUserId;
        updates.telegramLinked = true;
        updates.telegramLinkedAt = new Date();
      }
      await db.update(schema.users).set(updates).where(eq(schema.users.id, user.id));
    }

    const token = issueSession(fastify, reply, user);

    return reply.send({
      token,
      user: profilePayload(user),
    });
  });

  // ─── Flow A: Email + Password Registration ─────────────────────────────────
  fastify.post("/api/v1/auth/register", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      fullName: z.string().min(1),
      telegramUsername: z.string().optional(),
      deviceFingerprint: z.string().optional(),
      platform: z.enum(["ANDROID", "IOS", "WEB"]).default("WEB"),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const { email, password, fullName, telegramUsername } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    // Registration ends in an email OTP. Without Mailjet the account would be created and
    // then be unreachable, so refuse before writing anything.
    if (!isEmailConfigured()) {
      return reply.status(503).send({
        error: { code: "EMAIL_NOT_CONFIGURED", message: "Email delivery is not configured — sign-up is temporarily unavailable." },
      });
    }

    const existing = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
    });

    if (existing) {
      if (existing.passwordHash) {
        return reply.status(409).send({ error: "Email already registered. Try logging in." });
      }
      return reply.status(409).send({ error: "Email already registered via Telegram. Use Telegram login." });
    }

    const pwHash = await hashPassword(password);

    const [newUser] = await db.insert(schema.users).values({
      email: normalizedEmail,
      fullName,
      telegramUsername: telegramUsername?.replace(/^@+/, ""),
      passwordHash: pwHash,
      riskDisclaimerAcceptedAt: new Date()
    }).returning();

    await db.insert(schema.userGamification).values({
      userId: newUser.id,
      totalXp: 0,
      currentStreakDays: 1,
      longestStreakDays: 1,
      disciplineScore: "100",
      deskRank: "APPRENTICE"
    });

    const code = await createOtpRecord(normalizedEmail, "REGISTER", newUser.id);
    await sendOtpEmail(normalizedEmail, code, "REGISTER");

    return reply.status(201).send({
      message: "Registration successful. Check your email for the verification code.",
      userId: newUser.id,
    });
  });

  // ─── Verify Email OTP ──────────────────────────────────────────────────────
  fastify.post("/api/v1/auth/verify-email", {
    config: { rateLimit: { max: 10, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      code: z.string().length(6),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const { email, code } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    let result: { valid: boolean; otpUserId?: string } = await consumeOtp(normalizedEmail, "VERIFY_EMAIL", code)
      .catch(() => ({ valid: false }));

    if (!result.valid) {
      const registerResult = await consumeOtp(normalizedEmail, "REGISTER", code);
      if (!registerResult.valid) {
        return reply.status(400).send({ error: "Invalid or expired code" });
      }
      result = { valid: true, otpUserId: registerResult.otpUserId };
    }

    const userId = result.otpUserId;
    if (!userId) {
      const user = await db.query.users.findFirst({
        where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
      });
      if (!user) return reply.status(404).send({ error: "User not found" });

      await db.update(schema.users)
        .set({ emailVerifiedAt: new Date() })
        .where(eq(schema.users.id, user.id));

      const token = issueSession(fastify, reply, user);

      return reply.send({ token, user: profilePayload(user) });
    }

    await db.update(schema.users)
      .set({ emailVerifiedAt: new Date() })
      .where(eq(schema.users.id, userId));

    const user = await db.query.users.findFirst({ where: eq(schema.users.id, userId) });
    if (!user) return reply.status(404).send({ error: "User not found" });

    const token = issueSession(fastify, reply, user);

    return reply.send({ token, user: profilePayload(user) });
  });

  // ─── Email + Password Login ────────────────────────────────────────────────
  fastify.post("/api/v1/auth/login", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      password: z.string().min(1, "Password is required"),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const user = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
    });

    if (!user) {
      return reply.status(401).send({ error: "Invalid email or password" });
    }

    // Accounts created by the legacy main-site bridge or by seeding have no local
    // password. Saying "invalid credentials" here sends people into a retry loop
    // instead of the one flow that can actually fix it.
    if (!user.passwordHash) {
      return reply.status(401).send({
        error: "No password is set on this account yet.",
        code: "PASSWORD_NOT_SET",
        requiresPasswordSetup: true,
      });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: "Invalid email or password" });
    }

    const token = issueSession(fastify, reply, user);

    return reply.send({ token, user: profilePayload(user) });
  });

  // ─── Forgot Password — Request Reset Code ──────────────────────────────────
  fastify.post("/api/v1/auth/forgot-password", {
    config: { rateLimit: { max: 3, timeWindow: "5 minutes" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    // Same fail-loud rule as /register: an OTP that cannot be delivered is worse than a
    // refusal, because the reset row silently expires while the user waits for mail.
    // Guarding before the lookup also keeps the response identical for known and unknown
    // addresses, so this does not turn the reset flow into an account oracle.
    if (!isEmailConfigured()) {
      return reply.status(503).send({
        error: { code: "EMAIL_NOT_CONFIGURED", message: "Email delivery is not configured — password reset by email is temporarily unavailable." },
      });
    }

    const normalizedEmail = parsed.data.email.toLowerCase();

    const user = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
    });

    if (!user) {
      return reply.send({ message: "If that email is registered, a reset code has been sent." });
    }

    // An account with no password_hash is exactly the case that needs this endpoint: the
    // reset OTP proves mailbox control, so it doubles as first-time password setup.
    const code = await createOtpRecord(normalizedEmail, "RESET_PASSWORD", user.id);
    await sendOtpEmail(normalizedEmail, code, "RESET_PASSWORD");

    return reply.send({ message: "If that email is registered, a reset code has been sent." });
  });

  // ─── Reset Password — Confirm with Code ────────────────────────────────────
  fastify.post("/api/v1/auth/reset-password", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      code: z.string().length(6),
      newPassword: z.string().min(8, "Password must be at least 8 characters"),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const { email, code, newPassword } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const result = await consumeOtp(normalizedEmail, "RESET_PASSWORD", code);
    if (!result.valid) {
      return reply.status(400).send({ error: "Invalid or expired code" });
    }

    const userId = result.otpUserId;
    if (!userId) {
      return reply.status(400).send({ error: "Invalid reset request" });
    }

    const pwHash = await hashPassword(newPassword);
    await db.update(schema.users)
      .set({ passwordHash: pwHash })
      .where(eq(schema.users.id, userId));

    return reply.send({ message: "Password updated successfully" });
  });

  // ─── Flow B: Telegram Widget → Email Link ──────────────────────────────────
  fastify.post("/api/v1/auth/telegram-register", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      id: z.string(),
      first_name: z.string(),
      last_name: z.string().optional(),
      username: z.string().optional(),
      photo_url: z.string().optional(),
      auth_date: z.string(),
      hash: z.string(),
      email: z.string().email(),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken || !verifyTelegramAuth(parsed.data, botToken)) {
      return reply.status(401).send({ error: "Invalid Telegram auth" });
    }

    // Both branches below mail something (a verification OTP, and for new accounts an
    // auto-generated password), so without a configured provider this would create a user
    // that nobody can sign in as. Refuse before any write instead.
    if (!isEmailConfigured()) {
      return reply.status(503).send({
        error: { code: "EMAIL_NOT_CONFIGURED", message: "Email delivery is not configured — sign-up is temporarily unavailable." },
      });
    }

    const { id, first_name, last_name, username, email } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const telegramUserId = Number(id);
    const fullName = [first_name, last_name].filter(Boolean).join(" ");

    const existing = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
    });

    if (existing) {
      if (!existing.telegramUserId) {
        await db.update(schema.users).set({
          telegramUserId,
          telegramChatId: id,
          telegramUsername: username,
          telegramLinked: true,
          telegramLinkedAt: new Date(),
        }).where(eq(schema.users.id, existing.id));
      }
      const code = await createOtpRecord(normalizedEmail, "VERIFY_EMAIL", existing.id);
      await sendOtpEmail(normalizedEmail, code, "VERIFY_EMAIL");
      return reply.send({ message: "Email verification code sent", userId: existing.id, requiresVerification: true });
    }

    const autoPassword = generateRandomPassword();
    const pwHash = await hashPassword(autoPassword);

    const [newUser] = await db.insert(schema.users).values({
      email: normalizedEmail,
      fullName,
      telegramChatId: id,
      telegramUsername: username,
      telegramUserId,
      telegramLinked: true,
      telegramLinkedAt: new Date(),
      passwordHash: pwHash,
      riskDisclaimerAcceptedAt: new Date()
    }).returning();

    await db.insert(schema.userGamification).values({
      userId: newUser.id,
      totalXp: 0,
      currentStreakDays: 1,
      longestStreakDays: 1,
      disciplineScore: "100",
      deskRank: "APPRENTICE"
    });

    const code = await createOtpRecord(normalizedEmail, "VERIFY_EMAIL", newUser.id);
    await sendOtpEmail(normalizedEmail, code, "VERIFY_EMAIL");
    await sendAutoPasswordEmail(normalizedEmail, autoPassword);

    return reply.status(201).send({
      message: "Account created. Verify your email and check for your auto-generated password.",
      userId: newUser.id,
      requiresVerification: true,
    });
  });

  // ─── Link Telegram to Existing Account ─────────────────────────────────────
  fastify.post("/api/v1/auth/link-telegram", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const bodySchema = z.object({
      telegramChatId: z.string(),
      telegramUsername: z.string().optional(),
      telegramUserId: z.number().optional(),
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const updates: Record<string, unknown> = {
      telegramChatId: parsed.data.telegramChatId,
      telegramUsername: parsed.data.telegramUsername,
      telegramLinked: true,
      telegramLinkedAt: new Date(),
    };
    if (parsed.data.telegramUserId) {
      updates.telegramUserId = parsed.data.telegramUserId;
    }

    await db.update(schema.users)
      .set(updates)
      .where(eq(schema.users.id, (request as any).user!.userId));

    return reply.send({ success: true, message: "Telegram account linked successfully." });
  });

  // ─── Get Current User ──────────────────────────────────────────────────────
  // Reads the Academy's own cookie or bearer token — never achizzyfx.com. This is the
  // single call academy-web makes to decide whether a visitor is signed in.
  fastify.get("/api/v1/auth/me", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const userId = (request as any).user!.userId;
    const user = await db.query.users.findFirst({ where: eq(schema.users.id, userId) });
    if (!user) return reply.status(404).send({ error: "User not found" });

    return reply.send({
      ...profilePayload(user),
      academy_active: await localAcademyActive(user.id, user.role === "ADMIN" ? "" : user.tier),
      is_admin: user.role === "ADMIN" || user.role === "INSTRUCTOR",
    });
  });

  // ─── Sign Out ──────────────────────────────────────────────────────────────
  fastify.post("/api/v1/auth/logout", async (_request, reply) => {
    clearSessionCookie(reply);
    return reply.send({ ok: true });
  });

  // ─── Telegram widget configuration ─────────────────────────────────────────
  // Runtime rather than a VITE_ build-time constant: enabling or disabling Telegram
  // sign-in must not require rebuilding the SPA.
  fastify.get("/api/v1/auth/telegram-config", async (_request, reply) => {
    const botUsername = process.env.TELEGRAM_BOT_USERNAME || "";
    const botToken = process.env.TELEGRAM_BOT_TOKEN || "";
    return reply.send({
      enabled: Boolean(botUsername && botToken),
      botUsername: botUsername || null,
    });
  });
}
