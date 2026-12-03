import assert from "node:assert/strict";
import test from "node:test";
import { getAllowedOrigins } from "../utils/corsConfig.js";

test("production CORS uses only explicitly configured origins", () => {
  const origins = getAllowedOrigins(
    "production",
    "https://app.example.com, https://admin.example.com "
  );

  assert.deepEqual([...origins], [
    "https://app.example.com",
    "https://admin.example.com",
  ]);
  assert.equal(origins.has("http://localhost:5173"), false);
});

test("development CORS retains the local frontend origins", () => {
  const origins = getAllowedOrigins("development", "");

  assert.equal(origins.has("http://localhost:5173"), true);
  assert.equal(origins.has("http://127.0.0.1:5173"), true);
});
