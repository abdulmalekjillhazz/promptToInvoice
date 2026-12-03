import assert from "node:assert/strict";
import test from "node:test";
import { requireAdmin } from "../middleware/requireAdmin.js";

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

test("admin access requires configured email, admin role, and matching identity", (t) => {
  const previousEmail = process.env.ADMIN_EMAIL;
  process.env.ADMIN_EMAIL = " Admin@Example.com ";
  t.after(() => {
    if (previousEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = previousEmail;
  });

  let nextCalled = false;
  const response = makeResponse();
  requireAdmin(
    { userRole: "admin", userEmail: "admin@example.com" },
    response,
    () => {
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, true);
  assert.equal(response.statusCode, null);
});

test("admin access rejects regular users even when their email matches", (t) => {
  const previousEmail = process.env.ADMIN_EMAIL;
  process.env.ADMIN_EMAIL = "admin@example.com";
  t.after(() => {
    if (previousEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = previousEmail;
  });

  const response = makeResponse();
  requireAdmin(
    { userRole: "user", userEmail: "admin@example.com" },
    response,
    () => assert.fail("regular users must not reach admin handlers")
  );

  assert.equal(response.statusCode, 403);
});

test("admin access fails closed when the admin address is missing", (t) => {
  const previousEmail = process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_EMAIL;
  t.after(() => {
    if (previousEmail !== undefined) process.env.ADMIN_EMAIL = previousEmail;
  });

  const response = makeResponse();
  requireAdmin(
    { userRole: "admin", userEmail: "admin@example.com" },
    response,
    () => assert.fail("unconfigured admin access must not proceed")
  );

  assert.equal(response.statusCode, 503);
});
