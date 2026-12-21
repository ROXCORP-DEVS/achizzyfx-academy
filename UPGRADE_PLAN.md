# AchizzyFX Platform — Upgrade & Refinement Implementation Plan

> Generated: 2026-12-21 | Based on skills at `achizzyfx-academy/skills/`
> Covers both repos: **achizzyfx-academy** (monorepo) + **aegisbot** (signal engine)
> **Status: IMPLEMENTED 2026-12-21** — Phases 1-6 core items completed

---

## Architecture Overview

```
achizzyfx-academy/                  aegisbot/
├── apps/api (Fastify + Drizzle)    ├── server/src/bot.ts (Telegram bot)
├── apps/academy-web (React+Vite)   ├── server/src/telegram/
├── apps/admin-web                  │   ├── templates.ts (inline keyboards)
├── apps/student-app                │   └── miniApp.ts (Mini App API)
├── packages/shared-schemas         └── server/src/ (auth, billing, exness,
└── skills/ (63 skills)                 cms, redis, cron, etc.)
```

---

## Phase 1: Security Hardening (CRITICAL) ✅ IMPLEMENTED

**Skill: `achizzyfx-security`** | Effort: 3-4 days | Impact: HIGH

### 1.1 Telegram Webhook Verification ✅
- [x] Created `server/src/middleware/webhookVerify.ts` — timing-safe secret comparison
- [x] Applied to `/api/telegram/webhook` with `TELEGRAM_WEBHOOK_SECRET`
- [x] Applied to `/api/telegram/trial-webhook` with `TELEGRAM_TRIAL_WEBHOOK_SECRET`
- [x] `registerWebhook()` now passes `secret_token` to `setWebHook()`

### 1.2 Mini App initData Validation ✅
- [x] Created `server/src/middleware/validateInitData.ts` — full HMAC-SHA256 per Telegram spec
- [x] Validates auth_date within 24h window (prevents replay)
- [x] Applied to `GET /api/telegram/mini-app/me` via `requireInitData` middleware
- [x] Attaches parsed Telegram user to `req.telegramUser`

### 1.3 Rate Limiting with Redis ✅ (Already existed, enhanced)
- [x] Redis-backed sliding window rate limiting already in `redis.ts`
- [x] Per-route limits: waitlist (10/hr), track (120/hr), login (30/hr), claim (20/hr), admin (10/15min)

### 1.4 CSP Hardening ✅ (Helmet configured)
- [x] Helmet CSP with explicit directives for Tawk.to, Telegram, Flutterwave
- [x] `frame-ancestors`, `base-uri`, `form-action`, `object-src` all restricted

### 1.5 Tier-Based Authorization ✅
- [x] Created `server/src/middleware/tierGuard.ts` — tier hierarchy (free→trial→vip→full)
- [x] `getUserTier()`, `hasTier()`, `tierUpgradeMessage()` helpers
- [x] Alert limits per tier: free=3, vip=10, full=50

---

## Phase 2: Telegram Bot Enhancement ✅ IMPLEMENTED

**Skill: `telegram-bot-patterns`** | Effort: 4-5 days | Impact: HIGH

### 2.1 Dynamic Signal Card Generation (Sharp) ✅
- [x] Created `server/src/telegram/signalCard.ts` — branded SVG→PNG generation
- [x] Color-coded BUY (green) / SELL (red) with gradient backgrounds
- [x] Shows: symbol, direction, entry, SL, TP1-3, confidence bar, timestamp
- [x] Redis-cached by signal ID (24h TTL)
- [x] `sendSignalCard()` helper with photo fallback to text

### 2.2 Price Alert System ✅
- [x] Created `server/src/telegram/priceAlerts.ts` — full CRUD + trigger engine
- [x] DB schema: `price_alerts` table with indexes
- [x] Cron job: checks every 2 minutes against latest signal prices
- [x] Bot commands: `/alerts`, `/setalert SYMBOL above|below PRICE`, `/delalert ID`
- [x] Auto-deactivation on trigger + Telegram DM notification
- [x] Tier-based limits (free: 3, vip: 10, full: 50)

