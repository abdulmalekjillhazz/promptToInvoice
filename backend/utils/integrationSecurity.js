import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getAllowedOrigins, isOriginAllowed } from "./corsConfig.js";

const PRIVATE_IPV4_OR_LOOPBACK =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/i;

export function sha256Hex(value) {
  return createHash("sha256").update(String(value || "")).digest("hex");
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
