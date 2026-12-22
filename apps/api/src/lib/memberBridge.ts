/**
 * Identity bridge between the main site (achizzyfx.com, "aegisbot") and this API.
 *
 * Billing and member identity live on the main site. This service owns the LMS.
 * A member who signs in on achizzyfx.com gets an HttpOnly `aegis_session` cookie
 * scoped to .achizzyfx.com, so academy.achizzyfx.com receives it too. Rather than
 * mint a second session (which would outlive a revocation on the main site), every
 * LMS request verifies that cookie against the main site and maps it onto a local
 * user row. Revoking or expiring the main session therefore cuts academy access on
 * the next cache refresh instead of after a JWT expiry.
 */

import { createHash } from "node:crypto";
import { and, eq, or, sql } from "drizzle-orm";
import type { FastifyReply, FastifyRequest } from "fastify";
import { db, schema } from "../db/index.js";

const AUTH_API_BASE = (process.env.AUTH_API_BASE || "https://achizzyfx.com").replace(/\/+$/, "");
const SESSION_COOKIE = "aegis_session";

const CACHE_TTL_MS = Number(process.env.MEMBER_CACHE_TTL_MS || 45_000);
const NEGATIVE_CACHE_TTL_MS = 10_000;
const VERIFY_TIMEOUT_MS = Number(process.env.MEMBER_VERIFY_TIMEOUT_MS || 4_000);
const CACHE_MAX = 500;

type CacheEntry = { member: WebMember | null; expiresAt: number };
const sessionCache = new Map<string, CacheEntry>();

export type WebMember = {
  telegramUserId: number;
  email: string | null;
  fullName: string;
  username: string | null;
  academyActive: boolean;
};

export type MemberContext = {
  /** Local `users.id` (uuid). */
  userId: string;
  email: string;
  fullName: string;
  role: string;
  tier: string;
  telegramUserId: number | null;
  /** Whether this member has paid for the Academy product right now. */
  academyActive: boolean;
  via: "web-session" | "jwt";
};

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      const value = part.slice(idx + 1).trim();
      return value ? decodeURIComponent(value) : null;
    }
  }
  return null;
}

