package com.example.data.seed

import com.example.data.model.AcademyLesson
import com.example.data.model.LessonChapter
import com.example.data.model.OhlcCandle
import com.example.data.model.PhaseDefinition
import com.example.data.model.QuizQuestion
import com.example.data.model.StudentMonitorRow
import com.example.data.model.TickerQuote
import com.example.data.model.TradeEntry
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.round
import kotlin.math.sin

object AcademySeedData {

    val marketTicker = listOf(
        TickerQuote("XAU/USD", "2,642.50", "+0.64%", true),
        TickerQuote("EUR/USD", "1.0842", "+0.14%", true),
        TickerQuote("GBP/USD", "1.2715", "-0.08%", false),
        TickerQuote("USD/JPY", "151.42", "+0.21%", true),
        TickerQuote("NAS100", "21,420", "+0.48%", true),
        TickerQuote("US30", "43,915", "+0.12%", true)
    )

    val phaseDefinitions = listOf(
        PhaseDefinition(
            phaseNumber = 1,
            title = "Phase 1: Foundation & Market Mechanics",
            subtitle = "Currency pairs, pip/lot math, spread & margin mechanics, session overlaps, and MT5 execution.",
            gateTitle = "80%+ Foundation Quiz + Demo Verification",
            gateRequirement = "Score 80%+ on the Phase 1 Competency Quiz and submit a verified read-only Demo Reference.",
            requiredArtifacts = 1,
            certificatePrefix = "ACH-P1"
        ),
        PhaseDefinition(
            phaseNumber = 2,
            title = "Phase 2: Market Structure & Macro Catalysts",
            subtitle = "Multi-timeframe structure, liquidity sweeps, supply & demand, and CPI/NFP/Central Bank flows.",
            gateTitle = "20 Marked-Up Historical Charts Approved",
            gateRequirement = "Submit annotated HTF-to-LTF markups across EUR/USD, GBP/USD, and XAU/USD for mentor grading.",
            requiredArtifacts = 20,
            certificatePrefix = "ACH-P2"
        ),
        PhaseDefinition(
            phaseNumber = 3,
            title = "Phase 3: System, Risk & Execution Engine",
            subtitle = "Rules-based playbook, 0.5%–1.0% position sizing, daily drawdown circuit breakers, and backtesting.",
            gateTitle = "50 Backtested + 30 Forward-Tested Trades",
            gateRequirement = "Log 80 rule-compliant sample trades in the Trade Journal with <= 4.0% max drawdown.",
            requiredArtifacts = 80,
            certificatePrefix = "ACH-P3"
        ),
        PhaseDefinition(
            phaseNumber = 4,
            title = "Phase 4: Psychology, Scaling & Live Markets",
            subtitle = "Tilt/FOMO elimination, prop-firm vs. personal capital compounding, and weekly execution audits.",
            gateTitle = "4 Consecutive Weeks of Audited Execution",
            gateRequirement = "Complete 4 consecutive weeks with >= 90% playbook adherence and zero daily loss breaches.",
            requiredArtifacts = 4,
            certificatePrefix = "ACH-P4"
        )
    )

