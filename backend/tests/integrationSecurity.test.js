import assert from "node:assert/strict";
import test from "node:test";
import { normalizeTokenTtl } from "../utils/authToken.js";
import {
  getAllowedIntegrationOrigins,
  getConfiguredIntegrationKeys,
  isValidIntegrationApiKey,
  signWebhookPayload,
  validateExternalIntegrationUrl,
} from "../utils/integrationSecurity.js";

test("isValidIntegrationApiKey matches configured keys safely", () => {
  const keys = getConfiguredIntegrationKeys({
    INTEGRATION_API_KEYS: "key-one, key-two ",
  });
  assert.deepEqual(keys, ["key-one", "key-two"]);
  assert.equal(isValidIntegrationApiKey("key-one", keys), true);
  assert.equal(isValidIntegrationApiKey("key-two", keys), true);
  assert.equal(isValidIntegrationApiKey("wrong-key", keys), false);
  assert.equal(isValidIntegrationApiKey("", keys), false);
  assert.equal(isValidIntegrationApiKey("key-one", []), false);
});

test("validateExternalIntegrationUrl enforces HTTPS, allowed origins, and blocks SSRF targets", () => {
  const allowed = getAllowedIntegrationOrigins({
    NODE_ENV: "production",
    INTEGRATION_ALLOWED_ORIGINS: "https://hisab-rakhbo-nirapod.vercel.app/",
  });

  const valid = validateExternalIntegrationUrl(
    "https://hisab-rakhbo-nirapod.vercel.app/sales?tab=invoices",
    allowed,
    { nodeEnv: "production", vercel: "1" }
  );
  assert.equal(valid.ok, true);

  assert.equal(
    validateExternalIntegrationUrl(
      "http://hisab-rakhbo-nirapod.vercel.app/sales",
      allowed,
      { nodeEnv: "production" }
    ).ok,
    false
  );
  assert.equal(
    validateExternalIntegrationUrl("https://evil.example.com/phish", allowed, {
      nodeEnv: "production",
    }).ok,
    false
  );
  assert.equal(
    validateExternalIntegrationUrl("http://127.0.0.1:3000/hook", allowed, {
      nodeEnv: "production",
    }).ok,
    false
  );
});

test("signWebhookPayload produces consistent HMAC-SHA256 hex digest", () => {
  const sig1 = signWebhookPayload("secret", "1700000000", '{"ok":true}');
  const sig2 = signWebhookPayload("secret", "1700000000", '{"ok":true}');
  const sig3 = signWebhookPayload("other", "1700000000", '{"ok":true}');
  assert.equal(sig1.length, 64);
  assert.equal(sig1, sig2);
  assert.notEqual(sig1, sig3);
});

test("normalizeTokenTtl trims quotes and whitespace", () => {
  assert.equal(normalizeTokenTtl(' "7d" '), "7d");
  assert.equal(normalizeTokenTtl(""), "7d");
  assert.equal(normalizeTokenTtl("12h"), "12h");
});
