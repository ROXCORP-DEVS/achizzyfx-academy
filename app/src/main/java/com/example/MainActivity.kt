package com.example

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material.icons.outlined.AccountCircle
import androidx.compose.material.icons.outlined.Calculate
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Radio
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.firebase.AcademyRepository
import com.example.data.firebase.TelegramAuthManager
import com.example.data.firebase.attemptAutoSignIn
import com.example.data.firebase.authStateFlow
import com.example.data.firebase.signOutGoogle
import com.example.data.seed.academyCopyFor
import com.example.ui.components.AchizzyCrestLogo
import com.example.ui.components.DeskCard
import com.example.ui.components.GoldPrimaryButton
import com.example.ui.components.LocaleToggleChip
import com.example.ui.components.OutlinedGoldButton
import com.example.ui.components.PillTone
import com.example.ui.components.StatusPill
import com.example.ui.screens.AccountAndCertsScreen
import com.example.ui.screens.CurriculumMapScreen
import com.example.ui.screens.DashboardScreen
import com.example.ui.screens.GateSubmissionsScreen
import com.example.ui.screens.LessonPlayerScreen
import com.example.ui.screens.LiveAndCommunityScreen
import com.example.ui.screens.MentorAdminScreen
import com.example.ui.screens.OnboardingScreen
import com.example.ui.screens.ToolkitHubScreen
import com.example.ui.screens.WelcomeAuthScreen
import com.example.ui.theme.AchizzyFxTheme
import com.example.ui.theme.CrystalEmerald
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ElevatedSurface
import com.example.ui.theme.GoldContainerTint
import com.example.ui.theme.MonoLabel
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.SubtleHairline
import com.example.ui.theme.TextMutedInk
import com.example.ui.theme.TextPrimaryInk
import com.example.ui.theme.TextSecondaryInk
import com.example.ui.theme.WorkstationSurface
import com.example.ui.viewmodel.AcademyUiState
import com.example.ui.viewmodel.AcademyViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )
        setContent {
            AchizzyFxTheme {
                AchizzyAppRoot()
            }
        }
    }
}

private data class NavTabItem(
    val index: Int,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
    val testTag: String
)

private sealed interface PortalOverlay {
    data object None : PortalOverlay
    data class LessonPlayer(val lessonId: String) : PortalOverlay
    data object GateSubmissions : PortalOverlay
    data object MentorAdmin : PortalOverlay
}

