import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import jwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db, client, schema } from "./db/index.js";
import { eq, sql } from "drizzle-orm";
import { authRoutes } from "./routes/auth.js";
import { studentRoutes } from "./routes/student.js";
import { adminRoutes } from "./routes/admin.js";
import { integrationRoutes } from "./routes/integrations.js";
import { lmsRoutes } from "./routes/lms.js";
import { debugRoutes } from "./routes/debug.js";
import { ensureLmsContent } from "./db/seedLms.js";
import { authenticateJwt } from "./middleware/auth.js";

const server = Fastify({
  // Academy pages are server-rendered behind academy-web's proxy, so the real
  // client IP (and therefore rate limiting) arrives in X-Forwarded-For.
  trustProxy: true,
  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    transport: process.env.NODE_ENV !== "production" ? {
      target: "pino-pretty",
      options: { translateTime: "HH:MM:ss Z", ignore: "pid,hostname" }
    } : undefined
  }
});

// Request timing hook
server.addHook("onRequest", async (request) => {
  (request as any).startTime = performance.now();
});

server.addHook("onResponse", async (request, reply) => {
  const duration = (performance.now() - (request as any).startTime).toFixed(2);
  reply.header("X-Response-Time", `${duration}ms`);
});

// Register JWT
const jwtSecret = process.env.JWT_SECRET
if (!jwtSecret && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET is required in production — refusing to start with hardcoded fallback")
}
server.register(jwt, {
  secret: jwtSecret || "achizzyfx_dev_jwt_secret_key_2026"
});

// Decorate request with authenticateJwt helper
server.decorate("authenticateJwt", authenticateJwt);

// Register CORS - explicit origins in production
await server.register(cors, {
  origin: process.env.NODE_ENV === "production"
    ? ["https://academy.achizzyfx.com", "https://achizzyfx.com"]
    : true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Device-Fingerprint", "X-Device-Platform"]
});

// Register Helmet with proper CSP
await server.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://achizzyfx.com"],
      frameSrc: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
});

// Global rate limit
await server.register(rateLimit, {
  max: 100,
  timeWindow: "1 minute",
  keyGenerator: (request) => request.ip || "unknown"
});

// Register Swagger OpenAPI Documentation
await server.register(swagger, {
  openapi: {
    info: {
      title: "AchizzyFX Academy API Engine",
      description: "Production API for Forex Education, Interactive Drills, and CMS Course Builder",
      version: "1.0.0"
    },
    servers: [{
      url: process.env.RAILWAY_PUBLIC_DOMAIN
        ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN.replace(/^https?:\/\//, "")}`
        : "http://localhost:3000",
    }]
  }
});

await server.register(swaggerUi, {
  routePrefix: "/documentation"
});

// Global error handler
server.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  const err = error as any;
  const statusCode = err.statusCode ?? 500;
  const code = err.code || (statusCode === 404 ? "NOT_FOUND" : "INTERNAL_ERROR");
  const safeProviderError = code === "EMAIL_NOT_CONFIGURED" || code === "EMAIL_SEND_FAILED";
  const message = statusCode >= 500 && !safeProviderError
    ? (process.env.NODE_ENV === "production" ? "An unexpected error occurred." : err.message)
    : err.message;

  reply.status(statusCode).send({
    error: {
      code,
      message,
      ...(process.env.NODE_ENV !== "production" && statusCode >= 500 ? { stack: err.stack } : {}),
    },
  });
});

// Register API Route Modules
await server.register(authRoutes);
await server.register(lmsRoutes);
await server.register(studentRoutes);
await server.register(adminRoutes);
await server.register(integrationRoutes);
await server.register(debugRoutes);

// Health check endpoint with DB connectivity
server.get("/health", async () => {
  const checks: Record<string, string> = {};
  try {
    await db.execute(sql`SELECT 1`);
    checks.database = "connected";
  } catch {
    checks.database = "disconnected";
  }
  const allOk = checks.database === "connected";
  return {
    status: allOk ? "healthy" : "degraded",
    service: "achizzyfx-academy-api",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    checks,
  };
});

// Readiness probe (for load balancer / Railway routing)
server.get("/ready", async (_request, reply) => {
  try {
    await db.execute(sql`SELECT 1`);
    return { ready: true };
  } catch {
    reply.status(503);
    return { ready: false };
  }
});

