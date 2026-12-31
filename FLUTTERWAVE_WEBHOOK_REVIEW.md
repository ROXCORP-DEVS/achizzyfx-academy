# Flutterwave Webhook — Edge Case Review

## Current Implementation (`apps/api/src/routes/integrations.ts:42-150`)

### Flow Summary
1. **Signature Verification** — `verif-hash` header vs `FLW_SECRET_HASH` (timing-safe)
2. **Event Filter** — Only `charge.completed` + `status: successful`
3. **Server-Side Verification** — GET `/v3/transactions/{id}/verify` with `FLW_SECRET_KEY`
4. **Idempotency** — `externalRef = FLW_TX_{id}` checked before grant
5. **Amount Gate** — Optional `FLW_ACADEMY_MIN_AMOUNT` (NGN)
6. **Grant** — `source: FLUTTERWAVE`, `tier: ELITE_DESK`, `status: ACTIVE`

---

## ✅ Strengths

| Area | Implementation |
|------|----------------|
| **Signature verification** | Timing-safe compare (`crypto.timingSafeEqual`) |
| **Replay protection** | Unique index on `entitlement_grants.external_ref` (partial, where not null) |
| **Server-side verification** | Calls Flutterwave API to confirm transaction status |
| **Idempotency** | Checks `externalRef` before inserting grant |
| **Amount validation** | Optional minimum amount gate |
| **User matching** | Case-insensitive email lookup |
| **Logging** | Structured logs with `externalRef`, `email`, `amount` |

---

## ⚠️ Edge Cases & Risks

### 1. **Race Condition: Webhook vs. User Registration**
**Scenario:** Payment webhook arrives before user registers with that email.
- **Current:** Returns 200 OK, logs warning, no grant created
- **Risk:** User registers later → no automatic upgrade
- **Fix:** Store pending webhook in `pending_webhook_grants` table; process on user registration

### 2. **Currency Mismatch**
**Scenario:** Payment in USD/GBP but `FLW_ACADEMY_MIN_AMOUNT` assumes NGN.
- **Current:** `amount` compared directly to `minAmount` (no conversion)
- **Fix:** Check `tx?.currency` and convert or require NGN-only

### 3. **Partial Refunds / Chargebacks**
**Scenario:** `charge.completed` → grant issued → later refunded/charged back.
- **Current:** No handling for `charge.refunded` or `charge.failed` events
- **Fix:** Listen for refund/chargeback events → revoke grant, downgrade tier

### 4. **Flutterwave API Downtime**
**Scenario:** Verification call fails (timeout, 5xx, network error).
- **Current:** Returns 502 → Flutterwave retries (good)
- **Risk:** If max retries exhausted, webhook lost permanently
- **Fix:** Queue failed verifications for manual retry / dead-letter table

### 5. **Multiple Payments Same User**
**Scenario:** User pays twice (e.g., renewal, upgrade).
- **Current:** Second payment creates new grant with different `externalRef`
- **Risk:** Duplicate `ELITE_DESK` grants, confusing admin UI
- **Fix:** Upsert grant per user per source; extend `expiresAt` on renewal

### 6. **Webhook Signature Rotation**
**Scenario:** Flutterwave rotates secret hash.
- **Current:** Single `FLW_SECRET_HASH` env var
- **Fix:** Support multiple hashes (current + previous) for zero-downtime rotation

### 7. **Test Mode vs Live Mode**
**Scenario:** Sandbox webhook hits production endpoint.
- **Current:** No environment discrimination
- **Fix:** Check `tx?.currency` + `FLW_SECRET_KEY` prefix (`FLWSECK_TEST` vs `FLWSECK_LIVE`) or separate endpoints

### 8. **Large Payload DoS**
**Scenario:** Attacker sends huge JSON body.
- **Current:** No body size limit on webhook route
- **Fix:** Add `fastify.bodyLimit` (e.g., 1MB) for webhook routes

