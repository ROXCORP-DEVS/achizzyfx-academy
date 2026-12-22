package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.ui.components.AchizzyCrestLogo
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.LocaleToggleChip
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.StatusPill
import com.example.ui.theme.EagleGold
import com.example.ui.theme.GoldContainerTint
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk

@Composable
fun OnboardingScreen(
    initialLocale: String,
    studentName: String,
    onComplete: (experienceLevel: String, preferredSession: String, locale: String) -> Unit
) {
    var step by remember { mutableIntStateOf(1) }
    var locale by remember { mutableStateOf(initialLocale) }
    var experienceLevel by remember { mutableStateOf("Beginner") }
    var preferredSession by remember { mutableStateOf("London") }
    var riskAccepted by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianCanvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        DeskCard(
            goldBorder = true,
            modifier = Modifier
                .widthIn(max = 560.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                StatusPill(text = "STEP $step OF 3 · ONBOARDING", tone = PillTone.GOLD)
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    LocaleToggleChip(locale = locale, onToggle = { locale = it })
                    AchizzyCrestLogo(size = 34.dp)
                }
            }

            Spacer(Modifier.height(16.dp))

            when (step) {
                1 -> {
                    Text(
                        text = if (locale == "HA") "Barka da zuwa, $studentName" else "Welcome, $studentName",
                        style = MaterialTheme.typography.headlineSmall,
                        color = TextPrimaryInk
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = if (locale == "HA") "Zaɓi matakin ƙwarewarka a cinikin Forex:" else "Select your current Forex & Gold trading experience:",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondaryInk
                    )
                    Spacer(Modifier.height(14.dp))
                    listOf(
                        "Beginner" to "Building pip/lot math, chart basics & demo discipline",
                        "Intermediate" to "Consistent structure mapping, refining 1:3 R:R risk engine",
                        "Advanced" to "Scaling execution audits & drawdown control"
                    ).forEach { (level, desc) ->
                        val selected = experienceLevel == level
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                                .heightIn(min = 56.dp)
                                .clickable { experienceLevel = level },
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) GoldContainerTint else ObsidianCanvas,
                            border = BorderStroke(1.dp, if (selected) EagleGold else SubtleHairline)
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(text = level, style = MaterialTheme.typography.titleMedium, color = if (selected) SpecularGold else TextPrimaryInk)
                                Text(text = desc, style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                            }
                        }
                    }
                    Spacer(Modifier.height(16.dp))
                    GoldPrimaryButton(
                        text = "Continue",
                        onClick = { step = 2 },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("onboarding_next_step1")
                    )
                }

                2 -> {
                    Text(
                        text = "Primary Execution Session",
                        style = MaterialTheme.typography.headlineSmall,
                        color = TextPrimaryInk
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "Your Live Desk reminders and journal filters will prioritize this session.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondaryInk
                    )
                    Spacer(Modifier.height(14.dp))
                    listOf(
                        "London" to "07:00 – 16:00 UTC · High EUR/USD, GBP/USD & XAU/USD liquidity",
                        "New York" to "13:00 – 21:00 UTC · London/NY overlap, USD CPI/NFP & NAS100",
                        "Asian" to "00:00 – 08:00 UTC · Range formation & JPY cross setups"
                    ).forEach { (sess, desc) ->
                        val selected = preferredSession == sess
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                                .heightIn(min = 56.dp)
                                .clickable { preferredSession = sess },
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) GoldContainerTint else ObsidianCanvas,
                            border = BorderStroke(1.dp, if (selected) EagleGold else SubtleHairline)
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(text = "$sess Session", style = MaterialTheme.typography.titleMedium, color = if (selected) SpecularGold else TextPrimaryInk)
                                Text(text = desc, style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                            }
                        }
                    }
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        OutlinedGoldButton(text = "Back", onClick = { step = 1 }, modifier = Modifier.weight(0.4f))
                        GoldPrimaryButton(
                            text = "Continue",
                            onClick = { step = 3 },
                            modifier = Modifier
                                .weight(0.6f)
                                .testTag("onboarding_next_step2")
                        )
                    }
                }

                3 -> {
                    Text(
                        text = "Mandatory Risk Disclosure",
                        style = MaterialTheme.typography.headlineSmall,
                        color = SpecularGold
                    )
                    Spacer(Modifier.height(10.dp))
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = ObsidianCanvas,
                        border = BorderStroke(1.dp, SubtleHairline)
                    ) {
                        Text(
                            text = "I acknowledge that leveraged Forex, spot Gold (XAU/USD), and Indices CFD trading carries substantial risk of capital loss. AchizzyFX Academy provides strictly educational content, analytical utilities, and execution coaching—never personalized financial advice or guaranteed profits. I agree to complete practical demo gates responsibly before risking live capital.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondaryInk,
                            modifier = Modifier.padding(14.dp)
                        )
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .clickable { riskAccepted = !riskAccepted }
                            .testTag("onboarding_risk_checkbox_row"),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = riskAccepted,
                            onCheckedChange = { riskAccepted = it },
                            colors = CheckboxDefaults.colors(
                                checkedColor = EagleGold,
                                checkmarkColor = ObsidianCanvas
                            )
                        )
                        Text(
                            text = "I accept the Risk Disclosure Statement",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextPrimaryInk
                        )
                    }
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        OutlinedGoldButton(text = "Back", onClick = { step = 2 }, modifier = Modifier.weight(0.35f))
                        EmeraldActionButton(
                            text = "Enter Academy Desk",
                            enabled = riskAccepted,
                            onClick = { onComplete(experienceLevel, preferredSession, locale) },
                            modifier = Modifier
                                .weight(0.65f)
                                .testTag("onboarding_finish_button")
                        )
                    }
                }
            }
        }
    }
}
