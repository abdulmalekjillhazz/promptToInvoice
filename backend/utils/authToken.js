import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";

export function getPasswordHashFingerprint(passwordHash) {
  if (typeof passwordHash !== "string" || passwordHash.length === 0) return null;
  return createHash("sha256").update(passwordHash).digest("hex");
}

export function normalizeTokenTtl(rawTtl = process.env.JWT_TTL || "7d") {
  const cleaned = String(rawTtl || "")
    .trim()
    .replace(/^["']|["']$/g, "");
  return cleaned || "7d";
}

export function signToken(
  user,
  jwtSecret = process.env.JWT_SECRET,
  tokenTtl = process.env.JWT_TTL
) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      tokenVersion: Number(user.tokenVersion || 0),
      passwordHashFingerprint: getPasswordHashFingerprint(user.passwordHash),
    },
    jwtSecret,
    { expiresIn: normalizeTokenTtl(tokenTtl) }
  );
}

export function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    isAdmin: user.role === "admin",
  };
}
