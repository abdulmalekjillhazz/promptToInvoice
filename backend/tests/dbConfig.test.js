import assert from "node:assert/strict";
import test from "node:test";
import { getMongoUri } from "../config/db.js";

test("getMongoUri returns configured MONGODB_URI when provided", () => {
  assert.equal(
    getMongoUri({
      NODE_ENV: "production",
      MONGODB_URI: "  mongodb+srv://user:pass@cluster.example.com/db  ",
    }),
    "mongodb+srv://user:pass@cluster.example.com/db"
  );
});

test("getMongoUri falls back to local MongoDB only outside production/Vercel", () => {
  assert.equal(
    getMongoUri({ NODE_ENV: "development" }),
    "mongodb://127.0.0.1:27017/PromptToInvoice"
  );
  assert.throws(
    () => getMongoUri({ NODE_ENV: "production" }),
    /MONGODB_URI must be configured/
  );
  assert.throws(
    () => getMongoUri({ VERCEL: "1" }),
    /MONGODB_URI must be configured/
  );
});
