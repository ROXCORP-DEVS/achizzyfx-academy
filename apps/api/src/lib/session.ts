/**
 * Academy-owned session handling.
 *
 * The Academy used to borrow `aegis_session` from achizzyfx.com and verify it on every
 * request, which meant the portal could not sign anyone in while the main site was down
 * and required the cookie to be scoped to .achizzyfx.com (shared with every other
 * subdomain). This module mints the Academy's own cookie from its own JWT secret against
 * its own Postgres, so `academy.achizzyfx.com` authenticates independently.
 *
 * Deliberately dependency-free: academy-web proxies /api/v1 to this API, so a Set-Cookie
 * without a `Domain` attribute lands as a host-only cookie on academy.achizzyfx.com. That
 * is exactly the isolation we want — writing the header by hand keeps it explicit and
 * avoids pulling @fastify/cookie in just to read one value.
 */

import type { FastifyReply, FastifyRequest } from "fastify";

export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME || "academy_session";

/** 30 days, matching the bearer token the mobile clients already receive. */
export const SESSION_MAX_AGE_S = Number(process.env.SESSION_TTL_S || 60 * 60 * 24 * 30);

// Path is scoped to the API namespace: the cookie is never replayed to static assets or
// to the auth/billing upstream that shares the /api prefix.
const COOKIE_PATH = "/api/v1";

function secureFlag(): boolean {
  // Railway terminates TLS at its edge, so production cookies must be Secure. Local dev
  // runs over http://localhost, where a Secure cookie would be silently dropped.
  return process.env.NODE_ENV === "production" || process.env.COOKIE_FORCE_SECURE === "true";
}

function serialize(value: string, maxAge: number): string {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    `Path=${COOKIE_PATH}`,
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (secureFlag()) parts.push("Secure");
  const domain = process.env.SESSION_COOKIE_DOMAIN;
  if (domain) parts.push(`Domain=${domain}`);
  return parts.join("; ");
}

export function readSessionToken(request: FastifyRequest): string | null {
  const header = request.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() !== SESSION_COOKIE) continue;
    const value = part.slice(idx + 1).trim();
    return value ? decodeURIComponent(value) : null;
  }
  return null;
}

/** Bearer first (mobile clients), then the web session cookie. */
export function readAccessToken(request: FastifyRequest): string | null {
  const auth = request.headers.authorization;
  if (auth && /^Bearer\s+/i.test(auth)) {
    const token = auth.replace(/^Bearer\s+/i, "").trim();
    if (token) return token;
  }
  return readSessionToken(request);
}

export function setSessionCookie(reply: FastifyReply, token: string): void {
  reply.header("set-cookie", serialize(token, SESSION_MAX_AGE_S));
}

export function clearSessionCookie(reply: FastifyReply): void {
  reply.header("set-cookie", serialize("", 0));
}
