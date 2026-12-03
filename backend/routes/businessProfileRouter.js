import express from 'express';
import multer from 'multer';
import { randomBytes } from 'node:crypto';
import { writeFile, rm } from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'node:url';

import { requireAuth } from '../middleware/requireAuth.js';
import { createBusinessProfile, getMyBusinessProfile, updateBusinessProfile } from '../controllers/businessProfileController.js';
import { getRasterFormatFromMetadata, validateRasterImage } from '../utils/rasterImage.js';

const businessProfileRouter = express.Router();

businessProfileRouter.use(requireAuth);

const uploadsDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "uploads"
);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, callback) => {
    if (!getRasterFormatFromMetadata(file.mimetype, file.originalname)) {
      return callback(
        new Error("Upload a PNG, JPEG, GIF, or WebP image.")
      );
    }
    return callback(null, true);
  },
});
const profileImageFields = [
  {name: "logoName", maxCount:1},
  {name: "logo", maxCount:1},
  {name: "logoUrl", maxCount:1},
  {name: "stampName", maxCount:1},
  {name: "stamp", maxCount:1},
  {name: "stampUrl", maxCount:1},
  {name: "signatureNameMeta", maxCount:1},
  {name: "signature", maxCount:1},
  {name: "signatureUrl", maxCount:1},
];

function uploadErrorMessage(error) {
  if (error.code === "LIMIT_FILE_SIZE") {
    return "Each image must be 5 MB or smaller.";
  }
  if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
    return "Upload no more than one file for each logo, stamp, or signature.";
  }
  return error.message || "Invalid image upload.";
}

async function validateAndStoreImages(req, res, next) {
  const files = Object.values(req.files || {}).flat();
  const formats = files.map(validateRasterImage);
  if (formats.some((format) => !format)) {
    return res.status(400).json({
      success: false,
      message: "The uploaded file content is not a supported raster image.",
    });
  }

  const storedPaths = [];
  try {
    for (let index = 0; index < files.length; index += 1) {
      const format = formats[index];
      const filename = `business-${randomBytes(16).toString("hex")}${format.extension}`;
      const filePath = path.join(uploadsDirectory, filename);
      await writeFile(filePath, files[index].buffer, { flag: "wx" });
      files[index].filename = filename;
      storedPaths.push(filePath);
    }
    return next();
  } catch (error) {
    for (const filePath of storedPaths) {
      try {
        await rm(filePath, { force: true });
      } catch (cleanupError) {
        console.error("Failed to clean up rejected profile image:", cleanupError);
      }
    }
    return next(error);
  }
}

function parseProfileUpload(req, res, next) {
  upload.fields(profileImageFields)(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: uploadErrorMessage(error),
      });
    }
    return validateAndStoreImages(req, res, next);
  });
}

// create
businessProfileRouter.post(
    "/",
    parseProfileUpload,
    createBusinessProfile
);

// to update
businessProfileRouter.put(
    "/:id",
    parseProfileUpload,
    updateBusinessProfile
);

businessProfileRouter.get("/me", getMyBusinessProfile);

export default businessProfileRouter;