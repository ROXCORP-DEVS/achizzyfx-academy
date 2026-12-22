package com.example.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.data.math.AccountCurrency
import com.example.data.math.TradingInstrument
import com.example.data.math.TradingMath
import com.example.data.model.TradeEntry
import com.example.data.seed.AcademySeedData
import com.example.ui.components.CandlestickReplayCanvas
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.EquityCurveChart
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.SessionBreakdownBarChart
import com.example.ui.components.StatusPill
import com.example.ui.theme.AmberContainerTint
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricLarge
import com.example.ui.theme.MonoMetricMedium
import com.example.ui.theme.MonoMetricSmall
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.theme.WarningAmber
import com.example.ui.viewmodel.AcademyUiState
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun ToolkitHubScreen(
    state: AcademyUiState.Ready,
    initialSubTab: Int,
    onLogTrade: (TradeEntry) -> Unit,
    onShowLocalToast: (String) -> Unit
) {
    var activeSubTab by remember(initialSubTab) { mutableIntStateOf(initialSubTab.coerceIn(0, 2)) }

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf("Risk Calc", "Journal", "Bar Replay").forEachIndexed { idx, label ->
                FilterChip(
                    selected = activeSubTab == idx,
                    onClick = { activeSubTab = idx },
                    label = { Text(label) },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("toolkit_tab_$idx")
                )
            }
        }

        when (activeSubTab) {
            0 -> PositionCalculatorContent(onCopied = onShowLocalToast)
            1 -> TradeJournalContent(state = state, onLogTrade = onLogTrade)
            2 -> BarReplayDrillContent()
        }
    }
}