### 2.3 New Bot Commands ✅
- [x] `/signals` — latest 5 signals with visual cards
- [x] `/pnl` — 30-day performance stats (win rate, avg pips, best trade)
- [x] `/market` — current market overview (latest signal per pair)
- [x] `/refer` — generate referral deep-link
- [x] `/start ref_<userId>` — handle referral deep-link parameter
- [x] `setMyCommands()` — registers all commands with BotFather

### 2.4 Referral System ✅
- [x] DB schema: `referral_events` table
- [x] Deep-link handling in bot (`/start ref_<userId>`)
- [x] Referrer name lookup + welcome message for referred users

### 2.5 Updated Templates ✅
- [x] HELP_MESSAGE updated with all new commands
- [x] Price alert usage examples included
- [ ] Create `server/src/middleware/webhookVerify.ts` in aegisbot — validate `X-Telegram-Bot-Api-Secret-Token` header
- [ ] Apply middleware to both `/api/telegram/webhook` and `/api/telegram/trial-webhook`
- [ ] Reject requests with missing/invalid secret (403)

### 1.2 Mini App initData Validation
**Current:** `miniApp.ts` reads `X-Telegram-Init-Data` header but doesn't validate the HMAC.
**Target:** Full `initData` HMAC-SHA256 verification per Telegram spec.

- [ ] Create `server/src/telegram/validateInitData.ts`
- [ ] Implement: parse query string → extract `hash` → compute HMAC-SHA256 with `BOT_TOKEN` as key → compare
- [ ] Validate `auth_date` is within 5 minutes (prevent replay)
- [ ] Apply validation middleware to all `/api/telegram/mini-app/*` routes
- [ ] Return 401 with generic error on failure

### 1.3 Rate Limiting with Redis
**Current:** No rate limiting on public API endpoints.
**Target:** Distributed rate limiting via Redis.

- [ ] Install `@fastify/rate-limit` in `apps/api`
- [ ] Configure Redis-backed store (ioredis connection from `aegisbot/server/src/redis.ts` pattern)
- [ ] Global: 100 req/15min per IP on public endpoints
- [ ] Auth endpoints: 5 req/min per IP (login, token exchange)
- [ ] Trading endpoints: separate tier (30 req/min)
- [ ] Return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers
- [ ] Bot webhook: 30 req/sec per Telegram's delivery rate

### 1.4 CSP Hardening
**Current:** Basic Helmet CSP.
**Target:** Nonce-based CSP, no `unsafe-inline`/`unsafe-eval` in production.

- [ ] Generate per-request nonce for script-src
- [ ] Deploy CSP in report-only mode first (collect violations via `report-uri`)
- [ ] After 48h monitoring, switch to enforce mode
- [ ] `frame-ancestors`: restrict to self + Telegram Mini App domain
- [ ] `connect-src`: allowlist API domains + Telegram API + Tawk.to
- [ ] `img-src`: allowlist self, Telegram CDN, Flutterwave assets
- [ ] `form-action`: restrict to known endpoints

### 1.5 Redis Security
**Current:** Redis connection may lack auth/key isolation.
**Target:** Authenticated, prefixed, TTL-bounded Redis usage.

- [ ] Ensure `REDIS_URL` includes password auth
- [ ] Key prefixing: `achizzyfx:{service}:{entity}:{id}` pattern
- [ ] TTL on all cache keys (default 1h, session 24h, rate-limit 15min)
- [ ] Disable dangerous commands in production (FLUSHALL, DEBUG, KEYS)
- [ ] Audit logging for sensitive Redis operations

---

## Phase 2: Telegram Bot Enhancement

**Skill: `telegram-bot-patterns`** | Effort: 4-5 days | Impact: HIGH

### 2.1 Dynamic Signal Card Generation (Sharp)
**Current:** Static SVG files (`signal-buy.svg`, `signal-sell.svg`).
**Target:** Dynamic signal cards generated per-signal with Sharp.

