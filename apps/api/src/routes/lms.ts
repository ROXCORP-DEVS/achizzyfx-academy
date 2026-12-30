import { FastifyInstance, FastifyRequest } from "fastify";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireMember, type MemberContext } from "../lib/memberBridge.js";

type MemberRequest = { member: MemberContext };

/** Slug when the CMS supplied one, otherwise the id — lessons.slug is nullable. */
function lessonKey(lesson: { slug: string | null; id: string }): string {
  return lesson.slug ?? lesson.id;
}

function lessonRef(lesson: { id: string; slug: string | null; title: string }) {
  return { id: lesson.id, slug: lessonKey(lesson), title: lesson.title };
}

/**
 * A locked lesson still lists its blocks so the portal can show what the student is
 * missing, but the prose and every answer field (correct_action, correct_option_id,
 * aegis_reference_zone) stay server-side.
 */
function lockedPreview(contentJson: unknown) {
  const data = (contentJson as { data?: Record<string, unknown> } | null)?.data ?? {};
  return {
    eyebrow: typeof data.eyebrow === "string" ? data.eyebrow : null,
    headline: typeof data.headline === "string" ? data.headline : null,
    prompt: typeof data.prompt === "string" ? data.prompt : null,
    title: typeof data.title === "string" ? data.title : null,
  };
}

async function loadCurriculum() {
  const courses = await db.query.courses.findMany({
    where: eq(schema.courses.status, "PUBLISHED"),
    orderBy: [asc(schema.courses.orderIndex), asc(schema.courses.title)],
  });
  const courseIds = courses.map(c => c.id);
  const modules = courseIds.length
    ? await db.query.modules.findMany({
        where: inArray(schema.modules.courseId, courseIds),
        orderBy: [asc(schema.modules.orderIndex)],
      })
    : [];
  const moduleIds = modules.map(m => m.id);
  const lessons = moduleIds.length
    ? await db.query.lessons.findMany({
        where: and(inArray(schema.lessons.moduleId, moduleIds), eq(schema.lessons.status, "PUBLISHED")),
        orderBy: [asc(schema.lessons.orderIndex), asc(schema.lessons.title)],
      })
    : [];

  const moduleById = new Map(modules.map(m => [m.id, m]));
  const courseById = new Map(courses.map(c => [c.id, c]));

  // course order -> module order -> lesson order
  const ordered = lessons
    .map(lesson => {
      const module = moduleById.get(lesson.moduleId)!;
      const course = courseById.get(module.courseId)!;
      return {
        lesson,
        module,
        course,
        sort: [course.orderIndex, module.orderIndex, lesson.orderIndex] as [number, number, number],
      };
    })
    .sort((a, b) => a.sort[0] - b.sort[0] || a.sort[1] - b.sort[1] || a.sort[2] - b.sort[2]);

  return { courses, ordered };
}

async function loadCompletedLessonIds(userId: string): Promise<Set<string>> {
  const rows = await db.query.userLessonProgress.findMany({
    where: and(eq(schema.userLessonProgress.userId, userId), eq(schema.userLessonProgress.status, "COMPLETED")),
  });
  return new Set(rows.map(r => r.lessonId));
}

/** Every lesson requires an active paid Academy seat. */
function isLocked(_isPremium: boolean, academyActive: boolean): boolean {
  return !academyActive;
}

