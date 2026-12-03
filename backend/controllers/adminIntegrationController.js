import mongoose from "mongoose";
import IntegrationClient from "../models/integrationClientModel.js";
import {
  decryptIntegrationSecret,
  encryptIntegrationSecret,
  generateIntegrationApiKey,
  generateIntegrationWebhookSecret,
  parseAllowedOriginsInput,
  sha256Hex,
} from "../utils/integrationSecurity.js";

function normalizeSlug(rawSlug, fallbackName = "") {
  const base = String(rawSlug || fallbackName || "app")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (base || "app").slice(0, 60);
}

function serializeClient(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    keyPrefix: doc.keyPrefix,
    allowedOrigins: Array.isArray(doc.allowedOrigins) ? doc.allowedOrigins : [],
    active: Boolean(doc.active),
    notes: doc.notes || "",
    usageCount: Number(doc.usageCount || 0),
    lastUsedAt: doc.lastUsedAt || null,
    revokedAt: doc.revokedAt || null,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  };
}

export async function listAdminIntegrations(req, res) {
  try {
    const clients = await IntegrationClient.find()
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        items: clients.map(serializeClient),
      },
    });
  } catch (err) {
    console.error("listAdminIntegrations error:", err);
    return res.status(500).json({
      success: false,
      message: "Unable to load integration API keys.",
    });
  }
}

export async function createAdminIntegration(req, res) {
  try {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Application name is required.",
      });
    }

    const originCheck = parseAllowedOriginsInput(body.allowedOrigins);
    if (!originCheck.ok) {
      return res.status(400).json({
        success: false,
        message: originCheck.error,
      });
    }
    if (originCheck.origins.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one allowed origin URL (e.g. https://hisab-rakhbo-nirapod.vercel.app) is required.",
      });
    }

    const slug = normalizeSlug(body.slug, name);
    const notes = String(body.notes || "").trim().slice(0, 500);
    const apiKey = generateIntegrationApiKey();
    const webhookSecret = generateIntegrationWebhookSecret();

    const created = await IntegrationClient.create({
      name: name.slice(0, 100),
      slug,
      keyPrefix: apiKey.slice(0, 16),
      keyHash: sha256Hex(apiKey),
      webhookSecretEncrypted: encryptIntegrationSecret(webhookSecret),
      allowedOrigins: originCheck.origins,
      active: true,
      notes,
      createdBy: req.userId || null,
    });

    return res.status(201).json({
      success: true,
      data: {
        client: serializeClient(created),
        credentials: {
          apiKey,
          webhookSecret,
        },
      },
    });
  } catch (err) {
    console.error("createAdminIntegration error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create integration API key.",
    });
  }
}

export async function updateAdminIntegration(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id || ""))) {
      return res.status(400).json({
        success: false,
        message: "Invalid integration ID.",
      });
    }

    const existing = await IntegrationClient.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Integration client not found.",
      });
    }

    const body = req.body || {};

    if (body.name !== undefined) {
      const name = String(body.name || "").trim();
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Application name cannot be empty.",
        });
      }
      existing.name = name.slice(0, 100);
    }

    if (body.slug !== undefined) {
      existing.slug = normalizeSlug(body.slug, existing.name);
    }

    if (body.notes !== undefined) {
      existing.notes = String(body.notes || "").trim().slice(0, 500);
    }

    if (body.allowedOrigins !== undefined) {
      const originCheck = parseAllowedOriginsInput(body.allowedOrigins);
      if (!originCheck.ok) {
        return res.status(400).json({
          success: false,
          message: originCheck.error,
        });
      }
      if (originCheck.origins.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one allowed origin URL is required.",
        });
      }
      existing.allowedOrigins = originCheck.origins;
    }

    if (typeof body.active === "boolean") {
      existing.active = body.active;
      existing.revokedAt = body.active ? null : new Date();
    }

    const credentials = {};
    if (body.rotateApiKey) {
      const nextKey = generateIntegrationApiKey();
      existing.keyPrefix = nextKey.slice(0, 16);
      existing.keyHash = sha256Hex(nextKey);
      credentials.apiKey = nextKey;
    }

    if (body.rotateWebhookSecret) {
      const nextWebhookSecret = generateIntegrationWebhookSecret();
      existing.webhookSecretEncrypted = encryptIntegrationSecret(nextWebhookSecret);
      credentials.webhookSecret = nextWebhookSecret;
    }

    await existing.save();

    return res.status(200).json({
      success: true,
      data: {
        client: serializeClient(existing),
        ...(Object.keys(credentials).length > 0 ? { credentials } : {}),
      },
    });
  } catch (err) {
    console.error("updateAdminIntegration error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update integration client.",
    });
  }
}

export async function revealAdminIntegrationWebhookSecret(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id || ""))) {
      return res.status(400).json({
        success: false,
        message: "Invalid integration ID.",
      });
    }

    const existing = await IntegrationClient.findById(id)
      .select("webhookSecretEncrypted")
      .lean();
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Integration client not found.",
      });
    }

    const webhookSecret = decryptIntegrationSecret(existing.webhookSecretEncrypted);
    if (!webhookSecret) {
      return res.status(422).json({
        success: false,
        message: "Webhook secret could not be decrypted. Rotate it to generate a new one.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { webhookSecret },
    });
  } catch (err) {
    console.error("revealAdminIntegrationWebhookSecret error:", err);
    return res.status(500).json({
      success: false,
      message: "Unable to reveal webhook secret.",
    });
  }
}

export async function deleteAdminIntegration(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id || ""))) {
      return res.status(400).json({
        success: false,
        message: "Invalid integration ID.",
      });
    }

    const deleted = await IntegrationClient.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Integration client not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { deleted: true },
    });
  } catch (err) {
    console.error("deleteAdminIntegration error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete integration client.",
    });
  }
}
