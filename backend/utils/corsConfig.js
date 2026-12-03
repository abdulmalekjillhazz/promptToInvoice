export function normalizeOrigin(origin) {
  return String(origin || "")
    .trim()
    .replace(/\/+$/, "");
}

export function getAllowedOrigins(
  nodeEnvironment = process.env.NODE_ENV,
  configuredOrigins = process.env.CORS_ALLOWED_ORIGINS || ""
) {
  const isProduction = nodeEnvironment === "production";
  const developmentOrigins = isProduction
    ? []
    : ["http://localhost:5173", "http://127.0.0.1:5173"];
  const extraOrigin =
    configuredOrigins === (process.env.CORS_ALLOWED_ORIGINS || "")
      ? process.env.FRONTEND_URL || ""
      : "";
  const explicitOrigins = `${configuredOrigins},${extraOrigin}`
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
  return new Set([...developmentOrigins, ...explicitOrigins]);
}

export function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (allowedOrigins.has(normalized)) return true;

  for (const entry of allowedOrigins) {
    if (!entry.includes("*")) continue;
    const match = entry.match(/^(https?:\/\/)\*\.(.+)$/i);
    if (!match) continue;
    const [, scheme, suffix] = match;
    if (
      normalized.toLowerCase().startsWith(scheme.toLowerCase()) &&
      normalized.toLowerCase().endsWith(`.${suffix.toLowerCase()}`)
    ) {
      return true;
    }
  }
  return false;
}
