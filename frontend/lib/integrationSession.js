const STORAGE_KEY = "prompttoinvoice:integration_session";
export const INTEGRATION_SESSION_EVENT = "prompttoinvoice:integration_session";

function notifySessionChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(INTEGRATION_SESSION_EVENT));
  }
}

export function setIntegrationSession(session) {
  if (!session || typeof session !== "object" || !session.returnUrl) return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        handoffId: session.handoffId || "",
        returnUrl: session.returnUrl,
        externalRef: session.externalRef || "",
        source: session.source || "hisab",
        hasWebhook: Boolean(session.hasWebhook),
      })
    );
    notifySessionChange();
  } catch {
    /* ignore storage errors */
  }
}

export function getIntegrationSessionRaw() {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseIntegrationSession(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.returnUrl === "string" && parsed.returnUrl
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function getIntegrationSession() {
  return parseIntegrationSession(getIntegrationSessionRaw());
}

export function clearIntegrationSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    notifySessionChange();
  } catch {
    /* ignore storage errors */
  }
}

export function buildReturnUrl(returnUrl, invoice = {}, externalRef = "") {
  const target = new URL(returnUrl);
  const invoiceId = invoice?.id || invoice?._id || "";
  if (invoiceId) target.searchParams.set("invoiceId", String(invoiceId));
  if (invoice?.invoiceNumber) {
    target.searchParams.set("invoiceNumber", String(invoice.invoiceNumber));
  }
  if (invoice?.status) target.searchParams.set("status", String(invoice.status));
  if (invoice?.total !== undefined && invoice?.total !== null) {
    target.searchParams.set("total", String(invoice.total));
  }
  if (invoice?.currency) {
    target.searchParams.set("currency", String(invoice.currency));
  }
  const ref = externalRef || invoice?.externalRef || "";
  if (ref) target.searchParams.set("externalRef", String(ref));
  return target.toString();
}
