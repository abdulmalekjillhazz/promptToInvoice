import assert from "node:assert/strict";
import test from "node:test";
import { buildReturnUrl } from "../lib/integrationSession.js";

test("buildReturnUrl appends saved invoice metadata while preserving existing query params", () => {
  const url = buildReturnUrl(
    "https://hisab-rakhbo-nirapod.vercel.app/sales?shop=main",
    {
      id: "inv-abc",
      invoiceNumber: "INV-2026-01",
      status: "paid",
      total: 150.5,
      currency: "USD",
    },
    "SALE-99"
  );

  const parsed = new URL(url);
  assert.equal(parsed.origin, "https://hisab-rakhbo-nirapod.vercel.app");
  assert.equal(parsed.searchParams.get("shop"), "main");
  assert.equal(parsed.searchParams.get("invoiceId"), "inv-abc");
  assert.equal(parsed.searchParams.get("invoiceNumber"), "INV-2026-01");
  assert.equal(parsed.searchParams.get("status"), "paid");
  assert.equal(parsed.searchParams.get("total"), "150.5");
  assert.equal(parsed.searchParams.get("currency"), "USD");
  assert.equal(parsed.searchParams.get("externalRef"), "SALE-99");
});
