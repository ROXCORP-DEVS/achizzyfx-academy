import { FastifyRequest, FastifyReply } from "fastify";
import { db, schema } from "../db/index.js";
import { eq, and } from "drizzle-orm";

export interface JwtPayload {
  userId: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
}

export async function authenticateJwt(request: FastifyRequest, reply: FastifyReply) {
  try {
    const payload = await request.jwtVerify<JwtPayload>();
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
