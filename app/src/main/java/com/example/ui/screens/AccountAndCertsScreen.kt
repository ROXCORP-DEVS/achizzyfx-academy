package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.AccountBalance
import androidx.compose.material.icons.outlined.Gavel
import androidx.compose.material.icons.outlined.Payments
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.contactableEmail
import com.example.data.seed.AcademySeedData
import com.example.data.seed.academyCopyFor
import com.example.ui.components.AchizzyCrestLogo
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.LocaleToggleChip
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.RiskDisclosureBanner
import com.example.ui.components.StatusPill
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.GoldContainerTint
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricSmall
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextMutedInk
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.viewmodel.AcademyUiState
import java.util.TimeZone

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountAndCertsScreen(
    state: AcademyUiState.Ready,
    onSwitchRole: (String) -> Unit,
    onToggleLocale: (String) -> Unit,
    onOpenMentorPortal: () -> Unit,
    onSignOut: () -> Unit,
    onShowLocalToast: (String) -> Unit
) {
    val context = LocalContext.current
    val profile = state.profile
    val copy = remember(profile.locale) { academyCopyFor(profile.locale) }
    var showLegalSheet by remember { mutableStateOf(false) }

    val tzId = remember { TimeZone.getDefault().id }
    val isMentor = profile.viewRole == "mentor_admin"
    val phase4Approved = state.gateSubmissions.any { it.phaseNumber == 4L && it.status == "Approved" }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // 1. Trader Profile Header
        item {
            DeskCard(goldBorder = true) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        AchizzyCrestLogo(size = 54.dp)
                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text(
                                text = profile.displayName,
                                style = MaterialTheme.typography.titleLarge,
                                color = TextPrimaryInk
                            )
                            Text(
                                text = profile.contactableEmail ?: "No email on file",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondaryInk
                            )
                            Text(
                                text = "TZ: $tzId · ${profile.preferredSession} Desk",
                                style = MonoLabel,
                                color = SpecularGold
                            )
                        }
                    }
                    LocaleToggleChip(
                        locale = profile.locale,
                        onToggle = onToggleLocale
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))
                HorizontalDivider(color = SubtleHairline)
                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StatusPill(text = profile.tierName.uppercase(), tone = PillTone.GOLD)
                    StatusPill(text = "PHASE ${profile.currentPhase}", tone = PillTone.EMERALD)
                    StatusPill(text = profile.experienceLevel.uppercase(), tone = PillTone.SLATE)
                }
            }
        }

        // 2. Role & Tier Workspace Switcher
        item {
            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "WORKSPACE ROLE & TIER SWITCHER",
                        style = MonoLabel,
                        color = SpecularGold
                    )
                    StatusPill(
                        text = if (isMentor) "MENTOR MODE" else "STUDENT MODE",
                        tone = if (isMentor) PillTone.EMERALD else PillTone.SLATE
                    )
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Preview Foundation, Pro Academy, or switch to Mentor / Admin mode to grade your own Practical Gate submissions and unlock Phases in real time.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    val roles = listOf(
                        Triple("free_student", "Foundation", "role_chip_free"),
                        Triple("pro_member", "Pro Academy", "role_chip_pro"),
                        Triple("mentor_admin", "Mentor/Admin", "role_chip_mentor")
                    )
                    roles.forEach { (roleKey, label, tag) ->
                        FilterChip(
                            selected = profile.viewRole == roleKey,
                            onClick = { onSwitchRole(roleKey) },
                            label = { Text(label, maxLines = 1) },
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag(tag)
                        )
                    }
                }

                if (isMentor) {
                    Spacer(modifier = Modifier.height(12.dp))
                    GoldPrimaryButton(
                        text = "Open Mentor / Admin Portal",
                        onClick = onOpenMentorPortal,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("open_mentor_portal_button")
                    )
                }
            }
        }

        // 3. Unlockable Phase Completion Certificates
        item {
            Text(
                text = "VERIFIED PHASE CERTIFICATES",
                style = MonoLabel,
                color = SpecularGold
            )
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                AcademySeedData.phaseDefinitions.forEach { phase ->
                    val unlocked = if (phase.phaseNumber < 4) {
                        (phase.phaseNumber + 1L) in profile.unlockedPhases
                    } else {
                        phase4Approved
                    }
                    val certId = "${phase.certificatePrefix}-${profile.userId.take(6).uppercase()}"

                    DeskCard(goldBorder = unlocked) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(
                                    imageVector = if (unlocked) Icons.Filled.Verified else Icons.Filled.Lock,
                                    contentDescription = if (unlocked) "Certificate Earned" else "Certificate Locked",
                                    tint = if (unlocked) SpecularGold else TextMutedInk,
                                    modifier = Modifier.size(22.dp)
                                )
                                Column {
                                    Text(
                                        text = phase.title,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = if (unlocked) TextPrimaryInk else TextSecondaryInk
                                    )
                                    Text(
                                        text = if (unlocked) "ID: $certId · Verified by AchizzyFX Desk"
                                        else "Complete Phase ${phase.phaseNumber} Practical Gate to unlock",
                                        style = MonoLabel,
                                        color = if (unlocked) CrystalEmerald else TextMutedInk
                                    )
                                }
                            }
                            StatusPill(
                                text = if (unlocked) "EARNED" else "LOCKED",
                                tone = if (unlocked) PillTone.GOLD else PillTone.SLATE
                            )
                        }

                        if (unlocked) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = ObsidianCanvas,
                                border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.45f)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    AchizzyCrestLogo(size = 40.dp)
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "CERTIFICATE OF COMPETENCY",
                                            style = MonoLabel,
                                            color = SpecularGold
                                        )
                                        Text(
                                            text = profile.displayName,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = TextPrimaryInk,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = "AchizzyFX Academy · Est. 2024 · $certId",
                                            style = MonoLabel,
                                            color = TextSecondaryInk
                                        )
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.height(10.dp))
                            OutlinedGoldButton(
                                text = "Share Verification Record",
                                onClick = {
                                    val shareBody = buildString {
                                        appendLine("AchizzyFX Academy — Certificate of Competency")
                                        appendLine("Trader: ${profile.displayName}")
                                        appendLine("Milestone: ${phase.title}")
                                        appendLine("Verification ID: $certId")
                                        append("Discipline-first Forex & Gold Training · achizzyfx.com")
                                    }
                                    val intent = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_SUBJECT, "AchizzyFX Certificate · $certId")
                                        putExtra(Intent.EXTRA_TEXT, shareBody)
                                    }
                                    runCatching {
                                        context.startActivity(Intent.createChooser(intent, "Share Certificate"))
                                    }.onFailure {
                                        onShowLocalToast("Certificate ID $certId ready.")
                                    }
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("share_cert_phase_${phase.phaseNumber}")
                            )
                        }
                    }
                }
            }
        }

        // 4. Membership & Regional Billing Rails (Compliant — No Crypto Rails)
        item {
            DeskCard {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Payments,
                        contentDescription = "Membership and Billing",
                        tint = EagleGold,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = "MEMBERSHIP & REGIONAL BILLING RAILS",
                        style = MonoLabel,
                        color = SpecularGold
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Active Plan: ${profile.tierName} · Cloud Progress & Trade Journal Sync Enabled",
                    style = MaterialTheme.typography.titleSmall,
                    color = TextPrimaryInk
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Academy enrollment billing is managed securely on achizzyfx.com with supported fiat payment rails:",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    StatusPill(text = "PAYSTACK (NGN)", tone = PillTone.EMERALD)
                    StatusPill(text = "CARDS (STRIPE)", tone = PillTone.GOLD)
                    StatusPill(text = "BANK TRANSFER", tone = PillTone.SLATE)
                }
            }
        }

        // 5. Optional Partner Broker Resources (Strict IB Disclosure)
        item {
            DeskCard {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Outlined.AccountBalance,
                        contentDescription = "Optional Partner Broker Resources",
                        tint = EagleGold,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = "OPTIONAL PARTNER BROKER RESOURCES",
                        style = MonoLabel,
                        color = SpecularGold
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = GoldContainerTint,
                    border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.4f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "IB Disclosure: AchizzyFX Academy is strictly an educational institution and does not execute trades or hold client funds. Students are completely free to use any regulated broker of their choice for demo or live practice. Optional partner referrals may pay an Introducing Broker fee at zero extra cost to you.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextPrimaryInk,
                        modifier = Modifier.padding(10.dp)
                    )
                }
                Spacer(modifier = Modifier.height(10.dp))
                OutlinedGoldButton(
                    text = "Visit achizzyfx.com Resources",
                    onClick = {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://achizzyfx.com"))
                        runCatching { context.startActivity(intent) }
                            .onFailure { onShowLocalToast("Open https://achizzyfx.com in your browser.") }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("open_website_resources_button")
                )
            }
        }

        // 6. Legal & Compliance + Sign Out
        item {
            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedGoldButton(
                        text = "Risk & Legal Policy",
                        onClick = { showLegalSheet = true },
                        modifier = Modifier
                            .weight(1f)
                            .testTag("open_legal_sheet_button")
                    )
                    OutlinedButton(
                        onClick = onSignOut,
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 48.dp)
                            .testTag("sign_out_button"),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, BearishCrimson.copy(alpha = 0.6f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = BearishCrimson)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Logout,
                            contentDescription = "Sign Out",
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.size(6.dp))
                        Text("Sign Out", style = MaterialTheme.typography.labelLarge)
                    }
                }
            }
        }

        item {
            RiskDisclosureBanner(text = copy.riskNoticeShort)
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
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
                    .navigationBarsPadding()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Gavel,
                        contentDescription = "Compliance Policies",
                        tint = SpecularGold
                    )
                    Text(
                        text = "AchizzyFX Academy · Legal & Risk Compliance",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimaryInk
                    )
                }
                Text(
                    text = "1. High-Risk Warning: Trading foreign exchange, gold (XAU/USD), and equity indices on margin carries a high level of risk and may not be suitable for all individuals. Leverage can work against you as well as for you.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Text(
                    text = "2. Strictly Educational Platform: All curriculum lessons, chart markups, bar replay drills, position calculators, and live desk reviews are strictly educational. AchizzyFX Academy never provides individualized financial advice, managed accounts, or guaranteed profit signals.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Text(
                    text = "3. Credential Safety & Privacy: Never share live brokerage passwords or MT4/MT5 master passwords. Only your Google account identity and your self-entered educational records (progress, notes, journal logs, gate artifacts) are stored securely in your private cloud workspace.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Text(
                    text = "4. Refund & Conduct Policy: Zero-tolerance policy for piracy, unauthorized redistribution of watermarked materials, or signal spamming in community review threads.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                EmeraldActionButton(
                    text = "Understood",
                    onClick = { showLegalSheet = false },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
            }
        }
    }
}
