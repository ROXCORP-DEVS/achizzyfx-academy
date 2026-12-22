package com.example.data.math

import com.example.data.model.TradeEntry
import kotlin.math.abs

enum class AccountCurrency(val code: String, val symbol: String, val usdRate: Double) {
    USD("USD", "$", 1.0),
    NGN("NGN", "₦", 0.00062),
    EUR("EUR", "€", 1.085),
    GBP("GBP", "£", 1.272)
}

enum class TradingInstrument(val symbol: String, val pipUsdPerStdLot: Double, val unitLabel: String) {
    EUR_USD("EUR/USD", 10.0, "pips"),
    GBP_USD("GBP/USD", 10.0, "pips"),
    USD_JPY("USD/JPY", 6.67, "pips"),
    GBP_JPY("GBP/JPY", 6.67, "pips"),
    XAU_USD("XAU/USD", 10.0, "pips ($0.10)"),
    NAS100("NAS100", 1.0, "index pts")
}

data class PositionCalculationResult(
    val amountAtRiskAccount: Double,
    val effectiveRiskPercent: Double,
    val standardLots: Double,
    val miniLots: Double,
    val microLots: Double,
    val pipValueAccount: Double,
    val exceedsSafetyRule: Boolean,
    val rProjections: List<Pair<Int, Double>>
)

data class EquityPoint(
    val label: String,
    val cumulativeR: Double,
    val cumulativeUsd: Double
)

data class SessionBreakdown(
    val session: String,
    val totalR: Double,
    val tradeCount: Int
)

data class JournalAnalytics(
    val totalTrades: Int,
    val winCount: Int,
    val lossCount: Int,
    val breakevenCount: Int,
    val winRatePercent: Double,
    val avgWinR: Double,
    val avgLossR: Double,
    val averageR: Double,
    val expectancyR: Double,
    // null when the journal has no losing trades: gross-win / gross-loss is undefined
    // there, and a made-up number reads as a measured one on a risk dashboard.
    val profitFactor: Double?,
    // Peak-to-trough of the cumulative R curve. Deliberately in R, not percent: nothing in
    // the profile carries an account balance, so a percentage cannot be derived from this data.
    val maxDrawdownR: Double,
    val disciplinePercent: Double,
    val equityCurve: List<EquityPoint>,
    val sessionBreakdowns: List<SessionBreakdown>
)

object TradingMath {

    fun calculatePositionSize(
        currency: AccountCurrency,
        balance: Double,
        isPercentMode: Boolean,
        riskInput: Double,
        stopLossDistance: Double,
        instrument: TradingInstrument
    ): PositionCalculationResult {
        val safeBalance = balance.coerceAtLeast(0.0)
        val safeRisk = riskInput.coerceAtLeast(0.0)
        val safeStop = stopLossDistance.coerceAtLeast(0.1)

        val amountAtRiskAccount = if (isPercentMode) {
            (safeBalance * safeRisk) / 100.0
        } else {
            safeRisk
        }

        val effectiveRiskPercent = if (safeBalance > 0.0) {
            (amountAtRiskAccount / safeBalance) * 100.0
        } else {
            0.0
        }

        val amountAtRiskUsd = amountAtRiskAccount * currency.usdRate
        val standardLots = amountAtRiskUsd / (safeStop * instrument.pipUsdPerStdLot)
        val miniLots = standardLots * 10.0
        val microLots = standardLots * 100.0
        val pipValueAccount = if (currency.usdRate > 0.0) {
            (standardLots * instrument.pipUsdPerStdLot) / currency.usdRate
        } else {
            0.0
        }

        val projections = listOf(1, 2, 3, 5).map { r -> r to (amountAtRiskAccount * r) }

        return PositionCalculationResult(
            amountAtRiskAccount = amountAtRiskAccount,
            effectiveRiskPercent = effectiveRiskPercent,
            standardLots = standardLots,
            miniLots = miniLots,
            microLots = microLots,
            pipValueAccount = pipValueAccount,
            exceedsSafetyRule = effectiveRiskPercent > 2.0,
            rProjections = projections
        )
    }

    fun computeJournalAnalytics(
        trades: List<TradeEntry>
    ): JournalAnalytics {
        if (trades.isEmpty()) {
            return JournalAnalytics(
                totalTrades = 0,
                winCount = 0,
                lossCount = 0,
                breakevenCount = 0,
                winRatePercent = 0.0,
                avgWinR = 0.0,
                avgLossR = 0.0,
                averageR = 0.0,
                expectancyR = 0.0,
                profitFactor = null,
                maxDrawdownR = 0.0,
                disciplinePercent = 100.0,
                equityCurve = emptyList(),
                sessionBreakdowns = listOf(
                    SessionBreakdown("Asian", 0.0, 0),
                    SessionBreakdown("London", 0.0, 0),
                    SessionBreakdown("New York", 0.0, 0)
                )
            )
        }

        val wins = trades.filter { it.outcome == "Win" }
        val losses = trades.filter { it.outcome == "Loss" }
        val be = trades.filter { it.outcome == "BE" }

        val winRateFraction = wins.size.toDouble() / trades.size.toDouble()
        val lossRateFraction = losses.size.toDouble() / trades.size.toDouble()
        val avgWinR = if (wins.isNotEmpty()) wins.sumOf { it.actualR } / wins.size else 0.0
        val avgLossR = if (losses.isNotEmpty()) abs(losses.sumOf { it.actualR } / losses.size) else 0.0
        val expectancyR = (winRateFraction * avgWinR) - (lossRateFraction * avgLossR)
        val averageR = trades.sumOf { it.actualR } / trades.size.toDouble()

        val grossWinR = wins.sumOf { it.actualR }.coerceAtLeast(0.0)
        val grossLossR = abs(losses.sumOf { it.actualR })
        val profitFactor = if (grossLossR > 0.0) grossWinR / grossLossR else null

        val chronological = trades.sortedBy { it.date }
        var cumR = 0.0
        var cumUsd = 0.0
        var peakR = 0.0
        var maxDdR = 0.0

        val curve = chronological.mapIndexed { idx, t ->
            cumR += t.actualR
            cumUsd += t.pnlUsd
            if (cumR > peakR) peakR = cumR
            val dd = peakR - cumR
            if (dd > maxDdR) maxDdR = dd
            EquityPoint(
                label = "#${idx + 1}",
                cumulativeR = cumR,
                cumulativeUsd = cumUsd
            )
        }

        val followedCount = trades.count { it.followedPlan }
        val disciplinePct = (followedCount.toDouble() / trades.size.toDouble()) * 100.0

        val sessions = listOf("Asian", "London", "New York").map { sess ->
            val list = trades.filter { it.session == sess }
            SessionBreakdown(
                session = sess,
                totalR = list.sumOf { it.actualR },
                tradeCount = list.size
            )
        }

        return JournalAnalytics(
            totalTrades = trades.size,
            winCount = wins.size,
            lossCount = losses.size,
            breakevenCount = be.size,
            winRatePercent = winRateFraction * 100.0,
            avgWinR = avgWinR,
            avgLossR = avgLossR,
            averageR = averageR,
            expectancyR = expectancyR,
            profitFactor = profitFactor,
            maxDrawdownR = maxDdR,
            disciplinePercent = disciplinePct,
            equityCurve = curve,
            sessionBreakdowns = sessions
        )
    }
}
