export function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function computeInvoiceTotals(items = [], taxPercent = 0) {
  const safe = Array.isArray(items) ? items.filter(Boolean) : [];
  const subtotal = roundCurrency(
    safe.reduce(
      (sum, item) =>
        sum +
        roundCurrency(
          Number(item.qty || 0) *
            Number(
              typeof item.unitPrice === "string"
                ? item.unitPrice.replace(",", ".").trim() || 0
                : item.unitPrice || 0
            )
        ),
      0
    )
  );
  const tax = roundCurrency((subtotal * Number(taxPercent || 0)) / 100);
  const total = roundCurrency(subtotal + tax);

  return { subtotal, tax, total };
}