async function seedIfEmpty() {
  const existingUser = await db.query.users.findFirst();
  if (existingUser) return;

  console.log("[AchizzyFX API Engine] Database empty — seeding initial data...");

  const [adminUser] = await db.insert(schema.users).values({
    email: "desk.admin@achizzyfx.com",
    fullName: "Achizzy Desk Admin",
    role: "ADMIN",
    tier: "ELITE_DESK",
    ibVerified: true,
    ib30dLots: "125.5",
    riskDisclaimerAcceptedAt: new Date()
  }).onConflictDoNothing().returning();

  const [studentUser] = await db.insert(schema.users).values({
    email: "ibrahim.musa@achizzyfx.com",
    phone: "+2348012345678",
    fullName: "Ibrahim Musa",
    role: "STUDENT",
    tier: "FREE_FOUNDATION",
    ibVerified: false,
    ib30dLots: "0.0",
    riskDisclaimerAcceptedAt: new Date()
  }).onConflictDoNothing().returning();

  if (studentUser) {
    await db.insert(schema.userGamification).values({
      userId: studentUser.id,
      totalXp: 350,
      currentStreakDays: 5,
      longestStreakDays: 12,
      disciplineScore: "94.5",
      deskRank: "CHART_SCOUT"
    }).onConflictDoNothing();
  }

  const [course1] = await db.insert(schema.courses).values({
    slug: "small-account-survival",
    title: "Small-Account Survival & Aegis Discipline",
    subtitle: "Master $20–$200 account preservation, lot math, and liquidity trap elimination.",
    description: "Designed specifically for Nigerian retail traders navigating ₦30k–₦300k small accounts.",
    thumbnailUrl: "https://achizzyfx.com/assets/course-small-account.jpg",
    requiredTier: "FREE_FOUNDATION",
    difficulty: "BEGINNER",
    orderIndex: 1,
    status: "PUBLISHED",
    version: 1,
    publishedAt: new Date()
  }).onConflictDoNothing().returning();

  if (course1) {
    const [module1] = await db.insert(schema.modules).values({
      courseId: course1.id,
      title: "Module 1: Institutional Lot Sizing & Account Preservation",
      description: "Understand 0.01 micro lots vs. 1.00 standard lots across FX majors, Gold, and NAS100.",
      orderIndex: 1,
      hasCheckpoint: false
    }).returning();

    const [module2] = await db.insert(schema.modules).values({
      courseId: course1.id,
      title: "Module 2: High-Impact Macro Shock Protection",
      description: "Protect your capital during US CPI, NFP, and Central Bank interest rate spikes.",
      orderIndex: 2,
      hasCheckpoint: false
    }).returning();

    const [module3] = await db.insert(schema.modules).values({
      courseId: course1.id,
      title: "Module 3: Checkpoint 1 — Boss Challenge Gate",
      description: "Pass the 80% accuracy threshold to earn RISK_GUARD Desk Rank.",
      orderIndex: 3,
      hasCheckpoint: true,
      checkpointConfigJson: {
        passing_score_percent: 80,
        max_retries_before_cooldown: 3,
        cooldown_minutes: 15,
        boss_challenge_mode: true,
        boss_virtual_balance_usd: 100,
        max_allowed_daily_drawdown_percent: 5.0,
        unlocks_desk_rank: "RISK_GUARD"
      }
    }).returning();

    const [lesson1_1] = await db.insert(schema.lessons).values({
      moduleId: module1.id,
      title: "Why 0.10 Lots on Gold Kills a $50 Account",
      estimatedMinutes: 12,
      xpReward: 50,
      orderIndex: 1,
      isCheckpoint: false,
      status: "PUBLISHED"
    }).returning();

    await db.insert(schema.lessonBlocks).values([
      {
        lessonId: lesson1_1.id,
        orderIndex: 0,
        blockType: "micro_concept",
        contentJson: {
          block_type: "micro_concept",
          data: {
            eyebrow: "SMALL ACCOUNT SURVIVAL",
            headline: "Why 0.10 Lots on Gold Kills a $50 Account",
            body_markdown: "Spot Gold (XAU/USD) is exceptionally volatile. One $1.00 move in Gold price equals 10 pips.",
            key_rule_callout: "Rule #1: On accounts under $100, strictly stick to 0.01 micro lots!"
          }
        }
      },
      {
        lessonId: lesson1_1.id,
        orderIndex: 1,
        blockType: "slider_risk_lab",
        contentJson: {
          block_type: "slider_risk_lab",
          data: {
            account_balance_usd: 50,
            pair: "XAU/USD",
            stop_loss_pips: 30,
            max_safe_risk_percent: 2.0,
            min_lot: 0.01,
            max_lot: 0.20,
            step_lot: 0.01,
            pip_value_per_standard_lot: 10,
            prompt: "Adjust your lot size slider to survive a 30-pip Gold stop loss within a 2.0% risk limit.",
            blowup_simulation_message: "At 0.10 lots, one 30-pip wick wipes $30.00 (60% of your account)!"
          }
        }
      }
    ]);

    const [lesson1_2] = await db.insert(schema.lessons).values({
      moduleId: module1.id,
      title: "Aegis Liquidity Trap Identification",
      estimatedMinutes: 15,
      xpReward: 60,
      orderIndex: 2,
      isCheckpoint: false,
      status: "PUBLISHED"
    }).returning();

    await db.insert(schema.lessonBlocks).values({
      lessonId: lesson1_2.id,
      orderIndex: 0,
      blockType: "setup_swipe",
      contentJson: {
        block_type: "setup_swipe",
        data: {
          pair: "XAU/USD",
          timeframes: ["H4", "M15"],
          context_bullets: [
            "H4 chart is in a strong bearish downtrend.",
            "M15 price is spiking into London session resistance ahead of CPI.",
            "Spread is widening from 1.5 pips to 4.8 pips."
          ],
          correct_action: "SKIP_TRAP",
          trap_bonus_xp: 30,
          explanation: "Pre-news liquidity expansion and counter-trend spiking into resistance is a classic trap."
        }
      }
    });

    const [lesson2_1] = await db.insert(schema.lessons).values({
      moduleId: module2.id,
      title: "Non-Farm Payrolls (NFP) Volatility Survival",
      estimatedMinutes: 10,
      xpReward: 50,
      orderIndex: 1,
      isCheckpoint: false,
      status: "PUBLISHED"
    }).returning();

    await db.insert(schema.lessonBlocks).values({
      lessonId: lesson2_1.id,
      orderIndex: 0,
      blockType: "news_shock",
      contentJson: {
        block_type: "news_shock",
        data: {
          headline: "US Non-Farm Payrolls prints +265K vs +180K forecast.",
          timer_seconds: 15,
          target_asset: "XAU/USD",
          options: ["BULLISH_SPIKE", "BEARISH_DROP", "AVOID_VOLATILITY"],
          correct_option: "BEARISH_DROP",
          explanation: "Stronger US employment strengthens USD yields and pressures Gold lower."
        }
      }
    });

    await db.insert(schema.lessons).values({
      moduleId: module2.id,
      title: "Aegis Multi-Timeframe Gold Walkthrough",
      estimatedMinutes: 8,
      xpReward: 40,
      orderIndex: 2,
      isCheckpoint: false,
      status: "PUBLISHED"
    });

    const [lesson3_1] = await db.insert(schema.lessons).values({
      moduleId: module3.id,
      title: "Checkpoint 1 Exam & Replay Drill",
      estimatedMinutes: 20,
      xpReward: 150,
      orderIndex: 1,
      isCheckpoint: true,
      status: "PUBLISHED"
    }).returning();

    await db.insert(schema.lessonBlocks).values([
      {
        lessonId: lesson3_1.id,
        orderIndex: 0,
        blockType: "checkpoint_quiz",
        contentJson: {
          block_type: "checkpoint_quiz",
          data: {
            question_markdown: "Your $100 account has a 5% daily drawdown limit. You incurred 2 consecutive losses of 2% each today. What is your disciplined next move?",
            options: [
              { id: "a", text: "Open a 3% recovery trade on Gold" },
              { id: "b", text: "Stop trading for the day" },
              { id: "c", text: "Double your lot size on EUR/USD" }
            ],
            correct_option_id: "b",
            weight_points: 10,
            explanation: "Stopping for the day after 2 losses preserves your capital and prevents emotional revenge trading."
          }
        }
      },
      {
        lessonId: lesson3_1.id,
        orderIndex: 1,
        blockType: "candle_replay",
        contentJson: {
          block_type: "candle_replay",
          data: {
            pair: "XAU/USD",
            timeframe: "M15",
            initial_visible_count: 40,
            candles: [
              { t: 1734500000, o: 2640.5, h: 2643.2, l: 2639.1, c: 2642.8 },
              { t: 1734500900, o: 2642.8, h: 2645.0, l: 2641.5, c: 2644.2 },
              { t: 1734501800, o: 2644.2, h: 2646.8, l: 2643.0, c: 2645.9 },
              { t: 1734502700, o: 2645.9, h: 2648.1, l: 2645.0, c: 2647.5 },
              { t: 1734503600, o: 2647.5, h: 2649.0, l: 2644.2, c: 2644.8 }
            ],
            allowed_actions: ["BUY", "SELL", "SKIP"],
            require_sl_tp_placement: true,
            min_rr_ratio: 1.5,
            aegis_reference_zone: { entry: 2642.5, sl: 2637.0, tp: 2653.5 },
            debrief: "Placing SL below the M15 swing low avoided the liquidity sweep."
          }
        }
      }
    ]);
  }

  console.log("[AchizzyFX API Engine] Seed data inserted successfully.");
}

const start = async () => {
  try {
    console.log("[AchizzyFX API Engine] Running database migrations...");
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("[AchizzyFX API Engine] Migrations applied successfully.");

    const curriculum = await ensureLmsContent();
    if (curriculum.courses || curriculum.lessons || curriculum.blocks) {
      console.log(
        `[AchizzyFX API Engine] Curriculum bootstrapped: ${curriculum.courses} courses, ${curriculum.lessons} lessons, ${curriculum.blocks} blocks.`
      );
    }

    // Fake demo identities are opt-in. This service is the live Academy backend, so a
    // first boot must not invent students and coursework in the production tables.
    if (process.env.SEED_DEMO_DATA === "true") {
      await seedIfEmpty();
    }

    const port = Number(process.env.PORT) || 3000;
    const host = process.env.HOST || "0.0.0.0";
    await server.listen({ port, host });
    console.log(`[AchizzyFX API Engine] Server listening at http://${host}:${port}`);
    console.log(`[OpenAPI Documentation] Available at http://${host}:${port}/documentation`);
  } catch (err) {
    server.log.error(err);
    await client.end();
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal: string) => {
  console.log(`[AchizzyFX API Engine] Received ${signal}, closing gracefully...`);
  await server.close();
  await client.end();
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start();