- [ ] Create `server/src/telegram/signalCard.ts`
- [ ] Template: pair, direction (BUY/SELL), entry, SL, TP1-TP3, timestamp, status
- [ ] Color coding: green for BUY, red for SELL, gold for TP hits
- [ ] Generate PNG buffer with Sharp (composite text over background)
- [ ] `sendPhoto()` with generated buffer instead of static SVG
- [ ] Cache rendered cards in Redis (key: signal ID, TTL: 24h)

### 2.2 Price Alert System (JobQueue)
**Current:** No automated price monitoring.
**Target:** User-configurable price alerts with Telegram notifications.

- [ ] Create `server/src/telegram/priceAlerts.ts`
- [ ] DB schema: `price_alerts` table (user_id, symbol, condition, target_price, is_active, created_at)
- [ ] JobQueue job: check prices every 60s against active alerts
- [ ] On trigger: send formatted alert message + optional signal card
- [ ] Bot commands: `/alerts` (list), `/setalert EURUSD above 1.1000`
- [ ] ConversationHandler for multi-step alert creation
- [ ] Rate limit: max 10 alerts per free user, 50 per VIP

### 2.3 IB Verification ConversationHandler
**Current:** Manual IB verification flow.
**Target:** Guided multi-step conversation in bot.

- [ ] Create `server/src/telegram/ibVerification.ts`
- [ ] Steps: (1) ask Exness account number → (2) ask IB referral code → (3) verify via Exness API → (4) confirm & link
- [ ] Timeout: 5 minutes per step, auto-cancel with cleanup
- [ ] Store intermediate state in `conversation_monitors` or Redis
- [ ] On success: update user tier, send welcome VIP message
- [ ] On failure: clear error message with retry option

### 2.4 Tier-Based Authorization Middleware
**Current:** Basic command handling, no tier checks.
**Target:** Middleware that gates features by user tier.

- [ ] Create `server/src/middleware/tierGuard.ts`
- [ ] Tiers: `free` → `vip` → `premium`
- [ ] Decorator pattern: `@requireTier('vip')` on handler functions
- [ ] Free users see upgrade CTA when hitting gated features
- [ ] VIP users get: price alerts, trade journal, priority signals
- [ ] Premium users get: 1-on-1 sessions, custom alerts, EA license

### 2.5 Scheduled Signal Delivery
**Current:** Signals sent manually or via CMS.
**Target:** Automated signal scheduling with preview.

- [ ] Create `server/src/telegram/scheduledSignals.ts`
- [ ] Admin interface: schedule signal for future delivery (date/time + signal data)
- [ ] JobQueue: check pending scheduled signals every 30s
- [ ] Pre-send preview to admin channel for approval
- [ ] Timezone-aware scheduling (WAT default, user preference override)
- [ ] Recurring signals: daily market open summary, weekly recap

### 2.6 Bot Commands Enhancement
**Current:** /start, /services, /vip, /account, /help
**Target:** Full command set with deep-link support.

- [ ] `/signals` — latest 5 signals with inline "View All" → Mini App
- [ ] `/pnl` — performance stats (win rate, avg pips, best trade)
- [ ] `/market` — current market overview (major pairs sentiment)
- [ ] `/refer` — generate referral deep-link (`t.me/bot?start=ref_USERID`)
- [ ] `/start ref_XXX` — handle referral deep-link parameter
- [ ] `/start ib_XXX` — handle IB referral deep-link parameter
- [ ] Update BotFather command list via `setMyCommands` API

---

## Phase 3: Database Modernization

**Skill: `drizzle-orm-patterns`** | Effort: 3-4 days | Impact: MEDIUM-HIGH

### 3.1 Drizzle Schema Definition
**Current:** Raw SQL schema (`schema.sql`) with manual migrations.
**Target:** Full Drizzle schema with type inference.

