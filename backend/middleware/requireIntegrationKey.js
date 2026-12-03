import {
  getConfiguredIntegrationKeys,
  isValidIntegrationApiKey,
} from "../utils/integrationSecurity.js";

function extractIntegrationKey(req) {
  const headerKey = req.headers["x-api-key"];
  if (typeof headerKey === "string" && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("ApiKey ")) {
    return authHeader.slice(7).trim();
  }
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return "";
}

export function requireIntegrationKey(req, res, next) {
  const configuredKeys = getConfiguredIntegrationKeys();
  if (configuredKeys.length === 0) {
    return res.status(503).json({
      success: false,
      message: "Integration API keys are not configured on this server.",
    });
  }

  const providedKey = extractIntegrationKey(req);
  if (!isValidIntegrationApiKey(providedKey, configuredKeys)) {
    return res.status(401).json({
      success: false,
      message: "Invalid or missing integration API key.",
    });
  }

  return next();
}
