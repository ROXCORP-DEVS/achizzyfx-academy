const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_trader_01";
const BOB_UID = "bob_trader_02";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function pastDate(msAgo = 2000) {
  return new Date(Date.now() - msAgo);
}

function validUserProfile(uid, email = "alice@achizzyfx.com") {
  const ts = pastDate(5000);
  return {
    userId: uid,
    displayName: "Ibrahim Musa",
    email,
    viewRole: "pro_member",
    tierName: "Pro Academy",
    locale: "EN",
    preferredSession: "London",
    experienceLevel: "Intermediate",
    riskAckAccepted: true,
    currentPhase: 2,
    unlockedPhases: [1, 2],
    completedLessonIds: ["p1-l1", "p1-l2"],
    quizScores: { "p1-l1": 100 },
    maxRiskRulePercent: 1.0,
    seeded: true,
    createdAt: ts,
    updatedAt: ts,
  };
}

function validTradeEntry() {
  const ts = pastDate(5000);
  return {
    date: "2026-12-10",
    pair: "XAU/USD",
    direction: "Long",
    session: "London",
    entryPrice: 2635.0,
    stopLoss: 2627.0,
    takeProfit: 2659.0,
    riskPercent: 1.0,
    actualR: 3.0,
    pnlUsd: 300.0,
    outcome: "Win",
    setupTag: "London Sweep + FVG",
    followedPlan: true,
    emotion: "Calm",
    preNote: "4H demand tap after Asian low sweep.",
    postNote: "Executed cleanly per playbook.",
    createdAt: ts,
    updatedAt: ts,
  };
}

function validGateSubmission() {
  const ts = pastDate(5000);
  return {
    studentName: "Ibrahim Musa",
    phaseNumber: 2,
    pair: "XAU/USD",
    timeframe: "4H -> 15M",
    bias: "Bullish",
    invalidationNote: "15M close below 2624.50 Asian low sweep invalidates demand.",
    demoAccountRef: "DEMO-84920",
    demoServer: "MT5-Demo07",
    demoBroker: "Regulated Demo Broker",
    status: "Pending Review",
    createdAt: ts,
    updatedAt: ts,
  };
}

function validCommunityPost(uid) {
  const ts = pastDate(5000);
  return {
    userId: uid,
    visibility: "academy",
    channel: "#xauusd-analysis",
    authorName: "Ibrahim Musa",
    authorBadge: "Pro Member",
    pair: "XAU/USD",
    timeframe: "4H / 15M",
    bias: "Bullish",
    invalidation: "15M close below 2631.00",
    riskPercent: 1.0,
    notes: "Waiting on NY Open 15M FVG retest.",
    upvotes: 1,
    replies: [],
    createdAt: ts,
    updatedAt: ts,
  };
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users cannot read or write any collection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(
    unauthDb.collection("users").doc(ALICE_UID).set(validUserProfile(ALICE_UID))
  );
  await assertFails(
    unauthDb.collection("communityPosts").where("visibility", "==", "academy").get()
  );
});

test("User profile: owner create/update works; ghost field, future timestamp, and cross-user read fail", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set(validUserProfile(ALICE_UID))
  );

  // Partial update allowed
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      locale: "HA",
      currentPhase: 3,
      unlockedPhases: [1, 2, 3],
      updatedAt: pastDate(500),
    })
  );

  // Shadow update (ghost field) rejected
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      isSuperAdmin: true,
      updatedAt: pastDate(500),
    })
  );

  // Future timestamp rejected
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      locale: "EN",
      updatedAt: new Date(Date.now() + 60000),
    })
  );

  // Cross-user PII isolation enforced
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(
    bobDb.collection("users").doc(ALICE_UID).update({
      displayName: "Hijacked",
      updatedAt: pastDate(500),
    })
  );
});

test("Trade journal subcollection: owner CRUD succeeds; cross-user access & @DocumentId 'id' field rejected", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("trades").doc("trade_1").set(validTradeEntry())
  );

  // List subcollection (empty or populated) succeeds for owner, fails for Bob
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("trades").get()
  );
  await assertFails(
    bobDb.collection("users").doc(ALICE_UID).collection("trades").get()
  );

  // Reject extra 'id' field (must never mix with @DocumentId)
  await assertFails(
    aliceDb
      .collection("users")
      .doc(ALICE_UID)
      .collection("trades")
      .doc("trade_2")
      .set({ ...validTradeEntry(), id: "trade_2" })
  );
});

test("Gate submissions: create must start Pending Review; approval locks terminal state for non-admin", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const subRef = aliceDb
    .collection("users")
    .doc(ALICE_UID)
    .collection("gateSubmissions")
    .doc("gate_1");

  // Cannot create directly as Approved
  await assertFails(
    subRef.set({ ...validGateSubmission(), status: "Approved" })
  );

  // Valid Pending Review create succeeds
  await assertSucceeds(subRef.set(validGateSubmission()));

  // Approve transition succeeds
  await assertSucceeds(
    subRef.update({
      status: "Approved",
      mentorFeedback: "Clean HTF liquidity mapping.",
      updatedAt: pastDate(500),
    })
  );

  // Terminal state lock: once Approved, non-admin cannot mutate back
  await assertFails(
    subRef.update({
      status: "Pending Review",
      updatedAt: pastDate(200),
    })
  );
});

test("Bootstrapped Admin email verification guard: unverified email spoof fails, verified admin succeeds", async () => {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("users").doc(ALICE_UID).set(validUserProfile(ALICE_UID));
  });

  const spoofedAdminDb = testEnv
    .authenticatedContext("spoof_uid", {
      email: "UmarG761@gmail.com",
      email_verified: false,
    })
    .firestore();
  await assertFails(spoofedAdminDb.collection("users").doc(ALICE_UID).get());

  const realAdminDb = testEnv
    .authenticatedContext("admin_uid", {
      email: "UmarG761@gmail.com",
      email_verified: true,
    })
    .firestore();
  await assertSucceeds(realAdminDb.collection("users").doc(ALICE_UID).get());
});

test("Community posts: visibility-filtered query succeeds; unfiltered query fails; upvote update succeeds", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();

  await assertSucceeds(
    aliceDb.collection("communityPosts").doc("post_1").set(validCommunityPost(ALICE_UID))
  );

  // Filtered query matching Kotlin repository succeeds
  await assertSucceeds(
    bobDb.collection("communityPosts").where("visibility", "==", "academy").get()
  );

  // Unfiltered query rejected
  await assertFails(bobDb.collection("communityPosts").get());

  // Bob can upvote/reply but cannot edit Alice's notes
  await assertSucceeds(
    bobDb.collection("communityPosts").doc("post_1").update({
      upvotes: 2,
      updatedAt: pastDate(500),
    })
  );
  await assertFails(
    bobDb.collection("communityPosts").doc("post_1").update({
      notes: "Tampered post body",
      updatedAt: pastDate(500),
    })
  );
});