    val coreLessons = listOf(
        AcademyLesson(
            id = "p1-l1",
            phaseNumber = 1,
            moduleTitle = "Module 1.1 · Institutional Foundations",
            title = "Pips, Pipettes, Spreads & Contract Specs",
            durationMinutes = 18,
            chapters = listOf(
                LessonChapter("00:00", "Base vs. Quote Currency Pricing"),
                LessonChapter("05:15", "Standard, Mini & Micro Lot Math"),
                LessonChapter("11:40", "XAU/USD & NAS100 Tick Mechanics")
            ),
            summary = "Every sustainable edge starts with exact position sizing. Understand how 0.01 micro lots versus 1.00 standard lots translate to dollar-per-pip exposure across FX majors, Gold (XAU/USD), and NAS100.",
            checklist = listOf(
                "Identify 4th-decimal pip vs. 5th-decimal pipette on EUR/USD & GBP/USD",
                "Calculate JPY cross pip value at the 2nd decimal place",
                "Check raw spread + commission before London open execution"
            ),
            quiz = listOf(
                QuizQuestion(
                    id = "q1-1",
                    multiSelect = false,
                    prompt = "You open 0.25 standard lots on EUR/USD with a 20-pip stop loss. Ignoring spread, what is your capital at risk?",
                    options = listOf("$25.00", "$50.00", "$125.00", "$250.00"),
                    correctIndices = setOf(1),
                    explanation = "0.25 standard lots equals $2.50 per pip. $2.50 × 20 pips = $50.00 at risk."
                ),
                QuizQuestion(
                    id = "q1-2",
                    multiSelect = true,
                    prompt = "Select ALL accurate statements about FX liquidity sessions:",
                    options = listOf(
                        "London–New York overlap (13:00–16:00 UTC) typically carries the deepest liquidity.",
                        "Spreads widen significantly during the 22:00 UTC daily rollover.",
                        "Higher leverage eliminates stop-loss slippage during NFP releases."
                    ),
                    correctIndices = setOf(0, 1),
                    explanation = "London/NY overlap concentrates institutional volume, while daily rollover has thin liquidity. Leverage never prevents news slippage."
                )
            )
        ),
        AcademyLesson(
            id = "p1-l2",
            phaseNumber = 1,
            moduleTitle = "Module 1.2 · Leverage & Execution",
            title = "Margin Requirements, Leverage Traps & Order Types",
            durationMinutes = 22,
            chapters = listOf(
                LessonChapter("00:00", "Effective Leverage vs. Broker Max Leverage"),
                LessonChapter("08:20", "Market, Limit, Stop & Hard SL Placement"),
                LessonChapter("15:10", "Demo Account Verification Walkthrough")
            ),
            summary = "High account leverage is strictly a margin efficiency tool—not permission to oversize. Keep effective risk capped at 0.5%–1.0% per setup regardless of broker leverage.",
            checklist = listOf(
                "Never enter a market order without a hard Stop Loss defined in pips",
                "Verify free margin stays comfortably above 1,000% on open setups",
                "Record Demo Reference ID before starting Phase 2 drills"
            )
        ),
        AcademyLesson(
            id = "p2-l1",
            phaseNumber = 2,
            moduleTitle = "Module 2.1 · Price Delivery",
            title = "Multi-Timeframe Structure & Liquidity Sweeps",
            durationMinutes = 29,
            chapters = listOf(
                LessonChapter("00:00", "Daily / 4H Narrative vs. 15M Execution"),
                LessonChapter("10:30", "Swing High/Low vs. Internal Inducement"),
                LessonChapter("21:05", "XAU/USD London Open Stop-Hunt Case Study")
            ),
            summary = "Institutional order flow delivers from internal liquidity to external liquidity. Align Daily/4H bias before dropping to 15-minute execution zones so you never chase extended candles.",
            checklist = listOf(
                "Mark Prior Daily High (PDH) and Prior Daily Low (PDL)",
                "Wait for a clean 15M displacement close before confirming CHoCH",
                "Write exact invalidation price prior to calculating lot size"
            ),
            quiz = listOf(
                QuizQuestion(
                    id = "q2-1",
                    multiSelect = false,
                    prompt = "XAU/USD sweeps Asian session lows during London Open, then closes strongly above a 15M bearish swing high. What is the disciplined next step?",
                    chartHint = "Scenario: Bullish liquidity sweep + 15M displacement at 4H demand.",
                    options = listOf(
                        "Buy immediately at market with no stop loss",
                        "Wait for a controlled pullback into 15M demand/FVG with SL below the sweep low",
                        "Short against the displacement candle"
                    ),
                    correctIndices = setOf(1),
                    explanation = "Wait for price to retrace to a discounted value zone with clear structural invalidation beneath the liquidity sweep."
                )
            )
        ),
        AcademyLesson(
            id = "p2-l2",
            phaseNumber = 2,
            moduleTitle = "Module 2.2 · Macro Catalysts",
            title = "CPI, NFP & Central Bank Liquidity Playbook",
            durationMinutes = 25,
            chapters = listOf(
                LessonChapter("00:00", "Reading the Economic Calendar Without Guessing"),
                LessonChapter("09:50", "Pre-News Spread Expansion Protection"),
                LessonChapter("18:30", "Post-Release Displacement Audits")
            ),
            summary = "High-impact red-folder releases (US CPI, NFP, FOMC, BoE) inject volatility rather than random direction. Learn when to stay flat and when to execute post-release retests.",
            checklist = listOf(
                "Check red-folder USD/GBP/EUR events 15 minutes before London Open",
                "Avoid opening fresh trades within 5 minutes of CPI or NFP"
            )
        ),
        AcademyLesson(
            id = "p3-l1",
            phaseNumber = 3,
            moduleTitle = "Module 3.1 · Risk Engine",
            title = "1:3 Expectancy Math & Drawdown Circuit Breakers",
            durationMinutes = 24,
            chapters = listOf(
                LessonChapter("00:00", "Why a 40% Win Rate Still Compounds"),
                LessonChapter("09:45", "The 2-Loss Daily Lockout Protocol"),
                LessonChapter("18:00", "Structured Backtesting in Bar Replay")
            ),
            summary = "Accounts blow up from oversized revenge trades during drawdowns—not normal stop losses. Enforce a strict 2% daily lockout and target asymmetric 1:3 R-multiples.",
            checklist = listOf(
                "Cap risk at 0.5%–1.0% per trade setup",
                "End trading for the day after 2 consecutive 1R losses",
                "Log 50 backtested + 30 forward-tested trades for Gate 3"
            )
        ),
        AcademyLesson(
            id = "p4-l1",
            phaseNumber = 4,
            moduleTitle = "Module 4.1 · Live Desk Mastery",
            title = "Prop Evaluations vs. Personal Capital Compounding",
            durationMinutes = 26,
            chapters = listOf(
                LessonChapter("00:00", "Fractional Sizing for 5% Daily / 10% Max Drawdown"),
                LessonChapter("12:15", "Post-Payout Risk De-leveraging"),
                LessonChapter("19:40", "Weekly Friday Execution Audits")
            ),
            summary = "Transitioning from demo evaluation to funded or personal capital requires fractionalizing risk (0.25%–0.50%) so normal losing streaks never trigger account breaches.",
            checklist = listOf(
                "Calculate risk-of-ruin across 10 consecutive losing trades",
                "Complete Friday evening journal compliance audit before weekend close"
            )
        )
    )

