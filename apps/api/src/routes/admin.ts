import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, asc, desc } from "drizzle-orm";
import { requireRole } from "../middleware/auth.js";

export async function adminRoutes(fastify: FastifyInstance) {
  const adminAuth = [fastify.authenticateJwt, requireRole(["ADMIN", "INSTRUCTOR"])];

  // Course CRUD & Publishing
  fastify.get("/api/v1/admin/courses", { preHandler: adminAuth }, async (request, reply) => {
    const allCourses = await db.query.courses.findMany({
      orderBy: [asc(schema.courses.orderIndex)]
    });
    return reply.send({ courses: allCourses });
  });

  fastify.post("/api/v1/admin/courses", { preHandler: adminAuth }, async (request, reply) => {
    const bodySchema = z.object({
      slug: z.string().min(1),
      title: z.string().min(1),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      thumbnailUrl: z.string().optional(),
      requiredTier: z.enum(["FREE_FOUNDATION", "IB_PRO", "ELITE_DESK"]).default("FREE_FOUNDATION"),
      difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "PRO"]).default("BEGINNER")
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });

    const [newCourse] = await db.insert(schema.courses).values({
      ...parsed.data,
      status: "DRAFT"
    }).returning();

    return reply.status(201).send({ course: newCourse });
  });

  fastify.post("/api/v1/admin/courses/:id/publish", { preHandler: adminAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const course = await db.query.courses.findFirst({ where: eq(schema.courses.id, id) });
    if (!course) return reply.status(404).send({ error: "Not Found" });

    const [updated] = await db.update(schema.courses)
      .set({
        status: "PUBLISHED",
        version: course.version + 1,
        publishedAt: new Date()
      })
      .where(eq(schema.courses.id, id))
      .returning();

    return reply.send({ course: updated, message: `Course published as Version ${updated.version}` });
  });

  // Module CRUD
  fastify.post("/api/v1/admin/modules", { preHandler: adminAuth }, async (request, reply) => {
    const bodySchema = z.object({
      courseId: z.string().uuid(),
      title: z.string().min(1),
      description: z.string().optional(),
      orderIndex: z.number().default(0),
      hasCheckpoint: z.boolean().default(false),
      checkpointConfigJson: z.record(z.any()).optional()
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });

    const [newModule] = await db.insert(schema.modules).values(parsed.data).returning();
    return reply.status(201).send({ module: newModule });
  });

  // Lesson CRUD
  fastify.post("/api/v1/admin/lessons", { preHandler: adminAuth }, async (request, reply) => {
    const bodySchema = z.object({
      moduleId: z.string().uuid(),
      title: z.string().min(1),
      estimatedMinutes: z.number().default(15),
      xpReward: z.number().default(50),
      orderIndex: z.number().default(0),
      isCheckpoint: z.boolean().default(false)
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });

    const [newLesson] = await db.insert(schema.lessons).values(parsed.data).returning();
    return reply.status(201).send({ lesson: newLesson });
  });

  // Lesson Blocks CRUD
  fastify.post("/api/v1/admin/blocks", { preHandler: adminAuth }, async (request, reply) => {
    const bodySchema = z.object({
      lessonId: z.string().uuid(),
      orderIndex: z.number().default(0),
      blockType: z.string().min(1),
      contentJson: z.record(z.any())
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });

    const [newBlock] = await db.insert(schema.lessonBlocks).values(parsed.data).returning();
    return reply.status(201).send({ block: newBlock });
  });

  // Tool: Parse TradingView / MT5 CSV to OHLC Candles Array
  fastify.post("/api/v1/admin/tools/parse-ohlc-csv", { preHandler: adminAuth }, async (request, reply) => {
    const bodySchema = z.object({
      csvText: z.string().min(1)
    });

    const parsed = bodySchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });

    const lines = parsed.data.csvText.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    const candles: Array<{ t: number; o: number; h: number; l: number; c: number }> = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",");
      if (parts.length >= 5) {
        const timePart = parts[0];
        const timestamp = isNaN(Number(timePart)) ? Math.floor(new Date(timePart).getTime() / 1000) : Number(timePart);
        const o = parseFloat(parts[1]);
        const h = parseFloat(parts[2]);
        const l = parseFloat(parts[3]);
        const c = parseFloat(parts[4]);

        if (!isNaN(timestamp) && !isNaN(o) && !isNaN(h) && !isNaN(l) && !isNaN(c)) {
          candles.push({ t: timestamp, o, h, l, c });
        }
      }
    }

    return reply.send({
      candle_count: candles.length,
      candles
    });
  });
}
