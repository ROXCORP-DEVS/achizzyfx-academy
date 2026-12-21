import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    scrypt(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_COST }, (err, key) => {
      if (err) reject(err);
      else resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  return new Promise((resolve, reject) => {
    scrypt(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_COST }, (err, derived) => {
      if (err) reject(err);
      else resolve(timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived)));
    });
  });
}

export function generateOtpCode(): string {
  return randomBytes(3).toString("hex").slice(0, 6).padStart(6, "0").toUpperCase();
}

export async function hashOtp(code: string): Promise<string> {
  const salt = randomBytes(8).toString("hex");
  return new Promise((resolve, reject) => {
    scrypt(code, salt, 32, { N: 4096 }, (err, key) => {
      if (err) reject(err);
      else resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

export async function safeCompareOtp(code: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  return new Promise((resolve, reject) => {
    scrypt(code, salt, 32, { N: 4096 }, (err, derived) => {
      if (err) reject(err);
      else resolve(timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived)));
    });
  });
}

export function generateRandomPassword(length = 16): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  const bytes = randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}
