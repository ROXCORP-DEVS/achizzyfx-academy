package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.CandlestickChart
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.seed.AcademySeedData
import com.example.data.seed.academyCopyFor
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.EquityCurveChart
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.MarketTickerBar
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.RiskDisclosureBanner
import com.example.ui.components.StatusPill
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CandlestickEmerald
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.EmeraldContainerTint
import com.example.ui.theme.GoldContainerTint
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricLarge
import com.example.ui.theme.MonoMetricMedium
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.viewmodel.AcademyUiState
import kotlinx.coroutines.delay
import java.util.Locale
import java.util.TimeZone

@Composable
fun DashboardScreen(
    state: AcademyUiState.Ready,
    onOpenLesson: (String) -> Unit,
    onOpenGates: () -> Unit,
    onOpenCalculator: () -> Unit,
    onOpenJournal: () -> Unit,
    onOpenReplay: () -> Unit,
    onOpenLiveDesk: () -> Unit
) {
    val profile = state.profile
    val analytics = state.analytics
    val copy = remember(profile.locale) { academyCopyFor(profile.locale) }

    val currentPhaseNum = profile.currentPhase.toInt().coerceIn(1, 4)
    val phaseDef = remember(currentPhaseNum) {
        AcademySeedData.phaseDefinitions.first { it.phaseNumber == currentPhaseNum }
    }
    val completionFraction = if (state.lessons.isEmpty()) 0f
    else (profile.completedLessonIds.size.toFloat() / state.lessons.size.toFloat()).coerceIn(0f, 1f)
    val completionPct = (completionFraction * 100).toInt()

    val nextLesson = state.lessons.firstOrNull {
        it.id !in profile.completedLessonIds && it.phaseNumber.toLong() in profile.unlockedPhases
    } ?: state.lessons.first()

    val approvedGatesForPhase = state.gateSubmissions.count {
        it.phaseNumber.toInt() == currentPhaseNum && it.status == "Approved"
    }

    var remainingSeconds by remember { mutableLongStateOf(6138L) }
    LaunchedEffect(Unit) {
        while (remainingSeconds > 0L) {
            delay(1000L)
            remainingSeconds -= 1L
        }
    }
    val h = remainingSeconds / 3600
    val m = (remainingSeconds % 3600) / 60
    val s = remainingSeconds % 60
    val countdownText = String.format(Locale.US, "%02dh %02dm %02ds", h, m, s)
    val localTz = remember { TimeZone.getDefault().id }

    val nextLive = state.liveSessions.firstOrNull()

    Column(modifier = Modifier.fillMaxSize()) {
        MarketTickerBar(quotes = AcademySeedData.marketTicker)

        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Trader Greeting Row
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = if (profile.locale == "HA") "Barka da dawowa," else "TRADING COMMAND CENTER",
                            style = MonoLabel,
                            color = SpecularGold
                        )
                        Text(
                            text = profile.displayName,
                            style = MaterialTheme.typography.headlineSmall,
                            color = TextPrimaryInk
                        )
                    }
                    StatusPill(text = profile.tierName.uppercase(), tone = PillTone.GOLD)
                }
            }

            // Progression Hero Card
            item {
                DeskCard(goldBorder = true) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        StatusPill(text = "ACTIVE · PHASE 0$currentPhaseNum", tone = PillTone.GOLD)
                        StatusPill(text = "$completionPct% COMPLETE", tone = PillTone.EMERALD)
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = phaseDef.title,
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimaryInk
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = phaseDef.gateRequirement,
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondaryInk
                    )
                    Spacer(Modifier.height(12.dp))

                    // 4-Phase Milestone Track
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        (1..4).forEach { p ->
                            val isUnlocked = p.toLong() in profile.unlockedPhases
                            val isActive = p == currentPhaseNum
                            Surface(
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(8.dp),
                                color = when {
                                    isActive -> GoldContainerTint
                                    isUnlocked -> EmeraldContainerTint
                                    else -> ObsidianCanvas
                                },
                                border = BorderStroke(
                                    width = 1.dp,
                                    color = when {
                                        isActive -> SpecularGold
                                        isUnlocked -> CandlestickEmerald.copy(alpha = 0.6f)
                                        else -> SubtleHairline
                                    }
                                )
                            ) {
                                Text(
                                    text = "P$p",
                                    style = MonoLabel,
                                    color = when {
                                        isActive -> SpecularGold
                                        isUnlocked -> CrystalEmerald
                                        else -> TextSecondaryInk
                                    },
                                    modifier = Modifier
                                        .padding(vertical = 5.dp)
                                        .fillMaxWidth(),
                                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))
                    LinearProgressIndicator(
                        progress = { completionFraction.coerceAtLeast(0.08f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(50)),
                        color = EagleGold,
                        trackColor = ObsidianCanvas
                    )
                Spacer(Modifier.height(12.dp))

                // Gate Readiness Tracker Box
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = ObsidianCanvas,
                    border = BorderStroke(1.dp, SubtleHairline)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(text = "PRACTICAL GATE READINESS", style = MonoLabel, color = SpecularGold)
                            Text(
                                text = "Approved artifacts for Phase $currentPhaseNum",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondaryInk
                            )
                        }
                        Text(
                            text = "$approvedGatesForPhase / ${phaseDef.requiredArtifacts}",
                            style = MonoMetricMedium,
                            color = CrystalEmerald
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    GoldPrimaryButton(
                        text = "Resume Lesson",
                        onClick = { onOpenLesson(nextLesson.id) },
                        modifier = Modifier
                            .weight(1f)
                            .testTag("dashboard_resume_lesson_btn")
                    )
                    OutlinedGoldButton(
                        text = "Submit Gate",
                        onClick = onOpenGates,
                        modifier = Modifier
                            .weight(1f)
                            .testTag("dashboard_submit_gate_btn")
                    )
                }
            }
        }

        // Live Session Countdown Banner
        if (nextLive != null) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = ElevatedSurface,
                    border = BorderStroke(1.dp, CandlestickEmerald.copy(alpha = 0.5f))
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(EmeraldContainerTint),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Radio,
                                        contentDescription = "Live Trading Session",
                                        tint = CrystalEmerald,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                                Column {
                                    Text(text = "NEXT LIVE DESK · $localTz", style = MonoLabel, color = CrystalEmerald)
                                    Text(text = "Starts in $countdownText", style = MonoMetricMedium, color = TextPrimaryInk)
                                }
                            }
                        }
                        Text(
                            text = nextLive.title,
                            style = MaterialTheme.typography.titleSmall,
                            color = TextPrimaryInk
                        )
                        EmeraldActionButton(
                            text = if (nextLive.liveNow) "Join Live Desk Room" else "View Schedule & Set Reminder",
                            onClick = onOpenLiveDesk,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("dashboard_join_live_btn")
                        )
                    }
                }
            }
        }

        // 4 KPI Journal Performance Strip (2x2 Grid)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Journal Performance",
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimaryInk
                    )
                    Text(
                        text = "Open Journal →",
                        style = MaterialTheme.typography.labelLarge,
                        color = SpecularGold,
                        modifier = Modifier
                            .heightIn(min = 48.dp)
                            .clickable { onOpenJournal() }
                            .padding(horizontal = 8.dp, vertical = 12.dp)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiCard(
                        title = "Logged Trades",
                        value = "${analytics.totalTrades}",
                        subtitle = "Discipline ${String.format(Locale.US, "%.0f%%", analytics.disciplinePercent)}",
                        valueColor = TextPrimaryInk,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        title = "Win Rate",
                        value = String.format(Locale.US, "%.1f%%", analytics.winRatePercent),
                        subtitle = "${analytics.winCount}W · ${analytics.lossCount}L · ${analytics.breakevenCount}BE",
                        valueColor = SpecularGold,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiCard(
                        title = "Average R",
                        value = String.format(Locale.US, "%+.2fR", analytics.averageR),
                        subtitle = "Expectancy ${String.format(Locale.US, "%+.2fR", analytics.expectancyR)}",
                        valueColor = if (analytics.averageR >= 0.0) CrystalEmerald else BearishCrimson,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        title = "Max Drawdown",
                        value = String.format(Locale.US, "-%.2fR", analytics.maxDrawdownR),
                        subtitle = "Peak to trough, in R",
                        valueColor = if (analytics.maxDrawdownR > 0.0) BearishCrimson else TextPrimaryInk,
                        accentColor = if (analytics.maxDrawdownR > 0.0) BearishCrimson else CandlestickEmerald,
                        warningHighlight = false,
                        modifier = Modifier.weight(1f)
                    )
                }

                if (analytics.equityCurve.isNotEmpty()) {
                    DeskCard(contentPadding = PaddingValues(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(text = "LIVE EQUITY CURVE (CUMULATIVE R)", style = MonoLabel, color = SpecularGold)
                            Text(
                                text = String.format(Locale.US, "%+.1fR", analytics.equityCurve.last().cumulativeR),
                                style = MonoMetricMedium,
                                color = if (analytics.equityCurve.last().cumulativeR >= 0.0) CrystalEmerald else BearishCrimson
                            )
                        }
                        Spacer(Modifier.height(8.dp))
                        EquityCurveChart(
                            points = analytics.equityCurve,
                            showUsd = false
                        )
                    }
                }
            }
        }

        // Quick Desk Utilities Row
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                QuickDeskTile(
                    icon = Icons.Default.Calculate,
                    label = "Risk Calc",
                    onClick = onOpenCalculator,
                    modifier = Modifier.weight(1f).testTag("quick_calc_btn")
                )
                QuickDeskTile(
                    icon = Icons.Default.CandlestickChart,
                    label = "Bar Replay",
                    onClick = onOpenReplay,
                    modifier = Modifier.weight(1f).testTag("quick_replay_btn")
                )
                QuickDeskTile(
                    icon = Icons.Default.UploadFile,
                    label = "Gate Upload",
                    onClick = onOpenGates,
                    modifier = Modifier.weight(1f).testTag("quick_gate_btn")
                )
            }
        }

        // Mentor Feedback & Desk Broadcasts
        item {
            DeskCard {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.NotificationsActive,
                        contentDescription = null,
                        tint = EagleGold,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = "Mentor Feedback & Announcements",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimaryInk
                    )
                }
                Spacer(Modifier.height(10.dp))
                if (state.announcements.isEmpty()) {
                    Text(
                        text = "No desk announcements yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondaryInk
                    )
                } else {
                    state.announcements.take(5).forEachIndexed { idx, ann ->
                        if (idx > 0) HorizontalDivider(color = SubtleHairline, modifier = Modifier.padding(vertical = 8.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            StatusPill(
                                text = ann.category.uppercase(),
                                tone = if (ann.category == "Gate") PillTone.EMERALD else PillTone.GOLD
                            )
                            Text(
                                text = ann.body,
                                style = MaterialTheme.typography.bodySmall,
                                color = TextPrimaryInk,
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }
            }
        }

        item {
            RiskDisclosureBanner(text = copy.riskNoticeShort)
        }
        }
    }
}

