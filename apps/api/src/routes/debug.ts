import { FastifyInstance } from "fastify";
import { db, schema } from "../db/index.js";
import { eq, asc, inArray } from "drizzle-orm";

// Temporary debug endpoint to extract all courses
// REMOVE AFTER USE
console.log("[DEBUG] debug.ts loaded, registering debug routes");

export async function debugRoutes(fastify: FastifyInstance) {
  console.log("[DEBUG] Registering /api/v1/debug/courses-dump");
  fastify.get("/api/v1/debug/courses-dump", async (_request, reply) => {
    console.log("[DEBUG] /api/v1/debug/courses-dump called");
    const courses = await db.query.courses.findMany({
      orderBy: [asc(schema.courses.orderIndex)],
    });

    const result = [];

    for (const course of courses) {
      const modules = await db.query.modules.findMany({
        where: eq(schema.modules.courseId, course.id),
        orderBy: [asc(schema.modules.orderIndex)],
      });

      const moduleIds = modules.map(m => m.id);

      const lessons = moduleIds.length > 0
        ? await db.query.lessons.findMany({
            where: inArray(schema.lessons.moduleId, moduleIds),
            orderBy: [asc(schema.lessons.orderIndex)],
          })
        : [];

      const lessonIds = lessons.map(l => l.id);

      const blocks = lessonIds.length > 0
        ? await db.query.lessonBlocks.findMany({
            where: inArray(schema.lessonBlocks.lessonId, lessonIds),
            orderBy: [asc(schema.lessonBlocks.orderIndex)],
          })
        : [];

      result.push({
        course: {
          ...course,
          publishedAt: course.publishedAt?.toISOString() ?? null,
          createdAt: course.createdAt?.toISOString() ?? null,
        },
        modules: modules.map(m => ({
          ...m,
          checkpointConfigJson: m.checkpointConfigJson,
          createdAt: m.createdAt?.toISOString() ?? null,
        })),
        lessons: lessons.map(l => ({
          ...l,
          createdAt: l.createdAt?.toISOString() ?? null,
          updatedAt: l.updatedAt?.toISOString() ?? null,
        })),
        blocks: blocks.map(b => ({
          ...b,
          updatedAt: b.updatedAt?.toISOString() ?? null,
        })),
      });
    }

    return reply.send({ courses: result });
  });

  console.log("[DEBUG] Registering /api/v1/debug/courses-index");
  // Also provide index
  fastify.get("/api/v1/debug/courses-index", async (_request, reply) => {
    console.log("[DEBUG] /api/v1/debug/courses-index called");
    const courses = await db.query.courses.findMany({
      orderBy: [asc(schema.courses.orderIndex)],
    });

    const index = courses.map(c => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      requiredTier: c.requiredTier,
      difficulty: c.difficulty,
      status: c.status,
      version: c.version,
      orderIndex: c.orderIndex,
    }));

    return reply.send({ courses: index });
  });
}