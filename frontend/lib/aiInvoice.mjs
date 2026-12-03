export function hasValidInvoiceItems(invoice) {
  if (!invoice || !Array.isArray(invoice.items)) return false;
  return invoice.items.some(
    (item) => typeof item?.description === "string" && item.description.trim().length > 0
  );
}

export function prepareAiInvoiceForCreate(aiInvoice, businessProfile = null) {
  if (
    !aiInvoice ||
    typeof aiInvoice !== "object" ||
    Array.isArray(aiInvoice)
  ) {
    throw new Error("AI returned no invoice data (unexpected response).");
  }

  const invoice = { ...aiInvoice };
  delete invoice.invoiceNumber;

  if (businessProfile && typeof businessProfile === "object") {
    const profilePairs = [
      ["fromBusinessName", businessProfile.businessName],
      ["fromEmail", businessProfile.email],
      ["fromAddress", businessProfile.address],
      ["fromPhone", businessProfile.phone],
      ["fromTaxId", businessProfile.taxId ?? businessProfile.gst],
    ];
    for (const [invoiceKey, profileVal] of profilePairs) {
      if (
        !String(invoice[invoiceKey] || "").trim() &&
        typeof profileVal === "string" &&
        profileVal.trim()
      ) {
        invoice[invoiceKey] = profileVal.trim();
      }
    }

    const defaultTax = Number(businessProfile.defaultTaxPercent);
    if (
      Number.isFinite(defaultTax) &&
      defaultTax > 0 &&
      (invoice.taxPercent === undefined ||
        invoice.taxPercent === null ||
        Number(invoice.taxPercent) === 0)
    ) {
      invoice.taxPercent = defaultTax;
    }
  }

  invoice.logoDataUrl =
    businessProfile?.logoUrl ?? businessProfile?.logoDataUrl ?? null;
  invoice.stampDataUrl =
    businessProfile?.stampUrl ?? businessProfile?.stampDataUrl ?? null;
  invoice.signatureDataUrl =
    businessProfile?.signatureUrl ?? businessProfile?.signatureDataUrl ?? null;
  invoice.signatureName =
    businessProfile?.signatureOwnerName ?? businessProfile?.signatureName ?? "";
  invoice.signatureTitle =
    businessProfile?.signatureOwnerTitle ?? businessProfile?.signatureTitle ?? "";

  return invoice;
}
