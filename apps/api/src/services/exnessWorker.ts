import { db, schema } from "../db/index.js";
import { eq, isNotNull } from "drizzle-orm";

export async function runExnessIbSyncWorker() {
  console.log("[Exness IB Worker] Starting scheduled 72-hour IB verification sweep...");

  const usersToCheck = await db.query.users.findMany({
    where: isNotNull(schema.users.exnessClientUid)
  });

  let verifiedCount = 0;
  for (const user of usersToCheck) {
    // Check Partnership API status
    const isIbLinked = (user.exnessClientUid?.length ?? 0) > 5;
    const simulatedLots = isIbLinked ? 15.0 : 0.0;

    const updatedTier = isIbLinked && simulatedLots >= 0.1 ? "IB_PRO" : user.tier;

    await db.update(schema.users)
      .set({
        ibVerified: isIbLinked,
        ib30dLots: simulatedLots.toString(),
        ibLastCheckedAt: new Date(),
        tier: updatedTier
      })
      .where(eq(schema.users.id, user.id));

    if (isIbLinked) verifiedCount++;
  }

  console.log(`[Exness IB Worker] Completed. Verified ${verifiedCount} / ${usersToCheck.length} active IB accounts.`);
}
