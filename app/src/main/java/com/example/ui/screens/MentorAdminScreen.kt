package com.example.ui.screens

import androidx.activity.compose.BackHandler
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.FactCheck
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LibraryAdd
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.data.model.GateSubmission
import com.example.data.model.StudentMonitorRow
import com.example.data.model.contactableEmail
import com.example.data.seed.AcademySeedData
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.StatusPill
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CandlestickEmerald
import com.example.ui.theme.CrimsonContainerTint
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricMedium
import com.example.ui.theme.MonoMetricSmall
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextMutedInk
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.viewmodel.AcademyUiState
import java.util.Locale

@Composable
fun MentorAdminScreen(
    state: AcademyUiState.Ready,
    onBack: () -> Unit,
    onGradeGate: (submission: GateSubmission, decision: String, feedback: String) -> Unit,
    onPublishLesson: (phaseNumber: Int, title: String, durationMinutes: Int, summary: String) -> Unit,
    onScheduleSession: (title: String, sessionType: String, pairFocus: String, scheduledLabel: String, durationMinutes: Int) -> Unit,
    onPublishAnnouncement: (String) -> Unit
) {
    BackHandler { onBack() }

    var activeTab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Gate Queue", "Curriculum CMS", "Students", "Live & Broadcasts")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianCanvas)
    ) {
        // Mentor Portal Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier.testTag("mentor_portal_back_button")
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Return to Student Portal",
                        tint = TextPrimaryInk
                    )
                }
                Column {
                    Text(
                        text = "MENTOR / ADMIN PORTAL",
                        style = MonoLabel,
                        color = SpecularGold
                    )
                    Text(
                        text = "AchizzyFX Desk Operations",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimaryInk
                    )
                }
            }
            StatusPill(text = "ADMIN ACTIVE", tone = PillTone.GOLD)
        }

        // Sub-Tab Selector
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(tabs.indices.toList()) { idx ->
                FilterChip(
                    selected = activeTab == idx,
                    onClick = { activeTab = idx },
                    label = { Text(tabs[idx]) },
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("mentor_tab_$idx")
                )
            }
        }

        when (activeTab) {
            0 -> MentorGateQueueTab(state = state, onGradeGate = onGradeGate)
            1 -> MentorCurriculumCmsTab(state = state, onPublishLesson = onPublishLesson)
            2 -> MentorStudentMonitorTab(state = state)
            else -> MentorLiveAndBroadcastTab(
                state = state,
                onScheduleSession = onScheduleSession,
                onPublishAnnouncement = onPublishAnnouncement
            )
        }
    }
}

