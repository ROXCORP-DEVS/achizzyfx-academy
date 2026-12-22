package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.model.TickerQuote
import com.example.ui.theme.AmberContainerTint
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CandlestickEmerald
import com.example.ui.theme.CrimsonContainerTint
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.DeepBronze
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.EmeraldContainerTint
import com.example.ui.theme.GoldContainerTint
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricSmall
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextMutedInk
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.theme.WarningAmber
import com.example.ui.theme.WorkstationSurface

enum class PillTone { GOLD, EMERALD, CRIMSON, AMBER, SLATE }

@Composable
fun AchizzyCrestLogo(
    size: Dp = 42.dp,
    modifier: Modifier = Modifier
) {
    val innerPadding = (size * 0.12f).coerceAtLeast(3.dp)
    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(
                Brush.radialGradient(
                    colors = listOf(
                        EagleGold.copy(alpha = 0.22f),
                        WorkstationSurface,
                        ObsidianCanvas
                    )
                )
            )
            .border(
                width = 1.25.dp,
                brush = Brush.linearGradient(
                    listOf(
                        SpecularGold.copy(alpha = 0.85f),
                        DeepBronze.copy(alpha = 0.45f),
                        CandlestickEmerald.copy(alpha = 0.55f)
                    )
                ),
                shape = CircleShape
            )
            .padding(innerPadding),
        contentAlignment = Alignment.Center
    ) {
        Image(
            painter = painterResource(id = R.drawable.achizzyfx_emblem_mark),
            contentDescription = "AchizzyFX Academy Emblem",
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize()
        )
    }
}

@Composable
fun DeskCard(
    modifier: Modifier = Modifier,
    goldBorder: Boolean = false,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    val surfaceBrush = if (goldBorder) {
        Brush.verticalGradient(
            colors = listOf(
                ElevatedSurface.copy(alpha = 0.92f),
                WorkstationSurface
            )
        )
    } else {
        Brush.verticalGradient(
            colors = listOf(
                WorkstationSurface,
                WorkstationSurface.copy(alpha = 0.96f)
            )
        )
    }
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = Color.Transparent,
        border = BorderStroke(
            width = if (goldBorder) 1.25.dp else 1.dp,
            brush = if (goldBorder) {
                Brush.linearGradient(
                    listOf(
                        SpecularGold.copy(alpha = 0.78f),
                        DeepBronze.copy(alpha = 0.35f),
                        CandlestickEmerald.copy(alpha = 0.35f)
                    )
                )
            } else {
                Brush.linearGradient(listOf(SubtleHairline, SubtleHairline.copy(alpha = 0.65f)))
            }
        )
    ) {
        Column(
            modifier = Modifier
                .background(surfaceBrush)
                .padding(contentPadding),
            content = content
        )
    }
}

@Composable
fun StatusPill(
    text: String,
    tone: PillTone = PillTone.SLATE,
    modifier: Modifier = Modifier
) {
    val (bg, border, fg) = when (tone) {
        PillTone.GOLD -> Triple(GoldContainerTint, EagleGold.copy(alpha = 0.45f), SpecularGold)
        PillTone.EMERALD -> Triple(EmeraldContainerTint, CandlestickEmerald.copy(alpha = 0.5f), CrystalEmerald)
        PillTone.CRIMSON -> Triple(CrimsonContainerTint, BearishCrimson.copy(alpha = 0.5f), BearishCrimson)
        PillTone.AMBER -> Triple(AmberContainerTint, WarningAmber.copy(alpha = 0.5f), WarningAmber)
        PillTone.SLATE -> Triple(ElevatedSurface, SubtleHairline, TextSecondaryInk)
    }
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(50),
        color = bg,
        border = BorderStroke(1.dp, border)
    ) {
        Text(
            text = text,
            style = MonoLabel,
            color = fg,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@Composable
fun GoldPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.heightIn(min = 48.dp),
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = EagleGold,
            contentColor = ObsidianCanvas,
            disabledContainerColor = ElevatedSurface,
            disabledContentColor = TextMutedInk
        )
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
        )
    }
}

@Composable
fun EmeraldActionButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.heightIn(min = 48.dp),
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = CandlestickEmerald,
            contentColor = ObsidianCanvas,
            disabledContainerColor = ElevatedSurface,
            disabledContentColor = TextMutedInk
        )
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
        )
    }
}

@Composable
fun OutlinedGoldButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.heightIn(min = 48.dp),
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.55f)),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = SpecularGold)
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}

@Composable
fun LocaleToggleChip(
    locale: String,
    onToggle: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .minimumInteractiveComponentSize()
            .testTag("locale_toggle_chip"),
        shape = RoundedCornerShape(10.dp),
        color = ElevatedSurface,
        border = BorderStroke(1.dp, SubtleHairline),
        onClick = { onToggle(if (locale == "HA") "EN" else "HA") }
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(
                text = "EN",
                style = MonoLabel,
                color = if (locale != "HA") SpecularGold else TextMutedInk,
                fontWeight = if (locale != "HA") FontWeight.Bold else FontWeight.Normal
            )
            Text(text = "/", style = MonoLabel, color = TextMutedInk)
            Text(
                text = "HA",
                style = MonoLabel,
                color = if (locale == "HA") CrystalEmerald else TextMutedInk,
                fontWeight = if (locale == "HA") FontWeight.Bold else FontWeight.Normal
            )
        }
    }
}

@Composable
fun MarketTickerBar(
    quotes: List<TickerQuote>,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .background(WorkstationSurface)
            .border(width = 0.5.dp, color = SubtleHairline)
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 14.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(18.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(
                modifier = Modifier
                    .size(7.dp)
                    .clip(CircleShape)
                    .background(CrystalEmerald)
            )
            Text(text = "DESK WATCH", style = MonoLabel, color = CrystalEmerald)
        }
        quotes.forEach { q ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(text = q.symbol, style = MonoMetricSmall, color = TextSecondaryInk)
                Text(text = q.price, style = MonoMetricSmall, color = TextPrimaryInk)
                Text(
                    text = q.changePct,
                    style = MonoMetricSmall,
                    color = if (q.bullish) CrystalEmerald else BearishCrimson
                )
            }
        }
    }
}

@Composable
fun RiskDisclosureBanner(
    text: String,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = WorkstationSurface,
        border = BorderStroke(1.dp, SubtleHairline),
        shape = RoundedCornerShape(12.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.Top
        ) {
            Icon(
                imageVector = Icons.Outlined.Shield,
                contentDescription = "Risk Disclosure Notice",
                tint = EagleGold,
                modifier = Modifier.size(18.dp)
            )
            Text(
                text = text,
                style = MaterialTheme.typography.bodySmall,
                color = TextSecondaryInk,
                lineHeight = 16.sp
            )
        }
    }
}

@Composable
fun AntiPiracyWatermarkOverlay(
    studentEmail: String,
    studentId: String,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .padding(12.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier.rotate(-16f),
            verticalArrangement = Arrangement.spacedBy(26.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            repeat(3) {
                Text(
                    text = "$studentEmail · ID:${studentId.take(8).uppercase()} · ACHIZZYFX",
                    style = MonoLabel,
                    color = SpecularGold.copy(alpha = 0.22f),
                    maxLines = 1
                )
            }
        }
    }
}
