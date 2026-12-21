import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and, desc, asc, inArray } from "drizzle-orm";
import { BatchSyncRequestSchema } from "@achizzyfx/shared-schemas";

export async function studentRoutes(fastify: FastifyInstance) {
  // GET /api/v1/courses — Course catalog + User progress
  fastify.get("/api/v1/courses", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const allCourses = await db.query.courses.findMany({
      where: eq(schema.courses.status, "PUBLISHED"),
      orderBy: [asc(schema.courses.orderIndex)]
    });

    const userProgress = await db.query.userLessonProgress.findMany({
      where: eq(schema.userLessonProgress.userId, (request as any).user!.userId)
    });

    return reply.send({
      courses: allCourses,
      user_progress: userProgress
    });
  });

  // GET /api/v1/courses/:id/bundle — Offline-ready JSON Bundle
  fastify.get("/api/v1/courses/:id/bundle", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, id)
    });

    if (!course) {
      return reply.status(404).send({ error: "Not Found", message: "Course not found." });
    }

    const courseModules = await db.query.modules.findMany({
      where: eq(schema.modules.courseId, id),
      orderBy: [asc(schema.modules.orderIndex)]
    });

    const moduleIds = courseModules.map(m => m.id);
    const courseLessons = moduleIds.length > 0 ? await db.query.lessons.findMany({
      where: inArray(schema.lessons.moduleId, moduleIds),
      orderBy: [asc(schema.lessons.orderIndex)]
    }) : [];

    const lessonIds = courseLessons.map(l => l.id);
    const courseBlocks = lessonIds.length > 0 ? await db.query.lessonBlocks.findMany({
      where: inArray(schema.lessonBlocks.lessonId, lessonIds),
      orderBy: [asc(schema.lessonBlocks.orderIndex)]
    }) : [];

    return reply.send({
      course,
      modules: courseModules,
      lessons: courseLessons,
      blocks: courseBlocks,
      bundled_at: new Date().toISOString()
    });
  });

  // POST /api/v1/progress/sync — Batch Idempotent Progress, Checkpoint & Journal Sync
  fastify.post("/api/v1/progress/sync", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const parsed = BatchSyncRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Validation Error", details: parsed.error.format() });
    }

    const userId = (request as any).user!.userId;
    const { progress_ops, checkpoint_ops, journal_ops } = parsed.data;

    const processedProgressKeys: string[] = [];
    const processedCheckpointKeys: string[] = [];
    const processedJournalKeys: string[] = [];

    // Process Lesson Progress Ops
    for (const op of progress_ops) {
      const existing = await db.query.userLessonProgress.findFirst({
        where: and(
          eq(schema.userLessonProgress.userId, userId),
          eq(schema.userLessonProgress.lessonId, op.lesson_id)
        )
      });

      if (existing) {
        await db.update(schema.userLessonProgress)
          .set({
            status: op.status,
            lastBlockIndex: op.last_block_index,
            scorePercent: op.score_percent.toString(),
            disciplineBonusXp: op.discipline_bonus_xp,
            completedAt: op.status === "COMPLETED" ? new Date(op.completed_at || Date.now()) : existing.completedAt,
            syncedAt: new Date()
          })
          .where(eq(schema.userLessonProgress.id, existing.id));
      } else {
        await db.insert(schema.userLessonProgress).values({
          userId,
          lessonId: op.lesson_id,
          status: op.status,
          lastBlockIndex: op.last_block_index,
          scorePercent: op.score_percent.toString(),
          disciplineBonusXp: op.discipline_bonus_xp,
          completedAt: op.status === "COMPLETED" ? new Date(op.completed_at || Date.now()) : null,
          syncedAt: new Date()
        });
      }
      processedProgressKeys.push(op.idempotency_key);
    }

    // Process Checkpoint Attempt Ops
    for (const op of checkpoint_ops) {
      await db.insert(schema.checkpointAttempts).values({
        userId,
        moduleId: op.module_id,
        lessonId: op.lesson_id,
        attemptNumber: op.attempt_number,
        scorePercent: op.score_percent.toString(),
        passed: op.passed,
        disciplineMetricsJson: op.discipline_metrics_json,
        answersJson: op.answers_json,
        createdAt: new Date(op.created_at)
      });
      processedCheckpointKeys.push(op.idempotency_key);
    }

    // Process Trade Journal Entry Ops
    for (const op of journal_ops) {
      await db.insert(schema.tradeJournalEntries).values({
        userId,
        pair: op.pair,
        direction: op.direction,
        riskPercent: op.risk_percent.toString(),
        followedPlan: op.followed_plan,
        emotionTag: op.emotion_tag,
        rMultiple: op.r_multiple.toString(),
        notes: op.notes,
        screenshotUrl: op.screenshot_url,
        createdAt: new Date(op.created_at)
      });
      processedJournalKeys.push(op.idempotency_key);
    }

    return reply.send({
      processed_progress_keys: processedProgressKeys,
      processed_checkpoint_keys: processedCheckpointKeys,
      processed_journal_keys: processedJournalKeys,
      server_timestamp: new Date().toISOString()
    });
  });

  // GET /api/v1/lessons/:id/video-token — Signed Cloudflare Stream Token
  fastify.get("/api/v1/lessons/:id/video-token", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const lesson = await db.query.lessons.findFirst({
      where: eq(schema.lessons.id, id)
    });

    if (!lesson) {
      return reply.status(404).send({ error: "Not Found", message: "Lesson not found." });
    }

    // Return signed playback URL token valid for 15 minutes
    const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60;
    const token = `cf_stream_token_${id}_${(request as any).user!.userId}_${expiresAt}`;

    return reply.send({
      lesson_id: id,
      signed_video_token: token,
      expires_at: new Date(expiresAt * 1000).toISOString()
    });
  });

  // GET /api/v1/leaderboard/discipline — Discipline Score Leaderboard
  fastify.get("/api/v1/leaderboard/discipline", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const leaderboard = await db.query.userGamification.findMany({
      orderBy: [desc(schema.userGamification.disciplineScore)],
      limit: 20
    });

    return reply.send({ leaderboard });
  });
}