@Composable
private fun AchizzyAppRoot() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val currentUser by remember { Firebase.auth.authStateFlow() }
        .collectAsStateWithLifecycle(initialValue = Firebase.auth.currentUser)

    var autoSignInDone by remember { mutableStateOf(false) }
    var resolvedUid by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        val tgSession = TelegramAuthManager.loadSession(context)
        if (tgSession != null) {
            // Firestore admits a caller only to the document named by request.auth.uid, so the
            // signed-in Firebase identity is the one usable key here. A Telegram-derived id can
            // never satisfy that rule, and linking the two properly needs a backend that mints
            // the session — which this app does not have yet.
            Firebase.auth.signInAnonymously().addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    resolvedUid = Firebase.auth.currentUser?.uid
                    autoSignInDone = true
                } else {
                    TelegramAuthManager.clearSession(context)
                    autoSignInDone = true
                }
            }
        } else if (Firebase.auth.currentUser != null) {
            resolvedUid = Firebase.auth.currentUser?.uid
            autoSignInDone = true
        } else {
            attemptAutoSignIn(
                context = context,
                credentialManager = credentialManager,
                onAuthSuccess = {
                    resolvedUid = Firebase.auth.currentUser?.uid
                    autoSignInDone = true
                },
                onUnauthenticated = { autoSignInDone = true },
                scope = scope
            )
        }
    }

    val user = currentUser
    if (!autoSignInDone && user == null && resolvedUid == null) {
        BrandedLoadingView(label = "Authenticating AchizzyFX Desk...")
        return
    }

    val effectiveUid = resolvedUid ?: user?.uid
    if (effectiveUid == null) {
        WelcomeAuthScreen(onAuthSuccess = {
            // The Telegram branch verifies with the academy API and never touches Firebase Auth,
            // so this is the only place a session for the Firestore rules actually gets created.
            val existing = Firebase.auth.currentUser
            if (existing != null) {
                resolvedUid = existing.uid
            } else {
                Firebase.auth.signInAnonymously().addOnCompleteListener {
                    resolvedUid = Firebase.auth.currentUser?.uid
                }
            }
        })
        return
    }

    val uid = effectiveUid
    key(uid) {
        val tgSession = TelegramAuthManager.loadSession(context)
        val viewModel: AcademyViewModel = viewModel(
            key = uid,
            factory = viewModelFactory {
                initializer {
                    val app = checkNotNull(this[APPLICATION_KEY])
                    val dbId = app.getString(R.string.firestore_database_id)
                    val db = FirebaseFirestore.getInstance(dbId)
                    AcademyViewModel(
                        AcademyRepository(db, userId = uid, displayNameOverride = tgSession?.displayName),
                        uid
                    )
                }
            }
        )

        val uiState by viewModel.uiState.collectAsStateWithLifecycle()
        val snackbarHostState = remember { SnackbarHostState() }

        LaunchedEffect(viewModel) {
            viewModel.toastEvents.collect { msg ->
                snackbarHostState.showSnackbar(
                    message = msg,
                    duration = SnackbarDuration.Short
                )
            }
        }

        val showLocalToast: (String) -> Unit = { msg ->
            scope.launch {
                snackbarHostState.showSnackbar(
                    message = msg,
                    duration = SnackbarDuration.Short
                )
            }
        }

        val handleSignOut: () -> Unit = {
            TelegramAuthManager.clearSession(context)
            signOutGoogle(
                credentialManager = credentialManager,
                scope = scope
            )
            resolvedUid = null
        }

        when (val state = uiState) {
            is AcademyUiState.Loading -> {
                BrandedLoadingView(label = "Syncing your Academy Cloud Desk...")
            }

            is AcademyUiState.Error -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(ObsidianCanvas)
                        .statusBarsPadding()
                        .navigationBarsPadding()
                        .padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    DeskCard(
                        goldBorder = true,
                        modifier = Modifier.widthIn(max = 460.dp)
                    ) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AchizzyCrestLogo(size = 44.dp)
                            Column {
                                Text("CLOUD SYNC INTERRUPTED", style = MonoLabel, color = SpecularGold)
                                Text(
                                    text = "Unable to connect to AchizzyFX Desk",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = TextPrimaryInk
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = state.message,
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondaryInk
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        GoldPrimaryButton(
                            text = "Retry Cloud Sync",
                            onClick = { viewModel.retryInitialization() },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("retry_sync_button")
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        OutlinedGoldButton(
                            text = "Sign Out",
                            onClick = handleSignOut,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            is AcademyUiState.Ready -> {
                if (!state.profile.riskAckAccepted) {
                    OnboardingScreen(
                        initialLocale = state.profile.locale,
                        studentName = state.profile.displayName,
                        onComplete = { experience, session, locale ->
                            viewModel.completeOnboarding(experience, session, locale)
                        }
                    )
                } else {
                    AchizzyWorkstationShell(
                        state = state,
                        viewModel = viewModel,
                        snackbarHostState = snackbarHostState,
                        onShowLocalToast = showLocalToast,
                        onSignOut = handleSignOut
                    )
                }
            }
        }
    }
}

@Composable
private fun BrandedLoadingView(label: String) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianCanvas)
            .statusBarsPadding()
            .navigationBarsPadding(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            AchizzyCrestLogo(size = 84.dp)
            CircularProgressIndicator(
                color = EagleGold,
                trackColor = SubtleHairline,
                strokeWidth = 3.dp,
                modifier = Modifier.size(34.dp)
            )
            Text(
                text = label,
                style = MonoLabel,
                color = TextSecondaryInk
            )
        }
    }
}

