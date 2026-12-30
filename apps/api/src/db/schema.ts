import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  numeric,
  timestamp,
  jsonb,
  date,
  primaryKey,
  bigint
} from "drizzle-orm/pg-core";

// --- Domain A: Identity, Devices & Entitlements ---

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("STUDENT"), // 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'
  telegramChatId: varchar("telegram_chat_id", { length: 100 }),
  telegramUsername: varchar("telegram_username", { length: 100 }),
  telegramUserId: bigint("telegram_user_id", { mode: "number" }),
  passwordHash: text("password_hash"),
  emailVerifiedAt: timestamp("email_verified_at", { mode: "date", withTimezone: true }),
  telegramLinked: boolean("telegram_linked").notNull().default(false),
  telegramLinkedAt: timestamp("telegram_linked_at", { mode: "date", withTimezone: true }),
  exnessEmail: varchar("exness_email", { length: 255 }),
  exnessClientUid: varchar("exness_client_uid", { length: 100 }),
  ibVerified: boolean("ib_verified").notNull().default(false),
  ib30dLots: numeric("ib_30d_lots").notNull().default("0"),
  ibLastCheckedAt: timestamp("ib_last_checked_at", { mode: "date" }),
  tier: varchar("tier", { length: 30 }).notNull().default("FREE_FOUNDATION"), // 'FREE_FOUNDATION' | 'IB_PRO' | 'ELITE_DESK'
  riskDisclaimerAcceptedAt: timestamp("risk_disclaimer_accepted_at", { mode: "date" }),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow()
});

export const emailOtps = pgTable("email_otps", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  email: varchar("email", { length: 255 }).notNull(),
  codeHash: varchar("code_hash", { length: 255 }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  purpose: varchar("purpose", { length: 30 }).notNull(), // 'REGISTER' | 'RESET_PASSWORD' | 'VERIFY_EMAIL'
  expiresAt: timestamp("expires_at", { mode: "date", withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { mode: "date", withTimezone: true }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow()
});

export const userDevices = pgTable("user_devices", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  deviceFingerprint: varchar("device_fingerprint", { length: 255 }).notNull(),
  platform: varchar("platform", { length: 10 }).notNull(), // 'ANDROID' | 'IOS' | 'WEB'
  lastActiveAt: timestamp("last_active_at", { mode: "date" }).notNull().defaultNow(),
  isActive: boolean("is_active").notNull().default(true)
});

export const entitlementGrants = pgTable("entitlement_grants", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  source: varchar("source", { length: 30 }).notNull(), // 'EXNESS_IB' | 'FLUTTERWAVE' | 'MANUAL_ADMIN'
  tier: varchar("tier", { length: 30 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("ACTIVE"), // 'ACTIVE' | 'EXPIRED' | 'REVOKED'
  expiresAt: timestamp("expires_at", { mode: "date" }),
  externalRef: varchar("external_ref", { length: 255 })
});

// --- Domain B: Course Hierarchy & Versioning (CMS-Driven) ---

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle"),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  icon: varchar("icon", { length: 64 }),
  requiredTier: varchar("required_tier", { length: 30 }).notNull().default("FREE_FOUNDATION"),
  prerequisiteCourseId: uuid("prerequisite_course_id"),
  difficulty: varchar("difficulty", { length: 20 }).notNull().default("BEGINNER"), // 'BEGINNER' | 'INTERMEDIATE' | 'PRO'
  orderIndex: integer("order_index").notNull().default(0),
  status: varchar("status", { length: 20 }).notNull().default("DRAFT"), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  version: integer("version").notNull().default(1),
  publishedAt: timestamp("published_at", { mode: "date" })
});

export const modules = pgTable("modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull().default(0),
  hasCheckpoint: boolean("has_checkpoint").notNull().default(false),
  checkpointConfigJson: jsonb("checkpoint_config_json")
});

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: uuid("module_id").notNull().references(() => modules.id, { onDelete: "cascade" }),
  slug: varchar("slug", { length: 140 }),
  title: varchar("title", { length: 255 }).notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull().default(15),
  xpReward: integer("xp_reward").notNull().default(50),
  orderIndex: integer("order_index").notNull().default(0),
  isCheckpoint: boolean("is_checkpoint").notNull().default(false),
  isPremium: boolean("is_premium").notNull().default(false),
  status: varchar("status", { length: 20 }).notNull().default("PUBLISHED")
});

export const lessonBlocks = pgTable("lesson_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  orderIndex: integer("order_index").notNull().default(0),
  blockType: varchar("block_type", { length: 30 }).notNull(),
  contentJson: jsonb("content_json").notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow()
});

// --- Domain C: Checkpoints, Progress & Gamification ---

export const userLessonProgress = pgTable("user_lesson_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).notNull().default("LOCKED"), // 'LOCKED' | 'UNLOCKED' | 'IN_PROGRESS' | 'COMPLETED'
  lastBlockIndex: integer("last_block_index").notNull().default(0),
  scorePercent: numeric("score_percent").default("0"),
  disciplineBonusXp: integer("discipline_bonus_xp").notNull().default(0),
  completedAt: timestamp("completed_at", { mode: "date" }),
  syncedAt: timestamp("synced_at", { mode: "date" }).notNull().defaultNow()
});

export const checkpointAttempts = pgTable("checkpoint_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  moduleId: uuid("module_id").notNull().references(() => modules.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  attemptNumber: integer("attempt_number").notNull().default(1),
  scorePercent: numeric("score_percent").notNull(),
  passed: boolean("passed").notNull(),
  disciplineMetricsJson: jsonb("discipline_metrics_json"),
  answersJson: jsonb("answers_json"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow()
});

export const userGamification = pgTable("user_gamification", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  totalXp: integer("total_xp").notNull().default(0),
  currentStreakDays: integer("current_streak_days").notNull().default(0),
  longestStreakDays: integer("longest_streak_days").notNull().default(0),
  lastActivityDate: date("last_activity_date"),
  disciplineScore: numeric("discipline_score").notNull().default("100"),
  deskRank: varchar("desk_rank", { length: 30 }).notNull().default("APPRENTICE"), // 'APPRENTICE' | 'CHART_SCOUT' | 'RISK_GUARD' | 'AEGIS_CERTIFIED' | 'DESK_PRO'
  squadId: uuid("squad_id")
});

export const tradeJournalEntries = pgTable("trade_journal_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  pair: varchar("pair", { length: 20 }).notNull(),
  direction: varchar("direction", { length: 10 }).notNull(), // 'BUY' | 'SELL'
  riskPercent: numeric("risk_percent").notNull(),
  followedPlan: boolean("followed_plan").notNull().default(true),
  emotionTag: varchar("emotion_tag", { length: 30 }).notNull().default("Calm"),
  rMultiple: numeric("r_multiple").notNull().default("0"),
  notes: text("notes"),
  screenshotUrl: text("screenshot_url"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow()
});