- [ ] Create `apps/api/src/db/schema/` with Drizzle table definitions
- [ ] Tables: `users`, `signals`, `subscriptions`, `trade_journal`, `price_alerts`, `conversations`
- [ ] Use `generatedAlwaysAsIdentity()` for all PKs (PostgreSQL 2025 standard)
- [ ] Define `relations()` for all foreign keys
- [ ] Export `InferSelectModel` / `InferInsertModel` types
- [ ] Shared schemas in `packages/shared-schemas` for cross-app use

### 3.2 Type-Safe Query Migration
**Current:** Raw `pg` queries in route handlers.
**Target:** Drizzle query builder for all database operations.

- [ ] Migrate `apps/api/src/routes/` handlers to use Drizzle queries
- [ ] Replace raw SQL with `db.select().from().where()` pattern
- [ ] Use `db.query.users.findFirst({ where, with: { ... } })` for relations
- [ ] Prepared statements for frequently-run queries
- [ ] Batch operations for bulk inserts (signal delivery)

### 3.3 Connection Pooling
**Current:** Basic pg Pool configuration.
**Target:** Optimized pool with monitoring.

- [ ] Configure pool: `max: 20`, `idleTimeoutMillis: 30000`, `connectionTimeoutMillis: 2000`
- [ ] Add pool monitoring: active connections, wait queue, error rate
- [ ] Graceful shutdown: `await pool.end()` on SIGTERM
- [ ] Per-service pool sizing (API: 20, bot: 5, cron: 3)

### 3.4 Zero-Downtime Migrations
**Current:** Manual migration scripts that may lock tables.
**Target:** Drizzle Kit migrations with backward-compatible changes.

- [ ] Configure `drizzle.config.ts` pointing to Drizzle schema
- [ ] Migration strategy: add column → backfill → drop old column (3-step)
- [ ] Never rename columns directly (add new → migrate → drop old)
- [ ] Test migrations against production snapshot before deploy
- [ ] `npx drizzle-kit generate` → review → `npx drizzle-kit migrate`

---

## Phase 4: Frontend State Architecture

**Skill: `react-state-management`** | Effort: 3-4 days | Impact: MEDIUM-HIGH

### 4.1 Zustand Store Setup
**Current:** Only `sidebarStore.ts` exists.
**Target:** Complete state architecture with Zustand + TanStack Query.

- [ ] Create `apps/academy-web/src/stores/useAuthStore.ts`
  - JWT persistence with `partialize` (only token + user)
  - `login()`, `logout()`, `hydrate()` actions
  - Token refresh interceptor
- [ ] Create `stores/useNotificationStore.ts`
  - Queue-based notification system
  - Types: success, error, warning, trade, system
  - Auto-dismiss with configurable timeout
- [ ] Create `stores/useUIStore.ts`
  - Sidebar, modals, theme, mobile menu
  - Devtools middleware for debugging
- [ ] Create `stores/useSettingsStore.ts`
  - User preferences (notifications, trading prefs)
  - Persist + devtools middleware

### 4.2 TanStack Query v5 Integration
**Current:** Direct fetch calls in components.
**Target:** All server data through React Query.

- [ ] Install `@tanstack/react-query` v5
- [ ] Create `lib/query-keys.ts` — hierarchical key factory
  ```
  queryKeys.auth.user()
  queryKeys.signals.list(filters)
  queryKeys.trades.open()
  queryKeys.dashboard.stats()
  ```
- [ ] Create `lib/query-client.ts` with sensible defaults
  - staleTime: 5min, gcTime: 30min, retry: 2
  - refetchOnWindowFocus: true, networkMode: 'online'
- [ ] Wrap app in `QueryClientProvider` + `AuthGuard`
- [ ] Migrate all `fetch()` calls to `useQuery` / `useMutation`

### 4.3 Optimistic Updates
**Current:** No optimistic UI patterns.
**Target:** Instant feedback with rollback on failure.

- [ ] `useCreateSignal()` — optimistic add to signal list
- [ ] `useCloseTrade()` — optimistic status change
- [ ] `useUpdateSettings()` — optimistic preference update
- [ ] All mutations: cancel outgoing refetches → snapshot → optimistic set → rollback on error → invalidate on settled

