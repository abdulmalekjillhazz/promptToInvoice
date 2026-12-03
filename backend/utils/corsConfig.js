export function getAllowedOrigins(
  nodeEnvironment = process.env.NODE_ENV,
  configuredOrigins = process.env.CORS_ALLOWED_ORIGINS || ""
) {
  const developmentOrigins =
    nodeEnvironment === "production"
      ? []
      : ["http://localhost:5173", "http://127.0.0.1:5173"];
  const explicitOrigins = configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return new Set([...developmentOrigins, ...explicitOrigins]);
}
