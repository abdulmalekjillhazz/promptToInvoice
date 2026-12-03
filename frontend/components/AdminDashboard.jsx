"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  FileText,
  KeyRound,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { API_BASE } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import AdminIntegrationsTab from "@/components/AdminIntegrationsTab";

const TABS = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "users", label: "People", icon: Users },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "integrations", label: "API Keys", icon: KeyRound },
];

const STATUS_FILTERS = ["all", "draft", "unpaid", "paid", "overdue"];

function formatCurrency(amount, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  } catch {
    return `${currency} ${Number(amount) || 0}`;
  }
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}

function statusStyle(status) {
  const styles = {
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    unpaid: "bg-amber-50 text-amber-700 ring-amber-600/15",
    overdue: "bg-rose-50 text-rose-700 ring-rose-600/15",
    past_due: "bg-rose-50 text-rose-700 ring-rose-600/15",
    canceled: "bg-slate-100 text-slate-600 ring-slate-500/10",
    draft: "bg-blue-50 text-blue-700 ring-blue-600/15",
    inactive: "bg-slate-100 text-slate-600 ring-slate-500/10",
  };
  return styles[String(status || "").toLowerCase()] || styles.inactive;
}

function StatusPill({ status }) {
  const label = String(status || "unknown").replaceAll("_", " ");
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyle(status)}`}>
      {label}
    </span>
  );
}

function StatCard({ title, value, note, icon: Icon, tone }) {
  return (
    <article className={`group relative isolate overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br ${tone} p-5 shadow-[0_16px_34px_-18px_rgba(15,23,42,0.42)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_42px_-18px_rgba(15,23,42,0.5)] sm:p-6`}>
      <div className="absolute -right-7 -top-8 -z-10 h-28 w-28 rounded-full bg-white/35 blur-2xl transition group-hover:scale-125" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-600">{title}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{value}</p>
          <p className="mt-2 text-xs font-medium text-slate-600">{note}</p>
        </div>
        <div className="rounded-2xl border border-white/80 bg-white/75 p-3 text-slate-800 shadow-[0_8px_16px_-10px_rgba(15,23,42,0.55)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-0 right-5 h-1 w-16 rounded-full bg-white/80 shadow-[0_0_16px_rgba(255,255,255,0.8)]" />
    </article>
  );
}

function EmptyState({ label }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-12 text-center">
      <Sparkles className="mx-auto h-7 w-7 text-indigo-400" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-slate-700">{label}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const { getToken, user } = useAuth();
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [list, setList] = useState({ items: [], page: 1, pages: 0, total: 0 });
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchText]);

  const loadData = useCallback(async (signal) => {
    if (!user?.isAdmin) {
      setForbidden(true);
      setLoading(false);
      return;
    }

    if (tab === "integrations") {
      setLoading(false);
      setError("");
      setForbidden(false);
      return;
    }

    setLoading(true);
    setError("");
    setForbidden(false);
    try {
      const token = await getToken();
      const endpoint =
        tab === "overview"
          ? "overview"
          : `${tab}?${new URLSearchParams({
              page: String(page),
              limit: "8",
              search,
              ...(tab === "invoices" && status !== "all" ? { status } : {}),
            })}`;
      const response = await fetch(`${API_BASE}/api/admin/${endpoint}`, {
        signal,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (signal.aborted) return;
      const body = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        setForbidden(true);
        return;
      }
      if (!response.ok || !body?.success) {
        throw new Error(body?.message || `Request failed (${response.status})`);
      }
      if (tab === "overview") setOverview(body.data);
      else setList(body.data);
    } catch (requestError) {
      if (requestError?.name === "AbortError") return;
      setError(requestError?.message || "Unable to load admin data.");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [getToken, page, search, status, tab, user?.isAdmin]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => loadData(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadData, refreshKey]);

  function changeTab(nextTab) {
    setTab(nextTab);
    setPage(1);
    setSearchText("");
    setSearch("");
    setStatus("all");
  }

  const stats = overview?.stats;

  if (forbidden) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-white bg-white p-8 text-center shadow-[0_24px_70px_-35px_rgba(15,23,42,0.55)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 shadow-inner">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-slate-900">Admin access only</h1>
        <p className="mt-2 text-sm text-slate-600">This workspace is not available for this account.</p>
        <button
          type="button"
          onClick={() => router.push("/app/dashboard")}
          className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800"
        >
          Back to dashboard
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-6 text-white shadow-[0_28px_70px_-28px_rgba(30,41,59,0.75)] sm:p-9">
        <div className="absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full bg-blue-400/25 blur-3xl" />
        <div className="absolute -bottom-28 right-1/4 -z-10 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 shadow-inner">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Private admin space
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Admin studio</h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100/80">A clear view of your growing workspace.</p>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-bold">{user?.name || "Administrator"}</p>
              <p className="max-w-[220px] truncate text-xs text-blue-100/70">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              aria-label="Refresh admin data"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.8)] transition hover:-translate-y-0.5 hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <nav aria-label="Admin sections" className="flex w-full gap-2 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/80 p-2 shadow-[0_12px_30px_-22px_rgba(15,23,42,0.5)] backdrop-blur">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? "page" : undefined}
            onClick={() => changeTab(id)}
            className={`inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition sm:flex-none sm:px-5 ${
              tab === id
                ? "bg-slate-900 text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.7)]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <span>{error}</span>
          <button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="rounded-lg bg-white px-3 py-1.5 font-bold shadow-sm">
            Retry
          </button>
        </div>
      )}

      {tab === "integrations" ? (
        <AdminIntegrationsTab getToken={getToken} refreshSignal={refreshKey} />
      ) : tab === "overview" ? (
        <>
          <section aria-label="Workspace stats" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="People" value={stats?.users ?? "—"} note="Accounts in workspace" icon={Users} tone="from-sky-100 via-blue-50 to-white" />
            <StatCard title="Invoices" value={stats?.invoices ?? "—"} note="Created by your users" icon={FileText} tone="from-violet-100 via-indigo-50 to-white" />
            <StatCard title="Paid" value={stats?.paidInvoices ?? "—"} note="Completed invoices" icon={BadgeCheck} tone="from-emerald-100 via-teal-50 to-white" />
            <StatCard title="Active plans" value={stats?.activeSubscriptions ?? "—"} note={`${stats?.openInvoices ?? 0} invoices still open`} icon={Activity} tone="from-amber-100 via-orange-50 to-white" />
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-3xl border border-white bg-white p-5 shadow-[0_20px_50px_-32px_rgba(15,23,42,0.6)] sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Latest invoices</h2>
                  <p className="mt-1 text-xs text-slate-500">A quick pulse of billing</p>
                </div>
                <button type="button" onClick={() => changeTab("invoices")} className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100">
                  View all
                </button>
              </div>
              {loading && !overview ? (
                <p className="py-8 text-center text-sm text-slate-500">Loading…</p>
              ) : overview?.latestInvoices?.length ? (
                <div className="space-y-3">
                  {overview.latestInvoices.slice(0, 4).map((invoice) => (
                    <article key={invoice.invoiceNumber} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:shadow-slate-200/60">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">{invoice.invoiceNumber}</p>
                        <p className="truncate text-xs text-slate-500">{invoice.ownerName} · {invoice.clientName || "No client"}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-black text-slate-900">{formatCurrency(invoice.amount, invoice.currency)}</p>
                        <StatusPill status={invoice.status} />
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState label="No invoices yet" />
              )}
            </div>

            <div className="rounded-3xl border border-white bg-white p-5 shadow-[0_20px_50px_-32px_rgba(15,23,42,0.6)] sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-900">New people</h2>
                  <p className="mt-1 text-xs text-slate-500">Recently joined</p>
                </div>
                <button type="button" onClick={() => changeTab("users")} className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100">
                  View all
                </button>
              </div>
              {loading && !overview ? (
                <p className="py-8 text-center text-sm text-slate-500">Loading…</p>
              ) : overview?.latestUsers?.length ? (
                <div className="space-y-3">
                  {overview.latestUsers.map((person) => (
                    <article key={person.email} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-sm font-black text-white shadow-md shadow-indigo-500/20">
                        {person.name?.trim()?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">{person.name}</p>
                        <p className="truncate text-xs text-slate-500">{person.email}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize text-slate-600">
                        {person.subscriptionPlan || "free"}
                      </span>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState label="No users yet" />
              )}
            </div>
          </section>

          {stats?.paidVolume?.length > 0 && (
            <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-white bg-gradient-to-r from-white to-emerald-50/70 px-5 py-4 shadow-[0_14px_38px_-28px_rgba(15,23,42,0.55)]">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <BadgeCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Paid volume
              </div>
              {stats.paidVolume.map(({ currency, total }) => (
                <div key={currency} className="text-sm font-black text-emerald-800">
                  {formatCurrency(total, currency)}
                </div>
              ))}
            </section>
          )}
        </>
      ) : (
        <section className="rounded-3xl border border-white bg-white p-4 shadow-[0_22px_55px_-35px_rgba(15,23,42,0.6)] sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">{tab === "users" ? "People" : "Invoices"}</h2>
              <p className="mt-1 text-xs text-slate-500">{list.total} records</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative min-w-0 sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder={tab === "users" ? "Search people" : "Search invoices"}
                  aria-label={tab === "users" ? "Search people" : "Search invoices"}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              {tab === "invoices" && (
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by invoice status"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm capitalize outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                  {STATUS_FILTERS.map((value) => (
                    <option key={value} value={value}>{value === "all" ? "All statuses" : value}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : list.items.length ? (
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {list.items.map((item) => (
                <article key={tab === "users" ? item.id : item.invoiceNumber} className="group rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-4 shadow-[0_10px_24px_-22px_rgba(15,23,42,0.7)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_18px_34px_-22px_rgba(79,70,229,0.42)] sm:p-5">
                  {tab === "users" ? (
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-lg shadow-indigo-500/20">
                        {item.name?.trim()?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-slate-900">{item.name}</p>
                        <p className="truncate text-xs text-slate-500">{item.email}</p>
                      </div>
                      <StatusPill status={item.subscriptionStatus} />
                    </div>
                  ) : (
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-black text-slate-900">{item.invoiceNumber}</p>
                        <p className="mt-1 truncate text-sm text-slate-600">{item.clientName || "No client"}</p>
                        <p className="mt-1 truncate text-xs text-slate-400">{item.ownerName} · {item.ownerEmail}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-black text-slate-900">{formatCurrency(item.amount, item.currency)}</p>
                        <StatusPill status={item.status} />
                      </div>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>{tab === "users" ? `${item.invoiceCount} invoices · ${item.subscriptionPlan}` : `Due ${formatDate(item.dueDate)}`}</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState label={search ? "No matching records" : "Nothing here yet"} />
          )}

          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-slate-500">Page {list.page || 1} of {Math.max(list.pages || 0, 1)}</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:flex-none"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
              </button>
              <button
                type="button"
                disabled={page >= (list.pages || 0) || loading}
                onClick={() => setPage((value) => value + 1)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:flex-none"
              >
                Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
