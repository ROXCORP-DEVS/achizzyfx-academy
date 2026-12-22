package com.example.data.math

import com.example.data.model.TradeEntry
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class TradingMathTest {

    @Test
    fun `calculatePositionSize for EUR USD at 1 percent risk`() {
        val res = TradingMath.calculatePositionSize(
            currency = AccountCurrency.USD,
            balance = 10000.0,
            isPercentMode = true,
            riskInput = 1.0,
            stopLossDistance = 20.0,
            instrument = TradingInstrument.EUR_USD
        )

        assertEquals(100.0, res.amountAtRiskAccount, 0.01)
        assertEquals(1.0, res.effectiveRiskPercent, 0.01)
        assertEquals(0.5, res.standardLots, 0.01)
        assertEquals(5.0, res.miniLots, 0.01)
        assertEquals(50.0, res.microLots, 0.01)
        assertFalse(res.exceedsSafetyRule)
    }

    @Test
    fun `calculatePositionSize for Gold XAU USD with fixed risk`() {
        val res = TradingMath.calculatePositionSize(
            currency = AccountCurrency.USD,
            balance = 5000.0,
            isPercentMode = false,
            riskInput = 50.0,
            stopLossDistance = 25.0,
            instrument = TradingInstrument.XAU_USD
        )

        assertEquals(50.0, res.amountAtRiskAccount, 0.01)
        assertEquals(1.0, res.effectiveRiskPercent, 0.01)
        assertEquals(0.2, res.standardLots, 0.01)
        assertFalse(res.exceedsSafetyRule)
    }

    @Test
    fun `calculatePositionSize exceeds safety rule when risk exceeds 2 percent`() {
        val res = TradingMath.calculatePositionSize(
            currency = AccountCurrency.USD,
            balance = 10000.0,
            isPercentMode = true,
            riskInput = 2.5,
            stopLossDistance = 20.0,
            instrument = TradingInstrument.EUR_USD
        )

        assertTrue(res.exceedsSafetyRule)
    }

    @Test
    fun `computeJournalAnalytics handles empty trade history`() {
        val analytics = TradingMath.computeJournalAnalytics(emptyList())

        assertEquals(0, analytics.totalTrades)
        assertEquals(0.0, analytics.winRatePercent, 0.01)
        assertEquals(0.0, analytics.expectancyR, 0.01)
        assertEquals(100.0, analytics.disciplinePercent, 0.01)
        assertTrue(analytics.equityCurve.isEmpty())
    }

    @Test
    fun `computeJournalAnalytics calculates win rate expectancy and discipline accurately`() {
        val trades = listOf(
            TradeEntry(date = "2026-01-01", outcome = "Win", actualR = 3.0, pnlUsd = 300.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-02", outcome = "Loss", actualR = -1.0, pnlUsd = -100.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-03", outcome = "Win", actualR = 3.0, pnlUsd = 300.0, followedPlan = true, session = "New York"),
            TradeEntry(date = "2026-01-04", outcome = "Loss", actualR = -1.0, pnlUsd = -100.0, followedPlan = false, session = "New York")
        )

        val analytics = TradingMath.computeJournalAnalytics(trades)

        assertEquals(4, analytics.totalTrades)
        assertEquals(2, analytics.winCount)
        assertEquals(2, analytics.lossCount)
        assertEquals(50.0, analytics.winRatePercent, 0.01)
        assertEquals(3.0, analytics.avgWinR, 0.01)
        assertEquals(1.0, analytics.avgLossR, 0.01)
        assertEquals(1.0, analytics.expectancyR, 0.01) // 0.5*3 - 0.5*1 = 1.0R
        assertEquals(75.0, analytics.disciplinePercent, 0.01) // 3 out of 4 followed plan
    }

    @Test
    fun `profit factor is undefined rather than invented when there are no losses`() {
        val winsOnly = listOf(
            TradeEntry(date = "2026-01-01", outcome = "Win", actualR = 2.0, pnlUsd = 200.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-02", outcome = "Win", actualR = 3.0, pnlUsd = 300.0, followedPlan = true, session = "London")
        )

        val analytics = TradingMath.computeJournalAnalytics(winsOnly)

        assertNull(analytics.profitFactor)
    }

    @Test
    fun `max drawdown is peak to trough in R and is not scaled by a risk percentage`() {
        val trades = listOf(
            TradeEntry(date = "2026-01-01", outcome = "Win", actualR = 4.0, pnlUsd = 400.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-02", outcome = "Loss", actualR = -1.5, pnlUsd = -150.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-03", outcome = "Loss", actualR = -1.5, pnlUsd = -150.0, followedPlan = true, session = "London"),
            TradeEntry(date = "2026-01-04", outcome = "Win", actualR = 2.0, pnlUsd = 200.0, followedPlan = true, session = "New York")
        )

        val analytics = TradingMath.computeJournalAnalytics(trades)

        // Cumulative R runs 4.0, 2.5, 1.0, 3.0 — so the peak-to-trough fall is 3R.
        assertEquals(3.0, analytics.maxDrawdownR, 0.001)
        assertEquals(2.0, analytics.profitFactor!!, 0.001) // gross win 6R over gross loss 3R
    }
}
