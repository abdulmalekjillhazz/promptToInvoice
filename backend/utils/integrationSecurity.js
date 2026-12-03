import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import {
  getAllowedOrigins,
  isOriginAllowed,
  normalizeOrigin,
} from "./corsConfig.js";

const PRIVATE_IPV4_OR_LOOPBACK =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/i;

export function sha256Hex(value) {
  return createHash("sha256").update(String(value || "")).digest("hex");
}

export function generateIntegrationApiKey() {
  return `pti_live_${randomBytes(24).toString("hex")}`;
}

export function generateIntegrationWebhookSecret() {
  return `whsec_${randomBytes(24).toString("hex")}`;
}

function resolveEncryptionKey(masterSecret) {
  const secret = String(
    masterSecret ||
      process.env.INTEGRATION_ENCRYPTION_SECRET ||
      process.env.JWT_SECRET ||
      ""
  ).trim();
  if (!secret) {
    throw new Error("Integration encryption secret is not configured.");
  }
  return createHash("sha256").update(secret).digest();
}

export function encryptIntegrationSecret(plainText, masterSecret) {
  const key = resolveEncryptionKey(masterSecret);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(String(plainText || ""), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptIntegrationSecret(payload, masterSecret) {
  if (!payload || typeof payload !== "string") return "";
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") return "";
  if (
    !/^[a-f0-9]{24}$/i.test(parts[1]) ||
    !/^[a-f0-9]{32}$/i.test(parts[2]) ||
    !/^[a-f0-9]+$/i.test(parts[3]) ||
    parts[3].length % 2 !== 0
  ) {
    return "";
  }
  try {
    const key = resolveEncryptionKey(masterSecret);
    const iv = Buffer.from(parts[1], "hex");
    const tag = Buffer.from(parts[2], "hex");
    const encrypted = Buffer.from(parts[3], "hex");
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
      "utf8"
    );
  } catch {
    return "";
  }
}

export function parseAllowedOriginsInput(input) {
  const rawList = Array.isArray(input)
    ? input
    : String(input || "").split(/[\n,]+/);

  const normalized = [];
  const seen = new Set();

  for (const item of rawList) {
    const trimmed = normalizeOrigin(item);
    if (!trimmed) continue;

    if (/^https?:\/\/\*\.[a-z0-9.-]+(:\d+)?$/i.test(trimmed)) {
      if (!seen.has(trimmed)) {
        seen.add(trimmed);
        normalized.push(trimmed);
      }
      continue;
    }

    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { ok: false, error: `Invalid origin URL: ${trimmed}` };
    }

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        ok: false,
        error: `Origin must use http:// or https:// (${trimmed})`,
      };
    }

    const origin = normalizeOrigin(parsed.origin);
    if (!seen.has(origin)) {
      seen.add(origin);
      normalized.push(origin);
    }
  }

  return { ok: true, origins: normalized };
}

export function mergeAllowedOrigins(baseOrigins, extraOrigins = []) {
  const merged = new Set(baseOrigins || []);
  for (const entry of extraOrigins || []) {
    const normalized = normalizeOrigin(entry);
    if (normalized) merged.add(normalized);
  }
  return merged;
}

export function getConfiguredIntegrationKeys(env = process.env) {
  const raw =
    env.INTEGRATION_API_KEYS ||
    env.HISAB_INTEGRATION_API_KEY ||
    env.INVOICE_API_KEY ||
    "";
  return String(raw)
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean);
}

export function isValidIntegrationApiKey(
  providedKey,
  configuredKeys = getConfiguredIntegrationKeys()
) {
  if (typeof providedKey !== "string" || !providedKey.trim()) return false;
  if (!Array.isArray(configuredKeys) || configuredKeys.length === 0) {
    return false;
  }

  const candidateDigest = createHash("sha256")
    .update(providedKey.trim())
    .digest();

  let matched = false;
  for (const key of configuredKeys) {
    const expectedDigest = createHash("sha256").update(key).digest();
    if (timingSafeEqual(candidateDigest, expectedDigest)) {
      matched = true;
    }
  }
  return matched;
}

export function getAllowedIntegrationOrigins(env = process.env) {
  const explicit =
    env.INTEGRATION_ALLOWED_ORIGINS ||
    env.HISAB_APP_URL ||
    env.CORS_ALLOWED_ORIGINS ||
    "";
  return getAllowedOrigins(env.NODE_ENV, explicit);
}

export function validateExternalIntegrationUrl(
  rawUrl,
  allowedOrigins,
  { allowEmpty = false, nodeEnv = process.env.NODE_ENV, vercel = process.env.VERCEL } = {}
) {
  if (!rawUrl || !String(rawUrl).trim()) {
    return allowEmpty ? { ok: true, url: "" } : { ok: false, error: "URL is required." };
  }

  let parsed;
  try {
    parsed = new URL(String(rawUrl).trim());
  } catch {
    return { ok: false, error: "Invalid URL format." };
  }

  const isProd = nodeEnv === "production" || Boolean(vercel);
  const protocol = parsed.protocol.toLowerCase();
  if (protocol !== "https:" && (isProd || protocol !== "http:")) {
    return {
      ok: false,
      error: isProd
        ? "External URLs must use HTTPS in production."
        : "External URLs must use HTTP or HTTPS.",
    };
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, "");
  if (
    isProd &&
    (hostname === "::1" || PRIVATE_IPV4_OR_LOOPBACK.test(hostname))
  ) {
    return { ok: false, error: "Private or loopback hosts are not allowed." };
  }

  if (!allowedOrigins || allowedOrigins.size === 0 || !isOriginAllowed(parsed.origin, allowedOrigins)) {
    return { ok: false, error: "URL origin is not in INTEGRATION_ALLOWED_ORIGINS." };
  }

  return { ok: true, url: parsed.toString() };
}

export function signWebhookPayload(secret, timestamp, bodyString) {
  return createHmac("sha256", String(secret || ""))
    .update(`${timestamp}.${bodyString}`)
    .digest("hex");
}
