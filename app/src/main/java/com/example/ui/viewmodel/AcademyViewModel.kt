package com.example.ui.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.firebase.AcademyRepository
import com.example.data.math.JournalAnalytics
import com.example.data.math.TradingMath
import com.example.data.model.AcademyLesson
import com.example.data.model.CommunityPost
import com.example.data.model.CustomLesson
import com.example.data.model.DeskAnnouncement
import com.example.data.model.GateSubmission
import com.example.data.model.LessonChapter
import com.example.data.model.LessonNote
import com.example.data.model.LiveSessionItem
import com.example.data.model.TradeEntry
import com.example.data.model.UserProfile
import com.example.data.seed.AcademySeedData
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

sealed interface AcademyUiState {
    data object Loading : AcademyUiState
    data class Error(val message: String) : AcademyUiState
    data class Ready(
        val profile: UserProfile,
        val lessons: List<AcademyLesson>,
        val trades: List<TradeEntry>,
        val analytics: JournalAnalytics,
        val notes: List<LessonNote>,
        val gateSubmissions: List<GateSubmission>,
        val liveSessions: List<LiveSessionItem>,
        val announcements: List<DeskAnnouncement>,
        val communityPosts: List<CommunityPost>
    ) : AcademyUiState
}

class AcademyViewModel(
    private val repository: AcademyRepository,
    private val currentUserId: String
) : ViewModel() {

    private val _toastEvents = MutableSharedFlow<String>(extraBufferCapacity = 8)
    val toastEvents: SharedFlow<String> = _toastEvents.asSharedFlow()

    private val _initError = MutableStateFlow<String?>(null)
    val initError: StateFlow<String?> = _initError.asStateFlow()

    init {
        viewModelScope.launch {
            val result = repository.ensureUserInitialized()
            result.onFailure { err ->
                _initError.value = err.localizedMessage ?: "Unable to initialize your Academy workspace."
            }
        }
    }

    private fun <T> Flow<T>.safeCatch(fallback: T, label: String): Flow<T> = catch { error ->
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) throw error
        val root = firestoreError ?: error
        Log.w("AcademyVM", "Error observing $label", root)
        emit(fallback)
    }

    private val primaryTuple = combine(
        repository.observeUserProfile(currentUserId),
        repository.observeTrades(currentUserId).safeCatch(emptyList(), "trades"),
        repository.observeNotes(currentUserId).safeCatch(emptyList(), "notes"),
        repository.observeGateSubmissions(currentUserId).safeCatch(emptyList(), "gateSubmissions")
    ) { profile, trades, notes, gates ->
        PrimaryData(profile, trades, notes, gates)
    }

    private val secondaryTuple = combine(
        repository.observeCustomLessons(currentUserId).safeCatch(emptyList(), "customLessons"),
        repository.observeLiveSessions(currentUserId).safeCatch(emptyList(), "liveSessions"),
        repository.observeAnnouncements(currentUserId).safeCatch(emptyList(), "announcements"),
        repository.observeCommunityPosts(currentUserId).safeCatch(emptyList(), "communityPosts")
    ) { customLessons, liveSessions, announcements, posts ->
        SecondaryData(customLessons, liveSessions, announcements, posts)
    }

    val uiState: StateFlow<AcademyUiState> = combine(primaryTuple, secondaryTuple, _initError) { primary, secondary, err ->
        if (err != null && primary.profile == null) {
            return@combine AcademyUiState.Error(err)
        }
        val profile = primary.profile ?: return@combine AcademyUiState.Loading
        val mergedLessons = mergeLessons(secondary.customLessons)
        val analytics = TradingMath.computeJournalAnalytics(primary.trades)
        AcademyUiState.Ready(
            profile = profile,
            lessons = mergedLessons,
            trades = primary.trades,
            analytics = analytics,
            notes = primary.notes,
            gateSubmissions = primary.gates,
            liveSessions = secondary.liveSessions,
            announcements = secondary.announcements,
            communityPosts = secondary.posts
        )
    }.catch { error ->
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) throw error
        val root = firestoreError ?: error
        Log.w("AcademyVM", "Error in combined academy stream", root)
        emit(AcademyUiState.Error(root.localizedMessage ?: "Failed to sync Academy workspace."))
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000L),
        initialValue = AcademyUiState.Loading
    )

    private fun mergeLessons(customLessons: List<CustomLesson>): List<AcademyLesson> {
        val mapped = customLessons.map { cl ->
            AcademyLesson(
                id = cl.id,
                phaseNumber = cl.phaseNumber.toInt().coerceIn(1, 4),
                moduleTitle = cl.moduleTitle,
                title = cl.title,
                durationMinutes = cl.durationMinutes.toInt().coerceAtLeast(5),
                chapters = listOf(LessonChapter("00:00", "Mentor Desk Walkthrough")),
                summary = cl.summary,
                checklist = listOf("Apply risk cap <= 1.0%", "Log execution notes in Trade Journal"),
                quiz = emptyList(),
                customCreated = true
            )
        }
        return AcademySeedData.coreLessons + mapped
    }

    private fun emitToast(msg: String) {
        _toastEvents.tryEmit(msg)
    }

    fun retryInitialization() {
        _initError.value = null
        viewModelScope.launch {
            repository.ensureUserInitialized().onFailure { err ->
                _initError.value = err.localizedMessage ?: "Unable to connect to Firestore."
            }
        }
    }

    fun completeOnboarding(experienceLevel: String, preferredSession: String, locale: String) {
        viewModelScope.launch {
            repository.completeOnboarding(experienceLevel, preferredSession, locale)
                .onSuccess { emitToast("Onboarding complete. Welcome to AchizzyFX Desk.") }
                .onFailure { emitToast("Could not save onboarding: ${it.localizedMessage}") }
        }
    }

    fun setLocale(locale: String) {
        viewModelScope.launch {
            repository.updateLocale(locale)
                .onSuccess { emitToast(if (locale == "HA") "An canza harshe zuwa Hausa" else "Language set to English") }
                .onFailure { emitToast("Failed to update language.") }
        }
    }

    fun switchRole(viewRole: String) {
        val tier = when (viewRole) {
            "free_student" -> "Foundation"
            "mentor_admin" -> "Executive Cohort"
            else -> "Pro Academy"
        }
        viewModelScope.launch {
            repository.switchRoleAndTier(viewRole, tier)
                .onSuccess { emitToast("Switched workspace view to $tier ($viewRole)") }
                .onFailure { emitToast("Could not switch workspace view.") }
        }
    }

    fun markLessonCompleted(lessonId: String) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        viewModelScope.launch {
            repository.markLessonCompleted(lessonId, ready.profile.completedLessonIds)
                .onSuccess { emitToast("Lesson marked complete.") }
                .onFailure { emitToast("Could not update lesson completion.") }
        }
    }

    fun submitQuizScore(lessonId: String, scorePct: Int) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        viewModelScope.launch {
            repository.saveQuizResult(
                lessonId = lessonId,
                scorePct = scorePct,
                existingScores = ready.profile.quizScores,
                existingCompleted = ready.profile.completedLessonIds
            ).onSuccess {
                emitToast(if (scorePct >= 80) "Quiz Passed ($scorePct%) — Lesson Verified!" else "Scored $scorePct% — 80% required to pass.")
            }.onFailure {
                emitToast("Could not save quiz score.")
            }
        }
    }

    fun saveStudyNote(lessonId: String, timestampLabel: String, body: String) {
        if (body.isBlank()) return
        viewModelScope.launch {
            repository.addLessonNote(lessonId, timestampLabel, body)
                .onSuccess { emitToast("Timestamped note synced to cloud.") }
                .onFailure { emitToast("Failed to save note.") }
        }
    }

    fun logTrade(trade: TradeEntry) {
        viewModelScope.launch {
            repository.addTradeEntry(trade)
                .onSuccess { emitToast("Trade logged (${trade.pair}) — Analytics updated live.") }
                .onFailure { emitToast("Could not log trade: ${it.localizedMessage}") }
        }
    }

    fun submitGate(
        phaseNumber: Int,
        pair: String,
        timeframe: String,
        bias: String,
        invalidationNote: String,
        chartUri: String?,
        demoAccountRef: String?,
        demoServer: String?,
        demoBroker: String?
    ) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        viewModelScope.launch {
            repository.submitGateArtifact(
                studentName = ready.profile.displayName,
                phaseNumber = phaseNumber,
                pair = pair,
                timeframe = timeframe,
                bias = bias,
                invalidationNote = invalidationNote,
                chartUri = chartUri,
                demoAccountRef = demoAccountRef,
                demoServer = demoServer,
                demoBroker = demoBroker
            ).onSuccess {
                emitToast("Phase $phaseNumber Gate queued for Mentor review.")
            }.onFailure {
                emitToast("Submission failed: ${it.localizedMessage}")
            }
        }
    }

    fun gradeGate(submission: GateSubmission, decision: String, feedback: String) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        viewModelScope.launch {
            repository.gradeGateSubmission(
                submission = submission,
                decision = decision,
                feedback = feedback,
                currentUnlockedPhases = ready.profile.unlockedPhases
            ).onSuccess {
                val extra = if (decision == "Approved") " Next Phase unlocked!" else ""
                emitToast("Gate marked $decision.$extra")
            }.onFailure {
                emitToast("Could not save review: ${it.localizedMessage}")
            }
        }
    }

    fun publishCustomLesson(phaseNumber: Int, title: String, durationMinutes: Int, summary: String) {
        if (title.isBlank()) return
        viewModelScope.launch {
            repository.publishCustomLesson(phaseNumber, title, durationMinutes, summary)
                .onSuccess { emitToast("Added \"$title\" to Phase $phaseNumber curriculum.") }
                .onFailure { emitToast("Failed to publish lesson.") }
        }
    }

    fun scheduleLiveSession(title: String, sessionType: String, pairFocus: String, scheduledLabel: String, durationMinutes: Int) {
        if (title.isBlank()) return
        viewModelScope.launch {
            repository.scheduleLiveSession(title, sessionType, pairFocus, scheduledLabel, durationMinutes)
                .onSuccess { emitToast("Live session scheduled.") }
                .onFailure { emitToast("Failed to schedule session.") }
        }
    }

    fun publishAnnouncement(body: String) {
        if (body.isBlank()) return
        viewModelScope.launch {
            repository.publishAnnouncement(body, "Desk")
                .onSuccess { emitToast("Broadcast published to Command Center.") }
                .onFailure { emitToast("Failed to publish broadcast.") }
        }
    }

    fun postTradeReview(
        channel: String,
        pair: String,
        timeframe: String,
        bias: String,
        invalidation: String,
        riskPercent: Double,
        notes: String
    ) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        val badge = when (ready.profile.viewRole) {
            "mentor_admin" -> "Mentor Verified"
            "free_student" -> "Foundation"
            else -> "Pro Member"
        }
        viewModelScope.launch {
            repository.publishCommunityPost(
                channel = channel,
                authorName = ready.profile.displayName,
                authorBadge = badge,
                pair = pair,
                timeframe = timeframe,
                bias = bias,
                invalidation = invalidation,
                riskPercent = riskPercent,
                notes = notes
            ).onSuccess {
                emitToast("Trade review published in $channel.")
            }.onFailure {
                emitToast("Could not publish review: ${it.localizedMessage}")
            }
        }
    }

    fun upvotePost(postId: String) {
        viewModelScope.launch {
            repository.upvoteCommunityPost(postId)
                .onFailure { emitToast("Could not upvote post.") }
        }
    }

    fun replyToPost(post: CommunityPost, replyBody: String) {
        val ready = uiState.value as? AcademyUiState.Ready ?: return
        viewModelScope.launch {
            repository.addCommunityReply(
                post = post,
                authorName = ready.profile.displayName,
                mentorBadge = ready.profile.viewRole == "mentor_admin",
                replyBody = replyBody
            ).onSuccess {
                emitToast("Reply posted.")
            }.onFailure {
                emitToast("Could not send reply.")
            }
        }
    }

    private data class PrimaryData(
        val profile: UserProfile?,
        val trades: List<TradeEntry>,
        val notes: List<LessonNote>,
        val gates: List<GateSubmission>
    )

    private data class SecondaryData(
        val customLessons: List<CustomLesson>,
        val liveSessions: List<LiveSessionItem>,
        val announcements: List<DeskAnnouncement>,
        val posts: List<CommunityPost>
    )
}