@Composable
private fun MentorGateQueueTab(
    state: AcademyUiState.Ready,
    onGradeGate: (GateSubmission, String, String) -> Unit
) {
    val submissions = state.gateSubmissions
    val pendingCount = submissions.count { it.status == "Pending Review" }
    val approvedCount = submissions.count { it.status == "Approved" }
    val revisionCount = submissions.count { it.status == "Revision Requested" }

    var selectedId by remember(submissions) {
        mutableStateOf(
            submissions.firstOrNull { it.status == "Pending Review" }?.id
                ?: submissions.firstOrNull()?.id
                ?: ""
        )
    }
    val selected = submissions.firstOrNull { it.id == selectedId } ?: submissions.firstOrNull()

    var rubricStructure by remember(selected?.id) { mutableStateOf(true) }
    var rubricRisk by remember(selected?.id) { mutableStateOf(true) }
    var rubricInvalidation by remember(selected?.id) { mutableStateOf(true) }
    var feedbackText by remember(selected?.id) {
        mutableStateOf(
            selected?.mentorFeedback
                ?: "Clean HTF structure and clear invalidation level. Risk capped within desk rules."
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Queue KPI Summary
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                QueueKpiTile("PENDING", pendingCount.toString(), PillTone.AMBER, Modifier.weight(1f))
                QueueKpiTile("APPROVED", approvedCount.toString(), PillTone.EMERALD, Modifier.weight(1f))
                QueueKpiTile("REVISION", revisionCount.toString(), PillTone.CRIMSON, Modifier.weight(1f))
            }
        }

        if (submissions.isEmpty()) {
            item {
                DeskCard {
                    Text(
                        text = "No Gate Submissions Yet",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimaryInk
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Submit a Practical Gate artifact in Learn → Gate Submissions to test live Mentor grading and automatic Next Phase unlocking.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondaryInk
                    )
                }
            }
        } else {
            // Submission Selector List
            item {
                Text(
                    text = "PRACTICAL GATE QUEUE (${submissions.size})",
                    style = MonoLabel,
                    color = SpecularGold
                )
            }

            items(submissions, key = { it.id }) { item ->
                val isSelected = item.id == selected?.id
                val tone = when (item.status) {
                    "Approved" -> PillTone.EMERALD
                    "Revision Requested" -> PillTone.CRIMSON
                    else -> PillTone.AMBER
                }
                DeskCard(
                    goldBorder = isSelected,
                    modifier = Modifier
                        .clickable { selectedId = item.id }
                        .testTag("mentor_gate_item_${item.id}")
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Phase ${item.phaseNumber} · ${item.pair} (${item.timeframe})",
                                style = MaterialTheme.typography.titleSmall,
                                color = TextPrimaryInk
                            )
                            Text(
                                text = "${item.studentName} · ${item.bias} Bias",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondaryInk
                            )
                        }
                        StatusPill(text = item.status.uppercase(), tone = tone)
                    }
                }
            }

            // Active Grading Desk Panel
            if (selected != null) {
                item {
                    DeskCard(goldBorder = true) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.FactCheck,
                                contentDescription = "Gate Grading Desk",
                                tint = SpecularGold,
                                modifier = Modifier.size(20.dp)
                            )
                            Text(
                                text = "GRADING DESK · PHASE ${selected.phaseNumber}",
                                style = MonoLabel,
                                color = SpecularGold
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "${selected.studentName} — ${selected.pair} (${selected.timeframe}) · ${selected.bias}",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextPrimaryInk
                        )

                        if (!selected.chartUri.isNullOrBlank()) {
                            Spacer(modifier = Modifier.height(10.dp))
                            AsyncImage(
                                model = selected.chartUri,
                                contentDescription = "Student Submitted Chart Markup",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(180.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(ObsidianCanvas)
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = ObsidianCanvas,
                            border = BorderStroke(1.dp, SubtleHairline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text("STUDENT INVALIDATION & PLAN", style = MonoLabel, color = TextMutedInk)
                                Text(
                                    text = selected.invalidationNote.ifBlank { "No note attached." },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TextPrimaryInk
                                )
                                if (!selected.demoAccountRef.isNullOrBlank()) {
                                    Text(
                                        text = "Demo Ref: ${selected.demoAccountRef} · ${selected.demoBroker.orEmpty()} (${selected.demoServer.orEmpty()})",
                                        style = MonoLabel,
                                        color = CrystalEmerald
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))
                        Text("3-POINT MENTOR RUBRIC", style = MonoLabel, color = SpecularGold)
                        RubricCheckRow("HTF / LTF Liquidity & Structure Aligned", rubricStructure) {
                            rubricStructure = it
                        }
                        RubricCheckRow("Hard Stop Loss & <= 1.0% Risk Sizing", rubricRisk) {
                            rubricRisk = it
                        }
                        RubricCheckRow("Clear Invalidation & Zero FOMO Chasing", rubricInvalidation) {
                            rubricInvalidation = it
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        OutlinedTextField(
                            value = feedbackText,
                            onValueChange = { feedbackText = it },
                            label = { Text("Mentor Grading Feedback") },
                            minLines = 2,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("mentor_feedback_input")
                        )

                        Spacer(modifier = Modifier.height(12.dp))
                        EmeraldActionButton(
                            text = "Approve & Unlock Phase ${(selected.phaseNumber + 1L).coerceAtMost(4L)}",
                            onClick = {
                                val rubricScore = listOf(rubricStructure, rubricRisk, rubricInvalidation).count { it }
                                val finalNote = "[Rubric $rubricScore/3] ${feedbackText.trim()}"
                                onGradeGate(selected, "Approved", finalNote)
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("mentor_approve_gate_button")
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        OutlinedGoldButton(
                            text = "Request Revision",
                            onClick = {
                                val finalNote = feedbackText.trim()
                                    .ifBlank { "Please refine HTF liquidity zone and re-submit markup." }
                                onGradeGate(selected, "Revision Requested", finalNote)
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("mentor_revision_gate_button")
                        )
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

@Composable
private fun QueueKpiTile(label: String, value: String, tone: PillTone, modifier: Modifier = Modifier) {
    DeskCard(modifier = modifier, contentPadding = PaddingValues(12.dp)) {
        Text(text = label, style = MonoLabel, color = TextMutedInk)
        Spacer(modifier = Modifier.height(4.dp))
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(text = value, style = MonoMetricMedium, color = TextPrimaryInk)
            StatusPill(text = label.take(3), tone = tone)
        }
    }
}

@Composable
private fun RubricCheckRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .clickable { onCheckedChange(!checked) },
        verticalAlignment = Alignment.CenterVertically
    ) {
        Checkbox(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = CheckboxDefaults.colors(
                checkedColor = CandlestickEmerald,
                checkmarkColor = ObsidianCanvas
            )
        )
        Text(text = label, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
    }
}

@Composable
private fun MentorCurriculumCmsTab(
    state: AcademyUiState.Ready,
    onPublishLesson: (phaseNumber: Int, title: String, durationMinutes: Int, summary: String) -> Unit
) {
    var selectedPhase by remember { mutableIntStateOf(2) }
    var title by remember { mutableStateOf("") }
    var duration by remember { mutableStateOf("20") }
    var summary by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            DeskCard(goldBorder = true) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Filled.LibraryAdd,
                        contentDescription = "Publish Curriculum Lesson",
                        tint = SpecularGold,
                        modifier = Modifier.size(20.dp)
                    )
                    Text("CURRICULUM CMS · ADD LESSON", style = MonoLabel, color = SpecularGold)
                }
                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    (1..4).forEach { p ->
                        FilterChip(
                            selected = selectedPhase == p,
                            onClick = { selectedPhase = p },
                            label = { Text("Phase $p") },
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Lesson Title (e.g., XAU/USD NY Session Reversal)") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("cms_lesson_title_input")
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = duration,
                    onValueChange = { duration = it.filter { ch -> ch.isDigit() } },
                    label = { Text("Duration (Minutes)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = summary,
                    onValueChange = { summary = it },
                    label = { Text("Executive Lesson Briefing") },
                    minLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                GoldPrimaryButton(
                    text = "Publish to Phase $selectedPhase Syllabus",
                    enabled = title.isNotBlank(),
                    onClick = {
                        onPublishLesson(
                            selectedPhase,
                            title.trim(),
                            duration.toIntOrNull()?.coerceIn(5, 180) ?: 20,
                            summary.trim().ifBlank { "Mentor desk briefing for Phase $selectedPhase." }
                        )
                        title = ""
                        summary = ""
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("cms_publish_lesson_button")
                )
            }
        }

        item {
            Text(
                text = "PUBLISHED ACADEMY SYLLABUS (${state.lessons.size} LESSONS)",
                style = MonoLabel,
                color = SpecularGold
            )
        }

        items(state.lessons, key = { it.id }) { lesson ->
            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Phase ${lesson.phaseNumber} · ${lesson.moduleTitle}",
                            style = MonoLabel,
                            color = TextMutedInk
                        )
                        Text(
                            text = lesson.title,
                            style = MaterialTheme.typography.titleSmall,
                            color = TextPrimaryInk
                        )
                    }
                    StatusPill(
                        text = if (lesson.customCreated) "CUSTOM · ${lesson.durationMinutes}M" else "${lesson.durationMinutes}M",
                        tone = if (lesson.customCreated) PillTone.GOLD else PillTone.SLATE
                    )
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

@Composable
private fun MentorStudentMonitorTab(state: AcademyUiState.Ready) {
    val profile = state.profile
    val avgQuiz = if (profile.quizScores.isEmpty()) 85
    else profile.quizScores.values.average().toInt()

    val currentUserRow = StudentMonitorRow(
        id = profile.userId,
        name = "${profile.displayName} (You)",
        email = profile.contactableEmail ?: "No email on file",
        tier = profile.tierName,
        currentPhase = profile.currentPhase.toInt(),
        quizAvg = avgQuiz,
        disciplineScore = state.analytics.disciplinePercent.toInt(),
        drawdownR = state.analytics.maxDrawdownR,
        inactiveDays = 0
    )
    val roster = remember(currentUserRow) {
        listOf(currentUserRow) + AcademySeedData.studentMonitorRoster
    }
    val atRiskCount = roster.count { it.inactiveDays > 7 || it.drawdownR > 5.0 }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            DeskCard(goldBorder = atRiskCount > 0) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Groups,
                            contentDescription = "Cohort Risk Telemetry",
                            tint = SpecularGold
                        )
                        Text("COHORT RISK TELEMETRY", style = MonoLabel, color = SpecularGold)
                    }
                    StatusPill(
                        text = "$atRiskCount AT-RISK FLAGS",
                        tone = if (atRiskCount > 0) PillTone.CRIMSON else PillTone.EMERALD
                    )
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Automatically flags traders with >7 days inactivity or >5.0% simulated drawdown for proactive mentor intervention.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
            }
        }

        items(roster, key = { it.id }) { row ->
            val inactiveAlert = row.inactiveDays > 7
            val ddAlert = row.drawdownR > 5.0
            val flagged = inactiveAlert || ddAlert

            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = row.name,
                            style = MaterialTheme.typography.titleSmall,
                            color = TextPrimaryInk
                        )
                        Text(
                            text = "${row.tier} · Phase ${row.currentPhase}",
                            style = MonoLabel,
                            color = TextSecondaryInk
                        )
                    }
                    if (flagged) {
                        StatusPill(
                            text = if (ddAlert) "DD >5% ALERT" else "INACTIVE >7D",
                            tone = PillTone.CRIMSON
                        )
                    } else {
                        StatusPill(text = "ON TRACK", tone = PillTone.EMERALD)
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
                HorizontalDivider(color = SubtleHairline)
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    MetricMini("QUIZ AVG", "${row.quizAvg}%", TextPrimaryInk)
                    MetricMini("DISCIPLINE", "${row.disciplineScore}%", CrystalEmerald)
                    MetricMini(
                        "DRAWDOWN",
                        String.format(Locale.US, "%.1fR", row.drawdownR),
                        if (ddAlert) BearishCrimson else TextPrimaryInk
                    )
                    MetricMini(
                        "IDLE",
                        "${row.inactiveDays}d",
                        if (inactiveAlert) BearishCrimson else TextSecondaryInk
                    )
                }
                if (flagged) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = CrimsonContainerTint,
                        border = BorderStroke(1.dp, BearishCrimson.copy(alpha = 0.45f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.WarningAmber,
                                contentDescription = "Risk Intervention Alert",
                                tint = BearishCrimson,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = if (ddAlert) "Action: Schedule 1-on-1 risk audit & cap sizing at 0.5%."
                                else "Action: Trigger accountability check-in before next London session.",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextPrimaryInk
                            )
                        }
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

@Composable
private fun MetricMini(label: String, value: String, color: androidx.compose.ui.graphics.Color) {
    Column {
        Text(text = label, style = MonoLabel, color = TextMutedInk)
        Text(text = value, style = MonoMetricSmall, color = color)
    }
}

@Composable
private fun MentorLiveAndBroadcastTab(
    state: AcademyUiState.Ready,
    onScheduleSession: (String, String, String, String, Int) -> Unit,
    onPublishAnnouncement: (String) -> Unit
) {
    var sessionTitle by remember { mutableStateOf("") }
    var sessionType by remember { mutableStateOf("NY Live Execution") }
    var pairFocus by remember { mutableStateOf("XAU/USD · EUR/USD") }
    var scheduledLabel by remember { mutableStateOf("Thu · 13:30 UTC") }
    var duration by remember { mutableStateOf("60") }

    var broadcastText by remember { mutableStateOf("") }

    val sessionTypes = listOf("NY Live Execution", "Weekly Outlook", "Psychology Workshop", "Journal Audit")

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Broadcast Publisher
        item {
            DeskCard(goldBorder = true) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Filled.Campaign,
                        contentDescription = "Command Center Broadcast",
                        tint = SpecularGold,
                        modifier = Modifier.size(20.dp)
                    )
                    Text("COMMAND CENTER BROADCAST", style = MonoLabel, color = SpecularGold)
                }
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = broadcastText,
                    onValueChange = { broadcastText = it },
                    label = { Text("Desk Notice (e.g., US CPI in 20m — keep spreads & risk tight)") },
                    minLines = 2,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("mentor_broadcast_input")
                )
                Spacer(modifier = Modifier.height(10.dp))
                GoldPrimaryButton(
                    text = "Publish Desk Announcement",
                    enabled = broadcastText.isNotBlank(),
                    onClick = {
                        onPublishAnnouncement(broadcastText.trim())
                        broadcastText = ""
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("mentor_publish_broadcast_button")
                )
            }
        }

        // Schedule Live Session
        item {
            DeskCard {
                Text("SCHEDULE LIVE DESK SESSION", style = MonoLabel, color = SpecularGold)
                Spacer(modifier = Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(sessionTypes) { type ->
                        FilterChip(
                            selected = sessionType == type,
                            onClick = { sessionType = type },
                            label = { Text(type) },
                            modifier = Modifier.heightIn(min = 48.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = sessionTitle,
                    onValueChange = { sessionTitle = it },
                    label = { Text("Session Title") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("mentor_session_title_input")
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = pairFocus,
                        onValueChange = { pairFocus = it },
                        label = { Text("Pair Focus") },
                        singleLine = true,
                        modifier = Modifier.weight(1.3f)
                    )
                    OutlinedTextField(
                        value = duration,
                        onValueChange = { duration = it.filter { ch -> ch.isDigit() } },
                        label = { Text("Mins") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(0.7f)
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = scheduledLabel,
                    onValueChange = { scheduledLabel = it },
                    label = { Text("Schedule Slot (UTC)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(10.dp))
                EmeraldActionButton(
                    text = "Add to Live Desk Calendar",
                    enabled = sessionTitle.isNotBlank(),
                    onClick = {
                        onScheduleSession(
                            sessionTitle.trim(),
                            sessionType,
                            pairFocus.trim().ifBlank { "XAU/USD" },
                            scheduledLabel.trim().ifBlank { "Fri · 13:30 UTC" },
                            duration.toIntOrNull()?.coerceIn(15, 180) ?: 60
                        )
                        sessionTitle = ""
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("mentor_schedule_session_button")
                )
            }
        }

        // Recent Broadcasts Preview
        if (state.announcements.isNotEmpty()) {
            item {
                Text("RECENT DESK BROADCASTS", style = MonoLabel, color = SpecularGold)
            }
            items(state.announcements.take(4), key = { it.id }) { ann ->
                DeskCard {
                    Text(text = ann.body, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}
