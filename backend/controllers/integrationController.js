import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/userModel.js";
import Invoice from "../models/invoiceModel.js";
import IntegrationClient from "../models/integrationClientModel.js";
import IntegrationHandoff from "../models/integrationHandoffModel.js";
import { JWT_SECRET } from "../middleware/requireAuth.js";
import { publicUser, signToken } from "../utils/authToken.js";
import {
  decryptIntegrationSecret,
  getAllowedIntegrationOrigins,
  getConfiguredIntegrationKeys,
  mergeAllowedOrigins,
  sha256Hex,
  signWebhookPayload,
  validateExternalIntegrationUrl,
} from "../utils/integrationSecurity.js";

const EXCHANGE_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function resolveFrontendBaseUrl(env = process.env) {
  const explicit = (env.FRONTEND_URL || env.PUBLIC_FRONTEND_URL || "").trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const corsList = String(env.CORS_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin && !origin.includes("*"));
  if (corsList.length > 0) return corsList[0];

  return "http://localhost:5173";
}

function serializeIntegrationInvoice(invoice) {
  return {
    id: invoice._id.toString(),
    invoiceNumber: invoice.invoiceNumber,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    currency: invoice.currency,
    status: invoice.status,
    subtotal: invoice.subtotal,
    taxPercent: invoice.taxPercent,
    tax: invoice.tax,
    total: invoice.total,
    client: invoice.client,
    items: invoice.items,
    externalSource: invoice.externalSource || "",
    externalRef: invoice.externalRef || "",
    updatedAt: invoice.updatedAt,
    createdAt: invoice.createdAt,
  };
}

// POST /api/integrations/handoff (API-key protected)
export async function createIntegrationHandoff(req, res) {
  try {
    const body = req.body || {};
    const rawEmail = String(body.user?.email || body.email || "")
      .trim()
      .toLowerCase();
    const rawName = String(body.user?.name || body.name || "").trim();

    if (!rawEmail || !rawEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "A valid user email is required.",
      });
    }

    const allowedOrigins = mergeAllowedOrigins(
      getAllowedIntegrationOrigins(),
      req.integrationClient?.allowedOrigins || []
    );
    const returnCheck = validateExternalIntegrationUrl(
      body.returnUrl,
      allowedOrigins,
      { allowEmpty: false }
    );
    if (!returnCheck.ok) {
      return res.status(400).json({
        success: false,
        message: `Invalid returnUrl: ${returnCheck.error}`,
      });
    }

    const webhookCheck = validateExternalIntegrationUrl(
      body.webhookUrl,
      allowedOrigins,
      { allowEmpty: true }
    );
    if (!webhookCheck.ok) {
      return res.status(400).json({
        success: false,
        message: `Invalid webhookUrl: ${webhookCheck.error}`,
      });
    }

    let user = await User.findOne({ email: rawEmail });
    if (!user) {
      const displayName = rawName || rawEmail.split("@")[0] || "User";
      const randomPassword = crypto.randomBytes(32).toString("hex");
      user = await User.create({
        name: displayName,
        email: rawEmail,
        passwordHash: await bcrypt.hash(randomPassword, 10),
      });
    }

    const rawCode = crypto.randomBytes(32).toString("hex");
    const now = Date.now();
    const exchangeExpiresAt = new Date(now + EXCHANGE_TTL_MS);
    const expiresAt = new Date(now + SESSION_TTL_MS);

    const handoff = await IntegrationHandoff.create({
      codeHash: sha256Hex(rawCode),
      userId: user._id,
      source:
        String(body.source || req.integrationClient?.slug || "hisab").trim() ||
        "hisab",
      integrationClientId: req.integrationClient?._id || null,
      externalRef: String(body.externalRef || "").trim(),
      draft:
        body.draft && typeof body.draft === "object" && !Array.isArray(body.draft)
          ? body.draft
          : null,
      returnUrl: returnCheck.url,
      webhookUrl: webhookCheck.url,
      usedAt: null,
      exchangeExpiresAt,
      expiresAt,
    });

    const frontendBase = resolveFrontendBaseUrl();
    const redirectUrl = `${frontendBase}/sso?code=${encodeURIComponent(rawCode)}`;

    return res.status(201).json({
      success: true,
      code: rawCode,
      handoffId: handoff._id.toString(),
      redirectUrl,
      expiresAt: exchangeExpiresAt.toISOString(),
    });
  } catch (err) {
    console.error("createIntegrationHandoff error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create integration handoff.",
    });
  }
}