@Composable
private fun AchizzyWorkstationShell(
    state: AcademyUiState.Ready,
    viewModel: AcademyViewModel,
    snackbarHostState: SnackbarHostState,
    onShowLocalToast: (String) -> Unit,
    onSignOut: () -> Unit
) {
    val profile = state.profile
    val copy = remember(profile.locale) { academyCopyFor(profile.locale) }

    var selectedTab by remember { mutableIntStateOf(0) }
    var toolkitInitialSubTab by remember { mutableIntStateOf(0) }
    var overlay by remember { mutableStateOf<PortalOverlay>(PortalOverlay.None) }

    BackHandler(enabled = overlay == PortalOverlay.None && selectedTab != 0) {
        selectedTab = 0
    }

    val navItems = remember(copy) {
        listOf(
            NavTabItem(0, copy.navHome, Icons.Filled.Dashboard, Icons.Outlined.Dashboard, "nav_tab_desk"),
            NavTabItem(1, copy.navLearn, Icons.Filled.MenuBook, Icons.Outlined.MenuBook, "nav_tab_learn"),
            NavTabItem(2, copy.navTools, Icons.Filled.Calculate, Icons.Outlined.Calculate, "nav_tab_toolkit"),
            NavTabItem(3, copy.navDesk, Icons.Filled.Radio, Icons.Outlined.Radio, "nav_tab_live"),
            NavTabItem(4, copy.navProfile, Icons.Filled.AccountCircle, Icons.Outlined.AccountCircle, "nav_tab_account")
        )
    }

    val openToolkitTab: (Int) -> Unit = { subTab ->
        toolkitInitialSubTab = subTab
        overlay = PortalOverlay.None
        selectedTab = 2
    }

    Scaffold(
        containerColor = ObsidianCanvas,
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        snackbarHost = {
            SnackbarHost(hostState = snackbarHostState) { data ->
                Snackbar(
                    snackbarData = data,
                    containerColor = ElevatedSurface,
                    contentColor = TextPrimaryInk,
                    actionColor = SpecularGold,
                    shape = RoundedCornerShape(12.dp)
                )
            }
        }
    ) { innerPadding ->
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .statusBarsPadding()
        ) {
            val isWide = maxWidth >= 600.dp

            // Overlay Full-Focus Screens (Lesson Player, Gate Submissions, Mentor Admin Portal)
            when (val currentOverlay = overlay) {
                is PortalOverlay.LessonPlayer -> {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .navigationBarsPadding()
                    ) {
                        LessonPlayerScreen(
                            state = state,
                            lessonId = currentOverlay.lessonId,
                            onBack = { overlay = PortalOverlay.None },
                            onMarkCompleted = { viewModel.markLessonCompleted(it) },
                            onSubmitQuiz = { id, score -> viewModel.submitQuizScore(id, score) },
                            onSaveNote = { id, ts, body -> viewModel.saveStudyNote(id, ts, body) }
                        )
                    }
                    return@BoxWithConstraints
                }

                is PortalOverlay.GateSubmissions -> {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .navigationBarsPadding()
                    ) {
                        GateSubmissionsScreen(
                            state = state,
                            onBack = { overlay = PortalOverlay.None },
                            onSubmitGate = { phase, pair, tf, bias, inv, uri, demoRef, demoSrv, demoBrk ->
                                viewModel.submitGate(phase, pair, tf, bias, inv, uri, demoRef, demoSrv, demoBrk)
                            }
                        )
                    }
                    return@BoxWithConstraints
                }

                is PortalOverlay.MentorAdmin -> {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .navigationBarsPadding()
                    ) {
                        MentorAdminScreen(
                            state = state,
                            onBack = { overlay = PortalOverlay.None },
                            onGradeGate = { sub, decision, fb -> viewModel.gradeGate(sub, decision, fb) },
                            onPublishLesson = { p, t, d, s -> viewModel.publishCustomLesson(p, t, d, s) },
                            onScheduleSession = { t, st, pf, sl, dur ->
                                viewModel.scheduleLiveSession(t, st, pf, sl, dur)
                            },
                            onPublishAnnouncement = { viewModel.publishAnnouncement(it) }
                        )
                    }
                    return@BoxWithConstraints
                }

                PortalOverlay.None -> Unit
            }

            // Primary Adaptive Workstation Layout (NavigationRail on Wide, NavigationBar on Compact)
            if (isWide) {
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .navigationBarsPadding()
                ) {
                    NavigationRail(
                        containerColor = WorkstationSurface,
                        header = {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.padding(vertical = 10.dp)
                            ) {
                                AchizzyCrestLogo(size = 42.dp)
                            }
                        }
                    ) {
                        navItems.forEach { item ->
                            val isSelected = selectedTab == item.index
                            NavigationRailItem(
                                selected = isSelected,
                                onClick = { selectedTab = item.index },
                                icon = {
                                    Icon(
                                        imageVector = if (isSelected) item.selectedIcon else item.unselectedIcon,
                                        contentDescription = item.label
                                    )
                                },
                                label = { Text(item.label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                                colors = NavigationRailItemDefaults.colors(
                                    selectedIconColor = SpecularGold,
                                    selectedTextColor = SpecularGold,
                                    indicatorColor = GoldContainerTint,
                                    unselectedIconColor = TextSecondaryInk,
                                    unselectedTextColor = TextSecondaryInk
                                ),
                                modifier = Modifier.testTag(item.testTag)
                            )
                        }
                    }

                    VerticalDivider(color = SubtleHairline)

                    Column(modifier = Modifier.weight(1f).fillMaxHeight()) {
                        WorkstationTopBar(
                            state = state,
                            onToggleLocale = { viewModel.setLocale(it) },
                            onOpenMentorPortal = { overlay = PortalOverlay.MentorAdmin }
                        )
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth(),
                            contentAlignment = Alignment.TopCenter
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .widthIn(max = 820.dp)
                                    .fillMaxWidth()
                            ) {
                                ActiveTabContent(
                                    selectedTab = selectedTab,
                                    state = state,
                                    toolkitInitialSubTab = toolkitInitialSubTab,
                                    viewModel = viewModel,
                                    onOpenLesson = { overlay = PortalOverlay.LessonPlayer(it) },
                                    onOpenGates = { overlay = PortalOverlay.GateSubmissions },
                                    onOpenToolkitSubTab = openToolkitTab,
                                    onOpenLiveTab = { selectedTab = 3 },
                                    onOpenMentorPortal = { overlay = PortalOverlay.MentorAdmin },
                                    onSignOut = onSignOut,
                                    onShowLocalToast = onShowLocalToast
                                )
                            }
                        }
                    }
                }
            } else {
                Column(modifier = Modifier.fillMaxSize()) {
                    WorkstationTopBar(
                        state = state,
                        onToggleLocale = { viewModel.setLocale(it) },
                        onOpenMentorPortal = { overlay = PortalOverlay.MentorAdmin }
                    )

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                    ) {
                        ActiveTabContent(
                            selectedTab = selectedTab,
                            state = state,
                            toolkitInitialSubTab = toolkitInitialSubTab,
                            viewModel = viewModel,
                            onOpenLesson = { overlay = PortalOverlay.LessonPlayer(it) },
                            onOpenGates = { overlay = PortalOverlay.GateSubmissions },
                            onOpenToolkitSubTab = openToolkitTab,
                            onOpenLiveTab = { selectedTab = 3 },
                            onOpenMentorPortal = { overlay = PortalOverlay.MentorAdmin },
                            onSignOut = onSignOut,
                            onShowLocalToast = onShowLocalToast
                        )
                    }

                    HorizontalDivider(color = EagleGold.copy(alpha = 0.25f))
                    NavigationBar(
                        containerColor = WorkstationSurface,
                        tonalElevation = 0.dp
                    ) {
                        navItems.forEach { item ->
                            val isSelected = selectedTab == item.index
                            NavigationBarItem(
                                selected = isSelected,
                                onClick = { selectedTab = item.index },
                                icon = {
                                    Icon(
                                        imageVector = if (isSelected) item.selectedIcon else item.unselectedIcon,
                                        contentDescription = item.label
                                    )
                                },
                                label = { Text(item.label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = SpecularGold,
                                    selectedTextColor = SpecularGold,
                                    indicatorColor = GoldContainerTint,
                                    unselectedIconColor = TextSecondaryInk,
                                    unselectedTextColor = TextSecondaryInk
                                ),
                                modifier = Modifier.testTag(item.testTag)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun WorkstationTopBar(
    state: AcademyUiState.Ready,
    onToggleLocale: (String) -> Unit,
    onOpenMentorPortal: () -> Unit
) {
    val profile = state.profile
    val isMentor = profile.viewRole == "mentor_admin"

    Surface(
        color = WorkstationSurface,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f)
                ) {
                    AchizzyCrestLogo(size = 42.dp)
                    Column {
                        Text(
                            text = "AchizzyFX Academy",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextPrimaryInk,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .background(CrystalEmerald, androidx.compose.foundation.shape.CircleShape)
                            )
                            Text(
                                text = "PHASE ${profile.currentPhase} · ${profile.preferredSession.uppercase()} DESK",
                                style = MonoLabel,
                                color = CrystalEmerald
                            )
                        }
                    }
                }

                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (isMentor) {
                        Surface(
                            onClick = onOpenMentorPortal,
                            shape = RoundedCornerShape(10.dp),
                            color = GoldContainerTint,
                            border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.6f)),
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .testTag("topbar_mentor_desk_button")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.AdminPanelSettings,
                                    contentDescription = "Open Mentor Desk",
                                    tint = SpecularGold,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = "MENTOR",
                                    style = MonoLabel,
                                    color = SpecularGold
                                )
                            }
                        }
                    }
                    LocaleToggleChip(
                        locale = profile.locale,
                        onToggle = onToggleLocale
                    )
                }
            }
            HorizontalDivider(color = SubtleHairline)
        }
    }
}

