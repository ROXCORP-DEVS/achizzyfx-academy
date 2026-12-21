import { z } from "zod";

export const UserRoleEnum = z.enum(["STUDENT", "INSTRUCTOR", "ADMIN"]);
export type UserRole = z.infer<typeof UserRoleEnum>;

export const AccessTierEnum = z.enum(["FREE_FOUNDATION", "IB_PRO", "ELITE_DESK"]);
export type AccessTier = z.infer<typeof AccessTierEnum>;

export const PlatformTypeEnum = z.enum(["ANDROID", "IOS", "WEB"]);
export type PlatformType = z.infer<typeof PlatformTypeEnum>;

export const DeviceSessionLimits = {
  MAX_MOBILE_SESSIONS: 1,
  MAX_WEB_SESSIONS: 1
} as const;

export const UserEntitlementSchema = z.object({
  user_id: z.string().uuid(),
  tier: AccessTierEnum,
  ib_verified: z.boolean(),
  ib_30d_lots: z.number(),
  risk_disclaimer_accepted: z.boolean(),
  active_mobile_device_count: z.number().max(DeviceSessionLimits.MAX_MOBILE_SESSIONS),
  active_web_device_count: z.number().max(DeviceSessionLimits.MAX_WEB_SESSIONS)
});
export type UserEntitlement = z.infer<typeof UserEntitlementSchema>;
