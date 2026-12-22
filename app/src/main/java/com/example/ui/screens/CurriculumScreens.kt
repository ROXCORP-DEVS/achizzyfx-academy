package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.data.seed.AcademySeedData
import com.example.ui.components.AntiPiracyWatermarkOverlay
import com.example.ui.components.DeskCard
import com.example.ui.components.EmeraldActionButton
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.StatusPill
import com.example.ui.theme.BearishCrimson
import com.example.ui.theme.CandlestickEmerald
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
import com.example.ui.theme.WorkstationSurface
import com.example.ui.viewmodel.AcademyUiState
import kotlinx.coroutines.delay

@Composable
fun CurriculumMapScreen(
    state: AcademyUiState.Ready,
    onOpenLesson: (String) -> Unit,
    onOpenGates: () -> Unit
) {
    val profile = state.profile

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
                    Text(
                        text = "4-Phase Curriculum",
                        style = MaterialTheme.typography.headlineSmall,
                        color = TextPrimaryInk
                    )
                    Text(
                        text = "Complete quizzes & practical gates to unlock each phase.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondaryInk
                    )
                }
                GoldPrimaryButton(
                    text = "Gate Portal",
                    onClick = onOpenGates,
                    modifier = Modifier.testTag("curriculum_gate_portal_btn")
                )
            }
        }

        items(AcademySeedData.phaseDefinitions) { phase ->
            val unlocked = phase.phaseNumber.toLong() in profile.unlockedPhases
            val phaseLessons = state.lessons.filter { it.phaseNumber == phase.phaseNumber }

            DeskCard(goldBorder = unlocked) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StatusPill(
                        text = if (unlocked) "UNLOCKED" else "LOCKED",
                        tone = if (unlocked) PillTone.EMERALD else PillTone.SLATE
                    )
                    Text(
                        text = "PHASE 0${phase.phaseNumber}",
                        style = MonoLabel,
                        color = SpecularGold
                    )
                }
                Spacer(Modifier.height(8.dp))
                Text(
                    text = phase.title,
                    style = MaterialTheme.typography.titleLarge,
                    color = TextPrimaryInk
                )
                Text(
                    text = phase.subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondaryInk
                )
                Spacer(Modifier.height(10.dp))
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = ObsidianCanvas,
                    border = BorderStroke(1.dp, SubtleHairline)
                ) {
                    Column(modifier = Modifier.padding(10.dp)) {
                        Text(
                            text = "GATE: ${phase.gateTitle}",
                            style = MonoLabel,
                            color = SpecularGold
                        )
                        Text(
                            text = phase.gateRequirement,
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondaryInk
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    phaseLessons.forEach { lesson ->
                        val completed = lesson.id in profile.completedLessonIds
                        val quizScore = profile.quizScores[lesson.id]
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 58.dp)
                                .clickable(enabled = unlocked) { onOpenLesson(lesson.id) }
                                .testTag("lesson_card_${lesson.id}"),
                            shape = RoundedCornerShape(12.dp),
                            color = ObsidianCanvas,
                            border = BorderStroke(
                                1.dp,
                                if (completed) CandlestickEmerald.copy(alpha = 0.45f) else SubtleHairline
                            )
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = lesson.moduleTitle,
                                        style = MonoLabel,
                                        color = TextMutedInk
                                    )
                                    Text(
                                        text = lesson.title,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = if (unlocked) TextPrimaryInk else TextMutedInk
                                    )
                                    val quizInfo = if (quizScore != null) " · Quiz $quizScore%" else ""
                                    Text(
                                        text = "${lesson.durationMinutes} min$quizInfo",
                                        style = MonoMetricSmall,
                                        color = TextSecondaryInk
                                    )
                                }
                                if (unlocked) {
                                    Icon(
                                        imageVector = if (completed) Icons.Default.CheckCircle else Icons.Default.PlayCircle,
                                        contentDescription = if (completed) "Completed" else "Play Lesson",
                                        tint = if (completed) CrystalEmerald else SpecularGold,
                                        modifier = Modifier.size(26.dp)
                                    )
                                } else {
                                    Icon(
                                        imageVector = Icons.Default.Lock,
                                        contentDescription = "Locked Lesson",
                                        tint = TextMutedInk,
                                        modifier = Modifier.size(22.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun LessonPlayerScreen(
    state: AcademyUiState.Ready,
    lessonId: String,
    onBack: () -> Unit,
    onMarkCompleted: (String) -> Unit,
    onSubmitQuiz: (String, Int) -> Unit,
    onSaveNote: (String, String, String) -> Unit
) {
    BackHandler { onBack() }

    val lesson = state.lessons.firstOrNull { it.id == lessonId } ?: state.lessons.first()
    val isCompleted = lesson.id in state.profile.completedLessonIds
    val lessonNotes = state.notes.filter { it.lessonId == lesson.id }

    var isPlaying by remember(lesson.id) { mutableStateOf(false) }
    var playbackProgress by remember(lesson.id) { mutableFloatStateOf(0.18f) }
    var playbackSpeed by remember(lesson.id) { mutableFloatStateOf(1.0f) }
    var activeTab by remember(lesson.id) { mutableIntStateOf(0) } // 0=Summary, 1=Checklist, 2=Notes, 3=Quiz
    var noteInput by remember { mutableStateOf("") }

    // Quiz State
    var selectedAnswers by remember(lesson.id) { mutableStateOf<Map<String, Set<Int>>>(emptyMap()) }
    var quizGraded by remember(lesson.id) { mutableStateOf(false) }
    var lastScore by remember(lesson.id) { mutableIntStateOf(0) }

    LaunchedEffect(isPlaying, playbackSpeed) {
        while (isPlaying && playbackProgress < 1f) {
            delay((250L / playbackSpeed).toLong().coerceAtLeast(80L))
            playbackProgress = (playbackProgress + 0.008f).coerceAtMost(1f)
            if (playbackProgress >= 1f) isPlaying = false
        }
    }

    val totalSeconds = lesson.durationMinutes * 60
    val currentSec = (totalSeconds * playbackProgress).toInt()
    val timeLabel = "%02d:%02d".format(currentSec / 60, currentSec % 60)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                IconButton(onClick = onBack, modifier = Modifier.testTag("lesson_back_btn")) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back to Curriculum",
                        tint = SpecularGold
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(text = lesson.moduleTitle, style = MonoLabel, color = SpecularGold)
                    Text(text = lesson.title, style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                }
            }
        }

        // Anti-Piracy Watermarked Video Player Viewport
        item {
            DeskCard(goldBorder = true, contentPadding = PaddingValues(0.dp)) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(16f / 9f)
                        .background(
                            Brush.radialGradient(
                                listOf(ElevatedSurface, ObsidianCanvas)
                            )
                        )
                ) {
                    Column(
                        modifier = Modifier
                            .align(Alignment.Center)
                            .padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        StatusPill(
                            text = if (isPlaying) "PLAYING · ${playbackSpeed}x" else "PAUSED · HD MODULE",
                            tone = if (isPlaying) PillTone.EMERALD else PillTone.GOLD
                        )
                        IconButton(
                            onClick = { isPlaying = !isPlaying },
                            modifier = Modifier.testTag("lesson_play_toggle_btn")
                        ) {
                            Icon(
                                imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                contentDescription = if (isPlaying) "Pause Lesson" else "Play Lesson",
                                tint = SpecularGold,
                                modifier = Modifier.size(44.dp)
                            )
                        }
                        Text(
                            text = "$timeLabel / ${lesson.durationMinutes}:00",
                            style = MonoMetricSmall,
                            color = TextSecondaryInk
                        )
                    }

                    // Dynamic Student Email + UID Anti-Piracy Watermark Overlay
                    AntiPiracyWatermarkOverlay(
                        studentEmail = state.profile.email,
                        studentId = state.profile.userId
                    )
                }

                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    LinearProgressIndicator(
                        progress = { playbackProgress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(RoundedCornerShape(50)),
                        color = EagleGold,
                        trackColor = ObsidianCanvas
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(0.75f, 1.0f, 1.5f, 2.0f).forEach { spd ->
                                FilterChip(
                                    selected = playbackSpeed == spd,
                                    onClick = { playbackSpeed = spd },
                                    label = { Text("${spd}x", style = MonoLabel) }
                                )
                            }
                        }
                        if (isCompleted) {
                            StatusPill(text = "COMPLETED", tone = PillTone.EMERALD)
                        } else {
                            EmeraldActionButton(
                                text = "Complete",
                                onClick = { onMarkCompleted(lesson.id) },
                                modifier = Modifier.testTag("mark_lesson_complete_btn")
                            )
                        }
                    }
                }
            }
        }

        // Below-Player Tabs
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val tabs = listOf("Summary", "Playbook", "My Notes (${lessonNotes.size})", "Quiz (${lesson.quiz.size})")
                items(tabs.indices.toList()) { idx ->
                    FilterChip(
                        selected = activeTab == idx,
                        onClick = { activeTab = idx },
                        label = { Text(tabs[idx]) },
                        modifier = Modifier.testTag("lesson_tab_$idx")
                    )
                }
            }
        }

        item {
            when (activeTab) {
                0 -> DeskCard {
                    Text(text = "Lesson Breakdown", style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                    Spacer(Modifier.height(6.dp))
                    Text(text = lesson.summary, style = MaterialTheme.typography.bodyMedium, color = TextSecondaryInk)
                    Spacer(Modifier.height(12.dp))
                    Text(text = "CHAPTER MARKERS", style = MonoLabel, color = SpecularGold)
                    Spacer(Modifier.height(8.dp))
                    lesson.chapters.forEachIndexed { idx, ch ->
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 3.dp)
                                .heightIn(min = 48.dp)
                                .clickable {
                                    playbackProgress = (idx.toFloat() / lesson.chapters.size.coerceAtLeast(1)).coerceIn(0f, 0.9f)
                                    isPlaying = true
                                },
                            shape = RoundedCornerShape(10.dp),
                            color = ObsidianCanvas,
                            border = BorderStroke(1.dp, SubtleHairline)
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(text = ch.time, style = MonoMetricSmall, color = CrystalEmerald)
                                Text(text = ch.label, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                            }
                        }
                    }
                }

                1 -> DeskCard {
                    Text(text = "Playbook Action Checklist", style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                    Spacer(Modifier.height(10.dp))
                    lesson.checklist.forEach { item ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 5.dp)
                                .background(ObsidianCanvas, RoundedCornerShape(10.dp))
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Description,
                                contentDescription = null,
                                tint = EagleGold,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(text = item, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                        }
                    }
                }

                2 -> DeskCard {
                    Text(text = "Personal Timestamped Notes", style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                    Spacer(Modifier.height(8.dp))
                    OutlinedTextField(
                        value = noteInput,
                        onValueChange = { noteInput = it },
                        label = { Text("Add note at $timeLabel") },
                        placeholder = { Text("e.g., Anchor 4H liquidity before dropping to M15...") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("lesson_note_input")
                    )
                    Spacer(Modifier.height(8.dp))
                    GoldPrimaryButton(
                        text = "Save Note ($timeLabel)",
                        onClick = {
                            if (noteInput.isNotBlank()) {
                                onSaveNote(lesson.id, timeLabel, noteInput)
                                noteInput = ""
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("save_lesson_note_btn")
                    )
                    Spacer(Modifier.height(12.dp))
                    if (lessonNotes.isEmpty()) {
                        Text(text = "No study notes saved for this lesson yet.", style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                    } else {
                        lessonNotes.forEach { note ->
                            Surface(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp),
                                shape = RoundedCornerShape(10.dp),
                                color = ObsidianCanvas,
                                border = BorderStroke(1.dp, SubtleHairline)
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Text(text = note.timestampLabel, style = MonoMetricSmall, color = SpecularGold)
                                    Text(text = note.body, style = MaterialTheme.typography.bodySmall, color = TextPrimaryInk)
                                }
                            }
                        }
                    }
                }

                3 -> DeskCard(goldBorder = true) {
                    if (lesson.quiz.isEmpty()) {
                        Text(
                            text = "No quiz attached to this module. Mark the lesson complete once you finish the checklist.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondaryInk
                        )
                    } else {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            StatusPill(text = "80% PASS REQUIRED", tone = PillTone.GOLD)
                            if (quizGraded) {
                                StatusPill(
                                    text = "SCORE: $lastScore%",
                                    tone = if (lastScore >= 80) PillTone.EMERALD else PillTone.CRIMSON
                                )
                            }
                        }
                        Spacer(Modifier.height(12.dp))
                        lesson.quiz.forEachIndexed { qi, q ->
                            val picked = selectedAnswers[q.id].orEmpty()
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 6.dp)
                                    .background(ObsidianCanvas, RoundedCornerShape(12.dp))
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = "${qi + 1}. ${q.prompt}",
                                    style = MaterialTheme.typography.titleSmall,
                                    color = TextPrimaryInk
                                )
                                if (q.chartHint != null) {
                                    Text(text = q.chartHint, style = MonoLabel, color = SpecularGold)
                                }
                                q.options.forEachIndexed { oi, opt ->
                                    val isSelected = oi in picked
                                    val isRight = oi in q.correctIndices
                                    val borderColor = when {
                                        quizGraded && isRight -> CandlestickEmerald
                                        quizGraded && isSelected && !isRight -> BearishCrimson
                                        isSelected -> EagleGold
                                        else -> SubtleHairline
                                    }
                                    Surface(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .heightIn(min = 48.dp)
                                            .clickable(enabled = !quizGraded) {
                                                val nextSet = if (q.multiSelect) {
                                                    if (isSelected) picked - oi else picked + oi
                                                } else setOf(oi)
                                                selectedAnswers = selectedAnswers + (q.id to nextSet)
                                            },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (isSelected) GoldContainerTint else WorkstationSurface,
                                        border = BorderStroke(1.dp, borderColor)
                                    ) {
                                        Text(
                                            text = opt,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = TextPrimaryInk,
                                            modifier = Modifier.padding(12.dp)
                                        )
                                    }
                                }
                                if (quizGraded) {
                                    HorizontalDivider(color = SubtleHairline)
                                    Text(
                                        text = "Explanation: ${q.explanation}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = CrystalEmerald
                                    )
                                }
                            }
                        }
                        Spacer(Modifier.height(10.dp))
                        if (!quizGraded) {
                            GoldPrimaryButton(
                                text = "Submit Quiz Answers",
                                onClick = {
                                    val correctCount = lesson.quiz.count { q ->
                                        selectedAnswers[q.id].orEmpty() == q.correctIndices
                                    }
                                    val pct = ((correctCount * 100) / lesson.quiz.size.coerceAtLeast(1))
                                    lastScore = pct
                                    quizGraded = true
                                    onSubmitQuiz(lesson.id, pct)
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("submit_quiz_btn")
                            )
                        } else {
                            OutlinedGoldButton(
                                text = "Retry Assessment",
                                onClick = {
                                    quizGraded = false
                                    selectedAnswers = emptyMap()
                                },
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun GateSubmissionsScreen(
    state: AcademyUiState.Ready,
    onBack: () -> Unit,
    onSubmitGate: (
        phaseNumber: Int,
        pair: String,
        timeframe: String,
        bias: String,
        invalidationNote: String,
        chartUri: String?,
        demoAccountRef: String?,
        demoServer: String?,
        demoBroker: String?
    ) -> Unit
) {
    BackHandler { onBack() }

    var phaseNumber by remember { mutableIntStateOf(state.profile.currentPhase.toInt().coerceIn(1, 4)) }
    var pair by remember { mutableStateOf("XAU/USD") }
    var timeframe by remember { mutableStateOf("4H -> 15M") }
    var bias by remember { mutableStateOf("Bullish") }
    var invalidationNote by remember { mutableStateOf("") }
    var selectedChartUri by remember { mutableStateOf<String?>(null) }
    var demoAccountRef by remember { mutableStateOf("") }
    var demoServer by remember { mutableStateOf("") }
    var demoBroker by remember { mutableStateOf("") }

    // Zero-permission Android Photo Picker (Google Play Policy compliant)
    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            selectedChartUri = uri.toString()
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack, modifier = Modifier.testTag("gates_back_btn")) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = SpecularGold
                    )
                }
                Column {
                    Text(text = "Practical Gate Portal", style = MaterialTheme.typography.headlineSmall, color = TextPrimaryInk)
                    Text(text = "Submit chart markups for Mentor approval.", style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                }
            }
        }

        // New Gate Submission Form
        item {
            DeskCard(goldBorder = true) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(imageVector = Icons.Default.UploadFile, contentDescription = null, tint = SpecularGold)
                    Text(text = "New Gate Verification Artifact", style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                }
                Spacer(Modifier.height(10.dp))

                Text(text = "TARGET PHASE", style = MonoLabel, color = TextSecondaryInk)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    (1..4).forEach { p ->
                        FilterChip(
                            selected = phaseNumber == p,
                            onClick = { phaseNumber = p },
                            label = { Text("P$p", style = MonoLabel) }
                        )
                    }
                }

                Text(text = "INSTRUMENT & BIAS", style = MonoLabel, color = TextSecondaryInk)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    items(listOf("XAU/USD", "EUR/USD", "GBP/USD", "USD/JPY", "NAS100")) { p ->
                        FilterChip(selected = pair == p, onClick = { pair = p }, label = { Text(p, style = MonoLabel) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Bullish", "Bearish", "Neutral").forEach { b ->
                        FilterChip(selected = bias == b, onClick = { bias = b }, label = { Text(b) })
                    }
                }

                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = timeframe,
                    onValueChange = { timeframe = it },
                    label = { Text("Timeframe Alignment") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = invalidationNote,
                    onValueChange = { invalidationNote = it },
                    label = { Text("Structural Invalidation Note (Required)") },
                    placeholder = { Text("e.g., 15M candle close below 2,624.50 invalidates long thesis...") },
                    minLines = 3,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("gate_invalidation_input")
                )
                Spacer(Modifier.height(10.dp))

                // Zero-permission Photo Picker attachment
                OutlinedGoldButton(
                    text = if (selectedChartUri != null) "Chart Markup Attached (Change)" else "Attach Chart Screenshot (Photo Picker)",
                    onClick = {
                        photoPickerLauncher.launch(
                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                        )
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("gate_pick_photo_btn")
                )
                if (selectedChartUri != null) {
                    Spacer(Modifier.height(8.dp))
                    AsyncImage(
                        model = selectedChartUri,
                        contentDescription = "Selected Chart Markup Preview",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(150.dp)
                            .clip(RoundedCornerShape(10.dp))
                    )
                }

                Spacer(Modifier.height(12.dp))
                // Safe Read-Only Demo Reference (No password harvesting)
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = ObsidianCanvas,
                    border = BorderStroke(1.dp, SubtleHairline)
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.VerifiedUser,
                                contentDescription = null,
                                tint = CrystalEmerald,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = "Read-Only Demo Reference (Optional · No Passwords)",
                                style = MaterialTheme.typography.labelMedium,
                                color = CrystalEmerald
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = demoAccountRef,
                                onValueChange = { demoAccountRef = it },
                                label = { Text("Demo ID") },
                                singleLine = true,
                                modifier = Modifier.weight(1f)
                            )
                            OutlinedTextField(
                                value = demoServer,
                                onValueChange = { demoServer = it },
                                label = { Text("Server") },
                                singleLine = true,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        OutlinedTextField(
                            value = demoBroker,
                            onValueChange = { demoBroker = it },
                            label = { Text("Regulated Broker Name") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))
                GoldPrimaryButton(
                    text = "Submit for Mentor Review",
                    enabled = invalidationNote.trim().length >= 3,
                    onClick = {
                        onSubmitGate(
                            phaseNumber,
                            pair,
                            timeframe,
                            bias,
                            invalidationNote,
                            selectedChartUri,
                            demoAccountRef.ifBlank { null },
                            demoServer.ifBlank { null },
                            demoBroker.ifBlank { null }
                        )
                        invalidationNote = ""
                        selectedChartUri = null
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("submit_gate_btn")
                )
            }
        }

        // Submission History
        item {
            Text(
                text = "Submission History (${state.gateSubmissions.size})",
                style = MaterialTheme.typography.titleLarge,
                color = TextPrimaryInk
            )
        }

        items(state.gateSubmissions, key = { it.id }) { sub ->
            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Phase ${sub.phaseNumber} · ${sub.pair} (${sub.timeframe})",
                        style = MaterialTheme.typography.titleSmall,
                        color = TextPrimaryInk
                    )
                    StatusPill(
                        text = sub.status,
                        tone = when (sub.status) {
                            "Approved" -> PillTone.EMERALD
                            "Revision Requested" -> PillTone.CRIMSON
                            else -> PillTone.AMBER
                        }
                    )
                }
                Spacer(Modifier.height(6.dp))
                Text(text = "Bias: ${sub.bias}", style = MonoLabel, color = SpecularGold)
                Spacer(Modifier.height(4.dp))
                Text(text = sub.invalidationNote, style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                if (!sub.chartUri.isNullOrBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(imageVector = Icons.Default.Image, contentDescription = null, tint = SpecularGold, modifier = Modifier.size(16.dp))
                        Text(text = "Chart screenshot attached", style = MonoLabel, color = SpecularGold)
                    }
                }
                if (!sub.mentorFeedback.isNullOrBlank()) {
                    Spacer(Modifier.height(8.dp))
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = ElevatedSurface,
                        border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.4f))
                    ) {
                        Text(
                            text = "Mentor Feedback: ${sub.mentorFeedback}",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextPrimaryInk,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }
            }
        }
    }
}
