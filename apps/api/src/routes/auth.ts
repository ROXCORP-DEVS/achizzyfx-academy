import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and } from "drizzle-orm";
import { createHmac } from "crypto";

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

export async function authRoutes(fastify: FastifyInstance) {
  // Telegram Login Widget Auth - strict rate limit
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

    // Prevent replay attacks - auth_date must be within 5 minutes
    const authDate = parseInt(parsed.data.auth_date);
    const now = Math.floor(Date.now() / 1000);
    if (now - authDate > 300) {
      return reply.status(401).send({ error: "Unauthorized", message: "Telegram auth expired." });
    }

    const { id, first_name, last_name, username, photo_url } = parsed.data;
    const fullName = [first_name, last_name].filter(Boolean).join(" ");
    const telegramChatId = id;

    let user = await db.query.users.findFirst({
      where: eq(schema.users.telegramChatId, telegramChatId)
    });

    if (!user) {
      const [newUser] = await db.insert(schema.users).values({
        email: username ? `${username}@telegram.local` : `tg_${id}@telegram.local`,
        fullName,
        telegramChatId,
        telegramUsername: username,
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
      await db.update(schema.users)
        .set({
          fullName,
          telegramUsername: username
        })
        .where(eq(schema.users.id, user.id));
    }

    const token = fastify.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role
    }, { expiresIn: "30d" });

    return reply.send({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        tier: user.tier,
        ibVerified: user.ibVerified,
        riskDisclaimerAccepted: !!user.riskDisclaimerAcceptedAt
      }
    });
  });

  // Register / Login with Google or Email - strict rate limit
  fastify.post("/api/v1/auth/register", {
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    const bodySchema = z.object({
      email: z.string().email(),
      fullName: z.string().min(1),
      phone: z.string().optional(),
      deviceFingerprint: z.string().min(1),
      platform: z.enum(["ANDROID", "IOS", "WEB"]).default("WEB"),
      acceptRiskDisclaimer: z.boolean()
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const { email, fullName, phone, deviceFingerprint, platform, acceptRiskDisclaimer } = parsed.data;

    let user = await db.query.users.findFirst({
      where: eq(schema.users.email, email)
    });

    if (!user) {
      const [newUser] = await db.insert(schema.users).values({
        email,
        fullName,
        phone,
        riskDisclaimerAcceptedAt: acceptRiskDisclaimer ? new Date() : null
      }).returning();
      user = newUser;

      // Seed gamification row
      await db.insert(schema.userGamification).values({
        userId: user.id,
        totalXp: 0,
        currentStreakDays: 1,
        longestStreakDays: 1,
        disciplineScore: "100",
        deskRank: "APPRENTICE"
      });
    }

    // Register active device (deactivate other devices of same platform)
    await db.update(schema.userDevices)
      .set({ isActive: false })
      .where(and(eq(schema.userDevices.userId, user.id), eq(schema.userDevices.platform, platform)));

    await db.insert(schema.userDevices).values({
      userId: user.id,
      deviceFingerprint,
      platform,
      isActive: true,
      lastActiveAt: new Date()
    });

    const token = fastify.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role
    }, { expiresIn: "30d" });

    return reply.send({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        tier: user.tier,
        ibVerified: user.ibVerified,
        riskDisclaimerAccepted: !!user.riskDisclaimerAcceptedAt
      }
    });
  });

  // Link Telegram Chat ID
  fastify.post("/api/v1/auth/link-telegram", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const bodySchema = z.object({
      telegramChatId: z.string(),
      telegramUsername: z.string().optional()
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    await db.update(schema.users)
      .set({
        telegramChatId: parsed.data.telegramChatId,
        telegramUsername: parsed.data.telegramUsername
      })
      .where(eq(schema.users.id, (request as any).user!.userId));

    return reply.send({ success: true, message: "Telegram account linked successfully." });
  });
}