export async function lmsRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", requireMember);

  // GET /api/v1/lms/catalog — curriculum map + the signed-in member's progress
  fastify.get("/api/v1/lms/catalog", async (request, reply) => {
    const { member } = request as FastifyRequest & MemberRequest;
    const { courses, ordered } = await loadCurriculum();
    const completed = await loadCompletedLessonIds(member.userId);

    const categories = courses
      .map(course => {
        const rows = ordered.filter(o => o.course.id === course.id);
        if (rows.length === 0) return null;
        return {
          slug: course.slug,
          name: course.title,
          description: course.description ?? course.subtitle,
          icon: course.icon,
          difficulty: course.difficulty,
          lesson_count: rows.length,
          completed_count: rows.filter(r => completed.has(r.lesson.id)).length,
          total_minutes: rows.reduce((sum, r) => sum + r.lesson.estimatedMinutes, 0),
        };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null);

    const total = ordered.length;
    const done = ordered.filter(o => completed.has(o.lesson.id)).length;
    const next = ordered.find(o => !completed.has(o.lesson.id));

    return reply.send({
      member: {
        full_name: member.fullName,
        tier: member.tier,
        academy_active: member.academyActive,
        signed_in_via: member.via,
      },
      progress: {
        total_lessons: total,
        completed: done,
        percent: total > 0 ? Math.round((done / total) * 1000) / 10 : 0,
        total_minutes: ordered.reduce((sum, o) => sum + o.lesson.estimatedMinutes, 0),
      },
      categories,
      continue_lesson: next
        ? {
            ...lessonRef(next.lesson),
            category_slug: next.course.slug,
            category_name: next.course.title,
            estimated_minutes: next.lesson.estimatedMinutes,
            is_premium: next.lesson.isPremium,
            locked: isLocked(next.lesson.isPremium, member.academyActive),
          }
        : null,
    });
  });

  // GET /api/v1/lms/lessons?category=<course slug> — flat lesson list w/ progress
  fastify.get("/api/v1/lms/lessons", async (request, reply) => {
    const { member } = request as FastifyRequest & MemberRequest;
    const query = request.query as { category?: string };
    const { ordered } = await loadCurriculum();
    const completed = await loadCompletedLessonIds(member.userId);

    const rows = query.category
      ? ordered.filter(o => o.course.slug === query.category)
      : ordered;

    const blocks = rows.length
      ? await db.query.lessonBlocks.findMany({
          where: and(
            inArray(schema.lessonBlocks.lessonId, rows.map(r => r.lesson.id)),
            eq(schema.lessonBlocks.blockType, "micro_concept")
          ),
        })
      : [];
    const summaryByLesson = new Map(
      blocks.map(b => [b.lessonId, String((b.contentJson as any)?.data?.key_rule_callout ?? "")])
    );

    return reply.send({
      lessons: rows.map(o => ({
        id: o.lesson.id,
        slug: lessonKey(o.lesson),
        title: o.lesson.title,
        estimated_minutes: o.lesson.estimatedMinutes,
        xp_reward: o.lesson.xpReward,
        is_premium: o.lesson.isPremium,
        order_index: o.lesson.orderIndex,
        locked: isLocked(o.lesson.isPremium, member.academyActive),
        category_slug: o.course.slug,
        category_name: o.course.title,
        module_title: o.module.title,
        summary: isLocked(o.lesson.isPremium, member.academyActive)
          ? null
          : (summaryByLesson.get(o.lesson.id) ?? null),
        completed: completed.has(o.lesson.id),
      })),
    });
  });

  // GET /api/v1/lms/lessons/:key — full lesson: blocks, progress, prev/next
  fastify.get("/api/v1/lms/lessons/:key", async (request, reply) => {
    const { member } = request as FastifyRequest & MemberRequest;
    const { key } = request.params as { key: string };
    const { ordered } = await loadCurriculum();

    const position = ordered.findIndex(
      o => lessonKey(o.lesson) === key || o.lesson.id === key
    );
    if (position === -1) {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Lesson not found." } });
    }

    const entry = ordered[position];
    const completed = await loadCompletedLessonIds(member.userId);
    const locked = isLocked(entry.lesson.isPremium, member.academyActive);

    const blocks = await db.query.lessonBlocks.findMany({
      where: eq(schema.lessonBlocks.lessonId, entry.lesson.id),
      orderBy: [asc(schema.lessonBlocks.orderIndex)],
    });

    return reply.send({
      lesson: {
        id: entry.lesson.id,
        slug: lessonKey(entry.lesson),
        title: entry.lesson.title,
        estimated_minutes: entry.lesson.estimatedMinutes,
        xp_reward: entry.lesson.xpReward,
        is_premium: entry.lesson.isPremium,
        locked,
        completed: completed.has(entry.lesson.id),
        category_slug: entry.course.slug,
        category_name: entry.course.title,
        module_title: entry.module.title,
        position: position + 1,
        total_lessons: ordered.length,
        prev: position > 0 ? lessonRef(ordered[position - 1].lesson) : null,
        next: position < ordered.length - 1 ? lessonRef(ordered[position + 1].lesson) : null,
      },
      blocks: blocks.map(b => {
        const envelope = b.contentJson as { block_type?: string; data?: unknown } | null;
        return {
          block_type: b.blockType,
          order_index: b.orderIndex,
          locked,
          data: locked ? null : (envelope?.data ?? b.contentJson),
          preview: locked ? lockedPreview(b.contentJson) : null,
        };
      }),
    });
  });

  // POST /api/v1/lms/lessons/:key/complete — mark done, award XP once
  fastify.post("/api/v1/lms/lessons/:key/complete", async (request, reply) => {
    const { member } = request as FastifyRequest & MemberRequest;
    const { key } = request.params as { key: string };
    const { ordered } = await loadCurriculum();

    const entry = ordered.find(o => lessonKey(o.lesson) === key || o.lesson.id === key);
    if (!entry) {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Lesson not found." } });
    }
    if (isLocked(entry.lesson.isPremium, member.academyActive)) {
      return reply.status(403).send({
        error: { code: "FORBIDDEN", message: "This lesson is part of the paid Academy curriculum." },
      });
    }

    const existing = await db.query.userLessonProgress.findFirst({
      where: and(
        eq(schema.userLessonProgress.userId, member.userId),
        eq(schema.userLessonProgress.lessonId, entry.lesson.id)
      ),
    });
    const alreadyDone = existing?.status === "COMPLETED";
    const now = new Date();

    if (existing) {
      await db.update(schema.userLessonProgress)
        .set({ status: "COMPLETED", completedAt: existing.completedAt ?? now, syncedAt: now })
        .where(eq(schema.userLessonProgress.id, existing.id));
    } else {
      await db.insert(schema.userLessonProgress).values({
        userId: member.userId,
        lessonId: entry.lesson.id,
        status: "COMPLETED",
        completedAt: now,
        syncedAt: now,
      });
    }

    let xpAwarded = 0;
    if (!alreadyDone) {
      xpAwarded = entry.lesson.xpReward;
      await db.insert(schema.userGamification)
        .values({ userId: member.userId, totalXp: xpAwarded })
        .onConflictDoUpdate({
          target: schema.userGamification.userId,
          set: { totalXp: sql`total_xp + ${xpAwarded}`, lastActivityDate: now.toISOString().slice(0, 10) },
        });
    }

    const completed = await loadCompletedLessonIds(member.userId);
    return reply.send({
      lesson_id: entry.lesson.id,
      already_completed: alreadyDone,
      xp_awarded: xpAwarded,
      progress: {
        total_lessons: ordered.length,
        completed: completed.size,
        percent: ordered.length > 0 ? Math.round((completed.size / ordered.length) * 1000) / 10 : 0,
      },
    });
  });
}