    val starterTrades: List<TradeEntry> = listOf(
        TradeEntry(date = "2026-11-02", pair = "EUR/USD", direction = "Long", session = "London", entryPrice = 1.0842, stopLoss = 1.0822, takeProfit = 1.0902, riskPercent = 1.0, actualR = 3.0, pnlUsd = 300.0, outcome = "Win", setupTag = "London Sweep + FVG", followedPlan = true, emotion = "Calm", preNote = "4H demand tapped after Asian low sweep.", postNote = "Clean 3R hit before NY macro."),
        TradeEntry(date = "2026-11-04", pair = "XAU/USD", direction = "Short", session = "New York", entryPrice = 2742.5, stopLoss = 2750.0, takeProfit = 2720.0, riskPercent = 1.0, actualR = -1.0, pnlUsd = -100.0, outcome = "Loss", setupTag = "PDH Rejection", followedPlan = true, emotion = "Calm", preNote = "Shorting NY open liquidity wick.", postNote = "Stopped out cleanly; accepted 1R."),
        TradeEntry(date = "2026-11-05", pair = "GBP/USD", direction = "Long", session = "London", entryPrice = 1.2910, stopLoss = 1.2890, takeProfit = 1.2970, riskPercent = 1.0, actualR = 2.4, pnlUsd = 240.0, outcome = "Win", setupTag = "HTF Continuation", followedPlan = true, emotion = "Calm", preNote = "Daily bullish BOS pullback.", postNote = "Closed manual at 2.4R ahead of BoE."),
        TradeEntry(date = "2026-11-07", pair = "XAU/USD", direction = "Long", session = "New York", entryPrice = 2718.0, stopLoss = 2710.0, takeProfit = 2742.0, riskPercent = 1.5, actualR = -1.0, pnlUsd = -150.0, outcome = "Loss", setupTag = "Impulse Chase", followedPlan = false, emotion = "FOMO", preNote = "Chased post-NFP spike.", postNote = "Rule violation: entered mid-candle without retest."),
        TradeEntry(date = "2026-11-10", pair = "EUR/USD", direction = "Short", session = "London", entryPrice = 1.0790, stopLoss = 1.0808, takeProfit = 1.0736, riskPercent = 1.0, actualR = 3.0, pnlUsd = 300.0, outcome = "Win", setupTag = "London Sweep + FVG", followedPlan = true, emotion = "Calm", preNote = "Clean M15 CHoCH inside 4H supply.", postNote = "Zero heat, TP hit at 14:15 UTC."),
        TradeEntry(date = "2026-11-12", pair = "NAS100", direction = "Long", session = "New York", entryPrice = 20410.0, stopLoss = 20360.0, takeProfit = 20560.0, riskPercent = 1.0, actualR = 0.0, pnlUsd = 0.0, outcome = "BE", setupTag = "NY Open Range Break", followedPlan = true, emotion = "Calm", preNote = "Moved stop to BE at +1.5R.", postNote = "Spiked and returned to entry."),
        TradeEntry(date = "2026-11-14", pair = "GBP/USD", direction = "Short", session = "London", entryPrice = 1.2755, stopLoss = 1.2775, takeProfit = 1.2695, riskPercent = 1.0, actualR = -1.0, pnlUsd = -100.0, outcome = "Loss", setupTag = "HTF Continuation", followedPlan = true, emotion = "Hesitant", preNote = "Late fill after hesitation.", postNote = "Normal statistical loss."),
        TradeEntry(date = "2026-11-18", pair = "XAU/USD", direction = "Long", session = "London", entryPrice = 2635.0, stopLoss = 2627.0, takeProfit = 2659.0, riskPercent = 1.0, actualR = 3.2, pnlUsd = 320.0, outcome = "Win", setupTag = "London Sweep + FVG", followedPlan = true, emotion = "Calm", preNote = "Textbook Asian low raid.", postNote = "Trailed runner to 3.2R."),
        TradeEntry(date = "2026-11-20", pair = "EUR/USD", direction = "Long", session = "New York", entryPrice = 1.0580, stopLoss = 1.0562, takeProfit = 1.0634, riskPercent = 1.0, actualR = -1.0, pnlUsd = -100.0, outcome = "Loss", setupTag = "PDH Rejection", followedPlan = true, emotion = "Calm", preNote = "Counter-trend scalp at support.", postNote = "DXY strength invalidated setup."),
        TradeEntry(date = "2026-11-22", pair = "XAU/USD", direction = "Long", session = "New York", entryPrice = 2682.0, stopLoss = 2674.0, takeProfit = 2706.0, riskPercent = 1.0, actualR = 2.8, pnlUsd = 280.0, outcome = "Win", setupTag = "HTF Continuation", followedPlan = true, emotion = "Calm", preNote = "4H continuation order block.", postNote = "Closed before Friday rollover."),
        TradeEntry(date = "2026-11-26", pair = "USD/JPY", direction = "Short", session = "Asian", entryPrice = 153.80, stopLoss = 154.10, takeProfit = 152.90, riskPercent = 0.5, actualR = -1.0, pnlUsd = -50.0, outcome = "Loss", setupTag = "Asian Range Fade", followedPlan = false, emotion = "Revenge", preNote = "Boredom trade during Tokyo.", postNote = "Violated session filter."),
        TradeEntry(date = "2026-11-29", pair = "GBP/USD", direction = "Long", session = "London", entryPrice = 1.2680, stopLoss = 1.2660, takeProfit = 1.2740, riskPercent = 1.0, actualR = 3.0, pnlUsd = 300.0, outcome = "Win", setupTag = "London Sweep + FVG", followedPlan = true, emotion = "Calm", preNote = "Clean sweep of London pre-open low.", postNote = "Full 3R target hit."),
        TradeEntry(date = "2026-12-03", pair = "XAU/USD", direction = "Short", session = "New York", entryPrice = 2655.0, stopLoss = 2663.0, takeProfit = 2631.0, riskPercent = 1.0, actualR = 2.5, pnlUsd = 250.0, outcome = "Win", setupTag = "PDH Rejection", followedPlan = true, emotion = "Calm", preNote = "ISM PMI spike into daily supply.", postNote = "Scaled 80% at 2.5R."),
        TradeEntry(date = "2026-12-06", pair = "EUR/USD", direction = "Short", session = "London", entryPrice = 1.0565, stopLoss = 1.0585, takeProfit = 1.0505, riskPercent = 1.0, actualR = -1.0, pnlUsd = -100.0, outcome = "Loss", setupTag = "HTF Continuation", followedPlan = true, emotion = "Calm", preNote = "Pre-NFP consolidation break.", postNote = "Stopped prior to news."),
        TradeEntry(date = "2026-12-10", pair = "NAS100", direction = "Long", session = "New York", entryPrice = 21420.0, stopLoss = 21370.0, takeProfit = 21570.0, riskPercent = 1.0, actualR = 3.0, pnlUsd = 300.0, outcome = "Win", setupTag = "NY Open Range Break", followedPlan = true, emotion = "Calm", preNote = "9:30 EST sweep + 5M FVG entry.", postNote = "Textbook 1:3 execution.")
    )

