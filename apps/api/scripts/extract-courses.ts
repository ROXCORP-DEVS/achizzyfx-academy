#!/usr/bin/env tsx
/**
 * Extract all courses from Academy database and save to testcourses/
 * Run: npx tsx scripts/extract-courses.ts
 */

import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
// Railway injects DATABASE_URL as env var, no need for dotenv

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema.js";
import { eq, asc, inArray } from "drizzle-orm";
import { writeFileSync } from "fs";

const PROJECT_ROOT = join(__dirname, "..", "..");
const OUTPUT_DIR = join(PROJECT_ROOT, "testcourses");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("❌ DATABASE_URL not set");
  process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function extractCourses() {
  console.log("📚 Extracting courses from database...");

  // Get all courses
  const courses = await db.query.courses.findMany({
    orderBy: [asc(schema.courses.orderIndex)],
  });

  console.log(`Found ${courses.length} courses`);

  for (const course of courses) {
    console.log(`\n  Processing: ${course.title} (${course.slug})`);

    // Get modules
    const modules = await db.query.modules.findMany({
      where: eq(schema.modules.courseId, course.id),
      orderBy: [asc(schema.modules.orderIndex)],
    });

    const moduleIds = modules.map(m => m.id);

    // Get lessons
    const lessons = moduleIds.length > 0
      ? await db.query.lessons.findMany({
          where: inArray(schema.lessons.moduleId, moduleIds),
          orderBy: [asc(schema.lessons.orderIndex)],
        })
      : [];

    const lessonIds = lessons.map(l => l.id);

    // Get blocks
    const blocks = lessonIds.length > 0
      ? await db.query.lessonBlocks.findMany({
          where: inArray(schema.lessonBlocks.lessonId, lessonIds),
          orderBy: [asc(schema.lessonBlocks.orderIndex)],
        })
      : [];

    // Build course structure
    const courseData = {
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
    };

    // Save to file
    const filePath = join(OUTPUT_DIR, `${course.slug}.json`);
    writeFileSync(filePath, JSON.stringify(courseData, null, 2));
    console.log(`  ✅ Saved to testcourses/${course.slug}.json`);
  }

  // Also save a summary index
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
  writeFileSync(join(OUTPUT_DIR, "index.json"), JSON.stringify(index, null, 2));
  console.log("\n✅ Saved testcourses/index.json");

  await client.end();
}

extractCourses().catch(console.error);