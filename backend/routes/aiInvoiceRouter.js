import express from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import "../config/env.js";
import path from "node:path";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  getRasterFormatFromMetadata,
  validateRasterImage,
} from "../utils/rasterImage.js";
import {
  buildInvoicePrompt,
  extractJsonObject,
  normalizeAiInvoiceData,
} from "../utils/aiInvoiceData.js";

const aiInvoiceRouter = express.Router();
const MAX_UPLOAD_FILES = 1;
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;
const MAX_TOTAL_UPLOAD_SIZE = 12 * 1024 * 1024;
const MAX_TEXT_UPLOAD_SIZE = 1024 * 1024;
const UPLOAD_FIELDS = [
  { field: "referenceFile", category: "Invoice source" },
];
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const invoiceUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_SIZE,
    files: MAX_UPLOAD_FILES,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const isImage =
      ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype) &&
      Boolean(getRasterFormatFromMetadata(file.mimetype, file.originalname));
    const isPdf = extension === ".pdf" && file.mimetype === "application/pdf";
    const isText =
      extension === ".txt" &&
      ["text/plain", "application/octet-stream"].includes(file.mimetype);
    const isCsv =
      extension === ".csv" &&
      [
        "text/csv",
        "text/plain",
        "application/vnd.ms-excel",
        "application/octet-stream",
      ].includes(file.mimetype);

    if (!isImage && !isPdf && !isText && !isCsv) {
      return callback(
        new Error("Upload PDF, JPG, PNG, WebP, TXT, or CSV files only.")
      );
    }

    return callback(null, true);
  },
});

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// Use only valid/current model names you want to try
const MODEL_CANDIDATES = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
];

function extractTextFromResponse(response) {
  if (!response) return null;

  if (typeof response.text === "string" && response.text.trim()) {
    return response.text.trim();
  }

  if (Array.isArray(response.candidates)) {
    for (const candidate of response.candidates) {
      const parts = candidate?.content?.parts;
      if (Array.isArray(parts)) {
        const joined = parts
          .map((p) => (typeof p?.text === "string" ? p.text : ""))
          .filter(Boolean)
          .join("\n")
          .trim();

        if (joined) return joined;
      }
    }
  }

  try {
    return JSON.stringify(response);
  } catch {
    return String(response);
  }
}

function classifyGeminiError(err) {
  const raw =
    err?.message ||
    err?.error?.message ||
    err?.response?.data?.error?.message ||
    JSON.stringify(err);

  const text = String(raw);

  if (
    text.includes("reported as leaked") ||
    text.includes("PERMISSION_DENIED")
  ) {
    return {
      type: "LEAKED_KEY",
      message:
        "Your Gemini API key was reported as leaked or is blocked. Create a new API key and replace the old one in .env.",
    };
  }

  if (
    text.includes("RESOURCE_EXHAUSTED") ||
    text.includes("quota") ||
    text.includes("429")
  ) {
    return {
      type: "QUOTA_EXCEEDED",
      message:
        "Gemini quota exceeded for this project/key. Check Google AI Studio quota and billing.",
    };
  }

  if (
    text.includes("NOT_FOUND") ||
    text.includes("not found for API version") ||
    text.includes("is not found")
  ) {
    return {
      type: "MODEL_NOT_FOUND",
      message: "The configured Gemini model name is invalid or unavailable.",
    };
  }

  if (text.includes("API key not valid") || text.includes("invalid API key")) {
    return {
      type: "INVALID_KEY",
      message: "Gemini API key is invalid.",
    };
  }

  return {
    type: "UNKNOWN",
    message: text,
  };
}

async function tryGenerateWithModel(ai, modelName, parts) {
  const response = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts }],
  });

  const text = extractTextFromResponse(response);

  if (!text || !text.trim()) {
    throw new Error(`Empty text returned from model ${modelName}`);
  }

  return { text: text.trim(), modelName };
}

function parseInvoiceUploads(req, res, next) {
  invoiceUpload.fields(
    UPLOAD_FIELDS.map(({ field }) => ({ name: field, maxCount: 1 }))
  )(req, res, (error) => {
    if (error) {
      const status =
        error.code === "LIMIT_FILE_SIZE" ||
        error.code === "LIMIT_FILE_COUNT" ||
        error.code === "LIMIT_UNEXPECTED_FILE"
        ? 413
        : 400;
      return res.status(status).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Each uploaded file must be 5 MB or smaller."
            : error.code === "LIMIT_FILE_COUNT" ||
                error.code === "LIMIT_UNEXPECTED_FILE"
    ? "Choose one source file."
              : error.message || "Invalid file upload.",
      });
    }
    return next();
  });
}

