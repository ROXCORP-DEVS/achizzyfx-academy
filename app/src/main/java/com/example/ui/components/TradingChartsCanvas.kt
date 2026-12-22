package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.example.data.math.EquityPoint
import com.example.data.math.SessionBreakdown
import com.example.data.model.OhlcCandle
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CandlestickEmerald
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextSecondaryInk
import java.util.Locale
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

@Composable
fun EquityCurveChart(
    points: List<EquityPoint>,
    showUsd: Boolean,
    modifier: Modifier = Modifier
) {
    if (points.isEmpty()) {
        Box(
            modifier = modifier
                .fillMaxWidth()
                .height(170.dp)
                .background(ObsidianCanvas, RoundedCornerShape(12.dp)),
            contentAlignment = Alignment.Center
        ) {
            Text(text = "Log trades to plot your equity curve.", style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
        }
        return
    }

    val values = points.map { if (showUsd) it.cumulativeUsd else it.cumulativeR }
    val minVal = min(0.0, values.min())
    val maxVal = max(1.0, values.max())
    val span = (maxVal - minVal).coerceAtLeast(1.0)

    Column(modifier = modifier.fillMaxWidth()) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(180.dp)
                .background(ObsidianCanvas, RoundedCornerShape(12.dp))
                .border(1.dp, SubtleHairline, RoundedCornerShape(12.dp))
                .padding(14.dp)
        ) {
            val w = size.width
            val h = size.height

            // Horizontal hairline grid
            for (i in 0..3) {
                val y = h * (i / 3f)
                drawLine(
                    color = SubtleHairline,
                    start = Offset(0f, y),
                    end = Offset(w, y),
                    strokeWidth = 1f
                )
            }

            // Zero baseline
            val zeroY = h - (((0.0 - minVal) / span).toFloat() * h)
            drawLine(
                color = EagleGold.copy(alpha = 0.35f),
                start = Offset(0f, zeroY),
                end = Offset(w, zeroY),
                strokeWidth = 1.5f,
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(8f, 6f))
            )

            val stepX = if (values.size > 1) w / (values.size - 1) else w
            val linePath = Path()
            val fillPath = Path()

            values.forEachIndexed { idx, v ->
                val x = idx * stepX
                val y = h - (((v - minVal) / span).toFloat() * h)
                if (idx == 0) {
                    linePath.moveTo(x, y)
                    fillPath.moveTo(x, h)
                    fillPath.lineTo(x, y)
                } else {
                    linePath.lineTo(x, y)
                    fillPath.lineTo(x, y)
                }
            }
            fillPath.lineTo(w, h)
            fillPath.close()

            drawPath(
                path = fillPath,
                brush = Brush.verticalGradient(
                    listOf(EagleGold.copy(alpha = 0.25f), ObsidianCanvas.copy(alpha = 0f))
                )
            )
            drawPath(
                path = linePath,
                color = SpecularGold,
                style = Stroke(width = 4f, cap = StrokeCap.Round, join = StrokeJoin.Round)
            )

            values.forEachIndexed { idx, v ->
                val x = idx * stepX
                val y = h - (((v - minVal) / span).toFloat() * h)
                drawCircle(
                    color = if (v >= 0) CrystalEmerald else BearishCrimson,
                    radius = 5f,
                    center = Offset(x, y)
                )
            }
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = "Start: ${points.first().label}",
                style = MonoLabel,
                color = TextSecondaryInk
            )
            val latest = values.last()
            Text(
                text = if (showUsd) String.format(Locale.US, "Net: %+$%.0f", latest) else String.format(Locale.US, "Net: %+.2fR", latest),
                style = MonoLabel,
                color = if (latest >= 0) CrystalEmerald else BearishCrimson
            )
        }
    }
}

@Composable
fun SessionBreakdownBarChart(
    sessions: List<SessionBreakdown>,
    modifier: Modifier = Modifier
) {
    val maxAbs = sessions.maxOfOrNull { abs(it.totalR) }?.coerceAtLeast(1.0) ?: 1.0
    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(ObsidianCanvas, RoundedCornerShape(12.dp))
            .border(1.dp, SubtleHairline, RoundedCornerShape(12.dp))
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        sessions.forEach { s ->
            val fraction = (abs(s.totalR) / maxAbs).toFloat().coerceIn(0.05f, 1f)
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(text = "${s.session} (${s.tradeCount} trades)", style = MonoLabel, color = TextSecondaryInk)
                    Text(
                        text = String.format(Locale.US, "%+.2fR", s.totalR),
                        style = MonoLabel,
                        color = if (s.totalR >= 0) CrystalEmerald else BearishCrimson
                    )
                }
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(10.dp)
                ) {
                    drawRoundRect(
                        color = SubtleHairline,
                        size = size,
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(10f, 10f)
                    )
                    drawRoundRect(
                        color = if (s.totalR >= 0) CandlestickEmerald else BearishCrimson,
                        size = Size(size.width * fraction, size.height),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(10f, 10f)
                    )
                }
            }
        }
    }
}

