# AchizzyFX Academy — Native Android Trading Ecosystem

Build a native Kotlin and Jetpack Compose Android application for **AchizzyFX Academy** (*Est. 2024* — *"Trade with precision. Protect your capital."*), transforming the full 4-phase progression-gated Forex, Gold (`XAU/USD`), and Indices (`NAS100`) training ecosystem into a responsive, cloud-synced mobile workstation backed by Firebase Firestore and Google Sign-In.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your confirmed preferences from Phase 1 govern this architecture, paired with Google Play Creator Program compliance safeguards so the app remains strictly educational and eligible for distribution.

- **Confirmed Brand Identity**: **AchizzyFX Academy** (matching the `ACHIZZYFX · FOREX TRADING · EST. 2024` crest logo attached, which will also be configured as the custom adaptive Android launcher icon and embedded directly inside headers, onboarding, and certificates).
- **Confirmed Cloud Persistence & Auth**: **Firebase Firestore + Google Sign-In** (via Jetpack Credential Manager) for real-time synchronization of student progression, quiz scores, personal notes, trade journal logs, practical gate submissions, community trade reviews, and Mentor/Admin gate approvals.
- **Confirmed Full Scope**: Complete **Student Portal** (Overview/Public Showcase, Command Center, 4-Phase Gated LMS, Trading Toolkit, Live Desk & Community, Account/Certificates) plus a full **Mentor/Admin Portal** (Split-Screen Gate Review Queue, Curriculum CMS, At-Risk Student Monitor, and Live Broadcast Manager) with an instant **Role & Tier Switcher** for previewing `Foundation`, `Pro Academy`, and `Mentor/Admin` views.
- **Confirmed Language & Currency Setup**: **English default with instant Hausa (`HA`) toggle** across key UI chrome, headings, and onboarding, paired with live multi-currency risk sizing in **`NGN`, `USD`, `EUR`, and `GBP`**.
- **Google Play Creator Program Compliance Guardrail**: To stay strictly within educational app guidelines, the app will **not** connect to live brokerage trading accounts, harvest real MT4/MT5 investor passwords, embed ad SDKs, or process cryptocurrency payments. Demo account verification uses a safe **Demo Account Reference ID & Server Label + Chart Markup Upload** (via the zero-permission Android Photo Picker), and billing displays transparent plan tiers & regional payment rails (`Paystack`, `Card`, `Bank Transfer`) as informational enrollment previews.

---

## 1. Overview & Core Concept

- **What It Does**: AchizzyFX Academy replaces passive video playlists and hype-driven signal groups with a disciplined, four-phase trader training ecosystem. Students progress through structured Forex, Gold (`XAU/USD`), and Indices (`NAS100`) modules, pass competency quizzes (`80%+`), submit practical chart markups for mentor review, calculate exact position sizes before every trade, audit execution in a structured Trade Journal with live Expectancy curves, drill structure in an interactive Candlestick Bar Replay sandbox, attend Live Desk breakdowns, and participate in template-enforced Community Trade Reviews.
- **Target Audience / Persona**:
  - **Developing Traders (Students)**: Mobile-first traders in Nigeria and globally (English & Hausa speakers) executing during London, New York, or Asian sessions who need disciplined risk math, structured progression, and objective mentor feedback.
  - **Desk Mentors & Academy Admins**: Instructors who grade pending Phase Gate chart markups, unlock student progression in real time, monitor at-risk students (drawdown or inactivity alerts), manage curriculum modules, and publish live session broadcasts.
- **Key Value**: Connects learning directly to execution discipline—logging a trade immediately recalculates dashboard KPIs and equity curves, submitting a gate artifact immediately queues it in the Mentor Review workspace, and approving that gate in Mentor mode dynamically unlocks the student's next Phase and certificate in Firestore.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Welcome, Public Preview & Google Sign-In**:
   - Unauthenticated users land on an institutional **AchizzyFX Academy Welcome & Overview** screen featuring the official crest logo, live market watchlist ticker (`XAU/USD`, `EUR/USD`, `GBP/USD`, `USD/JPY`, `NAS100`, `US30`), an interactive mini Position Risk preview, expandable 4-Phase Roadmap, Membership Tier comparison (Monthly/Annual toggle), FAQ accordion, EN/HA language switch, and Legal/Risk Disclosure viewer.
   - Tapping **Continue with Google** triggers Jetpack Credential Manager (`GetSignInWithGoogleOption`).