### 9. **Email Case Sensitivity in User Lookup**
**Scenario:** User registered as `User@Domain.com`, Flutterwave sends `user@domain.com`.
- **Current:** Uses `sql`LOWER(email) = LOWER(customerEmail)` — **correct**
- ✅ No issue

### 10. **Grant Expiry Not Set**
**Scenario:** `ELITE_DESK` granted indefinitely.
- **Current:** `expiresAt: null` (no expiry)
- **Risk:** Lifetime access even if subscription cancelled
- **Fix:** Set `expiresAt` based on Flutterwave plan interval (monthly/annual)

---

## 🔧 Recommended Improvements

### A. Add Pending Grant Table
```sql
CREATE TABLE pending_flutterwave_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_ref VARCHAR(255) UNIQUE NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  amount NUMERIC NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX ON pending_flutterwave_grants (customer_email);
```

### B. Handle Refund/Chargeback Events
```typescript
if (event.event === "charge.refunded" || event.event === "charge.failed") {
  const externalRef = `FLW_TX_${event.data.id}`;
  const grant = await db.query.entitlementGrants.findFirst({
    where: eq(schema.entitlementGrants.externalRef, externalRef),
  });
  if (grant) {
    await db.update(schema.entitlementGrants)
      .set({ status: "REVOKED" })
      .where(eq(schema.entitlementGrants.id, grant.id));
    // Downgrade user if no other active grants
  }
  return reply.status(200).send({ status: "success" });
}
```

### C. Currency-Aware Amount Gate
```typescript
const supportedCurrencies = ["NGN", "USD", "GHS", "KES"]; // Flutterwave supported
if (!supportedCurrencies.includes(tx?.currency)) {
  return reply.status(200).send({ status: "success" }); // Ignore unsupported
}

const amountInNgn = tx.currency === "NGN"
  ? Number(tx.amount)
  : await convertToNgn(Number(tx.amount), tx.currency); // Implement conversion
```

### D. Grant Expiry from Plan
```typescript
// Extract from Flutterwave plan metadata or subscription
const expiresAt = tx.meta?.plan_interval === "monthly"
  ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  : tx.meta?.plan_interval === "annually"
  ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
  : null; // One-time = no expiry (or configurable)
```

### E. Body Size Limit
```typescript
// In index.ts, before registering routes:
server.addContentTypeParser("application/json", { parseAs: "string" }, (req, body, done) => {
  if (req.url.startsWith("/api/v1/webhooks/")) {
    const limit = 1024 * 1024; // 1MB
    if (body.length > limit) return done(new Error("Payload too large"), undefined);
  }
  try { done(null, JSON.parse(body)); } catch { done(new Error("Invalid JSON"), undefined); }
});
```

### F. Secret Hash Rotation Support
```typescript
const secretHashes = [
  process.env.FLW_SECRET_HASH,
  process.env.FLW_SECRET_HASH_PREVIOUS,
].filter(Boolean);

const valid = secretHashes.some(h => safeCompareSecret(provided, h!));
```

---

## 🧪 Test Cases to Add

| Test | Description |
|------|-------------|
| Valid payment → grant created | Happy path |
| Duplicate webhook → idempotent | Same `externalRef` |
| Payment before user registration → pending grant | User registers later → grant applied |
| Refund webhook → grant revoked | Tier downgraded if no other grants |
| Amount below minimum → no grant | `FLW_ACADEMY_MIN_AMOUNT` enforced |
| Unsupported currency → ignored | No grant, 200 OK |
| Invalid signature → 401 | Timing-safe compare |
| Flutterwave API timeout → 502, retry queued | Dead-letter handling |
| Test mode webhook → ignored or logged separately | `FLWSECK_TEST` prefix check |

---

## 📋 Deployment Checklist

- [ ] Set `FLW_SECRET_HASH` in Railway (from Flutterwave Dashboard > Webhooks)
- [ ] Set `FLW_SECRET_KEY` in Railway (from Flutterwave Dashboard > API)
- [ ] Set `FLW_ACADEMY_MIN_AMOUNT` (e.g., `100000` for ₦100,000)
- [ ] Configure Flutterwave webhook URL: `https://api.achizzyfx.com/api/v1/webhooks/flutterwave`
- [ ] Enable events: `charge.completed`, `charge.refunded`, `charge.failed`
- [ ] Test with Flutterwave sandbox → verify grant in `entitlement_grants`
- [ ] Monitor logs for `Flutterwave payment verified` entries
- [ ] Set up alerting on webhook 5xx errors

---

## 🔗 Related Files

- `apps/api/src/routes/integrations.ts` — Webhook handler
- `apps/api/src/db/schema.ts` — `entitlement_grants` table
- `apps/api/drizzle/0003_auth_hardening_flutterwave.sql` — Unique index migration
- `.env.example` — Environment variable documentation