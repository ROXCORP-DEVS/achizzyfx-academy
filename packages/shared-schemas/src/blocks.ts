import { z } from "zod";

// Block 1: Micro Concept
export const MicroConceptBlockSchema = z.object({
  eyebrow: z.string().min(1),
  headline: z.string().min(1),
  body_markdown: z.string().min(1),
  diagram_url: z.string().nullable().optional(),
  key_rule_callout: z.string().nullable().optional()
});
export type MicroConceptBlock = z.infer<typeof MicroConceptBlockSchema>;

// Block 2: Setup Swipe (Aegis Filter Drill)
export const SetupSwipeBlockSchema = z.object({
  pair: z.string().min(1),
  timeframes: z.array(z.string()),
  chart_image_url: z.string().url().or(z.string().startsWith("data:")).or(z.string().startsWith("/")),
  context_bullets: z.array(z.string()),
  correct_action: z.enum(["BUY", "SELL", "SKIP_TRAP"]),
  trap_bonus_xp: z.number().default(30),
  explanation: z.string().min(1)
});
export type SetupSwipeBlock = z.infer<typeof SetupSwipeBlockSchema>;

// Block 3: Slider Risk Lab
export const SliderRiskLabBlockSchema = z.object({
  account_balance_usd: z.number().positive(),
  ngn_rate_hint: z.number().default(1600),
  pair: z.string().min(1),
  stop_loss_pips: z.number().positive(),
  max_safe_risk_percent: z.number().default(2.0),
  min_lot: z.number().default(0.01),
  max_lot: z.number().default(0.50),
  step_lot: z.number().default(0.01),
  pip_value_per_standard_lot: z.number().default(10.0),
  prompt: z.string().min(1),
  blowup_simulation_message: z.string().min(1)
});
export type SliderRiskLabBlock = z.infer<typeof SliderRiskLabBlockSchema>;

// Block 4: Candle Replay (OHLC Mini-Backtester)
export const OhlcCandleSchema = z.object({
  t: z.number(), // timestamp in seconds
  o: z.number(), // open
  h: z.number(), // high
  l: z.number(), // low
  c: z.number()  // close
});
export type OhlcCandle = z.infer<typeof OhlcCandleSchema>;

export const AegisReferenceZoneSchema = z.object({
  entry: z.number(),
  sl: z.number(),
  tp: z.number()
});
export type AegisReferenceZone = z.infer<typeof AegisReferenceZoneSchema>;

export const CandleReplayBlockSchema = z.object({
  pair: z.string().min(1),
  timeframe: z.string().default("M15"),
  initial_visible_count: z.number().default(40),
  candles: z.array(OhlcCandleSchema).min(10),
  allowed_actions: z.array(z.enum(["BUY", "SELL", "SKIP"])).default(["BUY", "SELL", "SKIP"]),
  require_sl_tp_placement: z.boolean().default(true),
  min_rr_ratio: z.number().default(1.5),
  aegis_reference_zone: AegisReferenceZoneSchema,
  debrief: z.string().min(1)
});
export type CandleReplayBlock = z.infer<typeof CandleReplayBlockSchema>;

// Block 5: News Shock Drill
export const NewsShockBlockSchema = z.object({
  headline: z.string().min(1),
  timer_seconds: z.number().default(15),
  target_asset: z.string().default("XAU/USD"),
  options: z.array(z.string()).min(2),
  correct_option: z.string().min(1),
  explanation: z.string().min(1)
});
export type NewsShockBlock = z.infer<typeof NewsShockBlockSchema>;

// Block 6: Checkpoint Quiz
export const QuizOptionSchema = z.object({
  id: z.string(),
  text: z.string().min(1)
});

export const CheckpointQuizBlockSchema = z.object({
  question_markdown: z.string().min(1),
  chart_image_url: z.string().nullable().optional(),
  options: z.array(QuizOptionSchema).min(2),
  correct_option_id: z.string(),
  weight_points: z.number().default(10),
  explanation: z.string().min(1)
});
export type CheckpointQuizBlock = z.infer<typeof CheckpointQuizBlockSchema>;

// Block 7: Micro Video
export const VideoTimestampSchema = z.object({
  sec: z.number(),
  label: z.string()
});

export const MicroVideoBlockSchema = z.object({
  cloudflare_video_uid: z.string().min(1),
  title: z.string().min(1),
  duration_seconds: z.number().positive(),
  key_timestamps: z.array(VideoTimestampSchema).default([]),
  text_summary_fallback: z.string().min(1)
});
export type MicroVideoBlock = z.infer<typeof MicroVideoBlockSchema>;

// Discriminated Union for All 7 Block Types
export const BlockTypeEnum = z.enum([
  "micro_concept",
  "setup_swipe",
  "slider_risk_lab",
  "candle_replay",
  "news_shock",
  "checkpoint_quiz",
  "micro_video"
]);
export type BlockType = z.infer<typeof BlockTypeEnum>;

export const LessonBlockContentSchema = z.discriminatedUnion("block_type", [
  z.object({ block_type: z.literal("micro_concept"), data: MicroConceptBlockSchema }),
  z.object({ block_type: z.literal("setup_swipe"), data: SetupSwipeBlockSchema }),
  z.object({ block_type: z.literal("slider_risk_lab"), data: SliderRiskLabBlockSchema }),
  z.object({ block_type: z.literal("candle_replay"), data: CandleReplayBlockSchema }),
  z.object({ block_type: z.literal("news_shock"), data: NewsShockBlockSchema }),
  z.object({ block_type: z.literal("checkpoint_quiz"), data: CheckpointQuizBlockSchema }),
  z.object({ block_type: z.literal("micro_video"), data: MicroVideoBlockSchema })
]);
export type LessonBlockContent = z.infer<typeof LessonBlockContentSchema>;
