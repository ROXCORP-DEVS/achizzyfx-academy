package com.example.data.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@Keep
@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "Trader",
    val email: String = "",
    val viewRole: String = "pro_member", // free_student, pro_member, mentor_admin
    val tierName: String = "Pro Academy", // Foundation, Pro Academy, Executive Cohort
    val locale: String = "EN", // EN, HA
    val preferredSession: String = "London", // Asian, London, New York
    val experienceLevel: String = "Intermediate", // Beginner, Intermediate, Advanced
    val riskAckAccepted: Boolean = false,
    val currentPhase: Long = 2L,
    val unlockedPhases: List<Long> = listOf(1L, 2L),
    val completedLessonIds: List<String> = listOf("p1-l1", "p1-l2"),
    val quizScores: Map<String, Long> = mapOf("p1-l1" to 100L),
    val maxRiskRulePercent: Double = 1.0,
    val seeded: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

// The profile rules require a non-empty email, but a Telegram or anonymous login has none to
// give, so the writer records a generated address. Screens must not render that as contactable.
const val UNVERIFIED_EMAIL_SUFFIX = "@unverified.local"

val UserProfile.contactableEmail: String?
    get() = email.takeIf { it.isNotBlank() && !it.endsWith(UNVERIFIED_EMAIL_SUFFIX) }

@Keep
@IgnoreExtraProperties
data class TradeEntry(
    @DocumentId val id: String = "",
    val date: String = "",
    val pair: String = "XAU/USD",
    val direction: String = "Long", // Long, Short
    val session: String = "London", // Asian, London, New York
    val entryPrice: Double = 0.0,
    val stopLoss: Double = 0.0,
    val takeProfit: Double = 0.0,
    val riskPercent: Double = 1.0,
    val actualR: Double = 0.0,
    val pnlUsd: Double = 0.0,
    val outcome: String = "Win", // Win, Loss, BE
    val setupTag: String = "",
    val followedPlan: Boolean = true,
    val emotion: String = "Calm", // Calm, FOMO, Revenge, Hesitant
    val preNote: String = "",
    val postNote: String = "",
    val chartUri: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class LessonNote(
    @DocumentId val id: String = "",
    val lessonId: String = "",
    val timestampLabel: String = "00:00",
    val body: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class GateSubmission(
    @DocumentId val id: String = "",
    val studentName: String = "",
    val phaseNumber: Long = 1L,
    val pair: String = "XAU/USD",
    val timeframe: String = "4H -> 15M",
    val bias: String = "Bullish", // Bullish, Bearish, Neutral
    val invalidationNote: String = "",
    val chartUri: String? = null,
    val demoAccountRef: String? = null,
    val demoServer: String? = null,
    val demoBroker: String? = null,
    val status: String = "Pending Review", // Pending Review, Approved, Revision Requested
    val mentorFeedback: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class CustomLesson(
    @DocumentId val id: String = "",
    val phaseNumber: Long = 2L,
    val moduleTitle: String = "",
    val title: String = "",
    val durationMinutes: Long = 20L,
    val summary: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class LiveSessionItem(
    @DocumentId val id: String = "",
    val title: String = "",
    val sessionType: String = "NY Live Execution", // Weekly Outlook, NY Live Execution, Psychology Workshop, Journal Audit
    val host: String = "Achizzy Desk Lead",
    val pairFocus: String = "XAU/USD · EUR/USD",
    val scheduledLabel: String = "",
    val durationMinutes: Long = 60L,
    val liveNow: Boolean = false,
    val hasReplay: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class DeskAnnouncement(
    @DocumentId val id: String = "",
    val body: String = "",
    val category: String = "Desk", // Gate, Live, Desk
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class CommunityReply(
    val author: String = "",
    val mentorBadge: Boolean = false,
    val body: String = "",
    val timeLabel: String = "Just now"
)

@Keep
@IgnoreExtraProperties
data class CommunityPost(
    @DocumentId val id: String = "",
    val userId: String = "",
    val visibility: String = "academy",
    val channel: String = "#xauusd-analysis",
    val authorName: String = "",
    val authorBadge: String = "Pro Member",
    val pair: String = "XAU/USD",
    val timeframe: String = "4H / 15M",
    val bias: String = "Bullish",
    val invalidation: String = "",
    val riskPercent: Double = 1.0,
    val notes: String = "",
    val upvotes: Long = 1L,
    val replies: List<Map<String, Any>> = emptyList(),
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

// Domain Models (In-Memory / Static Syllabus & Interactive Tools)

data class PhaseDefinition(
    val phaseNumber: Int,
    val title: String,
    val subtitle: String,
    val gateTitle: String,
    val gateRequirement: String,
    val requiredArtifacts: Int,
    val certificatePrefix: String
)

data class LessonChapter(
    val time: String,
    val label: String
)

data class QuizQuestion(
    val id: String,
    val multiSelect: Boolean,
    val prompt: String,
    val chartHint: String? = null,
    val options: List<String>,
    val correctIndices: Set<Int>,
    val explanation: String
)

data class AcademyLesson(
    val id: String,
    val phaseNumber: Int,
    val moduleTitle: String,
    val title: String,
    val durationMinutes: Int,
    val chapters: List<LessonChapter>,
    val summary: String,
    val checklist: List<String>,
    val quiz: List<QuizQuestion> = emptyList(),
    val customCreated: Boolean = false
)

data class OhlcCandle(
    val label: String,
    val open: Double,
    val high: Double,
    val low: Double,
    val close: Double
)

data class StudentMonitorRow(
    val id: String,
    val name: String,
    val email: String,
    val tier: String,
    val currentPhase: Int,
    val quizAvg: Int,
    val disciplineScore: Int,
    val drawdownR: Double,
    val inactiveDays: Int
)

data class TickerQuote(
    val symbol: String,
    val price: String,
    val changePct: String,
    val bullish: Boolean
)
