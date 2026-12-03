import IntegrationClient from "../models/integrationClientModel.js";
import {
  getConfiguredIntegrationKeys,
  isValidIntegrationApiKey,
  sha256Hex,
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

export async function requireIntegrationKey(req, res, next) {
  try {
    const providedKey = extractIntegrationKey(req);
    const configuredKeys = getConfiguredIntegrationKeys();

    if (providedKey) {
      if (isValidIntegrationApiKey(providedKey, configuredKeys)) {
        req.integrationClient = null;
        return next();
      }

      const client = await IntegrationClient.findOne({
        keyHash: sha256Hex(providedKey),
        active: true,
      }).lean();

      if (client) {
        req.integrationClient = client;
        IntegrationClient.updateOne(
          { _id: client._id },
          { $set: { lastUsedAt: new Date() }, $inc: { usageCount: 1 } }
        ).catch(() => {});
        return next();
      }
    }

    if (configuredKeys.length === 0) {
      const hasClients = await IntegrationClient.exists({});
      if (!hasClients) {
        return res.status(503).json({
          success: false,
          message: "Integration API keys are not configured on this server.",
        });
      }
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or missing integration API key.",
    });
  } catch (err) {
    console.error("requireIntegrationKey error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to verify integration API key.",
    });
  }
}