@Composable
private fun ActiveTabContent(
    selectedTab: Int,
    state: AcademyUiState.Ready,
    toolkitInitialSubTab: Int,
    viewModel: AcademyViewModel,
    onOpenLesson: (String) -> Unit,
    onOpenGates: () -> Unit,
    onOpenToolkitSubTab: (Int) -> Unit,
    onOpenLiveTab: () -> Unit,
    onOpenMentorPortal: () -> Unit,
    onSignOut: () -> Unit,
    onShowLocalToast: (String) -> Unit
) {
    when (selectedTab) {
        0 -> DashboardScreen(
            state = state,
            onOpenLesson = onOpenLesson,
            onOpenGates = onOpenGates,
            onOpenCalculator = { onOpenToolkitSubTab(0) },
            onOpenJournal = { onOpenToolkitSubTab(1) },
            onOpenReplay = { onOpenToolkitSubTab(2) },
            onOpenLiveDesk = onOpenLiveTab
        )

        1 -> CurriculumMapScreen(
            state = state,
            onOpenLesson = onOpenLesson,
            onOpenGates = onOpenGates
        )

        2 -> ToolkitHubScreen(
            state = state,
            initialSubTab = toolkitInitialSubTab,
            onLogTrade = { viewModel.logTrade(it) },
            onShowLocalToast = onShowLocalToast
        )

        3 -> LiveAndCommunityScreen(
            state = state,
            onPublishPost = { channel, pair, tf, bias, inv, risk, notes ->
                viewModel.postTradeReview(channel, pair, tf, bias, inv, risk, notes)
            },
            onUpvotePost = { viewModel.upvotePost(it) },
            onReplyPost = { post, reply -> viewModel.replyToPost(post, reply) }
        )

        else -> AccountAndCertsScreen(
            state = state,
            onSwitchRole = { viewModel.switchRole(it) },
            onToggleLocale = { viewModel.setLocale(it) },
            onOpenMentorPortal = onOpenMentorPortal,
            onSignOut = onSignOut,
            onShowLocalToast = onShowLocalToast
        )
    }
}
