package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.outlined.Gavel
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import com.example.data.firebase.TelegramAuthManager
import com.example.data.firebase.onGoogleSignInClicked
import com.example.data.seed.AcademySeedData
import com.example.data.seed.academyCopyFor
import com.example.ui.components.AchizzyCrestLogo
import com.example.ui.components.DeskCard
import com.example.ui.components.LocaleToggleChip
import com.example.ui.components.MarketTickerBar
import com.example.ui.components.PillTone
import com.example.ui.components.RiskDisclosureBanner
import com.example.ui.components.StatusPill
import com.example.ui.components.TelegramLoginWidget
import com.example.ui.components.TelegramUserData
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.BrushedPlatinum
import com.example.ui.theme.CandlestickEmerald
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricLarge
import com.example.ui.theme.MonoMetricMedium
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.theme.WorkstationSurface
import java.util.Locale
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WelcomeAuthScreen(
    onAuthSuccess: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    var locale by remember { mutableStateOf("EN") }
    var isSigningIn by remember { mutableStateOf(false) }
    var authError by remember { mutableStateOf<String?>(null) }
    var expandedPhase by remember { mutableIntStateOf(1) }
    var annualBilling by remember { mutableStateOf(true) }
    var expandedFaq by remember { mutableIntStateOf(0) }
    var showLegalSheet by remember { mutableStateOf(false) }
    var showTelegramWidget by remember { mutableStateOf(false) }
    var isTelegramSigningIn by remember { mutableStateOf(false) }

    // Interactive Hero Mini Risk Calculator
    var previewBalance by remember { mutableStateOf("5000") }
    var previewRiskPct by remember { mutableStateOf("1.0") }
    var previewStopPips by remember { mutableStateOf("25") }

    val balNum = previewBalance.toDoubleOrNull()?.coerceAtLeast(0.0) ?: 0.0
    val riskNum = previewRiskPct.toDoubleOrNull()?.coerceAtLeast(0.0) ?: 0.0
    val stopNum = previewStopPips.toDoubleOrNull()?.coerceAtLeast(1.0) ?: 1.0
    val riskAmount = (balNum * riskNum) / 100.0
    val lotSize = riskAmount / (stopNum * 10.0)

    val copy = remember(locale) { academyCopyFor(locale) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(ObsidianCanvas, WorkstationSurface.copy(alpha = 0.85f), ObsidianCanvas)
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            // Top Institutional Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(ObsidianCanvas)
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    AchizzyCrestLogo(size = 40.dp)
                    Column {
                        Text(
                            text = "ACHIZZYFX",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                            color = SpecularGold
                        )
                        Text(
                            text = "ACADEMY · EST. 2024",
                            style = MonoLabel,
                            color = BrushedPlatinum
                        )
                    }
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    LocaleToggleChip(locale = locale, onToggle = { locale = it })
                    IconButton(
                        onClick = { showLegalSheet = true },
                        modifier = Modifier.testTag("open_legal_button")
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Gavel,
                            contentDescription = "Legal and Risk Disclosure",
                            tint = SpecularGold,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }
            }

            MarketTickerBar(quotes = AcademySeedData.marketTicker)

            LazyColumn(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Hero Showcase & Google Sign-In CTA
                item {
                    DeskCard(
                        goldBorder = true,
                        contentPadding = PaddingValues(20.dp),
                        modifier = Modifier.widthIn(max = 640.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StatusPill(text = copy.eyebrow, tone = PillTone.GOLD)
                                AchizzyCrestLogo(size = 56.dp)
                            }

                            Text(
                                text = copy.heroHeadline,
                                style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.ExtraBold),
                                color = TextPrimaryInk
                            )
                            Text(
                                text = copy.heroSubtitle,
                                style = MaterialTheme.typography.bodyMedium,
                                color = TextSecondaryInk
                            )

                            Button(
                                onClick = {
                                    authError = null
                                    isSigningIn = true
                                    onGoogleSignInClicked(
                                        context = context,
                                        credentialManager = credentialManager,
                                        onAuthSuccess = {
                                            isSigningIn = false
                                            onAuthSuccess()
                                        },
                                        onAuthError = { msg ->
                                            isSigningIn = false
                                            authError = msg
                                        },
                                        scope = scope,
                                        onAuthCancelled = {
                                            isSigningIn = false
                                        }
                                    )
                                },
                                enabled = !isSigningIn,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .heightIn(min = 54.dp)
                                    .testTag("google_sign_in_button"),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = EagleGold,
                                    contentColor = ObsidianCanvas
                                )
                            ) {
                                if (isSigningIn) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(22.dp),
                                        color = ObsidianCanvas,
                                        strokeWidth = 2.5.dp
                                    )
                                } else {
                                    Icon(
                                        imageVector = Icons.Outlined.VerifiedUser,
                                        contentDescription = null,
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Spacer(Modifier.size(8.dp))
                                    Text(
                                        text = copy.googleCta,
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                    )
                                }
                            }

                            if (authError != null) {
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = BearishCrimson.copy(alpha = 0.14f),
                                    border = BorderStroke(1.dp, BearishCrimson.copy(alpha = 0.5f))
                                ) {
                                    Text(
                                        text = authError!!,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = BearishCrimson,
                                        modifier = Modifier.padding(12.dp)
                                    )
                                }
                            }

                            // OR Divider
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                HorizontalDivider(modifier = Modifier.weight(1f), color = SubtleHairline)
                                Text(text = "OR", style = MonoLabel, color = TextSecondaryInk)
                                HorizontalDivider(modifier = Modifier.weight(1f), color = SubtleHairline)
                            }

                            // Telegram Login
                            if (!showTelegramWidget) {
                                Surface(
                                    onClick = { showTelegramWidget = true },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .heightIn(min = 54.dp)
                                        .testTag("telegram_sign_in_button"),
                                    shape = RoundedCornerShape(14.dp),
                                    color = SpecularGold.copy(alpha = 0.08f),
                                    border = BorderStroke(1.5.dp, SpecularGold.copy(alpha = 0.6f))
                                ) {
                                    Box(
                                        modifier = Modifier.fillMaxWidth(),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = "Sign in with Telegram",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = SpecularGold
                                        )
                                    }
                                }
                            } else {
                                TelegramLoginWidget(
                                    onAuthSuccess = { userData ->
                                        isTelegramSigningIn = true
                                        authError = null
                                        scope.launch {
                                            TelegramAuthManager.verifyTelegramAuth(
                                                context = context,
                                                telegramId = userData.id,
                                                firstName = userData.firstName,
                                                lastName = userData.lastName,
                                                username = userData.username,
                                                photoUrl = userData.photoUrl,
                                                authDate = userData.authDate,
                                                hash = userData.hash
                                            ).onSuccess { session ->
                                                isTelegramSigningIn = false
                                                onAuthSuccess()
                                            }.onFailure { err ->
                                                isTelegramSigningIn = false
                                                authError = err.localizedMessage ?: "Telegram auth failed"
                                            }
                                        }
                                    },
                                    onAuthError = { msg ->
                                        authError = msg
                                    }
                                )
                                if (isTelegramSigningIn) {
                                    Text(
                                        text = "Verifying with AchizzyFX Desk...",
                                        style = MonoLabel,
                                        color = CrystalEmerald,
                                        modifier = Modifier.fillMaxWidth(),
                                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                                    )
                                }
                            }

                            // Core Pillars Strip
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                listOf(
                                    Triple("4 Phases", "Gate Verified", SpecularGold),
                                    Triple("1.0% Max", "Risk Mandate", CrystalEmerald),
                                    Triple("1:3 R:R", "Expectancy", TextPrimaryInk)
                                ).forEach { (valText, label, color) ->
                                    Surface(
                                        modifier = Modifier.weight(1f),
                                        shape = RoundedCornerShape(12.dp),
                                        color = ObsidianCanvas.copy(alpha = 0.85f),
                                        border = BorderStroke(1.dp, SubtleHairline)
                                    ) {
                                        Column(modifier = Modifier.padding(10.dp)) {
                                            Text(text = valText, style = MonoMetricMedium, color = color)
                                            Text(text = label, style = MaterialTheme.typography.labelSmall, color = TextSecondaryInk)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Live Interactive Risk Preview Card
                item {
                    DeskCard(
                        goldBorder = true,
                        modifier = Modifier.widthIn(max = 640.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(text = "LIVE RISK PREVIEW", style = MonoLabel, color = SpecularGold)
                                Text(
                                    text = "Size the trade before entry",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = TextPrimaryInk
                                )
                            }
                            StatusPill(text = "EUR/USD · XAU/USD", tone = PillTone.EMERALD)
                        }
                        Spacer(Modifier.height(12.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = previewBalance,
                                onValueChange = { previewBalance = it },
                                label = { Text("Balance ($)") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                modifier = Modifier
                                    .weight(1.2f)
                                    .testTag("preview_balance_input")
                            )
                            OutlinedTextField(
                                value = previewRiskPct,
                                onValueChange = { previewRiskPct = it },
                                label = { Text("Risk %") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                modifier = Modifier.weight(0.9f)
                            )
                            OutlinedTextField(
                                value = previewStopPips,
                                onValueChange = { previewStopPips = it },
                                label = { Text("SL Pips") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                modifier = Modifier.weight(0.9f)
                            )
                        }
                        Spacer(Modifier.height(12.dp))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(ObsidianCanvas, RoundedCornerShape(12.dp))
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text(text = "MAX AT RISK", style = MonoLabel, color = TextSecondaryInk)
                                Text(
                                    text = String.format(Locale.US, "$%.2f", riskAmount),
                                    style = MonoMetricLarge,
                                    color = SpecularGold
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(text = "STD LOT SIZE", style = MonoLabel, color = TextSecondaryInk)
                                Text(
                                    text = String.format(Locale.US, "%.2f lots", lotSize),
                                    style = MonoMetricLarge,
                                    color = CrystalEmerald
                                )
                            }
                        }
                    }
                }

                // 4-Phase Interactive Curriculum Roadmap
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 640.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        StatusPill(text = "THE ACHIZZY METHOD", tone = PillTone.GOLD)
                        Text(
                            text = copy.roadmapHeading,
                            style = MaterialTheme.typography.headlineSmall,
                            color = TextPrimaryInk
                        )
                        AcademySeedData.phaseDefinitions.forEach { phase ->
                            val isOpen = expandedPhase == phase.phaseNumber
                            DeskCard(
                                goldBorder = isOpen,
                                contentPadding = PaddingValues(14.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .heightIn(min = 48.dp)
                                        .clickable { expandedPhase = phase.phaseNumber },
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "PHASE 0${phase.phaseNumber}",
                                            style = MonoLabel,
                                            color = SpecularGold
                                        )
                                        Text(
                                            text = phase.title,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = TextPrimaryInk
                                        )
                                    }
                                    Icon(
                                        imageVector = if (isOpen) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                                        contentDescription = "Toggle Phase Details",
                                        tint = SpecularGold
                                    )
                                }
                                AnimatedVisibility(visible = isOpen) {
                                    Column(
                                        modifier = Modifier.padding(top = 10.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        HorizontalDivider(color = SubtleHairline)
                                        Text(
                                            text = phase.subtitle,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = TextSecondaryInk
                                        )
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Lock,
                                                contentDescription = null,
                                                tint = CrystalEmerald,
                                                modifier = Modifier.size(14.dp)
                                            )
                                            Text(
                                                text = "Unlock Gate: ${phase.gateTitle}",
                                                style = MaterialTheme.typography.labelMedium,
                                                color = CrystalEmerald
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Transparency & Membership Tiers
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 640.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        StatusPill(text = "TRANSPARENT PROCESS", tone = PillTone.EMERALD)
                        Text(
                            text = "Audited Desk Sample Metrics",
                            style = MaterialTheme.typography.titleLarge,
                            color = TextPrimaryInk
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(
                                "Win Rate" to "46.7%",
                                "Expectancy" to "+0.74R",
                                "Max DD" to "-4.8%"
                            ).forEach { (k, v) ->
                                DeskCard(modifier = Modifier.weight(1f), contentPadding = PaddingValues(12.dp)) {
                                    Text(text = k, style = MaterialTheme.typography.labelMedium, color = TextSecondaryInk)
                                    Text(text = v, style = MonoMetricMedium, color = SpecularGold)
                                }
                            }
                        }

                        Spacer(Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Academy Membership Tiers",
                                style = MaterialTheme.typography.titleLarge,
                                color = TextPrimaryInk
                            )
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = ElevatedSurface,
                                border = BorderStroke(1.dp, SubtleHairline),
                                onClick = { annualBilling = !annualBilling }
                            ) {
                                Text(
                                    text = if (annualBilling) "Annual (-20%)" else "Monthly",
                                    style = MonoLabel,
                                    color = SpecularGold,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)
                                )
                            }
                        }

                        listOf(
                            Triple("Foundation", "$0 / Free", listOf("Phase 1 Mechanics", "Position Size Calculator", "Weekly Public Outlook")),
                            Triple("Pro Academy", if (annualBilling) "$63/mo" else "$79/mo", listOf("Full Phases 1–4 Gated LMS", "Trade Journal & Bar Replay", "London/NY Live Desk & Mentor Grading")),
                            Triple("Executive Cohort", if (annualBilling) "$199/mo" else "$249/mo", listOf("8-Week Live Desk Cohort", "1-on-1 Weekly Journal Audits", "Prop-Firm Readiness Evaluations"))
                        ).forEachIndexed { idx, (name, price, perks) ->
                            DeskCard(goldBorder = idx == 1) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(text = name, style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                                    Text(text = price, style = MonoMetricMedium, color = SpecularGold)
                                }
                                Spacer(Modifier.height(8.dp))
                                perks.forEach { perk ->
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        modifier = Modifier.padding(vertical = 2.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Check,
                                            contentDescription = null,
                                            tint = CrystalEmerald,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Text(text = perk, style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                                    }
                                }
                            }
                        }
                    }
                }

                // FAQ + Persistent Risk Disclosure
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 640.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "Frequently Asked Questions",
                            style = MaterialTheme.typography.titleLarge,
                            color = TextPrimaryInk
                        )
                        listOf(
                            "Do you guarantee trading profits?" to "No. Margin FX/CFD trading carries substantial risk of loss. AchizzyFX Academy teaches verifiable risk math and structured execution—never guaranteed income.",
                            "How long does the 4-Phase track take?" to "Disciplined students typically take 8–16 weeks because Phase 3 requires 80 journaled backtest and forward-test demo trades.",
                            "Must I use a specific broker?" to "No. You can use any regulated broker for demo or live trading. Optional partner resources are always transparently labeled."
                        ).forEachIndexed { idx, (q, a) ->
                            DeskCard(contentPadding = PaddingValues(14.dp)) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .heightIn(min = 48.dp)
                                        .clickable { expandedFaq = if (expandedFaq == idx) -1 else idx },
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = q,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = TextPrimaryInk,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Icon(
                                        imageVector = if (expandedFaq == idx) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                                        contentDescription = "Expand FAQ",
                                        tint = SpecularGold
                                    )
                                }
                                AnimatedVisibility(visible = expandedFaq == idx) {
                                    Text(
                                        text = a,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = TextSecondaryInk,
                                        modifier = Modifier.padding(top = 6.dp)
                                    )
                                }
                            }
                        }

                        RiskDisclosureBanner(text = copy.riskNoticeShort)
                    }
                }
            }
        }
    }

    if (showLegalSheet) {
        ModalBottomSheet(
            onDismissRequest = { showLegalSheet = false },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = ElevatedSurface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .navigationBarsPadding(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                StatusPill(text = "COMPLIANCE · LAST UPDATED DEC 2026", tone = PillTone.GOLD)
                Text(
                    text = "Risk Disclosure & Terms of Education",
                    style = MaterialTheme.typography.titleLarge,
                    color = TextPrimaryInk
                )
                Text(
                    text = "1. Educational Purpose Only: All lessons, quizzes, chart drills, live breakdowns, and mentor reviews inside AchizzyFX Academy (Est. 2024) are strictly educational and do not constitute investment or financial advice.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Text(
                    text = "2. High Risk of Loss: Trading foreign exchange, spot gold (XAU/USD), and index CFDs on margin involves substantial risk. Never risk funds you cannot afford to lose. Historical sample or backtest results do not guarantee future performance.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Text(
                    text = "3. Privacy & Broker Independence: Student journal logs and gate reviews are stored privately per Google Account in Cloud Firestore. Students may use any regulated brokerage; AchizzyFX Academy never requests live trading passwords.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Spacer(Modifier.height(12.dp))
            }
        }
    }
}
