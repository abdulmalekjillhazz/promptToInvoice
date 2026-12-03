import assert from "node:assert/strict";
import test from "node:test";
import {
  hasValidInvoiceItems,
  prepareAiInvoiceForCreate,
} from "../lib/aiInvoice.mjs";
import { resolveImageUrl } from "../lib/api.js";

test("removes AI-generated invoice numbers and preserves invoice fields", () => {
  const invoice = {
    invoiceNumber: "INV-1234",
    client: { name: "Mock Client" },
    items: [{ description: "Design", qty: 2, unitPrice: 19.99 }],
    taxPercent: 8.25,
  };

  assert.deepEqual(prepareAiInvoiceForCreate(invoice), {
    client: { name: "Mock Client" },
    items: [{ description: "Design", qty: 2, unitPrice: 19.99 }],
    taxPercent: 8.25,
    logoDataUrl: null,
    stampDataUrl: null,
    signatureDataUrl: null,
    signatureName: "",
    signatureTitle: "",
  });
  assert.equal(invoice.invoiceNumber, "INV-1234");
});

test("adds business profile assets to the AI-created invoice", () => {
  assert.deepEqual(
    prepareAiInvoiceForCreate(
      { invoiceNumber: "INV-1234", client: { name: "Mock Client" } },
      {
        logoUrl: "/uploads/logo.png",
        stampUrl: "/uploads/stamp.png",
        signatureUrl: "/uploads/signature.png",
        signatureOwnerName: "A. Malek",
        signatureOwnerTitle: "Director",
      }
    ),
    {
      client: { name: "Mock Client" },
      logoDataUrl: "/uploads/logo.png",
      stampDataUrl: "/uploads/stamp.png",
      signatureDataUrl: "/uploads/signature.png",
      signatureName: "A. Malek",
      signatureTitle: "Director",
    }
  );
});

test("fills missing seller details and default tax from business profile without overwriting AI values", () => {
  const prepared = prepareAiInvoiceForCreate(
    {
      invoiceNumber: "INV-99",
      fromBusinessName: "",
      fromEmail: "custom@studio.com",
      taxPercent: 0,
      items: [{ description: "Audit", qty: 1, unitPrice: 200 }],
    },
    {
      businessName: "Saved Studio",
      email: "saved@studio.com",
      address: "10 Main St",
      phone: "+1 555 0100",
      taxId: "12-3456789",
      defaultTaxPercent: 7.5,
      logoUrl: null,
    }
  );

  assert.equal(prepared.fromBusinessName, "Saved Studio");
  assert.equal(prepared.fromEmail, "custom@studio.com");
  assert.equal(prepared.fromAddress, "10 Main St");
  assert.equal(prepared.fromPhone, "+1 555 0100");
  assert.equal(prepared.fromTaxId, "12-3456789");
  assert.equal(prepared.taxPercent, 7.5);
});

test("hasValidInvoiceItems checks for at least one non-empty item description", () => {
  assert.equal(hasValidInvoiceItems(null), false);
  assert.equal(hasValidInvoiceItems({ items: [] }), false);
  assert.equal(
    hasValidInvoiceItems({ items: [{ description: "   ", qty: 1, unitPrice: 10 }] }),
    false
  );
  assert.equal(
    hasValidInvoiceItems({ items: [{ description: "Web Dev", qty: 1, unitPrice: 10 }] }),
    true
  );
});

test("resolveImageUrl handles null sentinel strings and relative paths", () => {
  assert.equal(resolveImageUrl(null), null);
  assert.equal(resolveImageUrl("null"), null);
  assert.equal(resolveImageUrl("undefined"), null);
  assert.equal(
    resolveImageUrl("/uploads/logo.png"),
    "http://localhost:4000/uploads/logo.png"
  );
});

test("rejects a non-object AI response", () => {
  assert.throws(
    () => prepareAiInvoiceForCreate(null),
    /AI returned no invoice data/
  );
  assert.throws(
    () => prepareAiInvoiceForCreate([]),
    /AI returned no invoice data/
  );
});
