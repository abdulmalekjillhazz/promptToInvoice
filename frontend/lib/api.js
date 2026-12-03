const configuredApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const fallbackApiBase =
  process.env.NODE_ENV === "production" ? "" : "http://localhost:4000";

export const API_BASE = (configuredApiBase || fallbackApiBase).replace(
  /\/+$/,
  ""
);

export function resolveImageUrl(url) {
  if (!url) return null;
  const s = String(url).trim();
  if (!s || s === "null" || s === "undefined") return null;

  if (s.startsWith("data:") || s.startsWith("blob:")) return s;

  if (/^https?:\/\//i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        const pathname =
          parsed.pathname + (parsed.search || "") + (parsed.hash || "");
        return `${API_BASE}${pathname}`;
      }
      return parsed.href;
    } catch {
      return null;
    }
  }

  return API_BASE
    ? `${API_BASE}/${s.replace(/^\/+/, "")}`
    : `/${s.replace(/^\/+/, "")}`;
}

export function mapBusinessProfileForAi(profile) {
  if (!profile || typeof profile !== "object") return null;
  return {
    businessName: profile.businessName,
    email: profile.email,
    address: profile.address,
    phone: profile.phone,
    taxId: profile.taxId,
    gst: profile.gst,
    defaultTaxPercent: profile.defaultTaxPercent,
    logoUrl: resolveImageUrl(
      profile.logoUrl || profile.logoDataUrl || profile.logo
    ),
    stampUrl: resolveImageUrl(
      profile.stampUrl || profile.stampDataUrl || profile.stamp
    ),
    signatureUrl: resolveImageUrl(
      profile.signatureUrl || profile.signatureDataUrl || profile.signature
    ),
    signatureOwnerName: profile.signatureOwnerName || profile.signatureName,
    signatureOwnerTitle: profile.signatureOwnerTitle || profile.signatureTitle,
  };
}

export async function generateInvoiceWithAi({ token, prompt, files = {} }) {
  if (!API_BASE) {
    throw new Error(
      "Backend API URL is not configured (set NEXT_PUBLIC_API_BASE_URL)."
    );
  }
  const formData = new FormData();
  formData.append("prompt", prompt);
  Object.entries(files).forEach(([field, file]) => {
    if (file) formData.append(field, file);
  });

  const aiRes = await fetch(`${API_BASE}/api/ai/generate`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const bodyText = await aiRes.text().catch(() => null);
  let bodyJson = null;
  try {
    bodyJson = bodyText ? JSON.parse(bodyText) : null;
  } catch {
    bodyJson = null;
  }

  if (!aiRes.ok) {
    const serverMessage =
      (bodyJson && (bodyJson.message || bodyJson.detail)) ||
      bodyText ||
      `AI generate failed (${aiRes.status})`;

    if (
      aiRes.status === 403 &&
      bodyJson?.code === "AI_SUBSCRIPTION_REQUIRED"
    ) {
      throw new Error(
        "AI invoice generation requires an active Professional or Enterprise subscription. Please upgrade your plan."
      );
    }

    if (
      aiRes.status === 429 ||
      /quota|exhausted|resource_exhausted/i.test(serverMessage)
    ) {
      throw new Error(`AI provider quota/exhausted: ${serverMessage}`);
    }

    throw new Error(serverMessage);
  }

  return bodyJson?.data || bodyJson;
}
