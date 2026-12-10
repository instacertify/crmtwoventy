import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { credentialsKey } from "./env";

function key() {
  return scryptSync(credentialsKey(), "instacertify-drive", 32);
}

export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptSecret(payload: string) {
  const buf = Buffer.from(payload, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const encrypted = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export function hashApiKey(keyValue: string) {
  return createHash("sha256").update(keyValue).digest("hex");
}

export function apiKeyMatches(keyValue: string, hash: string) {
  const actual = Buffer.from(hashApiKey(keyValue), "hex");
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function newApiKey() {
  return `ic_live_${randomBytes(24).toString("base64url")}`;
}

export function newToken() {
  return randomBytes(24).toString("base64url");
}

export function newTraceCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let code = "IC";
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return code;
}
