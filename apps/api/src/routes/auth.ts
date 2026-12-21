import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and } from "drizzle-orm";

export async function authRoutes(fastify: FastifyInstance) {
  // Register / Login with Google or Email
  fastify.post("/api/v1/auth/register", async (request, reply) => {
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