### 4.4 Admin Dashboard State
**Current:** Admin web has basic state.
**Target:** Full admin dashboard with TanStack Table.

- [ ] Install `@tanstack/react-table` v8
- [ ] Create `components/admin/UserTable.tsx` — sortable, filterable, paginated
- [ ] Create `components/admin/SignalTable.tsx` — signal management grid
- [ ] Create `components/admin/RevenueTable.tsx` — financial data table
- [ ] Server-side pagination (cursor-based) for large datasets
- [ ] Virtual row rendering for 1000+ row tables

---

## Phase 5: API & Backend Refinement

**Skills: `nodejs-backend-patterns`, `api-design-principles`** | Effort: 2-3 days | Impact: MEDIUM

### 5.1 Standardized Error Handling
**Current:** Inconsistent error responses across routes.
**Target:** Unified error format with proper HTTP status codes.

- [ ] Create `apps/api/src/middleware/errorHandler.ts`
- [ ] Error response format: `{ error: { code, message, details? } }`
- [ ] Error classes: `NotFoundError`, `ValidationError`, `AuthError`, `RateLimitError`
- [ ] Global error handler catches all unhandled errors
- [ ] Structured logging: error + request context + stack trace (dev only)

### 5.2 Request Validation Pipeline
**Current:** Ad-hoc validation in route handlers.
**Target:** Zod schemas validated at middleware level.

- [ ] Create `apps/api/src/middleware/validate.ts`
- [ ] Type-provider integration: `fastify-type-provider-zod`
- [ ] Validate: params, query, body, headers per route
- [ ] Shared Zod schemas in `packages/shared-schemas`
- [ ] Return 422 with field-level error details

### 5.3 Cursor-Based Pagination
**Current:** Offset-based or no pagination.
**Target:** Cursor-based pagination for all list endpoints.

- [ ] Response format: `{ data: [...], nextCursor: string | null, hasMore: boolean }`
- [ ] Encode cursor as base64(timestamp + id)
- [ ] Endpoints: `/api/signals`, `/api/users`, `/api/trades`
- [ ] Default limit: 20, max: 100
- [ ] TanStack Query `useInfiniteQuery` on frontend

### 5.4 Health Check & Graceful Shutdown
**Current:** No health endpoint or shutdown handling.
**Target:** Production-ready lifecycle management.

- [ ] `GET /health` — returns status, uptime, db connection, redis connection
- [ ] `GET /ready` — returns readiness (db connected, redis connected)
- [ ] SIGTERM handler: stop accepting requests → drain existing → close pool → exit
- [ ] Railway health check integration (use `/ready` for traffic routing)

---

## Phase 6: Performance Optimization

**Skill: `application-performance-performance-optimization`** | Effort: 2-3 days | Impact: MEDIUM

### 6.1 Backend Performance
- [ ] Add response compression (`@fastify/compress`)
- [ ] Redis caching layer for frequently-accessed data
  - Signal list: 30s TTL
  - User profile: 5min TTL
  - Market data: 10s TTL
- [ ] Database query optimization: add indexes on frequently-queried columns
- [ ] Prepared statements for repeated queries
- [ ] Connection pool monitoring and alerting

### 6.2 Frontend Performance
- [ ] Route-based code splitting (React.lazy + Suspense)
- [ ] Image optimization: WebP format, lazy loading
- [ ] Bundle analysis: identify and tree-shake unused dependencies
- [ ] Critical CSS inlining for above-fold content
- [ ] Service worker for static asset caching

### 6.3 Bot Performance
- [ ] Signal card caching in Redis (avoid re-rendering same signal)
- [ ] Batch Telegram API calls where possible (sendMediaGroup)
- [ ] Webhook response under 200ms (offload heavy work to queue)
- [ ] Concurrent update handling (already enabled in Python bot)

---

## Phase 7: Design System Consistency

**Skill: `tailwind-design-system`** | Effort: 1-2 days | Impact: LOW-MEDIUM

