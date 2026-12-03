import assert from "node:assert/strict";
import test from "node:test";
import { computeInvoiceTotals } from "./invoiceMath.js";

test("rounds line totals, tax, and invoice total to cents", () => {
  assert.deepEqual(
    computeInvoiceTotals(
      [
        { qty: 3, unitPrice: 19.99 },
        { qty: 2, unitPrice: 0.5 },
      ],
      8.25
    ),
    { subtotal: 60.97, tax: 5.03, total: 66 }
  );
});

test("sums rounded line amounts and handles empty invoices", () => {
  assert.deepEqual(
    computeInvoiceTotals(
      [
        { qty: 1, unitPrice: 0.005 },
        { qty: 1, unitPrice: 0.005 },
      ],
      0
    ),
    { subtotal: 0.02, tax: 0, total: 0.02 }
  );
  assert.deepEqual(computeInvoiceTotals([], 8.25), {
    subtotal: 0,
    tax: 0,
    total: 0,
  });
});

test("parses comma decimal prices consistently", () => {
  assert.deepEqual(
    computeInvoiceTotals([{ qty: 2, unitPrice: "19,99" }], 0),
    { subtotal: 39.98, tax: 0, total: 39.98 }
  );
});
