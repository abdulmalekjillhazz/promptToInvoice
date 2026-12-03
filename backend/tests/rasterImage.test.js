import assert from "node:assert/strict";
import test from "node:test";
import {
  detectRasterFormat,
  encodeRasterDataUrl,
  getRasterFormatFromMetadata,
  validateRasterImage,
} from "../utils/rasterImage.js";

test("accepts supported raster images only when metadata and content match", () => {
  const pngBuffer = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
  ]);
  const file = {
    mimetype: "image/png",
    originalname: "brand.png",
    buffer: pngBuffer,
  };

  assert.equal(detectRasterFormat(pngBuffer).mimeType, "image/png");
  assert.equal(validateRasterImage(file).extension, ".png");
  assert.equal(
    encodeRasterDataUrl(file),
    `data:image/png;base64,${pngBuffer.toString("base64")}`
  );
  assert.equal(
    validateRasterImage({ ...file, originalname: "brand.svg" }),
    null
  );
  assert.equal(
    validateRasterImage({
      ...file,
      buffer: Buffer.from("<svg><script>alert(1)</script></svg>"),
    }),
    null
  );
  assert.equal(
    encodeRasterDataUrl({
      ...file,
      buffer: Buffer.from("<svg><script>alert(1)</script></svg>"),
    }),
    null
  );
});

test("rejects unsupported MIME types and extensions", () => {
  assert.equal(getRasterFormatFromMetadata("image/svg+xml", "logo.svg"), null);
  assert.equal(getRasterFormatFromMetadata("image/png", "logo.jpg"), null);
});