    val studentMonitorRoster = listOf(
        StudentMonitorRow("stu-01", "Ibrahim Musa", "ibrahim@achizzyfx.com", "Pro Academy", 2, 92, 94, 1.4, 0),
        StudentMonitorRow("stu-02", "Chidi Okafor", "chidi@achizzyfx.com", "Foundation", 1, 76, 81, 2.1, 2),
        StudentMonitorRow("stu-03", "Zainab Abdullahi", "zainab@achizzyfx.com", "Executive Cohort", 3, 89, 68, 6.2, 1),
        StudentMonitorRow("stu-04", "Daniel Adeyemi", "daniel@achizzyfx.com", "Pro Academy", 2, 84, 79, 3.0, 9),
        StudentMonitorRow("stu-05", "Sadiq Garba", "sadiq@achizzyfx.com", "Pro Academy", 3, 95, 91, 1.8, 1)
    )

    fun generateOhlcSeries(instrument: String, count: Int = 160): List<OhlcCandle> {
        val isGold = instrument == "XAU/USD"
        var price = if (isGold) 2628.0 else 1.0810
        val stepVol = if (isGold) 4.2 else 0.0012
        val factor = if (isGold) 100.0 else 100000.0
        val candles = ArrayList<OhlcCandle>(count)

        for (i in 0 until count) {
            val drift = sin(i / 8.5) * stepVol * 0.75 + (cos(i / 3.7) * 0.45 - 0.05) * stepVol
            val open = round(price * factor) / factor
            val close = round((open + drift) * factor) / factor
            val wickUp = abs(sin(i * 1.65)) * stepVol * 0.95
            val wickDown = abs(cos(i * 1.25)) * stepVol * 0.95
            val high = round((max(open, close) + wickUp) * factor) / factor
            val low = round((min(open, close) - wickDown) * factor) / factor
            candles.add(
                OhlcCandle(
                    label = "D${i + 1}",
                    open = open,
                    high = high,
                    low = low,
                    close = close
                )
            )
            price = close
        }
        return candles
    }
}

