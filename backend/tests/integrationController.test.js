import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";

const previousJwtSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = "test-integration-jwt-secret";
const [
  { createIntegrationHandoff, exchangeIntegrationHandoff },
  { default: User },
  { default: IntegrationHandoff },
] = await Promise.all([
  import("../controllers/integrationController.js"),
  import("../models/userModel.js"),
  import("../models/integrationHandoffModel.js"),
]);
if (previousJwtSecret === undefined) delete process.env.JWT_SECRET;
else process.env.JWT_SECRET = previousJwtSecret;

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

test("createIntegrationHandoff and exchangeIntegrationHandoff issue single-use SSO session", async () => {
  const origFindOne = User.findOne;
  const origFindById = User.findById;
  const origHandoffCreate = IntegrationHandoff.create;
  const origFindOneAndUpdate = IntegrationHandoff.findOneAndUpdate;
  const origAllowed = process.env.INTEGRATION_ALLOWED_ORIGINS;
  const origFrontend = process.env.FRONTEND_URL;

  process.env.INTEGRATION_ALLOWED_ORIGINS =
    "https://hisab-rakhbo-nirapod.vercel.app";
  process.env.FRONTEND_URL = "https://frontend-sigma-opal-42.vercel.app";

  const fakeUser = {
    _id: { toString: () => "507f1f77bcf86cd799439011" },
    name: "Shop Owner",
    email: "owner@hisab.test",
    passwordHash: "hashed-pw",
    tokenVersion: 0,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  let storedHandoff = null;
  User.findOne = async () => fakeUser;
  User.findById = async () => fakeUser;
  IntegrationHandoff.create = async (doc) => {
    storedHandoff = {
      ...doc,
      _id: { toString: () => "507f1f77bcf86cd799439022" },
    };
    return storedHandoff;
  };
  IntegrationHandoff.findOneAndUpdate = async (filter) => {
    if (
      storedHandoff &&
      storedHandoff.codeHash === filter.codeHash &&
      storedHandoff.usedAt === null
    ) {
      storedHandoff.usedAt = new Date();
      return storedHandoff;
    }
    return null;
  };

  try {
    const createRes = makeResponse();
    await createIntegrationHandoff(
      {
        body: {
          user: { email: "owner@hisab.test", name: "Shop Owner" },
          externalRef: "SALE-1001",
          returnUrl: "https://hisab-rakhbo-nirapod.vercel.app/sales",
          webhookUrl:
            "https://hisab-rakhbo-nirapod.vercel.app/api/integrations/prompttoinvoice/webhook",
          draft: {
            client: { name: "Rahim Traders" },
            items: [{ description: "Rice 50kg", qty: 2, unitPrice: 40 }],
          },
        },
      },
      createRes
    );

    assert.equal(createRes.statusCode, 201);
    assert.equal(createRes.body.success, true);
    assert.ok(
      createRes.body.redirectUrl.startsWith(
        "https://frontend-sigma-opal-42.vercel.app/sso?code="
      )
    );

    const exchangeRes = makeResponse();
    await exchangeIntegrationHandoff(
      { body: { code: createRes.body.code } },
      exchangeRes
    );

    assert.equal(exchangeRes.statusCode, 200);
    assert.equal(exchangeRes.body.success, true);
    assert.equal(exchangeRes.body.externalRef, "SALE-1001");
    assert.equal(exchangeRes.body.hasWebhook, true);
    assert.equal(
      jwt.verify(exchangeRes.body.token, "test-integration-jwt-secret").sub,
      "507f1f77bcf86cd799439011"
    );

    const replayRes = makeResponse();
    await exchangeIntegrationHandoff(
      { body: { code: createRes.body.code } },
      replayRes
    );
    assert.equal(replayRes.statusCode, 401);
  } finally {
    User.findOne = origFindOne;
    User.findById = origFindById;
    IntegrationHandoff.create = origHandoffCreate;
    IntegrationHandoff.findOneAndUpdate = origFindOneAndUpdate;
    if (origAllowed === undefined) delete process.env.INTEGRATION_ALLOWED_ORIGINS;
    else process.env.INTEGRATION_ALLOWED_ORIGINS = origAllowed;
    if (origFrontend === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = origFrontend;
  }
});