@Composable
fun CandlestickReplayCanvas(
    candles: List<OhlcCandle>,
    simEntry: Double?,
    simSl: Double?,
    simTp: Double?,
    modifier: Modifier = Modifier
) {
    val visible = candles.takeLast(45)
    if (visible.isEmpty()) return

    val minPrice = min(
        visible.minOf { it.low },
        listOfNotNull(simEntry, simSl, simTp).minOrNull() ?: Double.MAX_VALUE
    )
    val maxPrice = max(
        visible.maxOf { it.high },
        listOfNotNull(simEntry, simSl, simTp).maxOrNull() ?: Double.MIN_VALUE
    )
    val paddingPrice = (maxPrice - minPrice).coerceAtLeast(0.0005) * 0.1
    val lowBound = minPrice - paddingPrice
    val highBound = maxPrice + paddingPrice
    val range = (highBound - lowBound).coerceAtLeast(0.0005)

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(260.dp)
            .background(ObsidianCanvas, RoundedCornerShape(12.dp))
            .border(1.dp, SubtleHairline, RoundedCornerShape(12.dp))
            .padding(10.dp)
    ) {
        val w = size.width
        val h = size.height

        fun yForPrice(p: Double): Float = h - (((p - lowBound) / range).toFloat() * h)

        // Grid lines
        for (i in 0..4) {
            val y = h * (i / 4f)
            drawLine(color = SubtleHairline.copy(alpha = 0.65f), start = Offset(0f, y), end = Offset(w, y), strokeWidth = 1f)
        }

        // Risk Box Shaded Zones if simulated order is active
        if (simEntry != null && simSl != null && simTp != null) {
            val yEntry = yForPrice(simEntry)
            val ySl = yForPrice(simSl)
            val yTp = yForPrice(simTp)

            // Reward zone (Emerald tint)
            drawRect(
                color = CandlestickEmerald.copy(alpha = 0.14f),
                topLeft = Offset(0f, min(yEntry, yTp)),
                size = Size(w, abs(yEntry - yTp))
            )
            // Risk zone (Crimson tint)
            drawRect(
                color = BearishCrimson.copy(alpha = 0.14f),
                topLeft = Offset(0f, min(yEntry, ySl)),
                size = Size(w, abs(yEntry - ySl))
            )

            drawLine(color = SpecularGold, start = Offset(0f, yEntry), end = Offset(w, yEntry), strokeWidth = 2.5f)
            drawLine(
                color = BearishCrimson,
                start = Offset(0f, ySl),
                end = Offset(w, ySl),
                strokeWidth = 2.5f,
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 6f))
            )
            drawLine(
                color = CrystalEmerald,
                start = Offset(0f, yTp),
                end = Offset(w, yTp),
                strokeWidth = 2.5f,
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 6f))
            )
        }

        // Draw OHLC Candlesticks
        val slotWidth = w / visible.size.coerceAtLeast(1)
        val bodyWidth = (slotWidth * 0.62f).coerceAtLeast(3f)

        visible.forEachIndexed { idx, c ->
            val cx = idx * slotWidth + slotWidth / 2f
            val yHigh = yForPrice(c.high)
            val yLow = yForPrice(c.low)
            val yOpen = yForPrice(c.open)
            val yClose = yForPrice(c.close)
            val bullish = c.close >= c.open
            val bodyColor = if (bullish) CandlestickEmerald else BearishCrimson
            val wickColor = if (bullish) CrystalEmerald else BearishCrimson

            drawLine(
                color = wickColor,
                start = Offset(cx, yHigh),
                end = Offset(cx, yLow),
                strokeWidth = 2f
            )

            val top = min(yOpen, yClose)
            val height = abs(yClose - yOpen).coerceAtLeast(2.5f)
            drawRect(
                color = bodyColor,
                topLeft = Offset(cx - bodyWidth / 2f, top),
                size = Size(bodyWidth, height)
            )
        }
    }
}
