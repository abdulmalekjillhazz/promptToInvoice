import assert from "node:assert/strict";
import test from "node:test";
import IntegrationClient from "../models/integrationClientModel.js";
import { requireIntegrationKey } from "../middleware/requireIntegrationKey.js";
import {
  createAdminIntegration,
  revealAdminIntegrationWebhookSecret,
} from "../controllers/adminIntegrationController.js";
import {
  decryptIntegrationSecret,
  encryptIntegrationSecret,
  mergeAllowedOrigins,
  parseAllowedOriginsInput,
  sha256Hex,
} from "../utils/integrationSecurity.js";

function makeResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("encryptIntegrationSecret and decryptIntegrationSecret round-trip and reject tampering", () => {
  const master = "super-secret-master-key";
  const cipher = encryptIntegrationSecret("whsec_abc123", master);
  assert.ok(cipher.startsWith("v1:"));
  assert.equal(decryptIntegrationSecret(cipher, master), "whsec_abc123");
  assert.equal(decryptIntegrationSecret(cipher, "wrong-master"), "");
  const flipped = `${cipher.slice(0, -1)}${cipher.endsWith("0") ? "1" : "0"}`;
  assert.equal(decryptIntegrationSecret(flipped, master), "");
  assert.equal(decryptIntegrationSecret(`${cipher}tamper`, master), "");
});

test("parseAllowedOriginsInput validates and normalizes origins", () => {
  const parsed = parseAllowedOriginsInput(
    "https://hisab-rakhbo-nirapod.vercel.app/sales, https://*.example.com"
  );
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.origins, [
    "https://hisab-rakhbo-nirapod.vercel.app",
    "https://*.example.com",
  ]);

  const invalid = parseAllowedOriginsInput("ftp://bad.example.com");
  assert.equal(invalid.ok, false);

  const merged = mergeAllowedOrigins(new Set(["https://a.test"]), [
    "https://b.test/",
  ]);
  assert.equal(merged.has("https://a.test"), true);
  assert.equal(merged.has("https://b.test"), true);
});

test("requireIntegrationKey authenticates DB-stored IntegrationClient without env keys", async () => {
  const origFindOne = IntegrationClient.findOne;
  const origExists = IntegrationClient.exists;
  const origUpdateOne = IntegrationClient.updateOne;
  const origKeys = process.env.INTEGRATION_API_KEYS;
  const origHisabKey = process.env.HISAB_INTEGRATION_API_KEY;
  const origInvoiceKey = process.env.INVOICE_API_KEY;

  delete process.env.INTEGRATION_API_KEYS;
  delete process.env.HISAB_INTEGRATION_API_KEY;
  delete process.env.INVOICE_API_KEY;

  const sampleKey = "pti_live_dbtestkey123";
  const fakeClient = {
    _id: "507f1f77bcf86cd799439055",
    name: "Hisab",
    slug: "hisab",
    keyHash: sha256Hex(sampleKey),
    allowedOrigins: ["https://hisab-rakhbo-nirapod.vercel.app"],
    active: true,
  };

  IntegrationClient.findOne = (filter) => ({
    lean: async () =>
      filter?.keyHash === fakeClient.keyHash && filter?.active === true
        ? fakeClient
        : null,
  });
  IntegrationClient.exists = async () => ({ _id: fakeClient._id });
  IntegrationClient.updateOne = async () => ({ acknowledged: true });

  try {
    const reqOk = { headers: { "x-api-key": sampleKey } };
    const resOk = makeResponse();
    let nextCalled = false;
    await requireIntegrationKey(reqOk, resOk, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.equal(reqOk.integrationClient?.name, "Hisab");

    const reqBad = { headers: { "x-api-key": "wrong-key" } };
    const resBad = makeResponse();
    await requireIntegrationKey(reqBad, resBad, () => {});
    assert.equal(resBad.statusCode, 401);

    IntegrationClient.exists = async () => null;
    const reqNone = { headers: {} };
    const resNone = makeResponse();
    await requireIntegrationKey(reqNone, resNone, () => {});
    assert.equal(resNone.statusCode, 503);
  } finally {
    IntegrationClient.findOne = origFindOne;
    IntegrationClient.exists = origExists;
    IntegrationClient.updateOne = origUpdateOne;
    if (origKeys !== undefined) process.env.INTEGRATION_API_KEYS = origKeys;
    if (origHisabKey !== undefined) {
      process.env.HISAB_INTEGRATION_API_KEY = origHisabKey;
    }
    if (origInvoiceKey !== undefined) process.env.INVOICE_API_KEY = origInvoiceKey;
  }
});

test("createAdminIntegration generates hashed API key and encrypted webhook secret", async () => {
  const origCreate = IntegrationClient.create;
  const origFindById = IntegrationClient.findById;
  const origJwt = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-admin-integration-jwt-secret";

  let savedDoc = null;
  IntegrationClient.create = async (doc) => {
    savedDoc = {
      ...doc,
      _id: "507f1f77bcf86cd799439066",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    return savedDoc;
  };
  IntegrationClient.findById = () => ({
    select: () => ({
      lean: async () => savedDoc,
    }),
  });

  try {
    const createRes = makeResponse();
    await createAdminIntegration(
      {
        userId: "507f1f77bcf86cd799439011",
        body: {
          name: "Hisab Store",
          allowedOrigins: "https://hisab-rakhbo-nirapod.vercel.app/",
        },
      },
      createRes
    );

    assert.equal(createRes.statusCode, 201);
    assert.equal(createRes.body.success, true);
    const { apiKey, webhookSecret } = createRes.body.data.credentials;
    assert.ok(apiKey.startsWith("pti_live_"));
    assert.ok(webhookSecret.startsWith("whsec_"));
    assert.equal(savedDoc.keyHash, sha256Hex(apiKey));
    assert.notEqual(savedDoc.webhookSecretEncrypted, webhookSecret);
    assert.deepEqual(savedDoc.allowedOrigins, [
      "https://hisab-rakhbo-nirapod.vercel.app",
    ]);

    const revealRes = makeResponse();
    await revealAdminIntegrationWebhookSecret(
      { params: { id: "507f1f77bcf86cd799439066" } },
      revealRes
    );
    assert.equal(revealRes.statusCode, 200);
    assert.equal(revealRes.body.data.webhookSecret, webhookSecret);
  } finally {
    IntegrationClient.create = origCreate;
    IntegrationClient.findById = origFindById;
    if (origJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = origJwt;
  }
});