function cacheKey(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function pruneCache(): void {
  const now = Date.now();
  for (const [key, entry] of sessionCache) {
    if (entry.expiresAt <= now) sessionCache.delete(key);
  }
  if (sessionCache.size > CACHE_MAX) sessionCache.clear();
}

function nameFromParts(user: { first_name?: string | null; last_name?: string | null, username?: string | null }): string {
  const full = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return full || user.username || "AchizzyFX Member";
}

/**
 * Validates an `aegis_session` token against the main site's /api/me.
 * Returns null when the session is unknown, expired, or the main site is
 * unreachable — callers treat all three as "not signed in here".
 */
export async function verifyWebSession(token: string): Promise<WebMember | null> {
  const key = cacheKey(token);
  const cached = sessionCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.member;

  let member: WebMember | null = null;
  try {
    const res = await fetch(`${AUTH_API_BASE}/api/me`, {
      headers: { cookie: `${SESSION_COOKIE}=${encodeURIComponent(token)}`, accept: "application/json" },
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
    if (res.ok) {
      const body = (await res.json()) as {
        user?: { telegram_user_id?: number | string; email?: string | null; first_name?: string | null; last_name?: string | null; username?: string | null };
        entitlements?: { academy?: boolean };
        gated_features?: string[];
      };
      const rawId = body.user?.telegram_user_id;
      const telegramUserId = Number(rawId);
      if (body.user && Number.isFinite(telegramUserId) && telegramUserId > 0) {
        member = {
          telegramUserId,
          email: body.user.email ?? null,
          fullName: nameFromParts(body.user),
          username: body.user.username ?? null,
          academyActive:
            typeof body.entitlements?.academy === "boolean"
              ? body.entitlements.academy
              : !Array.isArray(body.gated_features) || !body.gated_features.includes("academy"),
        };
      }
    }
  } catch {
    member = null;
  }

  sessionCache.set(key, {
    member,
    expiresAt: Date.now() + (member ? CACHE_TTL_MS : NEGATIVE_CACHE_TTL_MS),
  });
  pruneCache();
  return member;
}

/**
 * Finds or creates the local row that represents a main-site member.
 * Matches on Telegram id first (the stable identity), then the legacy chat id,
 * then email — mirroring the lookup order used by /api/v1/auth/telegram.
 */
export async function provisionMember(member: WebMember): Promise<string | null> {
  const existing =
    (await db.query.users.findFirst({ where: eq(schema.users.telegramUserId, member.telegramUserId) })) ??
    (await db.query.users.findFirst({ where: eq(schema.users.telegramChatId, String(member.telegramUserId)) })) ??
    (member.email
      ? await db.query.users.findFirst({
          where: sql`LOWER(${schema.users.email}) = LOWER(${member.email})`,
        })
      : null);

  if (existing) {
    const updates: Record<string, unknown> = {};
    if (!existing.telegramUserId) updates.telegramUserId = member.telegramUserId;
    if (!existing.telegramChatId) updates.telegramChatId = String(member.telegramUserId);
    if (member.username && member.username !== existing.telegramUsername) updates.telegramUsername = member.username;
    if (member.fullName && existing.fullName !== member.fullName) updates.fullName = member.fullName;
    if (!existing.telegramLinked) {
      updates.telegramLinked = true;
      updates.telegramLinkedAt = new Date();
    }
    if (Object.keys(updates).length > 0) {
      await db.update(schema.users).set(updates).where(eq(schema.users.id, existing.id));
    }
    if (member.email && /@telegram\.local$/.test(existing.email) && existing.email !== member.email) {
      // Adopt the real address once the member verifies it on the main site, but
      // never at the cost of a unique clash with an account that already claimed it.
      const taken = await db.query.users.findFirst({
        where: and(
          sql`LOWER(${schema.users.email}) = LOWER(${member.email})`,
          sql`${schema.users.id} <> ${existing.id}`
        ),
      });
      if (!taken) {
        await db.update(schema.users).set({ email: member.email }).where(eq(schema.users.id, existing.id));
      }
    }
    return existing.id;
  }

  const email = member.email ?? `tg_${member.telegramUserId}@telegram.local`;
  try {
    const [created] = await db.insert(schema.users).values({
      email,
      fullName: member.fullName,
      telegramChatId: String(member.telegramUserId),
      telegramUserId: member.telegramUserId,
      telegramUsername: member.username,
      telegramLinked: true,
      telegramLinkedAt: new Date(),
      riskDisclaimerAcceptedAt: new Date(),
    }).returning({ id: schema.users.id });

    await db.insert(schema.userGamification).values({ userId: created.id }).onConflictDoNothing();
    return created.id;
  } catch {
    const raced = await db.query.users.findFirst({
      where: eq(schema.users.telegramUserId, member.telegramUserId),
    });
    return raced?.id ?? null;
  }
}

/** Paid Academy access for a session that came from a locally signed-in JWT. */
async function localAcademyActive(userId: string, tier: string): Promise<boolean> {
  if (tier && tier !== "FREE_FOUNDATION") return true;
  const [grant] = await db
    .select({ id: schema.entitlementGrants.id })
    .from(schema.entitlementGrants)
    .where(
      and(
        eq(schema.entitlementGrants.userId, userId),
        eq(schema.entitlementGrants.status, "ACTIVE"),
        sql`(${schema.entitlementGrants.expiresAt} IS NULL OR ${schema.entitlementGrants.expiresAt} > NOW())`
      )
    )
    .limit(1);
  return Boolean(grant);
}

/**
 * Resolves the member for this request, or null when nobody is signed in.
 * The shared cookie wins over a bearer token: it carries live entitlements and
 * reflects a logout on the main site immediately.
 */
export async function resolveMember(request: FastifyRequest): Promise<MemberContext | null> {
  const token = readCookie(request.headers.cookie, SESSION_COOKIE);
  if (token) {
    const member = await verifyWebSession(token);
    if (member) {
      const userId = await provisionMember(member);
      if (userId) {
        const local = await db.query.users.findFirst({ where: eq(schema.users.id, userId) });
        if (local) {
          return {
            userId: local.id,
            email: local.email,
            fullName: local.fullName,
            role: local.role,
            tier: local.tier,
            telegramUserId: member.telegramUserId,
            academyActive: member.academyActive,
            via: "web-session",
          };
        }
      }
    }
  }

  const auth = request.headers.authorization;
  if (auth && /^Bearer\s+/i.test(auth)) {
    try {
      const payload = await request.jwtVerify<{ userId: string; email: string; role: string }>();
      const local = await db.query.users.findFirst({ where: eq(schema.users.id, payload.userId) });
      if (local) {
        return {
          userId: local.id,
          email: local.email,
          fullName: local.fullName,
          role: local.role,
          tier: local.tier,
          telegramUserId: local.telegramUserId,
          academyActive: await localAcademyActive(local.id, local.tier),
          via: "jwt",
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Pre-handler: attaches `request.member` or answers 401.
 * A 401 (rather than 403) tells the portal to send the visitor to sign-in.
 */
export async function requireMember(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const member = await resolveMember(request);
  if (!member) {
    await reply.status(401).send({
      error: { code: "UNAUTHORIZED", message: "Sign in on achizzyfx.com to open the Academy portal." },
      login_url: `${AUTH_API_BASE}/auth/login`,
    });
    return;
  }
  (request as FastifyRequest & { member: MemberContext }).member = member;
}
