import { FastifyRequest, FastifyReply } from "fastify";
import { db, schema } from "../db/index.js";
import { eq, and } from "drizzle-orm";
import { readAccessToken } from "../lib/session.js";

export interface JwtPayload {
  userId: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
}

/**
 * Accepts either an `Authorization: Bearer` token (the Android/iOS clients) or the
 * Academy's own HttpOnly `academy_session` cookie (the web portal). Both carry the same
 * signed JWT, so a member who signs in on one surface is authenticated on the other
 * without any second identity provider.
 */
export async function authenticateJwt(request: FastifyRequest, reply: FastifyReply) {
  const token = readAccessToken(request);
  if (!token) {
    return reply.status(401).send({ error: "Unauthorized", message: "Sign in to continue." });
  }
  try {
    // Verified explicitly rather than via request.jwtVerify() so the same handler can read
    // the token from either the Authorization header or the session cookie.
    const payload = request.server.jwt.verify<JwtPayload>(token);
    (request as any).user = payload;
  } catch (err) {
    return reply.status(401).send({ error: "Unauthorized", message: "Invalid or expired JWT token." });
  }
}

export async function enforceSingleDeviceSession(request: FastifyRequest, reply: FastifyReply) {
  const user = (request as any).user as JwtPayload | undefined;
  if (!user) {
    return reply.status(401).send({ error: "Unauthorized" });
  }

  const fingerprint = request.headers["x-device-fingerprint"] as string;
  const platform = (request.headers["x-device-platform"] as string)?.toUpperCase() || "WEB";

  if (!fingerprint) {
    return reply.status(400).send({ error: "Bad Request", message: "Header 'x-device-fingerprint' is required." });
  }

  // Check if current device fingerprint is active
  const activeDevice = await db.query.userDevices.findFirst({
    where: and(
      eq(schema.userDevices.userId, user.userId),
      eq(schema.userDevices.deviceFingerprint, fingerprint),
      eq(schema.userDevices.isActive, true)
    )
  });

  if (!activeDevice) {
    return reply.status(403).send({
      error: "Session Replaced",
      message: `Your session was active on another ${platform.toLowerCase()} device. Re-authenticate to make this your active device.`
    });
  }

  // Update last active
  await db.update(schema.userDevices)
    .set({ lastActiveAt: new Date() })
    .where(eq(schema.userDevices.id, activeDevice.id));
}

export function requireRole(roles: Array<"STUDENT" | "INSTRUCTOR" | "ADMIN">) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as any).user as JwtPayload | undefined;
    if (!user || !roles.includes(user.role)) {
      return reply.status(403).send({ error: "Forbidden", message: "Insufficient permissions." });
    }
  };
}
