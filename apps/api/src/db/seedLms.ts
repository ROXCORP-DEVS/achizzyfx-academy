import { and, eq } from "drizzle-orm";
import { db, schema } from "./index.js";
import { LMS_CATEGORIES, LMS_LESSONS } from "./lmsContent.js";

/**
 * Ports the Forex Academy curriculum (originally seeded on the main site) into this
 * service's course hierarchy: category -> course, one module per course holding its
 * lessons, and each lesson body as a `micro_concept` block.
 *
 * Bootstrap only: rows are created when absent and never overwritten, so anything an
 * editor changes in the CMS survives the next boot.
 */
export async function ensureLmsContent(): Promise<{
  courses: number;
  lessons: number;
  blocks: number;
}> {
  const stats = { courses: 0, lessons: 0, blocks: 0 };

  for (const category of LMS_CATEGORIES) {
    let course = await db.query.courses.findFirst({ where: eq(schema.courses.slug, category.slug) });

    if (!course) {
      const [created] = await db.insert(schema.courses).values({
        slug: category.slug,
        title: category.name,
        subtitle: category.description,
        description: category.description,
        icon: category.icon,
        requiredTier: "FREE_FOUNDATION",
        difficulty: "BEGINNER",
        orderIndex: category.orderIndex,
        status: "PUBLISHED",
        version: 1,
        publishedAt: new Date(),
      }).returning();
      course = created;
      stats.courses += 1;
    }

    const moduleName = `${category.name} — Core Lessons`;
    let module = await db.query.modules.findFirst({
      where: and(eq(schema.modules.courseId, course.id), eq(schema.modules.title, moduleName)),
    });

    if (!module) {
      const [created] = await db.insert(schema.modules).values({
        courseId: course.id,
        title: moduleName,
        description: category.description,
        orderIndex: 1,
        hasCheckpoint: false,
      }).returning();
      module = created;
    }

    for (const seed of LMS_LESSONS.filter(l => l.categorySlug === category.slug)) {
      let lesson = await db.query.lessons.findFirst({ where: eq(schema.lessons.slug, seed.slug) });

      if (!lesson) {
        const [created] = await db.insert(schema.lessons).values({
          moduleId: module.id,
          slug: seed.slug,
          title: seed.title,
          estimatedMinutes: seed.estimatedMinutes,
          xpReward: seed.isPremium ? 80 : 50,
          orderIndex: seed.orderIndex,
          isCheckpoint: false,
          isPremium: seed.isPremium,
          status: "PUBLISHED",
        }).returning();
        lesson = created;
        stats.lessons += 1;
      }

      const existingBlock = await db.query.lessonBlocks.findFirst({
        where: and(eq(schema.lessonBlocks.lessonId, lesson.id), eq(schema.lessonBlocks.blockType, "micro_concept")),
      });

      if (!existingBlock) {
        await db.insert(schema.lessonBlocks).values({
          lessonId: lesson.id,
          orderIndex: 0,
          blockType: "micro_concept",
          contentJson: {
            block_type: "micro_concept",
            data: {
              eyebrow: category.name,
              headline: seed.title,
              body_markdown: seed.bodyMarkdown,
              key_rule_callout: seed.description,
            },
          },
        });
        stats.blocks += 1;
      }
    }
  }

  return stats;
}
