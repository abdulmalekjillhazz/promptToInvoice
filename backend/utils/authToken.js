import { createHash } from "node:crypto";

export function getPasswordHashFingerprint(passwordHash) {
  if (typeof passwordHash !== "string" || passwordHash.length === 0) return null;
  return createHash("sha256").update(passwordHash).digest("hex");
}
