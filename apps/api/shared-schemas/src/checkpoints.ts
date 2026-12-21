import { z } from "zod";

export const CheckpointConfigSchema = z.object({
  passing_score_percent: z.number().min(50).max(100).default(80),
  max_retries_before_cooldown: z.number().default(3),
  cooldown_minutes: z.number().default(15),
  boss_challenge_mode: z.boolean().default(false),
  boss_virtual_balance_usd: z.number().default(100),
  max_allowed_daily_drawdown_percent: z.number().default(5.0),
  unlocks_desk_rank: z.enum([
    "APPRENTICE",
    "CHART_SCOUT",
    "RISK_GUARD",
    "AEGIS_CERTIFIED",
    "DESK_PRO"
  ]).optional(),
  ecosystem_perk_unlocked: z.string().optional()
});
export type CheckpointConfig = z.infer<typeof CheckpointConfigSchema>;

export const DeskRankEnum = z.enum([
  "APPRENTICE",
  "CHART_SCOUT",
  "RISK_GUARD",
  "AEGIS_CERTIFIED",
  "DESK_PRO"
]);
export type DeskRank = z.infer<typeof DeskRankEnum>;
