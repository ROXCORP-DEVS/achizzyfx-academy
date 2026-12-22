package com.example.data.firebase

import android.content.Context
import com.example.R
import com.example.data.model.CommunityPost
import com.example.data.model.CustomLesson
import com.example.data.model.DeskAnnouncement
import com.example.data.model.GateSubmission
import com.example.data.model.LessonNote
import com.example.data.model.LiveSessionItem
import com.example.data.model.TradeEntry
import com.example.data.model.UserProfile
import com.example.data.model.UNVERIFIED_EMAIL_SUFFIX
import com.example.data.seed.AcademySeedData
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await

class AcademyRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth,
    private val userId: String? = null,
    private val displayNameOverride: String? = null
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String {
        return userId ?: auth.currentUser?.uid
            ?: throw IllegalStateException("User must be signed in before accessing Firestore.")
    }

    private fun <T> Flow<T>.logAndRethrow(uid: String, operation: OperationType, path: String): Flow<T> =
        catch { error ->
            val firestoreError = generateSequence(error) { it.cause }
                .filterIsInstance<FirebaseFirestoreException>()
                .firstOrNull()
            if (firestoreError == null && error is CancellationException) throw error
            val exceptionToLog = firestoreError ?: (error as? Exception)
            if (exceptionToLog != null && auth.currentUser?.uid == uid) {
                handleFirestoreError(exceptionToLog, operation, path)
            }
            throw error
        }

    // --- Real-Time Observation Flows ---

    fun observeUserProfile(uid: String): Flow<UserProfile?> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid"
        emitAll(
            db.collection("users").document(uid)
                .snapshots()
                .map { snapshot ->
                    if (snapshot.exists()) {
                        snapshot.toObject(UserProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    } else null
                }
                .logAndRethrow(uid, OperationType.GET, path)
        )
    }

    fun observeTrades(uid: String): Flow<List<TradeEntry>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/trades"
        emitAll(
            db.collection("users").document(uid).collection("trades")
                .snapshots()
                .map { snap ->
                    snap.toObjects(TradeEntry::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.date }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeNotes(uid: String): Flow<List<LessonNote>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/notes"
        emitAll(
            db.collection("users").document(uid).collection("notes")
                .snapshots()
                .map { snap ->
                    snap.toObjects(LessonNote::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeGateSubmissions(uid: String): Flow<List<GateSubmission>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/gateSubmissions"
        emitAll(
            db.collection("users").document(uid).collection("gateSubmissions")
                .snapshots()
                .map { snap ->
                    snap.toObjects(GateSubmission::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeCustomLessons(uid: String): Flow<List<CustomLesson>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/customLessons"
        emitAll(
            db.collection("users").document(uid).collection("customLessons")
                .snapshots()
                .map { snap ->
                    snap.toObjects(CustomLesson::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeLiveSessions(uid: String): Flow<List<LiveSessionItem>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/liveSessions"
        emitAll(
            db.collection("users").document(uid).collection("liveSessions")
                .snapshots()
                .map { snap ->
                    snap.toObjects(LiveSessionItem::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.liveNow }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeAnnouncements(uid: String): Flow<List<DeskAnnouncement>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "users/$uid/announcements"
        emitAll(
            db.collection("users").document(uid).collection("announcements")
                .snapshots()
                .map { snap ->
                    snap.toObjects(DeskAnnouncement::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    fun observeCommunityPosts(uid: String): Flow<List<CommunityPost>> = flow {
        require(uid.isNotBlank()) { "UID cannot be blank" }
        val path = "communityPosts"
        emitAll(
            db.collection("communityPosts")
                .whereEqualTo("visibility", "academy")
                .snapshots()
                .map { snap ->
                    snap.toObjects(CommunityPost::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .logAndRethrow(uid, OperationType.LIST, path)
        )
    }

    // --- Initial Profile Bootstrap & Seed ---

    suspend fun ensureUserInitialized(): Result<Unit> {
        val uid = userId ?: auth.currentUser?.uid
            ?: return Result.failure(IllegalStateException("Not authenticated"))
        val userRef = db.collection("users").document(uid)
        return try {
            val snap = userRef.get().await()
            if (!snap.exists()) {
                val safeName = when {
                    displayNameOverride?.isNotBlank() == true -> displayNameOverride!!.take(80)
                    auth.currentUser?.displayName?.isNotBlank() == true -> auth.currentUser!!.displayName!!.take(80)
                    else -> "Achizzy Trader"
                }
                val safeEmail = when {
                    auth.currentUser?.email?.isNotBlank() == true -> auth.currentUser!!.email!!.take(160)
                    else -> uid.take(120 - UNVERIFIED_EMAIL_SUFFIX.length) + UNVERIFIED_EMAIL_SUFFIX
                }
                val profilePayload = mapOf(
                    "userId" to uid,
                    "displayName" to safeName,
                    "email" to safeEmail,
                    "viewRole" to "pro_member",
                    "tierName" to "Pro Academy",
                    "locale" to "EN",
                    "preferredSession" to "London",
                    "experienceLevel" to "Intermediate",
                    "riskAckAccepted" to false,
                    "currentPhase" to 2L,
                    "unlockedPhases" to listOf(1L, 2L),
                    "completedLessonIds" to listOf("p1-l1", "p1-l2"),
                    "quizScores" to mapOf("p1-l1" to 100L),
                    "maxRiskRulePercent" to 1.0,
                    "seeded" to true,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                userRef.set(profilePayload).await()
                seedStarterDataForUser(uid, safeName)
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, userRef.path)
            Result.failure(e)
        }
    }

    private suspend fun seedStarterDataForUser(uid: String, studentName: String) {
        val batch = db.batch()
        val userDoc = db.collection("users").document(uid)

        // Seed 15 realistic Forex/XAUUSD/NAS100 trades
        AcademySeedData.starterTrades.forEachIndexed { idx, t ->
            val ref = userDoc.collection("trades").document("seed_trade_${idx + 1}")
            batch.set(
                ref,
                mapOf(
                    "date" to t.date,
                    "pair" to t.pair,
                    "direction" to t.direction,
                    "session" to t.session,
                    "entryPrice" to t.entryPrice,
                    "stopLoss" to t.stopLoss,
                    "takeProfit" to t.takeProfit,
                    "riskPercent" to t.riskPercent,
                    "actualR" to t.actualR,
                    "pnlUsd" to t.pnlUsd,
                    "outcome" to t.outcome,
                    "setupTag" to t.setupTag,
                    "followedPlan" to t.followedPlan,
                    "emotion" to t.emotion,
                    "preNote" to t.preNote,
                    "postNote" to t.postNote,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
        }

        // Seed 1 starter study note
        batch.set(
            userDoc.collection("notes").document("seed_note_1"),
            mapOf(
                "lessonId" to "p2-l1",
                "timestampLabel" to "04:15",
                "body" to "Always anchor 4H liquidity sweep before dropping to 15M entry.",
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        // Seed 2 practical gate submissions (one Pending Review, one Revision Requested)
        batch.set(
            userDoc.collection("gateSubmissions").document("gate_seed_1"),
            mapOf(
                "studentName" to studentName,
                "phaseNumber" to 2L,
                "pair" to "XAU/USD",
                "timeframe" to "4H -> 15M",
                "bias" to "Bullish",
                "invalidationNote" to "15M candle close below 2,624.50 Asian low sweep invalidates long demand.",
                "demoAccountRef" to "DEMO-84920",
                "demoServer" to "MT5-Demo07",
                "demoBroker" to "Regulated Demo Broker",
                "status" to "Pending Review",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        // Seed starter live sessions & replays
        val liveSeeds = listOf(
            mapOf(
                "title" to "London–NY Overlap: XAU/USD & EUR/USD Execution Desk",
                "sessionType" to "NY Live Execution",
                "host" to "Achizzy Desk Lead",
                "pairFocus" to "XAU/USD · EUR/USD",
                "scheduledLabel" to "LIVE NOW · 13:00 UTC",
                "durationMinutes" to 75L,
                "liveNow" to true,
                "hasReplay" to false,
                "createdAt" to FieldValue.serverTimestamp()
            ),
            mapOf(
                "title" to "Weekly Macro Outlook: CPI, BoE & Liquidity Mapping",
                "sessionType" to "Weekly Outlook",
                "host" to "Achizzy Macro Desk",
                "pairFocus" to "Majors · NAS100",
                "scheduledLabel" to "Sun 18:00 UTC",
                "durationMinutes" to 60L,
                "liveNow" to false,
                "hasReplay" to false,
                "createdAt" to FieldValue.serverTimestamp()
            ),
            mapOf(
                "title" to "Journal Audit Clinic: Eliminating FOMO & Revenge Sizing",
                "sessionType" to "Journal Audit",
                "host" to "Coach Tunde",
                "pairFocus" to "XAU/USD · GBP/USD",
                "scheduledLabel" to "Replay · 55 min",
                "durationMinutes" to 55L,
                "liveNow" to false,
                "hasReplay" to true,
                "createdAt" to FieldValue.serverTimestamp()
            ),
            mapOf(
                "title" to "Drawdown Psychology & Prop Evaluation Survival",
                "sessionType" to "Psychology Workshop",
                "host" to "Achizzy Desk Lead",
                "pairFocus" to "Risk Management",
                "scheduledLabel" to "Replay · 50 min",
                "durationMinutes" to 50L,
                "liveNow" to false,
                "hasReplay" to true,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )
        liveSeeds.forEachIndexed { idx, payload ->
            batch.set(userDoc.collection("liveSessions").document("seed_live_${idx + 1}"), payload)
        }

        // Seed starter announcements
        batch.set(
            userDoc.collection("announcements").document("seed_ann_1"),
            mapOf(
                "body" to "Phase 1 Foundation Quiz Passed (100%) — Phase 2 Market Structure Unlocked.",
                "category" to "Gate",
                "createdAt" to FieldValue.serverTimestamp()
            )
        )
        batch.set(
            userDoc.collection("announcements").document("seed_ann_2"),
            mapOf(
                "body" to "NY Live Desk opens at 13:00 UTC (NFP & XAU/USD Liquidity Focus).",
                "category" to "Live",
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        // Seed 1 academy community post if none exist for user
        batch.set(
            db.collection("communityPosts").document("seed_post_${uid.take(12)}"),
            mapOf(
                "userId" to uid,
                "visibility" to "academy",
                "channel" to "#xauusd-analysis",
                "authorName" to "Achizzy Desk Lead",
                "authorBadge" to "Mentor Verified",
                "pair" to "XAU/USD",
                "timeframe" to "4H / 15M",
                "bias" to "Bullish",
                "invalidation" to "15M close below 2,631.00",
                "riskPercent" to 1.0,
                "notes" to "Gold swept London pre-open equal lows and displaced cleanly above 2,642. Waiting on 15M FVG retest during NY open before executing.",
                "upvotes" to 24L,
                "replies" to listOf(
                    mapOf(
                        "author" to studentName,
                        "mentorBadge" to false,
                        "body" to "Aligned on the 4H demand tap. Watching DXY at 13:30 UTC.",
                        "timeLabel" to "1h ago"
                    )
                ),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        batch.commit().await()
    }

    // --- Profile & Progression Mutations ---

    suspend fun completeOnboarding(
        experienceLevel: String,
        preferredSession: String,
        locale: String
    ): Result<Unit> {
        var docPath = "users/unauthenticated"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid)
            docPath = ref.path
            ref.update(
                mapOf(
                    "experienceLevel" to experienceLevel,
                    "preferredSession" to preferredSession,
                    "locale" to locale,
                    "riskAckAccepted" to true,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun updateLocale(locale: String): Result<Unit> {
        var docPath = "users/unauthenticated"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid)
            docPath = ref.path
            ref.update(
                mapOf(
                    "locale" to locale,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun switchRoleAndTier(viewRole: String, tierName: String): Result<Unit> {
        var docPath = "users/unauthenticated"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid)
            docPath = ref.path
            ref.update(
                mapOf(
                    "viewRole" to viewRole,
                    "tierName" to tierName,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun markLessonCompleted(lessonId: String, currentCompleted: List<String>): Result<Unit> {
        var docPath = "users/unauthenticated"
        return try {
            val uid = requireUserId()
            val updated = (currentCompleted + lessonId).distinct().take(100)
            val ref = db.collection("users").document(uid)
            docPath = ref.path
            ref.update(
                mapOf(
                    "completedLessonIds" to updated,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun saveQuizResult(
        lessonId: String,
        scorePct: Int,
        existingScores: Map<String, Long>,
        existingCompleted: List<String>
    ): Result<Unit> {
        var docPath = "users/unauthenticated"
        return try {
            val uid = requireUserId()
            val newScores = existingScores.toMutableMap().apply {
                val prev = this[lessonId] ?: 0L
                this[lessonId] = maxOf(prev, scorePct.toLong())
            }
            val newCompleted = if (scorePct >= 80) {
                (existingCompleted + lessonId).distinct().take(100)
            } else existingCompleted
            val ref = db.collection("users").document(uid)
            docPath = ref.path
            ref.update(
                mapOf(
                    "quizScores" to newScores,
                    "completedLessonIds" to newCompleted,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    // --- Study Notes ---

    suspend fun addLessonNote(lessonId: String, timestampLabel: String, body: String): Result<Unit> {
        var docPath = "users/unauthenticated/notes"
        return try {
            val uid = requireUserId()
            val cleanBody = body.trim().take(600)
            require(cleanBody.isNotEmpty()) { "Note body cannot be empty" }
            val ref = db.collection("users").document(uid).collection("notes").document()
            docPath = ref.path
            ref.set(
                mapOf(
                    "lessonId" to lessonId.take(64),
                    "timestampLabel" to timestampLabel.trim().ifBlank { "00:00" }.take(20),
                    "body" to cleanBody,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    // --- Trade Journal ---

    suspend fun addTradeEntry(trade: TradeEntry): Result<Unit> {
        var docPath = "users/unauthenticated/trades"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid).collection("trades").document()
            docPath = ref.path
            val rawMap = mapOf(
                "date" to trade.date.take(20),
                "pair" to trade.pair.trim().take(20),
                "direction" to trade.direction,
                "session" to trade.session,
                "entryPrice" to trade.entryPrice.coerceAtLeast(0.0),
                "stopLoss" to trade.stopLoss.coerceAtLeast(0.0),
                "takeProfit" to trade.takeProfit.coerceAtLeast(0.0),
                "riskPercent" to trade.riskPercent.coerceIn(0.05, 10.0),
                "actualR" to trade.actualR.coerceIn(-10.0, 30.0),
                "pnlUsd" to trade.pnlUsd.coerceIn(-1000000.0, 1000000.0),
                "outcome" to trade.outcome,
                "setupTag" to trade.setupTag.trim().ifBlank { "Playbook Setup" }.take(60),
                "followedPlan" to trade.followedPlan,
                "emotion" to trade.emotion,
                "preNote" to trade.preNote.trim().take(500),
                "postNote" to trade.postNote.trim().take(500),
                "chartUri" to trade.chartUri?.takeIf { it.isNotBlank() }?.take(500),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            @Suppress("UNCHECKED_CAST")
            val payload = rawMap.filterValues { it != null } as Map<String, Any>
            ref.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    // --- Practical Gate Submissions & Mentor Grading ---

    suspend fun submitGateArtifact(
        studentName: String,
        phaseNumber: Int,
        pair: String,
        timeframe: String,
        bias: String,
        invalidationNote: String,
        chartUri: String?,
        demoAccountRef: String?,
        demoServer: String?,
        demoBroker: String?
    ): Result<Unit> {
        var docPath = "users/unauthenticated/gateSubmissions"
        return try {
            val uid = requireUserId()
            val cleanNote = invalidationNote.trim().take(800)
            require(cleanNote.length >= 3) { "Please provide a clear invalidation note." }
            val ref = db.collection("users").document(uid).collection("gateSubmissions").document()
            docPath = ref.path
            val rawMap = mapOf(
                "studentName" to studentName.trim().ifBlank { "Trader" }.take(80),
                "phaseNumber" to phaseNumber.coerceIn(1, 4).toLong(),
                "pair" to pair.trim().take(20),
                "timeframe" to timeframe.trim().ifBlank { "4H -> 15M" }.take(30),
                "bias" to bias,
                "invalidationNote" to cleanNote,
                "chartUri" to chartUri?.takeIf { it.isNotBlank() }?.take(500),
                "demoAccountRef" to demoAccountRef?.trim()?.takeIf { it.isNotBlank() }?.take(60),
                "demoServer" to demoServer?.trim()?.takeIf { it.isNotBlank() }?.take(80),
                "demoBroker" to demoBroker?.trim()?.takeIf { it.isNotBlank() }?.take(80),
                "status" to "Pending Review",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            @Suppress("UNCHECKED_CAST")
            val payload = rawMap.filterValues { it != null } as Map<String, Any>
            ref.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun gradeGateSubmission(
        submission: GateSubmission,
        decision: String, // "Approved" or "Revision Requested"
        feedback: String,
        currentUnlockedPhases: List<Long>
    ): Result<Unit> {
        var docPath = "users/unauthenticated/gateSubmissions/${submission.id}"
        return try {
            val uid = requireUserId()
            require(submission.id.isNotBlank()) { "Submission ID missing" }
            val userDoc = db.collection("users").document(uid)
            val subRef = userDoc.collection("gateSubmissions").document(submission.id)
            docPath = subRef.path
            val cleanFeedback = feedback.trim().ifBlank {
                if (decision == "Approved") "Clean execution & invalidation logic. Approved."
                else "Clarify your structural invalidation level and resubmit."
            }.take(800)

            val batch = db.batch()
            batch.update(
                subRef,
                mapOf(
                    "status" to decision,
                    "mentorFeedback" to cleanFeedback,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )

            if (decision == "Approved") {
                val nextPhase = (submission.phaseNumber + 1L).coerceAtMost(4L)
                val updatedUnlocked = (currentUnlockedPhases + nextPhase).distinct().sorted()
                batch.update(
                    userDoc,
                    mapOf(
                        "unlockedPhases" to updatedUnlocked,
                        "currentPhase" to nextPhase,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
                val annRef = userDoc.collection("announcements").document()
                batch.set(
                    annRef,
                    mapOf(
                        "body" to "Phase ${submission.phaseNumber} Gate Approved (${submission.pair}) — Phase $nextPhase Unlocked!",
                        "category" to "Gate",
                        "createdAt" to FieldValue.serverTimestamp()
                    )
                )
            } else {
                val annRef = userDoc.collection("announcements").document()
                batch.set(
                    annRef,
                    mapOf(
                        "body" to "Gate Revision Requested (${submission.pair}): $cleanFeedback".take(500),
                        "category" to "Gate",
                        "createdAt" to FieldValue.serverTimestamp()
                    )
                )
            }

            batch.commit().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    // --- Mentor CMS, Live Sessions & Broadcasts ---

    suspend fun publishCustomLesson(
        phaseNumber: Int,
        title: String,
        durationMinutes: Int,
        summary: String
    ): Result<Unit> {
        var docPath = "users/unauthenticated/customLessons"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid).collection("customLessons").document()
            docPath = ref.path
            ref.set(
                mapOf(
                    "phaseNumber" to phaseNumber.coerceIn(1, 4).toLong(),
                    "moduleTitle" to "Module $phaseNumber.X · Desk Update",
                    "title" to title.trim().take(120),
                    "durationMinutes" to durationMinutes.coerceIn(5, 180).toLong(),
                    "summary" to summary.trim().ifBlank { "Published via AchizzyFX Curriculum CMS." }.take(1000),
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun scheduleLiveSession(
        title: String,
        sessionType: String,
        pairFocus: String,
        scheduledLabel: String,
        durationMinutes: Int
    ): Result<Unit> {
        var docPath = "users/unauthenticated/liveSessions"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid).collection("liveSessions").document()
            docPath = ref.path
            ref.set(
                mapOf(
                    "title" to title.trim().take(120),
                    "sessionType" to sessionType,
                    "host" to "Achizzy Desk Lead",
                    "pairFocus" to pairFocus.trim().ifBlank { "XAU/USD · EUR/USD" }.take(60),
                    "scheduledLabel" to scheduledLabel.trim().ifBlank { "Tomorrow · 13:00 UTC" }.take(60),
                    "durationMinutes" to durationMinutes.coerceIn(15, 180).toLong(),
                    "liveNow" to false,
                    "hasReplay" to false,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun publishAnnouncement(body: String, category: String = "Desk"): Result<Unit> {
        var docPath = "users/unauthenticated/announcements"
        return try {
            val uid = requireUserId()
            val ref = db.collection("users").document(uid).collection("announcements").document()
            docPath = ref.path
            ref.set(
                mapOf(
                    "body" to body.trim().take(500),
                    "category" to category,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    // --- Shared Academy Community Trade Reviews ---

    suspend fun publishCommunityPost(
        channel: String,
        authorName: String,
        authorBadge: String,
        pair: String,
        timeframe: String,
        bias: String,
        invalidation: String,
        riskPercent: Double,
        notes: String
    ): Result<Unit> {
        var docPath = "communityPosts"
        return try {
            val uid = requireUserId()
            val ref = db.collection("communityPosts").document()
            docPath = ref.path
            ref.set(
                mapOf(
                    "userId" to uid,
                    "visibility" to "academy",
                    "channel" to channel,
                    "authorName" to authorName.trim().ifBlank { "Trader" }.take(80),
                    "authorBadge" to authorBadge,
                    "pair" to pair.trim().take(20),
                    "timeframe" to timeframe.trim().ifBlank { "4H / 15M" }.take(30),
                    "bias" to bias,
                    "invalidation" to invalidation.trim().take(200),
                    "riskPercent" to riskPercent.coerceIn(0.1, 5.0),
                    "notes" to notes.trim().take(1000),
                    "upvotes" to 1L,
                    "replies" to emptyList<Map<String, Any>>(),
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun upvoteCommunityPost(postId: String): Result<Unit> {
        var docPath = "communityPosts/$postId"
        return try {
            requireUserId()
            require(postId.isNotBlank())
            val ref = db.collection("communityPosts").document(postId)
            docPath = ref.path
            ref.update(
                mapOf(
                    "upvotes" to FieldValue.increment(1L),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun addCommunityReply(
        post: CommunityPost,
        authorName: String,
        mentorBadge: Boolean,
        replyBody: String
    ): Result<Unit> {
        var docPath = "communityPosts/${post.id}"
        return try {
            requireUserId()
            require(post.id.isNotBlank())
            val cleanReply = replyBody.trim().take(400)
            require(cleanReply.isNotEmpty())
            val updatedReplies = (post.replies + mapOf(
                "author" to authorName.take(60),
                "mentorBadge" to mentorBadge,
                "body" to cleanReply,
                "timeLabel" to "Just now"
            )).take(50)
            val ref = db.collection("communityPosts").document(post.id)
            docPath = ref.path
            ref.update(
                mapOf(
                    "replies" to updatedReplies,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }
}