@Composable
private fun PositionCalculatorContent(
    onCopied: (String) -> Unit
) {
    val context = LocalContext.current
    var currency by remember { mutableStateOf(AccountCurrency.USD) }
    var instrument by remember { mutableStateOf(TradingInstrument.XAU_USD) }
    var balanceText by remember { mutableStateOf("10000") }
    var isPercentMode by remember { mutableStateOf(true) }
    var riskText by remember { mutableStateOf("1.0") }
    var slText by remember { mutableStateOf("20") }

    val result = remember(currency, instrument, balanceText, isPercentMode, riskText, slText) {
        TradingMath.calculatePositionSize(
            currency = currency,
            balance = balanceText.toDoubleOrNull() ?: 0.0,
            isPercentMode = isPercentMode,
            riskInput = riskText.toDoubleOrNull() ?: 0.0,
            stopLossDistance = slText.toDoubleOrNull() ?: 1.0,
            instrument = instrument
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (result.exceedsSafetyRule) {
            item {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = AmberContainerTint,
                    border = BorderStroke(1.dp, WarningAmber)
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(imageVector = Icons.Outlined.WarningAmber, contentDescription = "High Risk Alert", tint = WarningAmber)
                        Text(
                            text = "Risk Alert: ${String.format(Locale.US, "%.2f%%", result.effectiveRiskPercent)} exceeds the AchizzyFX 2.0% ceiling. Consider reducing position size.",
                            style = MaterialTheme.typography.bodySmall,
                            color = WarningAmber
                        )
                    }
                }
            }
        }

        item {
            DeskCard {
                Text(text = "ACCOUNT CURRENCY", style = MonoLabel, color = SpecularGold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 6.dp)) {
                    AccountCurrency.entries.forEach { curr ->
                        FilterChip(
                            selected = currency == curr,
                            onClick = { currency = curr },
                            label = { Text("${curr.code} (${curr.symbol})", style = MonoLabel) }
                        )
                    }
                }

                Text(text = "INSTRUMENT", style = MonoLabel, color = SpecularGold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(vertical = 6.dp)) {
                    items(TradingInstrument.entries) { inst ->
                        FilterChip(
                            selected = instrument == inst,
                            onClick = { instrument = inst },
                            label = { Text(inst.symbol, style = MonoLabel) }
                        )
                    }
                }

                Spacer(Modifier.height(6.dp))
                OutlinedTextField(
                    value = balanceText,
                    onValueChange = { balanceText = it },
                    label = { Text("Account Balance (${currency.symbol})") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("calc_balance_input")
                )

                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(
                        selected = isPercentMode,
                        onClick = { isPercentMode = true },
                        label = { Text("% of Balance") }
                    )
                    FilterChip(
                        selected = !isPercentMode,
                        onClick = { isPercentMode = false },
                        label = { Text("Fixed (${currency.symbol})") }
                    )
                }

                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = riskText,
                        onValueChange = { riskText = it },
                        label = { Text(if (isPercentMode) "Risk %" else "Fixed (${currency.symbol})") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("calc_risk_input")
                    )
                    OutlinedTextField(
                        value = slText,
                        onValueChange = { slText = it },
                        label = { Text("SL (${instrument.unitLabel})") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("calc_sl_input")
                    )
                }
            }
        }

        // Outputs Card
        item {
            DeskCard(goldBorder = true) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = "STANDARD LOTS (1.00)", style = MonoLabel, color = TextSecondaryInk)
                        Text(
                            text = String.format(Locale.US, "%.2f", result.standardLots),
                            style = MonoMetricLarge,
                            color = SpecularGold
                        )
                    }
                    OutlinedGoldButton(
                        text = "Copy Lots",
                        onClick = {
                            val lotStr = String.format(Locale.US, "%.2f", result.standardLots)
                            val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                            cm.setPrimaryClip(ClipData.newPlainText("AchizzyFX Lots", lotStr))
                            onCopied("Copied $lotStr standard lots to clipboard.")
                        },
                        modifier = Modifier.testTag("copy_lots_btn")
                    )
                }
                Spacer(Modifier.height(10.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(ObsidianCanvas, RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text(text = "MINI LOTS", style = MonoLabel, color = TextSecondaryInk)
                        Text(text = String.format(Locale.US, "%.2f", result.miniLots), style = MonoMetricMedium, color = TextPrimaryInk)
                    }
                    Column {
                        Text(text = "MICRO LOTS", style = MonoLabel, color = TextSecondaryInk)
                        Text(text = String.format(Locale.US, "%.1f", result.microLots), style = MonoMetricMedium, color = TextPrimaryInk)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(text = "PIP VALUE", style = MonoLabel, color = TextSecondaryInk)
                        Text(
                            text = "${currency.symbol}${String.format(Locale.US, "%.2f", result.pipValueAccount)}",
                            style = MonoMetricMedium,
                            color = CrystalEmerald
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Amount at Risk: ${currency.symbol}${String.format(Locale.US, "%,.2f", result.amountAtRiskAccount)} (${String.format(Locale.US, "%.2f%%", result.effectiveRiskPercent)})",
                    style = MonoMetricSmall,
                    color = TextPrimaryInk
                )
            }
        }

        // Risk-to-Reward Target Projection Table
        item {
            DeskCard {
                Text(text = "RISK-TO-REWARD TARGET PROJECTION", style = MonoLabel, color = SpecularGold)
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    result.rProjections.forEach { (rMult, profit) ->
                        Surface(
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(10.dp),
                            color = ObsidianCanvas,
                            border = BorderStroke(1.dp, SubtleHairline)
                        ) {
                            Column(
                                modifier = Modifier.padding(10.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(text = "${rMult}R", style = MonoLabel, color = TextSecondaryInk)
                                Text(
                                    text = "+${currency.symbol}${String.format(Locale.US, "%,.0f", profit)}",
                                    style = MonoMetricSmall,
                                    color = CrystalEmerald
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TradeJournalContent(
    state: AcademyUiState.Ready,
    onLogTrade: (TradeEntry) -> Unit
) {
    var showUsd by remember { mutableStateOf(false) }
    var pairFilter by remember { mutableStateOf("ALL") }
    var complianceFilter by remember { mutableStateOf("ALL") }
    var showLogSheet by remember { mutableStateOf(false) }
    var selectedTrade by remember { mutableStateOf<TradeEntry?>(null) }

    val analytics = state.analytics
    val filteredTrades = remember(state.trades, pairFilter, complianceFilter) {
        state.trades.filter { t ->
            (pairFilter == "ALL" || t.pair == pairFilter) &&
                (complianceFilter == "ALL" || (complianceFilter == "PLAN" && t.followedPlan) || (complianceFilter == "VIOLATION" && !t.followedPlan))
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(text = "Trade Journal & Expectancy", style = MaterialTheme.typography.titleLarge, color = TextPrimaryInk)
                    Text(
                        text = "E = (Win% × AvgWin) − (Loss% × AvgLoss)",
                        style = MonoLabel,
                        color = TextSecondaryInk
                    )
                }
                GoldPrimaryButton(
                    text = "+ Log Trade",
                    onClick = { showLogSheet = true },
                    modifier = Modifier.testTag("journal_open_log_btn")
                )
            }
        }

        // Analytics Strip
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                DeskCard(modifier = Modifier.weight(1f), contentPadding = PaddingValues(12.dp)) {
                    Text(text = "EXPECTANCY", style = MonoLabel, color = TextSecondaryInk)
                    Text(
                        text = String.format(Locale.US, "%+.2fR", analytics.expectancyR),
                        style = MonoMetricMedium,
                        color = if (analytics.expectancyR >= 0) CrystalEmerald else BearishCrimson
                    )
                }
                DeskCard(modifier = Modifier.weight(1f), contentPadding = PaddingValues(12.dp)) {
                    Text(text = "PROFIT FACTOR", style = MonoLabel, color = TextSecondaryInk)
                    Text(
                        text = analytics.profitFactor?.let { String.format(Locale.US, "%.2f", it) }
                            ?: if (analytics.winCount > 0 && analytics.lossCount == 0) "∞" else "—",
                        style = MonoMetricMedium,
                        color = SpecularGold
                    )
                }
                DeskCard(modifier = Modifier.weight(1f), contentPadding = PaddingValues(12.dp)) {
                    Text(text = "DISCIPLINE", style = MonoLabel, color = TextSecondaryInk)
                    Text(text = String.format(Locale.US, "%.0f%%", analytics.disciplinePercent), style = MonoMetricMedium, color = TextPrimaryInk)
                }
            }
        }

        // Equity Curve Card
        item {
            DeskCard(goldBorder = true) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(text = "CUMULATIVE EQUITY CURVE", style = MonoLabel, color = SpecularGold)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(selected = !showUsd, onClick = { showUsd = false }, label = { Text("R", style = MonoLabel) })
                        FilterChip(selected = showUsd, onClick = { showUsd = true }, label = { Text("$", style = MonoLabel) })
                    }
                }
                Spacer(Modifier.height(8.dp))
                EquityCurveChart(points = analytics.equityCurve, showUsd = showUsd)
            }
        }

        // Session Breakdown
        item {
            DeskCard {
                Text(text = "PERFORMANCE BY TRADING SESSION", style = MonoLabel, color = SpecularGold)
                Spacer(Modifier.height(8.dp))
                SessionBreakdownBarChart(sessions = analytics.sessionBreakdowns)
            }
        }

        // Filters
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(listOf("ALL", "XAU/USD", "EUR/USD", "GBP/USD", "NAS100", "USD/JPY")) { p ->
                    FilterChip(selected = pairFilter == p, onClick = { pairFilter = p }, label = { Text(p, style = MonoLabel) })
                }
            }
            Spacer(Modifier.height(4.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = complianceFilter == "ALL", onClick = { complianceFilter = "ALL" }, label = { Text("All Trades") })
                FilterChip(selected = complianceFilter == "PLAN", onClick = { complianceFilter = "PLAN" }, label = { Text("Followed Plan") })
                FilterChip(selected = complianceFilter == "VIOLATION", onClick = { complianceFilter = "VIOLATION" }, label = { Text("Rule Violations") })
            }
        }

        // Trade Rows
        items(filteredTrades, key = { it.id }) { trade ->
            DeskCard(
                contentPadding = PaddingValues(12.dp),
                modifier = Modifier
                    .clickable { selectedTrade = trade }
                    .testTag("trade_row_${trade.id}")
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = "${trade.pair} · ${trade.direction}", style = MaterialTheme.typography.titleSmall, color = TextPrimaryInk)
                        Text(text = "${trade.date} · ${trade.session} · ${trade.setupTag}", style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            text = String.format(Locale.US, "%+.2fR", trade.actualR),
                            style = MonoMetricMedium,
                            color = when (trade.outcome) {
                                "Win" -> CrystalEmerald
                                "Loss" -> BearishCrimson
                                else -> TextSecondaryInk
                            }
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            StatusPill(text = trade.emotion, tone = if (trade.emotion == "Calm") PillTone.SLATE else PillTone.AMBER)
                            StatusPill(
                                text = if (trade.followedPlan) "Plan OK" else "Violation",
                                tone = if (trade.followedPlan) PillTone.EMERALD else PillTone.CRIMSON
                            )
                        }
                    }
                }
            }
        }
    }

    // Trade Detail Audit Bottom Sheet
    if (selectedTrade != null) {
        val t = selectedTrade!!
        ModalBottomSheet(
            onDismissRequest = { selectedTrade = null },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = ElevatedSurface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .navigationBarsPadding(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(text = "Execution Audit · ${t.pair}", style = MaterialTheme.typography.titleLarge, color = TextPrimaryInk)
                    StatusPill(text = t.outcome, tone = if (t.outcome == "Win") PillTone.EMERALD else if (t.outcome == "Loss") PillTone.CRIMSON else PillTone.SLATE)
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(ObsidianCanvas, RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column { Text("ENTRY", style = MonoLabel, color = TextSecondaryInk); Text("${t.entryPrice}", style = MonoMetricSmall, color = TextPrimaryInk) }
                    Column { Text("STOP LOSS", style = MonoLabel, color = TextSecondaryInk); Text("${t.stopLoss}", style = MonoMetricSmall, color = BearishCrimson) }
                    Column { Text("TAKE PROFIT", style = MonoLabel, color = TextSecondaryInk); Text("${t.takeProfit}", style = MonoMetricSmall, color = CrystalEmerald) }
                }
                Text(text = "Pre-Trade Thesis", style = MonoLabel, color = SpecularGold)
                Text(text = t.preNote.ifBlank { "No pre-trade notes recorded." }, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                Text(text = "Post-Trade Review", style = MonoLabel, color = SpecularGold)
                Text(text = t.postNote.ifBlank { "No post-trade notes recorded." }, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                Spacer(Modifier.height(10.dp))
            }
        }
    }

    // Log New Trade Modal Bottom Sheet
    if (showLogSheet) {
        LogTradeBottomSheet(
            onDismiss = { showLogSheet = false },
            onSave = { entry ->
                onLogTrade(entry)
                showLogSheet = false
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LogTradeBottomSheet(
    onDismiss: () -> Unit,
    onSave: (TradeEntry) -> Unit
) {
    var pair by remember { mutableStateOf("XAU/USD") }
    var direction by remember { mutableStateOf("Long") }
    var session by remember { mutableStateOf("London") }
    var outcome by remember { mutableStateOf("Win") }
    var emotion by remember { mutableStateOf("Calm") }
    var riskPct by remember { mutableStateOf("1.0") }
    var actualR by remember { mutableStateOf("3.0") }
    var setupTag by remember { mutableStateOf("London Sweep + FVG") }
    var followedPlan by remember { mutableStateOf(true) }
    var preNote by remember { mutableStateOf("") }
    var postNote by remember { mutableStateOf("") }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = ElevatedSurface
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(text = "Log Structured Trade", style = MaterialTheme.typography.titleLarge, color = SpecularGold)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(listOf("XAU/USD", "EUR/USD", "GBP/USD", "NAS100", "USD/JPY")) { p ->
                    FilterChip(selected = pair == p, onClick = { pair = p }, label = { Text(p, style = MonoLabel) })
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Long", "Short").forEach { d ->
                    FilterChip(selected = direction == d, onClick = { direction = d }, label = { Text(d) })
                }
                listOf("Win", "Loss", "BE").forEach { o ->
                    FilterChip(
                        selected = outcome == o,
                        onClick = {
                            outcome = o
                            actualR = when (o) {
                                "Loss" -> "-1.0"
                                "BE" -> "0.0"
                                else -> "3.0"
                            }
                        },
                        label = { Text(o) }
                    )
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Asian", "London", "New York").forEach { s ->
                    FilterChip(selected = session == s, onClick = { session = s }, label = { Text(s) })
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = riskPct,
                    onValueChange = { riskPct = it },
                    label = { Text("Risk %") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = actualR,
                    onValueChange = { actualR = it },
                    label = { Text("Actual R") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.weight(1f)
                )
            }
            OutlinedTextField(
                value = setupTag,
                onValueChange = { setupTag = it },
                label = { Text("Playbook Setup Tag") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Text(text = "EMOTIONAL STATE", style = MonoLabel, color = TextSecondaryInk)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("Calm", "FOMO", "Revenge", "Hesitant").forEach { em ->
                    FilterChip(selected = emotion == em, onClick = { emotion = em }, label = { Text(em) })
                }
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = "Followed Playbook Checklist 100%", style = MaterialTheme.typography.bodyMedium, color = TextPrimaryInk)
                Switch(
                    checked = followedPlan,
                    onCheckedChange = { followedPlan = it },
                    colors = SwitchDefaults.colors(checkedTrackColor = EagleGold)
                )
            }
            OutlinedTextField(
                value = preNote,
                onValueChange = { preNote = it },
                label = { Text("Pre-Trade Thesis") },
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = postNote,
                onValueChange = { postNote = it },
                label = { Text("Post-Trade Reflection") },
                modifier = Modifier.fillMaxWidth()
            )
            GoldPrimaryButton(
                text = "Save Trade to Cloud Journal",
                onClick = {
                    val rVal = actualR.toDoubleOrNull() ?: 0.0
                    val riskVal = riskPct.toDoubleOrNull()?.coerceIn(0.1, 10.0) ?: 1.0
                    val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                    onSave(
                        TradeEntry(
                            date = today,
                            pair = pair,
                            direction = direction,
                            session = session,
                            entryPrice = if (pair == "XAU/USD") 2642.0 else 1.0840,
                            stopLoss = if (pair == "XAU/USD") 2634.0 else 1.0820,
                            takeProfit = if (pair == "XAU/USD") 2666.0 else 1.0900,
                            riskPercent = riskVal,
                            actualR = rVal,
                            pnlUsd = rVal * (riskVal * 100.0),
                            outcome = outcome,
                            setupTag = setupTag,
                            followedPlan = followedPlan,
                            emotion = emotion,
                            preNote = preNote.ifBlank { "Logged from AchizzyFX mobile desk." },
                            postNote = postNote.ifBlank { if (followedPlan) "Followed rules." else "Flagged for weekly audit." }
                        )
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("save_trade_confirm_btn")
            )
            Spacer(Modifier.height(14.dp))
        }
    }
}

@Composable
private fun BarReplayDrillContent() {
    var instrument by remember { mutableStateOf("XAU/USD") }
    val allCandles = remember(instrument) { AcademySeedData.generateOhlcSeries(instrument, 160) }
    var cursor by remember(instrument) { mutableIntStateOf(65) }
    var playing by remember(instrument) { mutableStateOf(false) }
    var simSide by remember { mutableStateOf("Long") }

    var simEntry by remember(instrument) { mutableStateOf<Double?>(null) }
    var simSl by remember(instrument) { mutableStateOf<Double?>(null) }
    var simTp by remember(instrument) { mutableStateOf<Double?>(null) }
    var simOutcome by remember(instrument) { mutableStateOf<String?>(null) }

    val visibleCandles = allCandles.take(cursor)
    val latestCandle = visibleCandles.lastOrNull()

    // Evaluate simulated TP / SL hits whenever cursor advances
    LaunchedEffect(cursor, simEntry, simSl, simTp, simSide) {
        val bar = allCandles.getOrNull(cursor - 1) ?: return@LaunchedEffect
        val sl = simSl ?: return@LaunchedEffect
        val tp = simTp ?: return@LaunchedEffect
        if (simOutcome == null) {
            if (simSide == "Long") {
                when {
                    bar.low <= sl -> {
                        simOutcome = "SL Hit (-1.0R)"
                        playing = false
                    }
                    bar.high >= tp -> {
                        simOutcome = "TP Hit (+3.0R)"
                        playing = false
                    }
                }
            } else {
                when {
                    bar.high >= sl -> {
                        simOutcome = "SL Hit (-1.0R)"
                        playing = false
                    }
                    bar.low <= tp -> {
                        simOutcome = "TP Hit (+3.0R)"
                        playing = false
                    }
                }
            }
        }
    }

    LaunchedEffect(playing) {
        while (playing && cursor < allCandles.size) {
            delay(520L)
            cursor = (cursor + 1).coerceAtMost(allCandles.size)
            if (cursor >= allCandles.size) playing = false
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("XAU/USD", "EUR/USD").forEach { inst ->
                        FilterChip(
                            selected = instrument == inst,
                            onClick = { instrument = inst },
                            label = { Text(inst, style = MonoLabel) }
                        )
                    }
                }
                Text(
                    text = "Bar $cursor / ${allCandles.size}",
                    style = MonoLabel,
                    color = SpecularGold
                )
            }
        }

        item {
            DeskCard(goldBorder = true) {
                if (latestCandle != null) {
                    val fmt = if (instrument == "XAU/USD") "%.2f" else "%.5f"
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "C: ${String.format(Locale.US, fmt, latestCandle.close)}",
                            style = MonoMetricMedium,
                            color = TextPrimaryInk
                        )
                        if (simOutcome != null) {
                            StatusPill(
                                text = simOutcome!!,
                                tone = if (simOutcome!!.contains("TP")) PillTone.EMERALD else PillTone.CRIMSON
                            )
                        } else if (simEntry != null) {
                            StatusPill(text = "ACTIVE $simSide 1:3 BOX", tone = PillTone.GOLD)
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                CandlestickReplayCanvas(
                    candles = visibleCandles,
                    simEntry = simEntry,
                    simSl = simSl,
                    simTp = simTp
                )
                Spacer(Modifier.height(12.dp))

                // Replay Controls
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedGoldButton(
                        text = if (playing) "Pause" else "Play",
                        onClick = { playing = !playing },
                        modifier = Modifier
                            .weight(1f)
                            .testTag("replay_play_btn")
                    )
                    GoldPrimaryButton(
                        text = "Step +1",
                        onClick = { cursor = (cursor + 1).coerceAtMost(allCandles.size) },
                        modifier = Modifier
                            .weight(1f)
                            .testTag("replay_step_btn")
                    )
                    OutlinedGoldButton(
                        text = "Reset",
                        onClick = {
                            playing = false
                            cursor = 65
                            simEntry = null
                            simSl = null
                            simTp = null
                            simOutcome = null
                        },
                        modifier = Modifier.weight(0.8f)
                    )
                }

                HorizontalDivider(color = SubtleHairline, modifier = Modifier.padding(vertical = 12.dp))

                // Simulated Long / Short Risk Box Placement
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FilterChip(selected = simSide == "Long", onClick = { simSide = "Long" }, label = { Text("Long") })
                    FilterChip(selected = simSide == "Short", onClick = { simSide = "Short" }, label = { Text("Short") })
                    EmeraldActionButton(
                        text = "Place 1:3 Box",
                        onClick = {
                            val bar = latestCandle ?: return@EmeraldActionButton
                            val riskDist = if (instrument == "XAU/USD") 7.5 else 0.0020
                            simEntry = bar.close
                            simSl = if (simSide == "Long") bar.close - riskDist else bar.close + riskDist
                            simTp = if (simSide == "Long") bar.close + riskDist * 3 else bar.close - riskDist * 3
                            simOutcome = null
                        },
                        modifier = Modifier
                            .weight(1f)
                            .testTag("replay_place_box_btn")
                    )
                }

                if (simEntry != null && simSl != null && simTp != null) {
                    val fmt = if (instrument == "XAU/USD") "%.2f" else "%.5f"
                    Spacer(Modifier.height(8.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(ObsidianCanvas, RoundedCornerShape(10.dp))
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("EN: ${String.format(Locale.US, fmt, simEntry)}", style = MonoLabel, color = SpecularGold)
                        Text("SL: ${String.format(Locale.US, fmt, simSl)}", style = MonoLabel, color = BearishCrimson)
                        Text("TP: ${String.format(Locale.US, fmt, simTp)}", style = MonoLabel, color = CrystalEmerald)
                    }
                }
            }
        }
    }
}
