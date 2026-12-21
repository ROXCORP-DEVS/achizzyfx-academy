import { db, client, schema } from "./index.js";

async function seed() {
  console.log("Seeding AchizzyFX Academy Database...");

  // 1. Seed Demo Admin & Student Users
  const [adminUser] = await db.insert(schema.users).values({
    email: "desk.admin@achizzyfx.com",
    fullName: "Achizzy Desk Admin",
    role: "ADMIN",
    tier: "ELITE_DESK",
    ibVerified: true,
    ib30dLots: "125.5",
    riskDisclaimerAcceptedAt: new Date()
  }).onConflictDoNothing().returning();

  const [studentUser] = await db.insert(schema.users).values({
    email: "ibrahim.musa@achizzyfx.com",
    phone: "+2348012345678",
    fullName: "Ibrahim Musa",
    role: "STUDENT",
    tier: "FREE_FOUNDATION",
    ibVerified: false,
    ib30dLots: "0.0",
    riskDisclaimerAcceptedAt: new Date()
  }).onConflictDoNothing().returning();

  if (studentUser) {
    await db.insert(schema.userGamification).values({
      userId: studentUser.id,
      totalXp: 350,
      currentStreakDays: 5,
      longestStreakDays: 12,
      disciplineScore: "94.5",
      deskRank: "CHART_SCOUT"
    }).onConflictDoNothing();
  }

  // 2. Seed Course 1: Small-Account Survival & Aegis Discipline
  const [course1] = await db.insert(schema.courses).values({
    slug: "small-account-survival",
    title: "Small-Account Survival & Aegis Discipline",
    subtitle: "Master $20–$200 account preservation, lot math, and liquidity trap elimination.",
    description: "Designed specifically for Nigerian retail traders navigating ₦30k–₦300k small accounts. Learn exact position sizing on Gold (XAU/USD) and FX majors before risking live capital.",
    thumbnailUrl: "https://achizzyfx.com/assets/course-small-account.jpg",
    requiredTier: "FREE_FOUNDATION",
    difficulty: "BEGINNER",
    orderIndex: 1,
    status: "PUBLISHED",
    version: 1,
    publishedAt: new Date()
  }).onConflictDoNothing().returning();

  if (!course1) {
    console.log("Course 1 already exists. Seed completed.");
    await client.end();
    return;
  }

  // 3. Seed Modules for Course 1
  const [module1] = await db.insert(schema.modules).values({
    courseId: course1.id,
    title: "Module 1: Institutional Lot Sizing & Account Preservation",
    description: "Understand 0.01 micro lots vs. 1.00 standard lots across FX majors, Gold, and NAS100.",
    orderIndex: 1,
    hasCheckpoint: false
  }).returning();

  const [module2] = await db.insert(schema.modules).values({
    courseId: course1.id,
    title: "Module 2: High-Impact Macro Shock Protection",
    description: "Protect your capital during US CPI, NFP, and Central Bank interest rate spikes.",
    orderIndex: 2,
    hasCheckpoint: false
  }).returning();

  const [module3] = await db.insert(schema.modules).values({
    courseId: course1.id,
    title: "Module 3: Checkpoint 1 — Boss Challenge Gate",
    description: "Pass the 80% accuracy threshold to earn RISK_GUARD Desk Rank & unlock Aegis Bot trial calls.",
    orderIndex: 3,
    hasCheckpoint: true,
    checkpointConfigJson: {
      passing_score_percent: 80,
      max_retries_before_cooldown: 3,
      cooldown_minutes: 15,
      boss_challenge_mode: true,
      boss_virtual_balance_usd: 100,
      max_allowed_daily_drawdown_percent: 5.0,
      unlocks_desk_rank: "RISK_GUARD",
      ecosystem_perk_unlocked: "Free trial calls on Aegis Filter Bot Telegram channel"
    }
  }).returning();

  // 4. Seed Lessons & Blocks
  // Lesson 1.1: Why 0.10 Lots on Gold Kills a $50 Account
  const [lesson1_1] = await db.insert(schema.lessons).values({
    moduleId: module1.id,
    title: "Why 0.10 Lots on Gold Kills a $50 Account",
    estimatedMinutes: 12,
    xpReward: 50,
    orderIndex: 1,
    isCheckpoint: false,
    status: "PUBLISHED"
  }).returning();

  await db.insert(schema.lessonBlocks).values([
    {
      lessonId: lesson1_1.id,
      orderIndex: 0,
      blockType: "micro_concept",
      contentJson: {
        block_type: "micro_concept",
        data: {
          eyebrow: "SMALL ACCOUNT SURVIVAL",
          headline: "Why 0.10 Lots on Gold Kills a $50 Account",
          body_markdown: "Spot Gold (**XAU/USD**) is exceptionally volatile. One **$1.00 move in Gold price** equals **10 pips** ($10.00 per standard lot). Opening **0.10 lots** means you are exposed to **$1.00 per pip**. A standard 30-pip market fluctuation will wipe **$30 (60% of a $50 balance)** in seconds.",
          diagram_url: null,
          key_rule_callout: "Rule #1: On accounts under $100 (₦160k), strictly stick to 0.01 micro lots!"
        }
      }
    },
    {
      lessonId: lesson1_1.id,
      orderIndex: 1,
      blockType: "slider_risk_lab",
      contentJson: {
        block_type: "slider_risk_lab",
        data: {
          account_balance_usd: 50,
          ngn_rate_hint: 1600,
          pair: "XAU/USD",
          stop_loss_pips: 30,
          max_safe_risk_percent: 2.0,
          min_lot: 0.01,
          max_lot: 0.20,
          step_lot: 0.01,
          pip_value_per_standard_lot: 10,
          prompt: "Adjust your lot size slider to survive a 30-pip Gold stop loss within a 2.0% ($1.00) risk limit.",
          blowup_simulation_message: "At 0.10 lots, one 30-pip wick wipes $30.00 (60% of your total account balance)!"
        }
      }
    }
  ]);

  // Lesson 1.2: Aegis Liquidity Trap Identification
  const [lesson1_2] = await db.insert(schema.lessons).values({
    moduleId: module1.id,
    title: "Aegis Liquidity Trap Identification",
    estimatedMinutes: 15,
    xpReward: 60,
    orderIndex: 2,
    isCheckpoint: false,
    status: "PUBLISHED"
  }).returning();

  await db.insert(schema.lessonBlocks).values([
    {
      lessonId: lesson1_2.id,
      orderIndex: 0,
      blockType: "setup_swipe",
      contentJson: {
        block_type: "setup_swipe",
        data: {
          pair: "XAU/USD",
          timeframes: ["H4", "M15"],
          chart_image_url: "https://achizzyfx.com/assets/drills/gold-trap-01.jpg",
          context_bullets: [
            "H4 chart is in a strong bearish downtrend.",
            "M15 price is spiking rapidly into London session resistance ahead of CPI.",
            "Spread is widening from 1.5 pips to 4.8 pips."
          ],
          correct_action: "SKIP_TRAP",
          trap_bonus_xp: 30,
          explanation: "Pre-news liquidity expansion and counter-trend spiking into resistance is a classic trap. Disciplined traders stand aside and wait for post-release retests."
        }
      }
    }
  ]);

  // Lesson 2.1: Non-Farm Payrolls (NFP) Volatility Survival
  const [lesson2_1] = await db.insert(schema.lessons).values({
    moduleId: module2.id,
    title: "Non-Farm Payrolls (NFP) Volatility Survival",
    estimatedMinutes: 10,
    xpReward: 50,
    orderIndex: 1,
    isCheckpoint: false,
    status: "PUBLISHED"
  }).returning();

  await db.insert(schema.lessonBlocks).values([
    {
      lessonId: lesson2_1.id,
      orderIndex: 0,
      blockType: "news_shock",
      contentJson: {
        block_type: "news_shock",
        data: {
          headline: "US Non-Farm Payrolls (NFP) prints +265K vs +180K forecast. Unemployment drops to 3.8%.",
          timer_seconds: 15,
          target_asset: "XAU/USD",
          options: ["BULLISH_SPIKE", "BEARISH_DROP", "AVOID_VOLATILITY"],
          correct_option: "BEARISH_DROP",
          explanation: "Stronger US employment strengthens USD yields and pressures Gold lower. Avoid market orders during the first 5 minutes of release."
        }
      }
    }
  ]);

  // Lesson 2.2: Aegis Multi-Timeframe Gold Walkthrough
  const [lesson2_2] = await db.insert(schema.lessons).values({
    moduleId: module2.id,
    title: "Aegis Multi-Timeframe Gold Walkthrough",
    estimatedMinutes: 8,
    xpReward: 40,
    orderIndex: 2,
    isCheckpoint: false,
    status: "PUBLISHED"
  }).returning();

  await db.insert(schema.lessonBlocks).values([
    {
      lessonId: lesson2_2.id,
      orderIndex: 0,
      blockType: "micro_video",
      contentJson: {
        block_type: "micro_video",
        data: {
          cloudflare_video_uid: "a4f89d31e56b2c9a1d82e3f4",
          title: "Weekly Aegis Gold Execution Walkthrough",
          duration_seconds: 165,
          key_timestamps: [
            { sec: 15, label: "H4 Market Structure" },
            { sec: 95, label: "M15 Invalidation Placement" }
          ],
          text_summary_fallback: "Data-Saver Summary: 1) Identify H4 directional bias. 2) Wait for M15 liquidity sweep of session high/low. 3) Set SL 5 pips beyond sweep wick. 4) Target 1:3 R-multiple minimum."
        }
      }
    }
  ]);

  // Lesson 3.1: Checkpoint 1 Exam & Replay Drill
  const [lesson3_1] = await db.insert(schema.lessons).values({
    moduleId: module3.id,
    title: "Checkpoint 1 Exam & Replay Drill",
    estimatedMinutes: 20,
    xpReward: 150,
    orderIndex: 1,
    isCheckpoint: true,
    status: "PUBLISHED"
  }).returning();

  await db.insert(schema.lessonBlocks).values([
    {
      lessonId: lesson3_1.id,
      orderIndex: 0,
      blockType: "checkpoint_quiz",
      contentJson: {
        block_type: "checkpoint_quiz",
        data: {
          question_markdown: "Your $100 (₦160,000) account has a 5% ($5.00) daily drawdown limit. You incurred 2 consecutive losses of 2% ($2.00) each today. What is your disciplined next move?",
          chart_image_url: null,
          options: [
            { id: "a", text: "Open a 3% ($3.00) recovery trade on Gold to get back to breakeven" },
            { id: "b", text: "Stop trading for the day to protect your 5% daily drawdown rule" },
            { id: "c", text: "Double your lot size on EUR/USD" }
          ],
          correct_option_id: "b",
          weight_points: 10,
          explanation: "Stopping for the day after 2 losses preserves your capital and prevents emotional revenge trading. Tomorrow offers fresh A+ setups."
        }
      }
    },
    {
      lessonId: lesson3_1.id,
      orderIndex: 1,
      blockType: "candle_replay",
      contentJson: {
        block_type: "candle_replay",
        data: {
          pair: "XAU/USD",
          timeframe: "M15",
          initial_visible_count: 40,
          candles: [
            { t: 1734500000, o: 2640.5, h: 2643.2, l: 2639.1, c: 2642.8 },
            { t: 1734500900, o: 2642.8, h: 2645.0, l: 2641.5, c: 2644.2 },
            { t: 1734501800, o: 2644.2, h: 2646.8, l: 2643.0, c: 2645.9 },
            { t: 1734502700, o: 2645.9, h: 2648.1, l: 2645.0, c: 2647.5 },
            { t: 1734503600, o: 2647.5, h: 2649.0, l: 2644.2, c: 2644.8 },
            { t: 1734504500, o: 2644.8, h: 2645.5, l: 2641.0, c: 2641.8 },
            { t: 1734505400, o: 2641.8, h: 2643.0, l: 2638.5, c: 2639.2 },
            { t: 1734506300, o: 2639.2, h: 2642.0, l: 2639.0, c: 2641.5 },
            { t: 1734507200, o: 2641.5, h: 2644.8, l: 2641.2, c: 2644.0 },
            { t: 1734508100, o: 2644.0, h: 2648.5, l: 2643.8, c: 2647.8 }
          ],
          allowed_actions: ["BUY", "SELL", "SKIP"],
          require_sl_tp_placement: true,
          min_rr_ratio: 1.5,
          aegis_reference_zone: { entry: 2642.5, sl: 2637.0, tp: 2653.5 },
          debrief: "Placing SL below the M15 swing low (2637.0) avoided the liquidity sweep and captured the +2.0R expansion to 2653.5."
        }
      }
    }
  ]);

  console.log("Database seeded successfully with Course 1!");
  await client.end();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
