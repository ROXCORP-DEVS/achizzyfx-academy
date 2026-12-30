import { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and, desc, isNull, sql } from "drizzle-orm";
import {
  hashPassword,
  verifyPassword,
  generateOtpCode,
  hashOtp,
  safeCompareOtp,
} from "../crypto.js";
import { sendOtpEmail, isEmailConfigured } from "../email.js";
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

const MAX_OTP_ATTEMPTS = 5;

interface OtpResult {
  valid: boolean;
  otpUserId?: string;
}

async function createOtpRecord(email: string, purpose: string, userId?: string): Promise<string> {
  const code = generateOtpCode();
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const normalizedEmail = email.toLowerCase();

  // Only the most recently issued code stays valid; previously sent codes are retired.
  await db.update(schema.emailOtps)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.emailOtps.email, normalizedEmail), sql`${schema.emailOtps.usedAt} IS NULL`));

  await db.insert(schema.emailOtps).values({
    userId: userId || null,
    email: normalizedEmail,
    codeHash,
    purpose,
    expiresAt,
  });
  return code;
}

async function consumeOtp(email: string, purpose: string, code: string): Promise<OtpResult> {
  const otp = await db.query.emailOtps.findFirst({
    where: and(
      eq(schema.emailOtps.email, email.toLowerCase()),
      eq(schema.emailOtps.purpose, purpose),
      isNull(schema.emailOtps.usedAt),
      sql`${schema.emailOtps.expiresAt} > NOW()`
    ),
    orderBy: [desc(schema.emailOtps.createdAt)],
  });
  if (!otp || otp.attempts >= MAX_OTP_ATTEMPTS) return { valid: false };

  const match = await safeCompareOtp(code, otp.codeHash);
  if (!match) {
    const attempts = otp.attempts + 1;
    await db.update(schema.emailOtps)
      .set({ attempts, ...(attempts >= MAX_OTP_ATTEMPTS ? { usedAt: new Date() } : {}) })
      .where(eq(schema.emailOtps.id, otp.id));
    return { valid: false };
  }

  await db.update(schema.emailOtps)
    .set({ usedAt: new Date() })
    .where(eq(schema.emailOtps.id, otp.id));
  return { valid: true, otpUserId: otp.userId || undefined };
}

export async function authRoutes(fastify: FastifyInstance) {
  // ─── Flow A: Email + Password Registration ─────────────────────────────────
  fastify.post("/api/v1/auth/register", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      fullName: z.string().min(1),
      deviceFingerprint: z.string().optional(),
      platform: z.enum(["ANDROID", "IOS", "WEB"]).default("WEB"),
    });
    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }
    const { email, password, fullName } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    // Registration ends in an email OTP. Without a mail provider the account would be
    // created and then be unreachable, so refuse before writing anything.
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
      return reply.status(409).send({ error: "Email already registered. Use the password reset flow to set a password." });
    }

    const pwHash = await hashPassword(password);
    const [newUser] = await db.insert(schema.users).values({
      email: normalizedEmail,
      fullName,
      passwordHash: pwHash,
      riskDisclaimerAcceptedAt: new Date()
    }).returning();

    try {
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
    } catch (err) {
      // Roll back the account so a failed mail send does not leave a half-registered
      // user who cannot verify their address. Child rows cascade with the user.
      await db.delete(schema.users).where(eq(schema.users.id, newUser.id)).catch(() => {});
      throw err;
    }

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

    let result: OtpResult = await consumeOtp(normalizedEmail, "VERIFY_EMAIL", code)
      .catch((): OtpResult => ({ valid: false }));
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

      const verifiedAt = new Date();
      await db.update(schema.users)
        .set({ emailVerifiedAt: verifiedAt })
        .where(eq(schema.users.id, user.id));

      const token = issueSession(fastify, reply, user);
      return reply.send({ token, user: profilePayload({ ...user, emailVerifiedAt: verifiedAt }) });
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

    if (!user.emailVerifiedAt) {
      return reply.status(403).send({
        error: "Verify your email before signing in. Check your inbox for the 6-digit code.",
        code: "EMAIL_NOT_VERIFIED",
        requiresVerification: true,
      });
    }

    const token = issueSession(fastify, reply, user);
    return reply.send({ token, user: profilePayload(user) });
  });

  // ─── Resend Email Verification Code ────────────────────────────────────────
  fastify.post("/api/v1/auth/resend-verification", {
    config: { rateLimit: { max: 3, timeWindow: "5 minutes" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
    });
    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }
    if (!isEmailConfigured()) {
      return reply.status(503).send({
        error: { code: "EMAIL_NOT_CONFIGURED", message: "Email delivery is not configured — verification email is temporarily unavailable." },
      });
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const user = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${normalizedEmail}`
    });
    if (user && !user.emailVerifiedAt) {
      const code = await createOtpRecord(normalizedEmail, "VERIFY_EMAIL", user.id);
      await sendOtpEmail(normalizedEmail, code, "VERIFY_EMAIL");
    }

    return reply.send({ message: "If that email is awaiting verification, a new code has been sent." });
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
      .set({ passwordHash: pwHash, emailVerifiedAt: new Date() })
      .where(eq(schema.users.id, userId));

    return reply.send({ message: "Password updated successfully" });
  });

  // ─── Get Current User ──────────────────────────────────────────────────────
  // Reads the Academy's own cookie or bearer token — never achizzyfx.com. This is the
  // single call academy-web makes to decide whether a visitor is signed in.
  fastify.get("/api/v1/auth/me", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const userId = (request as any).user.userId as string;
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
}