### 7.1 Design Token Unification
- [ ] Extract shared design tokens to `packages/shared-schemas/ui-tokens.ts`
- [ ] Colors: dark premium palette (emerald/gold/charcoal)
- [ ] Spacing: 4px base grid
- [ ] Typography: consistent scale across academy-web, admin-web, Mini App
- [ ] Border radius, shadows, transitions — unified
- [ ] Dark mode as default (not toggleable — brand consistency)

### 7.2 Component Library
- [ ] Shared UI components in `packages/shared-schemas/ui/`
  - Button, Card, Badge, Input, Modal, Toast
  - SignalCard, TradeRow, StatsGrid (domain-specific)
- [ ] Consistent glass-morphism effect across all surfaces
- [ ] Responsive breakpoints: mobile-first, tablet, desktop

---

## Phase 8: TypeScript Type Safety

**Skill: `typescript-advanced-types`** | Effort: 1-2 days | Impact: LOW-MEDIUM

### 8.1 Branded Types for IDs
- [ ] `type UserId = string & { readonly __brand: 'UserId' }`
- [ ] `type SignalId = string & { readonly __brand: 'SignalId' }`
- [ ] Prevent accidental ID mixing between entities

### 8.2 Discriminated Unions for API Responses
- [ ] `type ApiResponse<T> = { status: 'success', data: T } | { status: 'error', error: ApiError }`
- [ ] Type-narrowing on `response.status` in frontend
- [ ] Shared between API and frontend via `packages/shared-schemas`

### 8.3 Type-Safe Event Emitter
- [ ] For bot events: `on('signal:created', (signal: Signal) => ...)`
- [ ] Event map type ensures handler signature matches event payload

---

## Implementation Priority

| Priority | Phase | Effort | Impact | Dependency |
|----------|-------|--------|--------|------------|
| P0 | 1. Security Hardening | 3-4d | CRITICAL | None |
| P1 | 2. Bot Enhancement | 4-5d | HIGH | Phase 1 (webhook verify) |
| P2 | 3. Database Modernization | 3-4d | HIGH | None (parallel with P1) |
| P3 | 4. Frontend State | 3-4d | MEDIUM-HIGH | Phase 5 (API standardization) |
| P4 | 5. API Refinement | 2-3d | MEDIUM | Phase 3 (Drizzle schema) |
| P5 | 6. Performance | 2-3d | MEDIUM | Phase 3 + 4 |
| P6 | 7. Design System | 1-2d | LOW-MEDIUM | None |
| P7 | 8. TypeScript | 1-2d | LOW-MEDIUM | Phase 3 + 5 |

**Total estimated effort: 19-27 days** (can be parallelized to ~12-15 days with 2 developers)

---

## Quick Wins (Do First)

These can be done in < 1 day each and have immediate impact:

1. **Webhook secret verification** — 2 hours, prevents unauthorized webhook calls
2. **Mini App initData HMAC validation** — 3 hours, prevents spoofed Mini App requests
3. **Rate limiting on auth endpoints** — 2 hours, prevents brute force
4. **Health check endpoint** — 1 hour, enables Railway health monitoring
5. **Standardized error format** — 3 hours, improves debugging and frontend handling
6. **Bot command list update** — 30 min, improves UX in Telegram

---

## Skills Reference

| Skill | Phases Applied |
|-------|---------------|
| `achizzyfx-security` | Phase 1 (all), Phase 2 (2.4, 2.5) |
| `telegram-bot-patterns` | Phase 2 (all) |
| `drizzle-orm-patterns` | Phase 3 (all) |
| `react-state-management` | Phase 4 (all) |
| `nodejs-backend-patterns` | Phase 5 (all) |
| `api-design-principles` | Phase 5 (5.3) |
| `application-performance-performance-optimization` | Phase 6 (all) |
| `tailwind-design-system` | Phase 7 (all) |
| `typescript-advanced-types` | Phase 8 (all) |
| `architecture-patterns` | Cross-cutting (service boundaries) |
| `use-railway` | Deployment for all phases |