// POST /api/integrations/exchange (one-time browser code exchange)
export async function exchangeIntegrationHandoff(req, res) {
  try {
    const code = String(req.body?.code || "").trim();
    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Handoff code is required.",
      });
    }

    const now = new Date();
    const handoff = await IntegrationHandoff.findOneAndUpdate(
      {
        codeHash: sha256Hex(code),
        usedAt: null,
        exchangeExpiresAt: { $gt: now },
      },
      { $set: { usedAt: now } },
      { new: true }
    );

    if (!handoff) {
      return res.status(401).json({
        success: false,
        message: "Invalid, expired, or already used handoff code.",
      });
    }

    const user = await User.findById(handoff.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Integrated user account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      token: signToken(user, JWT_SECRET),
      user: publicUser(user),
      handoffId: handoff._id.toString(),
      source: handoff.source,
      externalRef: handoff.externalRef,
      draft: handoff.draft,
      returnUrl: handoff.returnUrl,
      hasWebhook: Boolean(handoff.webhookUrl),
    });
  } catch (err) {
    console.error("exchangeIntegrationHandoff error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to exchange integration code.",
    });
  }
}

// GET /api/integrations/invoices/:id (API-key protected server lookup)
export async function getIntegrationInvoice(req, res) {
  try {
    const { id } = req.params;
    const isObjectId = typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);
    const invoice = isObjectId
      ? await Invoice.findById(id).lean()
      : await Invoice.findOne({ invoiceNumber: id }).lean();

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeIntegrationInvoice(invoice),
    });
  } catch (err) {
    console.error("getIntegrationInvoice error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch invoice.",
    });
  }
}

export async function deliverIntegrationWebhook({ handoffId, userId, invoice }) {
  if (!handoffId || !mongoose.Types.ObjectId.isValid(String(handoffId))) {
    return null;
  }

  try {
    const handoff = await IntegrationHandoff.findOne({
      _id: handoffId,
      userId,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!handoff || !handoff.webhookUrl) {
      return { attempted: false };
    }

    let client = null;
    if (handoff.integrationClientId) {
      client = await IntegrationClient.findById(
        handoff.integrationClientId
      ).lean();
      if (!client || !client.active) {
        return { attempted: false, error: "Integration client is inactive." };
      }
    }

    const allowedOrigins = mergeAllowedOrigins(
      getAllowedIntegrationOrigins(),
      client?.allowedOrigins || []
    );
    const webhookCheck = validateExternalIntegrationUrl(
      handoff.webhookUrl,
      allowedOrigins,
      { allowEmpty: false }
    );
    if (!webhookCheck.ok) {
      return {
        attempted: false,
        error: webhookCheck.error,
      };
    }

    const payload = {
      event: "invoice.saved",
      source: handoff.source || "hisab",
      externalRef: handoff.externalRef || invoice.externalRef || "",
      invoice: serializeIntegrationInvoice(invoice),
    };
    const bodyString = JSON.stringify(payload);
    const timestamp = String(Math.floor(Date.now() / 1000));
    const clientWebhookSecret = client?.webhookSecretEncrypted
      ? decryptIntegrationSecret(client.webhookSecretEncrypted)
      : "";
    const signingSecret =
      clientWebhookSecret ||
      process.env.INTEGRATION_WEBHOOK_SECRET?.trim() ||
      getConfiguredIntegrationKeys()[0] ||
      "";
    const signature = signingSecret
      ? `sha256=${signWebhookPayload(signingSecret, timestamp, bodyString)}`
      : "";

    const headers = {
      "Content-Type": "application/json",
      "X-Integration-Event": "invoice.saved",
      "X-PromptToInvoice-Timestamp": timestamp,
    };
    if (signature) {
      headers["X-PromptToInvoice-Signature"] = signature;
    }

    const response = await fetch(webhookCheck.url, {
      method: "POST",
      headers,
      body: bodyString,
      signal: AbortSignal.timeout(5000),
    });

    return {
      attempted: true,
      delivered: response.ok,
      status: response.status,
    };
  } catch (err) {
    console.error("deliverIntegrationWebhook error:", err?.message || err);
    return {
      attempted: true,
      delivered: false,
      error: err?.message || "Webhook request failed.",
    };
  }
}