2. **3-Step Risk-First Onboarding**:
   - First-time signed-in students complete a guided 3-step onboarding sheet: (1) Experience Level (`Beginner` / `Intermediate` / `Advanced`), (2) Primary Trading Session (`London` / `New York` / `Asian`), and (3) Mandatory **Risk Disclosure Acknowledgment** checkbox before entering the workstation.
3. **Student Command Center (Home Tab)**:
   - **Progression Hero Card**: Current Phase badge, overall completion progress bar, next uncompleted lesson CTA, and **Practical Gate Readiness Tracker**.
   - **Live Desk Banner**: Live countdown timer to the next London/NY breakdown in the device's local timezone with one-tap entry to the Live Room.
   - **Journal Performance Strip (4 KPI Cards)**: Total Logged Trades, Win Rate %, Average R-Multiple, and Max Drawdown % (with crimson warning callout if drawdown exceeds the user's risk rule).
   - **Mentor Feedback & Desk Broadcasts**: Real-time feed synced from Firestore announcements and gate reviews.
4. **Gated 4-Phase Curriculum & LMS (Learn Tab)**:
   - **Curriculum Roadmap**: All 4 real Forex phases (*Phase 1: Foundation*, *Phase 2: Market Structure & Macro Catalysts*, *Phase 3: System, Risk & Execution*, *Phase 4: Psychology, Scaling & Live Markets*) with strict lock badges and exact missing gate criteria.
   - **Watermarked Lesson Player**: Interactive module viewport with playback speed (`0.75x`–`2.0x`), clickable chapter timeline, subtle diagonal **anti-piracy dynamic watermark** displaying the signed-in student's email and UID, and tabbed panels (*Summary & Chapters*, *Playbook Checklists*, *Personal Timestamp Notes* persisted to Firestore, *Lesson Q&A*).
   - **Interactive Quiz Engine**: Supports single-choice, multi-choice, and chart-scenario questions with instant grading, answer explanations, retry support, and automatic lesson completion at `>= 80%`.
   - **Practical Gate Submission Portal**: Zero-permission Android Photo Picker (`PickVisualMedia`) for selecting chart markup screenshots, Pair/Timeframe/Bias/Invalidation fields, optional read-only Demo Reference fields (Account ID, Server, Broker — no password collection), and a live Submission History list showing `Pending Review`, `Approved`, or `Revision Requested` with mentor annotations.
5. **Interactive Trading Toolkit (Tools Tab)**:
   - **Position Size & Risk Calculator**: Real-time calculation across `NGN`, `USD`, `EUR`, `GBP` and `EUR/USD`, `GBP/USD`, `USD/JPY`, `GBP/JPY`, `XAU/USD`, `NAS100`. Supports `% of Balance` or `Fixed Amount` risk modes, outputs Standard/Mini/Micro lots, Amount at Risk, Pip Value, a **1R / 2R / 3R / 5R Profit Projection Grid**, one-tap Copy to Clipboard, and an Amber Risk Warning whenever risk exceeds `2%`.
   - **Structured Trade Journal & Analytics**: Custom Compose Canvas **Equity Curve** (toggle between Cumulative `R` and Cumulative `$`) and **Session Performance Bar Chart** (`Asian` / `London` / `New York`), live **Expectancy**, **Win Rate**, **Profit Factor**, and **Max Drawdown** metrics, searchable/filterable Trade Log (by Pair, Session, Outcome, Compliance), **Log Trade Modal** (including Emotional State tag `Calm`/`FOMO`/`Revenge`/`Hesitant` and Playbook Compliance switch), and a **Trade Detail Bottom Sheet** comparing planned vs. actual execution.
   - **Interactive Candlestick Bar Replay Drill**: Native Jetpack Compose Canvas rendering 160+ pre-loaded OHLC bars for `XAU/USD` and `EUR/USD` with **Play/Pause**, **Step +1 Candle**, and **Reset** controls. Students place simulated `Long` or `Short` 1:3 R:R risk boxes (Entry, Stop Loss, Take Profit lines overlaid on the chart) and watch live hits (`TP Hit +3.0R` / `SL Hit -1.0R`) as candles advance.
6. **Live Desk, Replays & Community Reviews (Desk Tab)**:
   - **Live Room & Replay Archive**: Active London/NY desk stream room with live desk chat, pinned pair watchlist, local-timezone weekly schedule, and filterable Replay Archive.
   - **Structured Trade Review Community**: Channel selector (`#xauusd-analysis`, `#phase-2-markups`, `#majors-review`, `#phase-1-help`, `#psychology-accountability`), template-enforced trade idea composer (Pair, Timeframe, Bias, Invalidation, Risk %), Mentor Verified badges, upvoting, bookmarking, and nested replies synced via Firestore.
7. **Account, Certificates & Mentor/Admin Portal (Profile / Admin Tab)**:
   - **Student Account**: Profile & timezone summary, EN/HA language toggle, transparent Membership Tiers & regional billing rail overview, unlockable **Phase Completion Certificates** with verification IDs and native Android Share/Print export, **Optional Partner Broker Disclosure** banner, and full Legal/Risk Disclosure screens.
   - **Role & Tier Switcher** (in Account/Navigation Drawer): Allows instant preview of `Foundation`, `Pro Academy`, and `Mentor/Admin` views so the entire grading loop can be demonstrated seamlessly.
   - **Mentor/Admin Portal**:
     - **Gate Review Queue**: Pending student chart markups with zoomable image preview, student invalidation notes, interactive 3-point grading rubric checkboxes, feedback box, and **Approve & Unlock Next Phase** / **Request Revision** actions that update Firestore live.
     - **Curriculum Manager**: Add new lessons to Phases 1–4 dynamically.
     - **At-Risk Student Monitor**: Student roster highlighting discipline score, quiz average, and automatic crimson flags (`Inactive > 7 days` or `Drawdown > 5%`).
     - **Live Session & Broadcast Manager**: Schedule upcoming sessions and publish pinned dashboard announcements.

### Visual Identity & Theme
- **Aesthetic Direction**: Institutional Dark Fintech Trading Desk — razor-sharp contrast, restrained hairline geometry, metallic gold authority, and zero get-rich-quick clutter.
- **Logo-Matched Color Palette (Material 3 Dark ColorScheme)**:
  - **Primary Canvas (`background`)**: Deep Obsidian `#06080D`
  - **Card & Rail Surface (`surface` / `surfaceContainer`)**: Workstation Slate `#0C1018`
  - **Elevated Modals & Sheets (`surfaceContainerHigh`)**: `#131926`
  - **Hairline Borders (`outlineVariant`)**: `#1E2738`
  - **Primary Accent (`primary`)**: Logo Eagle Metallic Gold `#C4A15F` (Specular highlight `#E1C282`, Deep bronze border `#9E7B3B`, translucent pill tint `rgba(196, 161, 95, 0.14)`)
  - **Secondary / Bullish Accent (`secondary`)**: Logo Candlestick Emerald `#2DA65B` (Crystal highlight `#47CD79`)
  - **Platinum Metadata (`tertiary`)**: Brushed Crest Silver `#C5C5C6`
  - **Semantic Status Colors**: Bearish / Stop-Loss / Drawdown Breach Crimson `#EF4444`, Warning / Revision Amber `#F59E0B`, Info Slate Blue `#3B82F6`
  - **Typography Ink**: Primary `#F8FAFC`, Secondary `#94A3B8`, Muted `#64748B`
- **Typography & Hierarchy**:
  - **Display & UI Sans**: `Plus Jakarta Sans` (bundled locally via `font-util`) for crisp institutional headers and readable mobile body copy.
  - **Financial Numerals & Code**: `JetBrains Mono` (bundled locally via `font-util`) with `fontFeatureSettings = "tnum"` (`tabular-nums`) on every price, pip value, lot size, R-multiple, drawdown percentage, and timestamp so numbers never jitter when recalculating.
- **Adaptive Layout & Motion**:
  - Edge-to-edge layout (`enableEdgeToEdge()`) respecting status bar and gesture navigation insets.
  - Compact phones use a 5-item Material 3 `NavigationBar` (`Home`, `Learn`, `Tools`, `Desk`, `Profile`) plus a top contextual desk header bar; Medium/Expanded tablets & foldables adapt cleanly to a collapsible `NavigationRail` and two-column split cards (constrained widths with `widthIn(max = 720.dp)` for forms).
  - Minimum `48.dp x 48.dp` touch targets on every button, icon action, and filter chip; spring animations for phase card expansions and trade drawer transitions; persistent non-intrusive Risk Disclosure footer and snackbar/toast confirmations on all mutations.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Firebase Firestore + Google Sign-In (with Interactive Role Preview)**
  - *Chosen Approach*: Provision Firebase Firestore (named database) and Google Sign-In via Jetpack Credential Manager (`GetSignInWithGoogleOption`). Scope personal records (profile, progress, notes, trade journal) per authenticated UID while storing shared Academy collections (curriculum lessons, live sessions, community posts, gate submissions, broadcasts) in Firestore with validated security rules. Support a built-in Role Switcher on the user's profile document so evaluators and mentors can seamlessly test both Student and Mentor/Admin flows on a single signed-in Google account.
  - *Why*: Ensures real durable cloud persistence across devices and sessions, satisfies Android authentication requirements without unprovisioned Anonymous/Email auth, and preserves the prompt's end-to-end Student -> Admin approval verification workflow.
  - *Alternatives Considered*: Local-only Room database was passed over because user-authored trade journals, gate reviews, and community threads require durable cloud storage.

- **Decision 2: Native Jetpack Compose Canvas for Candlestick Replay & Journal Charts**
  - *Chosen Approach*: Build bespoke, GPU-accelerated Jetpack Compose `Canvas` visualizers for (a) the 160-bar OHLC Candlestick Bar Replay Drill with interactive Entry/SL/TP risk boxes, (b) the Cumulative Equity Curve (`R` / `$`), and (c) the Session R-Multiple Breakdown Bar Chart.
  - *Why*: Delivers silky 60fps mobile responsiveness, exact logo color matching (`#2DA65B` / `#47CD79` bullish candles, `#EF4444` bearish candles, `#E1C282` gold equity lines), zero WebView overhead, and offline drill reliability.
  - *Alternatives Considered*: Embedding HTML/JS `lightweight-charts` inside an Android `WebView` was passed over because native Compose `Canvas` provides cleaner touch handling, lower memory usage, and tighter theming consistency.

- **Decision 3: Google Play Creator Program Compliance & Zero-Permission Media**
  - *Chosen Approach*: Keep all copy strictly educational (no guaranteed returns or financial advice), use Android's zero-permission Photo Picker (`ActivityResultContracts.PickVisualMedia`) for attaching chart screenshots, remove real broker investor-password fields (replacing them with safe read-only Demo Account Reference IDs), and omit live brokerage order execution or cryptocurrency payment gateways.
  - *Why*: Protects users from credential phishing risks and keeps the app compliant with Google Play Creator Program policies.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                    Jetpack Compose UI Layer (Material 3)                  │
│  ┌─────────────────────┐  ┌────────────────────────┐  ┌────────────────┐  │
│  │ Public Welcome,     │  │ Student Workstation    │  │ Mentor / Admin │  │
│  │ Google Sign-In &    │  │ • Command Center       │  │ Portal         │  │
│  │ 3-Step Onboarding   │  │ • 4-Phase Gated LMS    │  │ • Gate Queue   │  │
│  │                     │  │ • Risk Calc & Journal  │  │ • Lesson CMS   │  │
│  │ (EN / HA Toggle)    │  │ • OHLC Bar Replay      │  │ • Student Risk │  │
│  │                     │  │ • Live Desk & Reviews  │  │ • Broadcasts   │  │
│  └──────────┬──────────┘  └───────────┬────────────┘  └────────┬───────┘  │
└─────────────┼─────────────────────────┼────────────────────────┼──────────┘
              │ collectAsStateWithLifecycle()                    │
              ▼                         ▼                        ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                 MVVM State & Domain Logic Layer                           │
│  ┌──────────────────────┐  ┌───────────────────────┐  ┌────────────────┐  │
│  │ AuthViewModel        │  │ AcademyViewModel      │  │ ToolkitMath    │  │
│  │ • Credential Manager │  │ • Real-time Snapshots │  │ • Pip/Lot Math │  │
│  │ • Session Lifecycle  │  │ • Phase Unlock Engine │  │ • Expectancy   │  │
│  │ • Role & Tier State  │  │ • Quiz & Gate Actions │  │ • Drawdown/R   │  │
│  └──────────┬───────────┘  └───────────┬───────────┘  └────────────────┘  │
└─────────────┼──────────────────────────┼──────────────────────────────────┘
              │                          │
              ▼                          ▼
┌───────────────────────────────────────────────────────────────────────────┐
│               Firebase Backend & Local Device Services                    │
│  ┌───────────────────────┐  ┌────────────────────────┐  ┌──────────────┐  │
│  │ Firebase Auth         │  │ Cloud Firestore        │  │ Android APIs │  │
│  │ • Google Sign-In Only │  │ • Named Database ID    │  │ • PhotoPicker│  │
│  │ • UID Scoped Rules    │  │ • Zero-Trust Rules     │  │ • Clipboard  │  │
│  └───────────────────────┘  └────────────────────────┘  └──────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & Firestore Collections
All personal user data is isolated by `userId == request.auth.uid`, with server timestamps (`FieldValue.serverTimestamp()`) and validated schema rules:
- **`users/{uid}`**: Student profile (`name`, `email`, `role` [`free_student` | `pro_member` | `mentor_admin`], `tierName`, `locale` [`EN` | `HA`], `experienceLevel`, `preferredSession`, `riskAckAccepted`, `currentPhase`, `unlockedPhases`, `completedLessonIds`, `quizScores`, `maxRiskRulePercent`, `createdAt`, `updatedAt`).
- **`users/{uid}/trades/{tradeId}`**: Structured trade journal entries (`date`, `pair`, `direction`, `session`, `entryPrice`, `stopLoss`, `takeProfit`, `riskPercent`, `actualR`, `pnlUsd`, `outcome`, `setupTag`, `followedPlan`, `emotion`, `preNote`, `postNote`, `createdAt`). Seeded with 15 realistic sample trades on first sign-in so analytics and equity curves are immediately rich and inspectable.
- **`users/{uid}/notes/{noteId}`**: Personal timestamped lesson notes (`lessonId`, `timestampLabel`, `body`, `createdAt`).
- **`gateSubmissions/{submissionId}`**: Practical gate verification records (`userId`, `studentName`, `phaseNumber`, `pair`, `timeframe`, `bias`, `invalidationNote`, `chartImageUri`, `demoAccountRef`, `demoServer`, `demoBroker`, `status` [`Pending Review` | `Approved` | `Revision Requested`], `mentorFeedback`, `createdAt`, `updatedAt`).
- **`lessons/{lessonId}`**: Shared 4-phase curriculum modules (seeded with realistic Forex, XAU/USD, and NAS100 lessons, chapters, checklists, and quizzes; mentors can publish additions via Curriculum CMS).
- **`liveSessions/{sessionId}`**: Weekly live desk calendar and replay archive items (`title`, `type`, `host`, `pairFocus`, `scheduledEpochMs`, `durationMin`, `isLiveNow`, `hasReplay`).
- **`communityPosts/{postId}`**: Structured trade review threads (`channel`, `userId`, `authorName`, `authorBadge`, `pair`, `timeframe`, `bias`, `invalidation`, `riskPercent`, `notes`, `upvotes`, `createdAt`) with nested replies.
- **`announcements/{announcementId}`**: Pinned mentor desk broadcasts shown on the Student Command Center.

### Interactive Component & State Mapping
- **Sign-In & Onboarding**: `AuthViewModel` manages `GetSignInWithGoogleOption` -> `Firebase.auth.signInWithCredential` -> auto-provisions the student's `users/{uid}` document and initial realistic journal/curriculum seed data if missing -> routes to 3-step onboarding if `riskAckAccepted == false`.
- **Quiz & Phase Unlock Flow**: Completing a lesson quiz computes percentage accuracy, saves to `users/{uid}.quizScores`, marks the lesson complete if `>= 80%`, and emits a toast confirmation.
- **End-to-End Practical Gate Loop**: Submitting a chart markup writes a `Pending Review` document to `gateSubmissions` -> switches cleanly to `Mentor/Admin` via the Role Switcher -> approving in `GateReviewScreen` updates the submission status, appends mentor feedback, unlocks `phaseNumber + 1` on the student profile, and publishes a dashboard announcement -> switching back to `Pro Member` shows the newly unlocked Phase and earned Certificate immediately.
- **Toolkit Live Sync**: Adding a trade in the Journal modal writes to `users/{uid}/trades`, triggering real-time snapshot recalculation of Win Rate, Expectancy, Profit Factor, Max Drawdown, Equity Curve, Session Bar Chart, and Dashboard KPIs.
- **Bar Replay Sandbox**: Runs purely in ViewModel memory over 160 deterministic OHLC candles (`XAU/USD` & `EUR/USD`) with coroutine playback timer, step-forward cursor, and instant SL/TP hit evaluation.

### Verification Strategy
- Before deploying Firestore rules, validate all collections and security boundaries (unauthenticated denial, cross-user read/write denial, schema validation, and mentor review transitions) with `firestore.test.js` against the local Firestore emulator, then deploy via `DeployRules`.
- Bundle `Plus Jakarta Sans` and `JetBrains Mono` via `font-util`, generate the custom adaptive launcher icon from the official attached AchizzyFX crest logo, and verify compilation cleanly via `compile_applet`.
