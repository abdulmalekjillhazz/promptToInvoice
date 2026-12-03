import path from "node:path";

const RASTER_FORMATS = [
  {
    mimeType: "image/png",
    extensions: [".png"],
    extension: ".png",
    matches: (buffer) =>
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      ),
  },
  {
    mimeType: "image/jpeg",
    extensions: [".jpg", ".jpeg"],
    extension: ".jpg",
    matches: (buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  {
    mimeType: "image/gif",
    extensions: [".gif"],
    extension: ".gif",
    matches: (buffer) =>
      buffer.length >= 6 &&
      ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6)),
  },
  {
    mimeType: "image/webp",
    extensions: [".webp"],
    extension: ".webp",
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP",
  },
];

export function getRasterFormatFromMetadata(mimeType, originalName) {
  const extension = path.extname(String(originalName || "")).toLowerCase();
  return (
    RASTER_FORMATS.find(
      (format) =>
        format.mimeType === mimeType && format.extensions.includes(extension)
    ) || null
  );
}

export function detectRasterFormat(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  return RASTER_FORMATS.find((format) => format.matches(buffer)) || null;
}

export function validateRasterImage(file) {
  const declared = getRasterFormatFromMetadata(
    file?.mimetype,
    file?.originalname
  );
  const detected = detectRasterFormat(file?.buffer);
  return declared && declared === detected ? detected : null;
}

export function encodeRasterDataUrl(file) {
  const format = validateRasterImage(file);
  if (!format) return null;
  return `data:${format.mimeType};base64,${file.buffer.toString("base64")}`;
}