function getValidatedAttachments(uploadsByField) {
  const files = UPLOAD_FIELDS.flatMap(({ field, category }) =>
    (uploadsByField[field] || []).map((file) => ({ file, category }))
  );
  const totalSize = files.reduce((total, item) => total + item.file.size, 0);
  if (totalSize > MAX_TOTAL_UPLOAD_SIZE) {
    return {
      error: "The total size of uploaded files must be 12 MB or smaller.",
    };
  }

  const textAttachments = [];
  const inlineParts = [];
  const uploadedFileNames = [];

  for (const { file, category } of files) {
    const extension = path.extname(file.originalname).toLowerCase();
    const displayName = file.originalname
      .split(/[\\/]/)
      .pop()
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .slice(0, 100);
    uploadedFileNames.push({
      category,
      name: displayName,
      type: file.mimetype,
    });

    if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      const format = validateRasterImage(file);
      if (!format || !ALLOWED_IMAGE_MIME_TYPES.has(format.mimeType)) {
        return { error: "An uploaded image has invalid file contents." };
      }
      inlineParts.push({
        text: `This attachment is for ${category}: ${displayName}.`,
      });
      inlineParts.push({
        inlineData: {
          mimeType: format.mimeType,
          data: file.buffer.toString("base64"),
        },
      });
      continue;
    }

    if (extension === ".pdf") {
      if (file.buffer.toString("ascii", 0, 5) !== "%PDF-") {
        return { error: "An uploaded PDF has invalid file contents." };
      }
      inlineParts.push({
        text: `This attachment is for ${category}: ${displayName}.`,
      });
      inlineParts.push({
        inlineData: {
          mimeType: "application/pdf",
          data: file.buffer.toString("base64"),
        },
      });
      continue;
    }

    if (extension === ".txt" || extension === ".csv") {
      if (file.size > MAX_TEXT_UPLOAD_SIZE) {
        return { error: "Each TXT or CSV file must be 1 MB or smaller." };
      }
      let content;
      try {
        content = new TextDecoder("utf-8", { fatal: true }).decode(file.buffer);
      } catch {
        return { error: "TXT and CSV files must use UTF-8 text encoding." };
      }
      if (!content.trim()) {
        return { error: "TXT and CSV files cannot be empty." };
      }
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(content)) {
        return { error: "TXT and CSV files must contain plain text." };
      }
      textAttachments.push({ category, name: displayName, content });
    }
  }

  return { textAttachments, inlineParts, uploadedFileNames };
}

aiInvoiceRouter.post(
  "/generate",
  requireAuth,
  parseInvoiceUploads,
  async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        success: false,
        message: "Server configuration failed: no Gemini API key found.",
      });
    }

    const { prompt } = req.body || {};
    const files = req.files || {};
    const hasUploadedFiles = UPLOAD_FIELDS.some(
      ({ field }) => files[field]?.length
    );

    if ((typeof prompt !== "string" || !prompt.trim()) && !hasUploadedFiles) {
      return res.status(400).json({
        success: false,
        message: "Add invoice details or upload at least one source file.",
      });
    }

    const attachments = getValidatedAttachments(files);
    if (attachments.error) {
      return res.status(400).json({
        success: false,
        message: attachments.error,
      });
    }

    const fullPrompt = buildInvoicePrompt(
      typeof prompt === "string" ? prompt.trim() : "",
      attachments.textAttachments,
      attachments.uploadedFileNames
    );
    const promptParts = [
      { text: fullPrompt },
      ...attachments.inlineParts,
    ];

    let lastError = null;
    let lastText = null;
    let usedModel = null;
    let fatalError = null;

    for (const modelName of MODEL_CANDIDATES) {
      try {
        const result = await tryGenerateWithModel(ai, modelName, promptParts);
        lastText = result.text;
        usedModel = result.modelName;
        break;
      } catch (err) {
        const classified = classifyGeminiError(err);

        console.warn(`Model ${modelName} failed:`, classified.message);

        lastError = err;

        // Stop immediately for key problems
        if (
          classified.type === "LEAKED_KEY" ||
          classified.type === "INVALID_KEY"
        ) {
          fatalError = classified;
          break;
        }

        // For quota/model issues, try next model
        continue;
      }
    }

    if (fatalError) {
      return res.status(502).json({
        success: false,
        message: fatalError.message,
        errorType: fatalError.type,
      });
    }

    if (!lastText) {
      const classified = classifyGeminiError(lastError);

      return res.status(502).json({
        success: false,
        message: "AI generation failed.",
        errorType: classified.type,
        detail: classified.message,
      });
    }

    const jsonText = extractJsonObject(lastText);

    if (!jsonText) {
      return res.status(502).json({
        success: false,
        message: "AI returned malformed response: no JSON object found.",
        model: usedModel,
        raw: lastText,
      });
    }

    let data;
    try {
      data = normalizeAiInvoiceData(JSON.parse(jsonText));
    } catch (parseErr) {
      console.error("Failed to parse JSON from AI response:", parseErr);

      return res.status(502).json({
        success: false,
        message: "AI returned invalid JSON.",
        model: usedModel,
        raw: lastText,
      });
    }

    return res.status(200).json({
      success: true,
      model: usedModel,
      data,
    });
  } catch (err) {
    console.error("AI invoice generation error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error during AI invoice generation.",
      detail: err?.message || String(err),
    });
  }
  }
);

export default aiInvoiceRouter;
