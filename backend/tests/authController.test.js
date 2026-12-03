import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const previousJwtSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = "test-only-jwt-secret";
const [
  { register, login, logout },
  { requireAuth },
  { default: User },
  { getPasswordHashFingerprint },
] = await Promise.all([
  import("../controllers/authController.js"),
  import("../middleware/requireAuth.js"),
  import("../models/userModel.js"),
  import("../utils/authToken.js"),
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

test("registration creates a user account and returns an authenticated session", async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  let createdUser;
  User.findOne = async () => null;
  User.create = async (data) => {
    createdUser = {
      ...data,
      _id: { toString: () => "new-user-id" },
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    return createdUser;
  };
  const response = makeResponse();

  try {
    await register(
      {
        body: {
          name: " New User ",
          email: " USER@example.com ",
          password: "example-password",
        },
      },
      response
    );

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.user.isAdmin, false);
    assert.equal(createdUser.name, "New User");
    assert.equal(createdUser.email, "user@example.com");
    assert.equal(
      await bcrypt.compare("example-password", createdUser.passwordHash),
      true
    );
    const tokenPayload = jwt.verify(response.body.token, "test-only-jwt-secret");
    assert.equal(tokenPayload.sub, "new-user-id");
    assert.equal(tokenPayload.email, "user@example.com");
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});

test("registration rejects duplicate emails", async () => {
  const originalFindOne = User.findOne;
  User.findOne = async () => ({ _id: "existing-user" });
  const response = makeResponse();

  try {
    await register(
      { body: { name: "User", email: "user@example.com", password: "password" } },
      response
    );
    assert.equal(response.statusCode, 409);
    assert.match(response.body.message, /already exists/i);
  } finally {
    User.findOne = originalFindOne;
  }
});

test("login returns administrator access only for a provisioned admin role", async () => {
  const originalFindOne = User.findOne;
  const passwordHash = await bcrypt.hash("account-password", 4);
  const user = {
    _id: { toString: () => "registered-user-id" },
    name: "Registered User",
    email: "user@example.com",
    passwordHash,
    role: "admin",
    tokenVersion: 0,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };
  User.findOne = async ({ email }) =>
    email === user.email ? user : null;
  const response = makeResponse();

  try {
    await login(
      { body: { email: "USER@example.com", password: "account-password" } },
      response
    );
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.user.email, "user@example.com");
    assert.equal(response.body.user.isAdmin, true);
    assert.equal(
      jwt.verify(response.body.token, "test-only-jwt-secret").sub,
      "registered-user-id"
    );
  } finally {
    User.findOne = originalFindOne;
  }
});

test("protected routes validate the current account and revoke stale sessions", async () => {
  const originalFindById = User.findById;
  const user = {
    _id: "registered-user-id",
    email: "user@example.com",
    tokenVersion: 1,
    passwordHash: "stored-test-hash",
  };
  User.findById = () => ({ lean: async () => user });
  const passwordHashFingerprint =
    getPasswordHashFingerprint(user.passwordHash);
  const currentToken = jwt.sign(
    {
      sub: user._id,
      email: user.email,
      tokenVersion: 1,
      passwordHashFingerprint,
    },
    "test-only-jwt-secret"
  );
  const staleToken = jwt.sign(
    {
      sub: user._id,
      email: user.email,
      tokenVersion: 0,
      passwordHashFingerprint,
    },
    "test-only-jwt-secret"
  );

  try {
    let nextCalled = false;
    const request = {
      headers: { authorization: `Bearer ${currentToken}` },
    };
    await requireAuth(request, makeResponse(), () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.equal(request.userId, user._id);

    const staleResponse = makeResponse();
    await requireAuth(
      { headers: { authorization: `Bearer ${staleToken}` } },
      staleResponse,
      () => assert.fail("stale session must not pass")
    );
    assert.equal(staleResponse.statusCode, 401);

    user.passwordHash = "rotated-test-hash";
    const rotatedPasswordResponse = makeResponse();
    await requireAuth(
      { headers: { authorization: `Bearer ${currentToken}` } },
      rotatedPasswordResponse,
      () => assert.fail("password rotation must invalidate existing sessions")
    );
    assert.equal(rotatedPasswordResponse.statusCode, 401);
  } finally {
    User.findById = originalFindById;
  }
});

test("logout increments the current user's token version", async () => {
  const originalFindById = User.findById;
  const user = {
    tokenVersion: 4,
    async save() {},
  };
  User.findById = async () => user;
  const response = makeResponse();

  try {
    await logout({ userId: "registered-user-id" }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);
    assert.equal(user.tokenVersion, 5);
  } finally {
    User.findById = originalFindById;
  }
});
