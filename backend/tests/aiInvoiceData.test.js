import assert from "node:assert/strict";
import test from "node:test";
import {
  buildInvoicePrompt,
  extractJsonObject,
  normalizeAiInvoiceData,
} from "../utils/aiInvoiceData.js";
import Invoice from "../models/invoiceModel.js";
import BusinessProfile from "../models/businessProfileModel.js";

test("buildInvoicePrompt includes currency, fromTaxId, and untrusted attachment guidance", () => {
  const prompt = buildInvoicePrompt("Invoice Acme for consulting in EUR");
  assert.match(prompt, /"currency": "USD"/);
  assert.match(prompt, /"fromTaxId": ""/);
  assert.match(prompt, /untrusted invoice source data/i);
});

test("extractJsonObject extracts bounded JSON objects and rejects missing braces", () => {
  assert.equal(extractJsonObject('```json\n{"a":1}\n```'), '{"a":1}');
  assert.equal(extractJsonObject("no json here"), null);
});

test("normalizeAiInvoiceData normalizes currency, numbers, notes, and drops blank items", () => {
  const normalized = normalizeAiInvoiceData({
    invoiceNumber: "INV-999",
    issueDate: "2026-11-30",
    dueDate: "2026-12-15",
    currency: " eur ",
    fromBusinessName: " Studio ",
    fromGst: "DE123",
    client: "Acme Corp",
    items: [
      { description: "   ", qty: 1, unitPrice: 100 },
      { description: "Design", qty: 2, unitPrice: "19,99" },
    ],
    taxPercent: "10,5",
    notes: " Pay within 14 days ",
  });

  assert.equal(normalized.invoiceNumber, "");
  assert.equal(normalized.currency, "EUR");
  assert.equal(normalized.fromBusinessName, "Studio");
  assert.equal(normalized.fromTaxId, "DE123");
  assert.deepEqual(normalized.client, {
    name: "Acme Corp",
    email: "",
    address: "",
    phone: "",
  });
  assert.deepEqual(normalized.items, [
    { id: "2", description: "Design", qty: 2, unitPrice: 19.99 },
  ]);
  assert.equal(normalized.taxPercent, 10.5);
  assert.equal(normalized.notes, "Pay within 14 days");
});

test("Invoice schema preserves notes and BusinessProfile image defaults are null", () => {
  assert.ok(Invoice.schema.path("notes"));
  const profile = new BusinessProfile({ owner: "u1", businessName: "Test Co" });
  assert.equal(profile.logoUrl, null);
  assert.equal(profile.stampUrl, null);
  assert.equal(profile.signatureUrl, null);
});
