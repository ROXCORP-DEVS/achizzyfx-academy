package com.example.ui.screens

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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material.icons.filled.ThumbUp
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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.CommunityPost
import com.example.ui.components.DeskCard
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.PillTone
import com.example.ui.components.StatusPill
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.MonoMetricSmall
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.viewmodel.AcademyUiState
import java.util.TimeZone

private val COMMUNITY_CHANNELS = listOf(
    "#xauusd-analysis",
    "#phase-2-markups",
    "#majors-review",
    "#phase-1-help",
    "#psychology-accountability"
)

@Composable
fun LiveAndCommunityScreen(
    state: AcademyUiState.Ready,
    onPublishPost: (channel: String, pair: String, timeframe: String, bias: String, invalidation: String, riskPct: Double, notes: String) -> Unit,
    onUpvotePost: (String) -> Unit,
    onReplyPost: (CommunityPost, String) -> Unit
) {
    var activeTab by remember { mutableIntStateOf(0) } // 0 = Live Desk, 1 = Trade Reviews

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            FilterChip(
                selected = activeTab == 0,
                onClick = { activeTab = 0 },
                label = { Text("Live Desk & Replays") },
                modifier = Modifier
                    .weight(1f)
                    .testTag("desk_tab_live")
            )
            FilterChip(
                selected = activeTab == 1,
                onClick = { activeTab = 1 },
                label = { Text("Trade Review Hub") },
                modifier = Modifier
                    .weight(1f)
                    .testTag("desk_tab_community")
            )
        }

        if (activeTab == 0) {
            LiveDeskContent(state = state)
        } else {
            CommunityReviewsContent(
                state = state,
                onPublishPost = onPublishPost,
                onUpvotePost = onUpvotePost,
                onReplyPost = onReplyPost
            )
        }
    }
}

