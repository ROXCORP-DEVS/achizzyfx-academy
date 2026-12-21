import { z } from "zod";

export const LessonProgressSyncOpSchema = z.object({
  idempotency_key: z.string().uuid(),
  lesson_id: z.string().uuid(),
  status: z.enum(["IN_PROGRESS", "COMPLETED"]),
  last_block_index: z.number().nonnegative(),
  score_percent: z.number().min(0).max(100).default(100),
  discipline_bonus_xp: z.number().nonnegative().default(0),
  completed_at: z.string().datetime().optional()
});
export type LessonProgressSyncOp = z.infer<typeof LessonProgressSyncOpSchema>;

export const CheckpointAttemptSyncOpSchema = z.object({
  idempotency_key: z.string().uuid(),
  module_id: z.string().uuid(),
  lesson_id: z.string().uuid(),
  attempt_number: z.number().positive(),
  score_percent: z.number().min(0).max(100),
  passed: z.boolean(),
  discipline_metrics_json: z.object({
    max_drawdown_hit_percent: z.number(),
    risk_rule_violations: z.number(),
    traps_skipped: z.number()
  }),
  answers_json: z.record(z.any()),
  created_at: z.string().datetime()
});
export type CheckpointAttemptSyncOp = z.infer<typeof CheckpointAttemptSyncOpSchema>;

export const TradeJournalEntrySyncOpSchema = z.object({
  idempotency_key: z.string().uuid(),
  pair: z.string().min(1),
  direction: z.enum(["BUY", "SELL"]),
  risk_percent: z.number().positive(),
  followed_plan: z.boolean(),
  emotion_tag: z.enum(["Calm", "FOMO", "Revenge", "Hesitant"]),
  r_multiple: z.number(),
  notes: z.string().optional(),
  screenshot_url: z.string().url().optional(),
  created_at: z.string().datetime()
});
export type TradeJournalEntrySyncOp = z.infer<typeof TradeJournalEntrySyncOpSchema>;

export const BatchSyncRequestSchema = z.object({
  progress_ops: z.array(LessonProgressSyncOpSchema).default([]),
  checkpoint_ops: z.array(CheckpointAttemptSyncOpSchema).default([]),
  journal_ops: z.array(TradeJournalEntrySyncOpSchema).default([])
});
export type BatchSyncRequest = z.infer<typeof BatchSyncRequestSchema>;

export const BatchSyncResponseSchema = z.object({
  processed_progress_keys: z.array(z.string().uuid()),
  processed_checkpoint_keys: z.array(z.string().uuid()),
  processed_journal_keys: z.array(z.string().uuid()),
  server_timestamp: z.string().datetime()
});
export type BatchSyncResponse = z.infer<typeof BatchSyncResponseSchema>;
