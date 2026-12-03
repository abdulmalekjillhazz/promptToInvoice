"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  Globe,
  KeyRound,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { API_BASE } from "@/lib/api";

function formatDateTime(value) {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Never"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
}

function buildEnvSnippet(credentials) {
  const apiBase =
    API_BASE && API_BASE.startsWith("http")
      ? API_BASE.replace(/\/+$/, "")
      : typeof window !== "undefined"
      ? window.location.origin
      : "";
  const lines = [];
  if (apiBase) lines.push(`PROMPTTOINVOICE_API_BASE_URL=${apiBase}`);
  if (credentials?.apiKey) lines.push(`PROMPTTOINVOICE_API_KEY=${credentials.apiKey}`);
  if (credentials?.webhookSecret) {
    lines.push(`PROMPTTOINVOICE_WEBHOOK_SECRET=${credentials.webhookSecret}`);
  }
  return lines.join("\n");
}

export default function AdminIntegrationsTab({ getToken, refreshSignal }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [allowedOrigins, setAllowedOrigins] = useState("");
  const [notes, setNotes] = useState("");

  const [freshCredentials, setFreshCredentials] = useState(null);
  const [copiedKey, setCopiedKey] = useState("");
  const [revealedSecrets, setRevealedSecrets] = useState({});

  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({ name: "", allowedOrigins: "", notes: "" });

  const loadIntegrations = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/api/admin/integrations`, {
          signal,
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (signal?.aborted) return;
        const body = await response.json().catch(() => null);
        if (!response.ok || !body?.success) {
          throw new Error(body?.message || `Failed to load integrations (${response.status})`);
        }
        setClients(body.data?.items || []);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Unable to load integration API keys.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [getToken]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => loadIntegrations(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadIntegrations, refreshSignal]);

  async function copyValue(label, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey((prev) => (prev === label ? "" : prev)), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }

  function handleNameChange(value) {
    setName(value);
    if (!slugTouched) {
      setSlug(
        value
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE}/api/admin/integrations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          slug,
          allowedOrigins,
          notes,
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        throw new Error(body?.message || "Could not generate API key.");
      }

      setFreshCredentials({
        clientName: body.data.client.name,
        ...body.data.credentials,
      });
      setName("");
      setSlug("");
      setSlugTouched(false);
      setAllowedOrigins("");
      setNotes("");
      await loadIntegrations();
    } catch (err) {
      setError(err?.message || "Could not generate API key.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePatch(client, payload, confirmMessage) {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setBusyId(client.id);
    setError("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE}/api/admin/integrations/${client.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        throw new Error(body?.message || "Update failed.");
      }
      if (body.data?.credentials) {
        setFreshCredentials({
          clientName: body.data.client.name,
          ...body.data.credentials,
        });
      }
      setEditingId("");
      await loadIntegrations();
    } catch (err) {
      setError(err?.message || "Failed to update integration.");
    } finally {
      setBusyId("");
    }
  }

  async function handleRevealWebhookSecret(client) {
    if (revealedSecrets[client.id]) {
      setRevealedSecrets((prev) => {
        const next = { ...prev };
        delete next[client.id];
        return next;
      });
      return;
    }

    setBusyId(client.id);
    setError("");
    try {
      const token = await getToken();
      const response = await fetch(
        `${API_BASE}/api/admin/integrations/${client.id}/webhook-secret`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        throw new Error(body?.message || "Could not reveal webhook secret.");
      }
      setRevealedSecrets((prev) => ({
        ...prev,
        [client.id]: body.data.webhookSecret,
      }));
    } catch (err) {
      setError(err?.message || "Could not reveal webhook secret.");
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(client) {
    if (
      !window.confirm(
        `Delete integration "${client.name}"? External apps using this key will immediately lose access.`
      )
    ) {
      return;
    }
    setBusyId(client.id);
    setError("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE}/api/admin/integrations/${client.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        throw new Error(body?.message || "Delete failed.");
      }
      await loadIntegrations();
    } catch (err) {
      setError(err?.message || "Could not delete integration.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </div>
      )}

      {freshCredentials && (
        <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-[0_18px_45px_-28px_rgba(16,185,129,0.5)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Credentials generated for {freshCredentials.clientName}
              </p>
              <h3 className="mt-1 text-lg font-black text-slate-900">
                Copy these keys now
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                For security, the full API key is only shown once. Paste these into your client app&apos;s environment variables.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyValue("env-snippet", buildEnvSnippet(freshCredentials))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                {copiedKey === "env-snippet" ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedKey === "env-snippet" ? "Copied .env" : "Copy .env snippet"}
              </button>
              <button
                type="button"
                onClick={() => setFreshCredentials(null)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Dismiss
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {freshCredentials.apiKey && (
              <div className="rounded-2xl border border-emerald-200/80 bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">
                    PROMPTTOINVOICE_API_KEY
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue("apiKey", freshCredentials.apiKey)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200"
                  >
                    {copiedKey === "apiKey" ? (
                      <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    {copiedKey === "apiKey" ? "Copied" : "Copy"}
                  </button>
                </div>
                <code className="mt-2 block break-all rounded-xl bg-slate-950 px-3 py-2 text-xs text-emerald-300">
                  {freshCredentials.apiKey}
                </code>
              </div>
            )}

            {freshCredentials.webhookSecret && (
              <div className="rounded-2xl border border-emerald-200/80 bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">
                    PROMPTTOINVOICE_WEBHOOK_SECRET
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue("webhookSecret", freshCredentials.webhookSecret)
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200"
                  >
                    {copiedKey === "webhookSecret" ? (
                      <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    {copiedKey === "webhookSecret" ? "Copied" : "Copy"}
                  </button>
                </div>
                <code className="mt-2 block break-all rounded-xl bg-slate-950 px-3 py-2 text-xs text-sky-300">
                  {freshCredentials.webhookSecret}
                </code>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-white bg-white p-5 shadow-[0_22px_55px_-35px_rgba(15,23,42,0.6)] sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Create integration API key
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Connect external apps like Hisab or future software without editing PromptToInvoice server environment variables.
            </p>
          </div>
          <div className="hidden rounded-2xl bg-indigo-50 p-2.5 text-indigo-600 sm:block">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">
            Application name *
            <input
              required
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="e.g. Hisab Store Manager"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="text-xs font-bold text-slate-600">
            Source slug
            <input
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              placeholder="e.g. hisab"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="text-xs font-bold text-slate-600 md:col-span-2">
            Allowed return &amp; webhook origins * (comma or newline separated)
            <input
              required
              value={allowedOrigins}
              onChange={(event) => setAllowedOrigins(event.target.value)}
              placeholder="https://hisab-rakhbo-nirapod.vercel.app"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="text-xs font-bold text-slate-600 md:col-span-2">
            Notes (optional)
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Production store integration"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <div className="flex justify-end md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? (
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? "Generating..." : "Generate API key"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-white bg-white p-5 shadow-[0_22px_55px_-35px_rgba(15,23,42,0.6)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">Connected apps</h2>
            <p className="mt-1 text-xs text-slate-500">
              {clients.length} integration{clients.length === 1 ? "" : "s"} registered
            </p>
          </div>
        </div>

        {loading && clients.length === 0 ? (
          <div className="space-y-3">
            {[0, 1].map((idx) => (
              <div key={idx} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : clients.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-10 text-center">
            <KeyRound className="mx-auto h-7 w-7 text-indigo-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No integration API keys yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Create one above to connect Hisab or another external application.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {clients.map((client) => {
              const isBusy = busyId === client.id;
              const isEditing = editingId === client.id;
              const revealed = revealedSecrets[client.id];

              return (
                <article
                  key={client.id}
                  className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-slate-900">
                          {client.name}
                        </h3>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                          {client.slug}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            client.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {client.active ? "Active" : "Paused"}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        Key: {client.keyPrefix}••••••••••••••••
                      </p>
                      {client.notes && (
                        <p className="mt-1 text-xs text-slate-500">{client.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRevealWebhookSecret(client)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {revealed ? "Hide secret" : "Webhook secret"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(isEditing ? "" : client.id);
                          setEditForm({
                            name: client.name,
                            allowedOrigins: (client.allowedOrigins || []).join(", "),
                            notes: client.notes || "",
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handlePatch(
                            client,
                            { rotateApiKey: true },
                            `Rotate API key for "${client.name}"? The previous key will stop working immediately.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Rotate key
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handlePatch(client, { active: !client.active })}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        {client.active ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {client.active ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(client)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {(client.allowedOrigins || []).map((origin) => (
                      <span
                        key={origin}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <Globe className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        {origin}
                      </span>
                    ))}
                  </div>

                  {revealed && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2">
                      <code className="break-all text-xs font-semibold text-sky-900">
                        {revealed}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyValue(`rev-${client.id}`, revealed)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-sky-700 shadow-sm hover:bg-sky-100"
                      >
                        {copiedKey === `rev-${client.id}` ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        {copiedKey === `rev-${client.id}` ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}

                  {isEditing && (
                    <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="Application name"
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium outline-none focus:border-indigo-400"
                        />
                        <input
                          value={editForm.notes}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, notes: e.target.value }))
                          }
                          placeholder="Notes"
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium outline-none focus:border-indigo-400"
                        />
                      </div>
                      <input
                        value={editForm.allowedOrigins}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            allowedOrigins: e.target.value,
                          }))
                        }
                        placeholder="Allowed origins (comma separated)"
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium outline-none focus:border-indigo-400"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId("")}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePatch(client, editForm)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                          Save changes
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                    <span>
                      {client.usageCount} handoff{client.usageCount === 1 ? "" : "s"} · Last used:{" "}
                      {formatDateTime(client.lastUsedAt)}
                    </span>
                    <span>Created {formatDateTime(client.createdAt)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