@Composable
private fun LiveDeskContent(state: AcademyUiState.Ready) {
    val activeLive = state.liveSessions.firstOrNull { it.liveNow } ?: state.liveSessions.firstOrNull()
    var replayFilter by remember { mutableStateOf("ALL") }
    var chatDraft by remember { mutableStateOf("") }
    var chatMessages by remember {
        mutableStateOf(
            listOf(
                "Achizzy Desk Lead" to "Watching 2,638 demand on XAU/USD ahead of NY Open.",
                "Ibrahim Musa" to "London pre-open lows swept cleanly on 15M."
            )
        )
    }

    val replays = state.liveSessions.filter {
        it.hasReplay && (replayFilter == "ALL" || it.sessionType == replayFilter)
    }
    val localTz = remember { TimeZone.getDefault().id }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (activeLive != null) {
            item {
                DeskCard(goldBorder = true) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        StatusPill(text = "LIVE DESK ROOM", tone = PillTone.EMERALD)
                        Text(text = activeLive.pairFocus, style = MonoLabel, color = SpecularGold)
                    }
                    Spacer(Modifier.height(10.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(165.dp)
                            .background(ObsidianCanvas, RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                            modifier = Modifier.padding(14.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Radio,
                                contentDescription = "Live Desk Stream",
                                tint = CrystalEmerald,
                                modifier = Modifier.size(34.dp)
                            )
                            Text(
                                text = activeLive.title,
                                style = MaterialTheme.typography.titleMedium,
                                color = TextPrimaryInk
                            )
                            Text(
                                text = "Host: ${activeLive.host} · $localTz",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondaryInk
                            )
                        }
                    }

                    Spacer(Modifier.height(12.dp))
                    Text(text = "LIVE DESK CHAT", style = MonoLabel, color = SpecularGold)
                    Spacer(Modifier.height(6.dp))
                    chatMessages.takeLast(4).forEach { (author, msg) ->
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 2.dp),
                            shape = RoundedCornerShape(8.dp),
                            color = ObsidianCanvas
                        ) {
                            Text(
                                text = "$author: $msg",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextPrimaryInk,
                                modifier = Modifier.padding(8.dp)
                            )
                        }
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        OutlinedTextField(
                            value = chatDraft,
                            onValueChange = { chatDraft = it },
                            placeholder = { Text("Ask desk mentor...") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        IconButton(
                            onClick = {
                                if (chatDraft.isNotBlank()) {
                                    chatMessages = chatMessages + (state.profile.displayName to chatDraft.trim())
                                    chatDraft = ""
                                }
                            },
                            modifier = Modifier.testTag("live_chat_send_btn")
                        ) {
                            Icon(imageVector = Icons.AutoMirrored.Filled.Send, contentDescription = "Send Chat", tint = SpecularGold)
                        }
                    }
                }
            }
        }

        // Weekly Calendar
        item {
            DeskCard {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(imageVector = Icons.Default.CalendarMonth, contentDescription = null, tint = EagleGold)
                    Text(text = "Weekly Schedule ($localTz)", style = MaterialTheme.typography.titleMedium, color = TextPrimaryInk)
                }
                Spacer(Modifier.height(8.dp))
                state.liveSessions.forEachIndexed { idx, sess ->
                    if (idx > 0) HorizontalDivider(color = SubtleHairline, modifier = Modifier.padding(vertical = 8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = sess.title, style = MaterialTheme.typography.titleSmall, color = TextPrimaryInk)
                            Text(text = "${sess.sessionType} · ${sess.pairFocus}", style = MaterialTheme.typography.bodySmall, color = TextSecondaryInk)
                        }
                        StatusPill(
                            text = sess.scheduledLabel,
                            tone = if (sess.liveNow) PillTone.EMERALD else PillTone.GOLD
                        )
                    }
                }
            }
        }

        // Replay Archive
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = "Replay Archive", style = MaterialTheme.typography.titleLarge, color = TextPrimaryInk)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("ALL", "Weekly Outlook", "NY Live Execution", "Journal Audit", "Psychology Workshop")) { t ->
                        FilterChip(selected = replayFilter == t, onClick = { replayFilter = t }, label = { Text(t) })
                    }
                }
            }
        }

        items(replays, key = { it.id }) { rep ->
            DeskCard {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.PlayCircle,
                        contentDescription = "Watch Replay",
                        tint = SpecularGold,
                        modifier = Modifier.size(34.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(text = rep.title, style = MaterialTheme.typography.titleSmall, color = TextPrimaryInk)
                        Text(
                            text = "${rep.host} · ${rep.durationMinutes} min · ${rep.pairFocus}",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondaryInk
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CommunityReviewsContent(
    state: AcademyUiState.Ready,
    onPublishPost: (channel: String, pair: String, timeframe: String, bias: String, invalidation: String, riskPct: Double, notes: String) -> Unit,
    onUpvotePost: (String) -> Unit,
    onReplyPost: (CommunityPost, String) -> Unit
) {
    var selectedChannel by remember { mutableStateOf(COMMUNITY_CHANNELS.first()) }
    var pair by remember { mutableStateOf("XAU/USD") }
    var timeframe by remember { mutableStateOf("4H / 15M") }
    var bias by remember { mutableStateOf("Bullish") }
    var invalidation by remember { mutableStateOf("") }
    var notes by remember { mutableStateOf("") }
    var replyDrafts by remember { mutableStateOf<Map<String, String>>(emptyMap()) }

    val channelPosts = state.communityPosts.filter { it.channel == selectedChannel }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(COMMUNITY_CHANNELS) { ch ->
                    FilterChip(
                        selected = selectedChannel == ch,
                        onClick = { selectedChannel = ch },
                        label = { Text(ch, style = MonoLabel) }
                    )
                }
            }
        }

        // Enforced Trade Review Composer
        item {
            DeskCard(goldBorder = true) {
                Text(text = "Structured Trade Idea · $selectedChannel", style = MaterialTheme.typography.titleSmall, color = SpecularGold)
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = pair,
                        onValueChange = { pair = it },
                        label = { Text("Pair") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = timeframe,
                        onValueChange = { timeframe = it },
                        label = { Text("TF") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Bullish", "Bearish").forEach { b ->
                        FilterChip(selected = bias == b, onClick = { bias = b }, label = { Text(b) })
                    }
                }
                OutlinedTextField(
                    value = invalidation,
                    onValueChange = { invalidation = it },
                    label = { Text("Invalidation Level (Required)") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("community_invalidation_input")
                )
                Spacer(Modifier.height(6.dp))
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text("HTF Narrative & Risk Rationale") },
                    minLines = 2,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("community_notes_input")
                )
                Spacer(Modifier.height(10.dp))
                GoldPrimaryButton(
                    text = "Publish Trade Review",
                    enabled = invalidation.trim().length >= 2 && notes.trim().length >= 3,
                    onClick = {
                        onPublishPost(selectedChannel, pair, timeframe, bias, invalidation, 1.0, notes)
                        invalidation = ""
                        notes = ""
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("community_publish_btn")
                )
            }
        }

        if (channelPosts.isEmpty()) {
            item {
                DeskCard {
                    Text(
                        text = "No trade ideas posted in $selectedChannel yet. Share a structured setup above.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondaryInk
                    )
                }
            }
        }

        items(channelPosts, key = { it.id }) { post ->
            DeskCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(text = post.authorName, style = MaterialTheme.typography.titleSmall, color = TextPrimaryInk)
                        StatusPill(
                            text = post.authorBadge,
                            tone = if (post.authorBadge == "Mentor Verified") PillTone.GOLD else PillTone.EMERALD
                        )
                    }
                    StatusPill(
                        text = "${post.pair} · ${post.bias}",
                        tone = if (post.bias == "Bullish") PillTone.EMERALD else PillTone.CRIMSON
                    )
                }
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "TF: ${post.timeframe} · Invalidation: ${post.invalidation} · Risk ${post.riskPercent}%",
                    style = MonoLabel,
                    color = SpecularGold
                )
                Spacer(Modifier.height(6.dp))
                Text(text = post.notes, style = MaterialTheme.typography.bodyMedium, color = TextPrimaryInk)

                Spacer(Modifier.height(8.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = ElevatedSurface,
                        border = BorderStroke(1.dp, SubtleHairline),
                        onClick = { onUpvotePost(post.id) },
                        modifier = Modifier.heightIn(min = 48.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.ThumbUp,
                                contentDescription = "Upvote Trade Review",
                                tint = SpecularGold,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(text = "${post.upvotes}", style = MonoMetricSmall, color = TextPrimaryInk)
                        }
                    }
                    Text(
                        text = "${post.replies.size} replies",
                        style = MonoLabel,
                        color = TextSecondaryInk
                    )
                }

                if (post.replies.isNotEmpty()) {
                    Spacer(Modifier.height(8.dp))
                    post.replies.forEach { rep ->
                        val author = rep["author"]?.toString() ?: "Member"
                        val body = rep["body"]?.toString() ?: ""
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 2.dp),
                            shape = RoundedCornerShape(8.dp),
                            color = ObsidianCanvas
                        ) {
                            Text(
                                text = "$author: $body",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondaryInk,
                                modifier = Modifier.padding(8.dp)
                            )
                        }
                    }
                }

                Spacer(Modifier.height(8.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    val draft = replyDrafts[post.id].orEmpty()
                    OutlinedTextField(
                        value = draft,
                        onValueChange = { replyDrafts = replyDrafts + (post.id to it) },
                        placeholder = { Text("Add structured critique...") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    IconButton(
                        onClick = {
                            if (draft.isNotBlank()) {
                                onReplyPost(post, draft)
                                replyDrafts = replyDrafts - post.id
                            }
                        }
                    ) {
                        Icon(imageVector = Icons.AutoMirrored.Filled.Send, contentDescription = "Send Reply", tint = SpecularGold)
                    }
                }
            }
        }
    }
}
