import assert from "node:assert/strict";
import test from "node:test";
import { getAllowedOrigins, isOriginAllowed } from "../utils/corsConfig.js";

test("production CORS uses only explicitly configured origins", () => {
  const origins = getAllowedOrigins(
    "production",
    "https://app.example.com/, https://admin.example.com "
  );

  assert.deepEqual([...origins], [
    "https://app.example.com",
    "https://admin.example.com",
  ]);
  assert.equal(origins.has("http://localhost:5173"), false);
  assert.equal(isOriginAllowed("https://app.example.com", origins), true);
  assert.equal(isOriginAllowed("https://app.example.com/", origins), true);
  assert.equal(isOriginAllowed("https://other.example.com", origins), false);
});

test("wildcard subdomain patterns match only valid subdomains", () => {
  const origins = getAllowedOrigins("production", "https://*.vercel.app");

  assert.equal(isOriginAllowed("https://prompt-invoice.vercel.app", origins), true);
  assert.equal(isOriginAllowed("https://evil-vercel.app", origins), false);
  assert.equal(isOriginAllowed("http://prompt-invoice.vercel.app", origins), false);
});

test("development CORS retains the local frontend origins", () => {
  const origins = getAllowedOrigins("development", "");

  assert.equal(origins.has("http://localhost:5173"), true);
  assert.equal(origins.has("http://127.0.0.1:5173"), true);
});