data class AcademyCopy(
    val eyebrow: String,
    val heroHeadline: String,
    val heroSubtitle: String,
    val googleCta: String,
    val roadmapHeading: String,
    val navHome: String,
    val navLearn: String,
    val navTools: String,
    val navDesk: String,
    val navProfile: String,
    val riskNoticeShort: String
)

fun academyCopyFor(locale: String): AcademyCopy = if (locale == "HA") {
    AcademyCopy(
        eyebrow = "ACHIZZYFX ACADEMY · EST. 2024 · TSARIN KOYON FOREX",
        heroHeadline = "Yi ciniki da daidaito.\nKare jarinka.",
        heroSubtitle = "Tsarin karatu mai matakai huɗu don Forex, Zinariya (XAU/USD) da Indices. Koyi lissafin haɗari, tsarin taswira, da kiyaye ƙa'idoji kafin shiga kasuwa da kuɗi na gaske.",
        googleCta = "Shiga da Google",
        roadmapHeading = "Tsarin Karatu Mai Matakai 4",
        navHome = "Falo",
        navLearn = "Karatu",
        navTools = "Kayan Aiki",
        navDesk = "Dandali",
        navProfile = "Asusu",
        riskNoticeShort = "Gargaɗin Haɗari: Cinikin Forex/CFD yana da babban haɗarin asarar jari. Duk darussan na ilimi ne kawai, ba shawarar kuɗi ba."
    )
} else {
    AcademyCopy(
        eyebrow = "ACHIZZYFX ACADEMY · EST. 2024 · INSTITUTIONAL TRAINING",
        heroHeadline = "Trade with precision.\nProtect your capital.",
        heroSubtitle = "A progression-gated Forex, Gold (XAU/USD), and Indices curriculum. Master risk math, chart structure, and verified execution discipline before risking live equity.",
        googleCta = "Continue with Google",
        roadmapHeading = "4-Phase Progression-Gated Roadmap",
        navHome = "Desk",
        navLearn = "Learn",
        navTools = "Toolkit",
        navDesk = "Live",
        navProfile = "Account",
        riskNoticeShort = "Risk Disclosure: Margin FX/CFD trading carries high risk of capital loss. Strictly educational—never financial advice or guaranteed returns."
    )
}