@Composable
private fun KpiCard(
    title: String,
    value: String,
    subtitle: String,
    valueColor: Color,
    modifier: Modifier = Modifier,
    accentColor: Color = EagleGold,
    warningHighlight: Boolean = false
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = if (warningHighlight) BearishCrimson.copy(alpha = 0.12f) else ElevatedSurface,
        border = BorderStroke(1.dp, if (warningHighlight) BearishCrimson else SubtleHairline)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(width = 3.dp, height = 12.dp)
                            .clip(RoundedCornerShape(50))
                            .background(if (warningHighlight) BearishCrimson else accentColor)
                    )
                    Text(text = title, style = MaterialTheme.typography.labelMedium, color = TextSecondaryInk)
                }
                if (warningHighlight) {
                    Icon(
                        imageVector = Icons.Outlined.WarningAmber,
                        contentDescription = "Drawdown Warning",
                        tint = BearishCrimson,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
            Text(text = value, style = MonoMetricLarge, color = valueColor)
            Text(text = subtitle, style = MaterialTheme.typography.labelSmall, color = TextSecondaryInk)
        }
    }
}

@Composable
private fun QuickDeskTile(
    icon: ImageVector,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.heightIn(min = 76.dp),
        shape = RoundedCornerShape(16.dp),
        color = ElevatedSurface,
        border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.25f)),
        onClick = onClick
    ) {
        Column(
            modifier = Modifier.padding(10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(GoldContainerTint),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = SpecularGold,
                    modifier = Modifier.size(19.dp)
                )
            }
            Spacer(Modifier.height(6.dp))
            Text(text = label, style = MaterialTheme.typography.labelMedium, color = TextPrimaryInk)
        }
    }
}
