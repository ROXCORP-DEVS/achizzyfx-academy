import { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import { db, schema } from "../db/index.js";
import { eq, sql } from "drizzle-orm";

function safeCompareSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface FlutterwaveVerifyResponse {
  status?: string;
  data?: {
    id?: number | string;
    status?: string;
    amount?: number | string;
    currency?: string;
    customer?: { email?: string };
  };
}

async function verifyFlutterwaveTransaction(txId: string | number, secretKey: string): Promise<FlutterwaveVerifyResponse> {
  const response = await fetch(
    `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(txId))}/verify`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!response.ok) {
    throw new Error(`Flutterwave verify HTTP ${response.status}`);
  }
  return (await response.json()) as FlutterwaveVerifyResponse;
}

export async function integrationRoutes(fastify: FastifyInstance) {
  // POST /api/v1/webhooks/flutterwave — Verified, idempotent Flutterwave Webhook
  fastify.post("/api/v1/webhooks/flutterwave", async (request, reply) => {
    const secretHash = process.env.FLW_SECRET_HASH;
    if (!secretHash) {
      return reply.status(500).send({ error: "Flutterwave webhook not configured" });
    }

    const header = request.headers["verif-hash"];
    const provided = Array.isArray(header) ? header[0] : header;
    if (!provided || !safeCompareSecret(String(provided), secretHash)) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Flutterwave signature.",
      });
    }

    const event = request.body as {
      event?: string;
      data?: { id?: string | number; status?: string };
    } | null;

    if (event?.event !== "charge.completed" || event?.data?.status !== "successful") {
      return reply.status(200).send({ status: "success" });
    }

    const secretKey = process.env.FLW_SECRET_KEY;
    if (!secretKey) {
      return reply.status(500).send({ error: "Flutterwave not configured" });
    }

    const txId = event?.data?.id;
    if (!txId) {
      return reply.status(200).send({ status: "success" });
    }

    let verification: FlutterwaveVerifyResponse;
    try {
      verification = await verifyFlutterwaveTransaction(txId, secretKey);
    } catch (err) {
      request.log.error({ err, txId }, "Flutterwave transaction verification failed");
      return reply.status(502).send({ error: "Transaction verification failed" });
    }

    const tx = verification?.data;
    if (
      verification?.status !== "success" ||
      tx?.status !== "successful" ||
      Number(tx?.id) !== Number(txId)
    ) {
      return reply.status(200).send({ status: "success" });
    }

    const customerEmail = tx?.customer?.email;
    if (typeof customerEmail !== "string" || !customerEmail) {
      return reply.status(200).send({ status: "success" });
    }

    const minAmountRaw = process.env.FLW_ACADEMY_MIN_AMOUNT?.trim();
    const minAmount = minAmountRaw ? Number(minAmountRaw) : 0;
    if (!Number.isFinite(minAmount) || minAmount < 0) {
      request.log.error({ raw: minAmountRaw }, "Invalid FLW_ACADEMY_MIN_AMOUNT configuration");
      return reply.status(503).send({ error: "Flutterwave configuration invalid" });
    }

    const amount = Number(tx?.amount ?? 0);
    if (!Number.isFinite(amount) || amount < minAmount) {
      return reply.status(200).send({ status: "success" });
    }

    const externalRef = `FLW_TX_${tx.id}`;
    const existingGrant = await db.query.entitlementGrants.findFirst({
      where: eq(schema.entitlementGrants.externalRef, externalRef),
    });
    if (existingGrant) {
      return reply.status(200).send({ status: "success" });
    }

    const user = await db.query.users.findFirst({
      where: sql`LOWER(${schema.users.email}) = ${customerEmail.toLowerCase()}`,
    });
    if (!user) {
      request.log.warn({ externalRef, customerEmail }, "Flutterwave payment for unknown user");
      return reply.status(200).send({ status: "success" });
    }

    const inserted = await db.insert(schema.entitlementGrants)
      .values({
        userId: user.id,
        source: "FLUTTERWAVE",
        tier: "ELITE_DESK",
        status: "ACTIVE",
        externalRef,
      })
      .onConflictDoNothing()
      .returning({ id: schema.entitlementGrants.id });

    if (inserted.length > 0) {
      await db.update(schema.users)
        .set({ tier: "ELITE_DESK" })
        .where(eq(schema.users.id, user.id));
      request.log.info(
        { externalRef, email: customerEmail, amount },
        "Flutterwave payment verified. Upgraded user to ELITE_DESK."
      );
    }

    return reply.status(200).send({ status: "success" });
  });

  // POST /api/v1/integrations/exness/verify — Exness IB Linkage Re-check
  fastify.post("/api/v1/integrations/exness/verify", {
    preHandler: [fastify.authenticateJwt]
  }, async (request, reply) => {
    const userId = (request as any).user!.userId;
    const body = (request.body ?? {}) as { exnessEmail?: string; exnessClientUid?: string };

    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, userId)
    });
    if (!user) return reply.status(404).send({ error: "User Not Found" });

    const exnessEmail = body.exnessEmail || user.exnessEmail || user.email;
    const exnessClientUid = body.exnessClientUid || user.exnessClientUid || "";

    // The Exness Partner API is not integrated yet. Fail closed: persist the submitted
    // details for manual review, but never grant IB_PRO or set ibVerified without a real
    // provider check.
    await db.update(schema.users)
      .set({
        exnessEmail,
        exnessClientUid,
        ibVerified: false,
        ib30dLots: "0",
        ibLastCheckedAt: new Date(),
      })
      .where(eq(schema.users.id, userId));

    return reply.status(503).send({
      error: {
        code: "EXNESS_NOT_CONFIGURED",
        message: "Exness IB verification is not available yet. Your details were saved for manual review; no tier change was applied.",
      },
      ibVerified: false,
      pendingManualReview: true,
    });
  });
}
