"use client";

import React, { useMemo, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import AiInvoiceModal from "@/components/AiInvoiceModal";
import { invoicesStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";
import { setNavState } from "@/lib/navState";
import {
    API_BASE,
    generateInvoiceWithAi,
    mapBusinessProfileForAi,
    resolveImageUrl,
} from "@/lib/api";
import {
    hasValidInvoiceItems,
    prepareAiInvoiceForCreate,
} from "@/lib/aiInvoice.mjs";

/* ---------- helpers ---------- */
function normalizeInvoiceFromServer(inv = {}) {
    const id = inv.invoiceNumber || inv.id || inv._id || String(inv._id || "");
    const amount =
        inv.total ??
        inv.amount ??
        (inv.subtotal !== undefined ? inv.subtotal + (inv.tax ?? 0) : 0);
    const status = inv.status ?? inv.statusLabel ?? "Draft";

    // Resolve any image/url fields so frontend doesn't try to load localhost from deployed client
    const logo = resolveImageUrl(
        inv.logoDataUrl ?? inv.logoUrl ?? inv.logo ?? null
    );
    const stamp = resolveImageUrl(
        inv.stampDataUrl ?? inv.stampUrl ?? inv.stamp ?? null
    );
    const signature = resolveImageUrl(
        inv.signatureDataUrl ?? inv.signatureUrl ?? inv.signature ?? null
    );

    return {
        ...inv,
        id,
        amount,
        status,
        // normalized image fields (safe for deployed frontend)
        logo,
        stamp,
        signature,
    };
}

function normalizeClient(raw) {
    if (!raw) return { name: "", email: "", address: "", phone: "" };
    if (typeof raw === "string")
        return { name: raw, email: "", address: "", phone: "" };
    if (typeof raw === "object") {
        return {
            name: raw.name ?? raw.company ?? raw.client ?? "",
            email: raw.email ?? raw.emailAddress ?? "",
            address: raw.address ?? "",
            phone: raw.phone ?? raw.contact ?? "",
        };
    }
    return { name: "", email: "", address: "", phone: "" };
}

function formatCurrency(amount = 0, currency = "USD") {
    try {
        if (currency === "USD") {
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(amount);
        }
        if (currency === "EUR") {
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "EUR",
            }).format(amount);
        }
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
        }).format(amount);
    } catch {
        return `${currency} ${amount}`;
    }
}

/* ---------- date formatting helper: MM/DD/YYYY (e.g. 12/07/2025) ---------- */
function formatDate(dateInput) {
    if (!dateInput) return "—";
    const d = dateInput instanceof Date ? dateInput : new Date(String(dateInput));
    if (Number.isNaN(d.getTime())) return "—";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
}

/* icons (same as you had) */
const SearchIcon = ({ className = "w-4 h-4" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" />
    </svg>
);
const SortIcon = ({ className = "w-4 h-4", direction = "asc" }) => (
    <svg
        className={`${className} ${direction === "desc" ? "rotate-180" : ""}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M7 15l5 5 5-5M7 9l5-5 5 5" />
    </svg>
);
const FilterIcon = ({ className = "w-4 h-4" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
    </svg>
);
const PlusIcon = ({ className = "w-4 h-4" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M12 5v14m-7-7h14" />
    </svg>
);
const EyeIcon = ({ className = "w-4 h-4" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);
const ResetIcon = ({ className = "w-4 h-4" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
    >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
    </svg>
);

/* Pagination component */
function Pagination({ page, totalPages, onChange }) {
    if (totalPages <= 1) return null;
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return (
        <div className={invoicesStyles.pagination}>
            <div className={invoicesStyles.paginationText}>
                Page {page} of {totalPages}
            </div>
            <div className={invoicesStyles.paginationControls}>
                <button
                    type="button"
                    onClick={() => onChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className={invoicesStyles.paginationButton}
                >
                    Previous
                </button>
                <div className={invoicesStyles.paginationNumbers}>
                    {pages.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onChange(p)}
                            className={`${invoicesStyles.paginationNumber} ${p === page
                                    ? invoicesStyles.paginationNumberActive
                                    : invoicesStyles.paginationNumberInactive
                                }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => onChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className={invoicesStyles.paginationButton}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

async function loadInvoicesFromApi(obtainToken) {
    const token = await obtainToken();
    const headers = { Accept: "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/api/invoices`, {
        method: "GET",
        headers,
    });
    if (res.status === 401) {
        return { unauthorized: true, invoices: [] };
    }
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || `Failed to fetch (${res.status})`);
    }
    const json = await res.json().catch(() => null);
    const raw = Array.isArray(json?.data) ? json.data : json || [];
    return { unauthorized: false, invoices: raw.map(normalizeInvoiceFromServer) };
}

/* ---------- Component ---------- */
export default function InvoicesPage() {
    const router = useRouter();
    const { getToken, isSignedIn } = useAuth();

    // helper to obtain token (with a forceRefresh retry)
    const obtainToken = useCallback(async () => {
        if (typeof getToken !== "function") return null;
        try {
            let token = await getToken({ template: "default" }).catch(() => null);
            if (!token) {
                token = await getToken({ forceRefresh: true }).catch(() => null);
            }
            return token;
        } catch {
            return null;
        }
    }, [getToken]);

    const [allInvoices, setAllInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // filters
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [perPage, setPerPage] = useState(6);

    // sorting/pagination
    const [sortBy, setSortBy] = useState({ key: "issueDate", dir: "desc" });
    const [page, setPage] = useState(1);

    // AI modal
    const [aiOpen, setAiOpen] = useState(false);

    // fetch invoices from backend (auth-aware)
    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await loadInvoicesFromApi(obtainToken);
            if (result.unauthorized) {
                setError("Unauthorized. Please sign in.");
                setAllInvoices([]);
                return;
            }
            setAllInvoices(result.invoices);
        } catch (err) {
            console.error("fetchInvoices error:", err);
            setError(err?.message || "Failed to load invoices");
            // keep existing list if any
        } finally {
            setLoading(false);
        }
    }, [obtainToken]);

    useEffect(() => {
        let cancelled = false;
        async function syncInvoices() {
            try {
                const result = await loadInvoicesFromApi(obtainToken);
                if (cancelled) return;
                if (result.unauthorized) {
                    setError("Unauthorized. Please sign in.");
                    setAllInvoices([]);
                } else {
                    setError(null);
                    setAllInvoices(result.invoices);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("fetchInvoices error:", err);
                    setError(err?.message || "Failed to load invoices");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        syncInvoices();
        return () => {
            cancelled = true;
        };
    }, [obtainToken, isSignedIn]);

    // client-side filtering/sorting (same logic)
    const filtered = useMemo(() => {
        let arr = Array.isArray(allInvoices) ? allInvoices.slice() : [];

        if (search.trim()) {
            const q = search.toLowerCase();
            arr = arr.filter((i) => {
                const client = normalizeClient(i.client);
                return (
                    (client.name && client.name.toLowerCase().includes(q)) ||
                    (client.email && client.email.toLowerCase().includes(q)) ||
                    (i.id && i.id.toLowerCase().includes(q)) ||
                    String(i.invoiceNumber || "")
                        .toLowerCase()
                        .includes(q) ||
                    String(i.fromEmail || i.email || "")
                        .toLowerCase()
                        .includes(q) ||
                    String(i.fromBusinessName || i.company || "")
                        .toLowerCase()
                        .includes(q)
                );
            });
        }

        if (status !== "all")
            arr = arr.filter(
                (i) =>
                    (i.status || "").toString().toLowerCase() ===
                    status.toString().toLowerCase()
            );

        if (from || to) {
            arr = arr.filter((i) => {
                const d = new Date(i.issueDate || i.date || i.createdAt).setHours(
                    0,
                    0,
                    0,
                    0
                );
                if (from) {
                    const f = new Date(from).setHours(0, 0, 0, 0);
                    if (d < f) return false;
                }
                if (to) {
                    const t = new Date(to).setHours(23, 59, 59, 999);
                    if (d > t) return false;
                }
                return true;
            });
        }

        arr.sort((a, b) => {
            const ak = a[sortBy.key];
            const bk = b[sortBy.key];

            if (typeof ak === "number" && typeof bk === "number")
                return sortBy.dir === "asc" ? ak - bk : bk - ak;

            const ad = Date.parse(ak || a.issueDate || a.dueDate || "");
            const bd = Date.parse(bk || b.issueDate || b.dueDate || "");
            if (!isNaN(ad) && !isNaN(bd))
                return sortBy.dir === "asc" ? ad - bd : bd - ad;

            const as = (ak || "").toString().toLowerCase();
            const bs = (bk || "").toString().toLowerCase();
            if (as < bs) return sortBy.dir === "asc" ? -1 : 1;
            if (as > bs) return sortBy.dir === "asc" ? 1 : -1;
            return 0;
        });

        return arr;
    }, [allInvoices, search, status, from, to, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * perPage;
    const pageData = filtered.slice(startIndex, startIndex + perPage);

    function handleSort(key) {
        setSortBy((s) =>
            s.key === key
                ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
                : { key, dir: "asc" }
        );
    }

    function openInvoice(inv) {
        const found = allInvoices.find((x) => x && x.id === inv.id) || inv;
        setNavState(inv.id, found);
        router.push(`/app/invoices/${inv.id}/preview`);
    }

    // delete invoice (backend)
    async function handleDeleteInvoice(inv) {
        if (!inv?.id) return;
        if (!confirm(`Delete invoice ${inv.id}? This cannot be undone.`)) return;
        try {
            const token = await obtainToken();
            if (!token) {
                alert("Delete requires authentication. Please sign in.");
                router.push("/login");
                return;
            }
            const res = await fetch(
                `${API_BASE}/api/invoices/${encodeURIComponent(inv.id)}`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            if (res.status === 401) {
                alert("Unauthorized. Please sign in.");
                router.push("/login");
                return;
            }
            if (!res.ok) {
                const json = await res.json().catch(() => null);
                throw new Error(json?.message || `Delete failed (${res.status})`);
            }
            await fetchInvoices();
            alert("Invoice deleted.");
        } catch (err) {
            console.error("deleteInvoice error:", err);
            alert(err?.message || "Failed to delete invoice.");
        }
    }

    // AI flow: call AI -> create invoice on backend (requires auth).
    // NOTE: If the AI provider returns quota/429 (or any non-ok), this function throws
    // an Error with a readable message — the modal will display it.
    async function handleGenerateFromAI(rawText, files = {}) {
        const token = await obtainToken();
        if (!token) {
            throw new Error("Please sign in to generate and save an invoice.");
        }

        if (API_BASE) {
            const aiData = await generateInvoiceWithAi({
                token,
                prompt: rawText,
                files,
            });

            const profileRes = await fetch(
                `${API_BASE}/api/businessProfile/me`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                }
            );
            let businessProfile = null;
            if (profileRes.status !== 204) {
                if (!profileRes.ok) {
                    throw new Error(
                        `Could not load business profile assets (${profileRes.status}).`
                    );
                }
                const profileJson = await profileRes.json();
                businessProfile = profileJson?.data ?? profileJson;
                if (!businessProfile || typeof businessProfile !== "object") {
                    throw new Error("Business profile response was invalid.");
                }
            }

            const invoiceToSave = prepareAiInvoiceForCreate(
                aiData,
                mapBusinessProfileForAi(businessProfile)
            );

            // If the prompt/files didn't yield any line items with descriptions,
            // open the unsaved draft in the editor instead of failing POST /api/invoices with 400.
            if (!hasValidInvoiceItems(invoiceToSave)) {
                const draft = {
                    ...invoiceToSave,
                    items: [{ id: "1", description: "", qty: 1, unitPrice: "" }],
                };
                setNavState("new", draft);
                setAiOpen(false);
                router.push("/app/invoices/new");
                return;
            }

            const createRes = await fetch(`${API_BASE}/api/invoices`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(invoiceToSave),
            });

            if (!createRes.ok) {
                const errText = await createRes.text().catch(() => null);
                let errJson = null;
                try {
                    errJson = errText ? JSON.parse(errText) : null;
                } catch {}
                const errMsg =
                    (errJson && (errJson.message || errJson.detail)) ||
                    errText ||
                    `Create failed (${createRes.status})`;
                throw new Error(errMsg);
            }

            const createJson = await createRes.json().catch(() => null);
            const createdRaw = createJson?.data || createJson;
            const saved = normalizeInvoiceFromServer(createdRaw);
            await fetchInvoices();
            setAiOpen(false);
            const targetId = createdRaw?._id || saved.id;
            setNavState(targetId, createdRaw);
            router.push(`/app/invoices/${targetId}/edit`);
            return;
        }

        if (Object.values(files).some(Boolean)) {
            throw new Error("File uploads require the AI server to be configured.");
        }
    }

    // Helper: client initial
    const getClientInitial = (client) => {
        const c = normalizeClient(client);
        return c.name ? c.name.charAt(0).toUpperCase() : "C";
    };

    const sortLabels = {
        issueDate: "Issue Date",
        client: "Client",
        amount: "Amount",
        status: "Status",
        dueDate: "Due Date",
    };

    return (
        <div className={invoicesStyles.pageContainer}>
            {/* Header */}
            <div className={invoicesStyles.headerContainer}>
                <div>
                    <h1 className={invoicesStyles.headerTitle}>Invoices</h1>
                    <p className={invoicesStyles.headerSubtitle}>
                        Search, filter, and manage all your client invoices
                    </p>
                </div>

                <div className={invoicesStyles.headerActions}>
                    <button
                        type="button"
                        onClick={() => setAiOpen(true)}
                        className={invoicesStyles.aiButton}
                    >
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-blue-600 text-[10px] font-bold text-white">
                            AI
                        </span>
                        Create with AI
                    </button>

                    <button
                        type="button"
                        onClick={() => router.push("/app/create-invoice")}
                        className={invoicesStyles.createButton}
                    >
                        <PlusIcon className="w-4 h-4" />
                        Create Invoice
                    </button>
                </div>
            </div>

            {/* Error banner */}
            {error && (
                <div
                    role="alert"
                    className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="font-medium">{error}</div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => fetchInvoices()}
                                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-rose-800 hover:bg-rose-100 text-xs font-semibold transition"
                            >
                                Retry
                            </button>
                            {String(error).toLowerCase().includes("unauthorized") && (
                                <button
                                    type="button"
                                    onClick={() => router.push("/login")}
                                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition"
                                >
                                    Sign in
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className={invoicesStyles.statsGrid}>
                <div className={invoicesStyles.statCard}>
                    <div className={invoicesStyles.statValue}>{allInvoices.length}</div>
                    <div className={invoicesStyles.statLabel}>Total Invoices</div>
                </div>
                <div className={invoicesStyles.statCard}>
                    <div className={invoicesStyles.statValue}>
                        {
                            allInvoices.filter(
                                (inv) => (inv.status || "").toString().toLowerCase() === "paid"
                            ).length
                        }
                    </div>
                    <div className={invoicesStyles.statLabel}>Paid</div>
                </div>
                <div className={invoicesStyles.statCard}>
                    <div className={invoicesStyles.statValue}>
                        {
                            allInvoices.filter((inv) =>
                                ["unpaid", "overdue"].includes(
                                    (inv.status || "").toString().toLowerCase()
                                )
                            ).length
                        }
                    </div>
                    <div className={invoicesStyles.statLabel}>Unpaid</div>
                </div>
                <div className={invoicesStyles.statCard}>
                    <div className={invoicesStyles.statValue}>
                        {
                            allInvoices.filter(
                                (inv) => (inv.status || "").toString().toLowerCase() === "draft"
                            ).length
                        }
                    </div>
                    <div className={invoicesStyles.statLabel}>Drafts</div>
                </div>
            </div>

            {/* Filters */}
            <div className={invoicesStyles.filtersCard}>
                <div className={invoicesStyles.filtersHeader}>
                    <div className={invoicesStyles.filtersHeaderLeft}>
                        <div className={invoicesStyles.filtersIconContainer}>
                            <FilterIcon className="w-5 h-5" />
                        </div>
                        <h2 className={invoicesStyles.filtersTitle}>Filters & Search</h2>
                    </div>
                    <div className={invoicesStyles.filtersCount}>
                        Showing{" "}
                        <span className={invoicesStyles.filtersCountNumber}>
                            {filtered.length}
                        </span>{" "}
                        of {allInvoices.length} invoices
                    </div>
                </div>

                <div className={invoicesStyles.filtersGrid}>
                    <div className={invoicesStyles.searchContainer}>
                        <label
                            htmlFor="invoice-search"
                            className={invoicesStyles.filterLabel}
                        >
                            Search Invoices
                        </label>
                        <div className={invoicesStyles.searchInputContainer}>
                            <div className={invoicesStyles.searchIcon}>
                                <SearchIcon className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                                id="invoice-search"
                                name="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                onKeyDown={(e) => e.key === "Enter" && setPage(1)}
                                placeholder="Search by client, invoice ID, email..."
                                className={invoicesStyles.searchInput}
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="status-filter"
                            className={invoicesStyles.filterLabel}
                        >
                            Status
                        </label>
                        <select
                            id="status-filter"
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                            className={invoicesStyles.selectInput}
                        >
                            <option value="all">All Status</option>
                            <option value="Paid">Paid</option>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Overdue">Overdue</option>
                            <option value="Draft">Draft</option>
                        </select>
                    </div>

                    <div className={invoicesStyles.dateRangeContainer}>
                        <label className={invoicesStyles.filterLabel}>Date Range</label>
                        <div className={invoicesStyles.dateRangeFlex}>
                            <input
                                id="from-date"
                                name="from"
                                type="date"
                                value={from}
                                onChange={(e) => {
                                    setFrom(e.target.value);
                                    setPage(1);
                                }}
                                className={invoicesStyles.dateInput}
                                aria-label="Start date"
                            />
                            <div className={invoicesStyles.dateSeparator}>
                                <span className={invoicesStyles.dateSeparatorText}>to</span>
                            </div>
                            <input
                                id="to-date"
                                name="to"
                                type="date"
                                value={to}
                                onChange={(e) => {
                                    setTo(e.target.value);
                                    setPage(1);
                                }}
                                className={invoicesStyles.dateInput}
                                aria-label="End date"
                            />
                        </div>
                    </div>
                </div>

                <div className={invoicesStyles.filtersFooter}>
                    <div className={invoicesStyles.perPageContainer}>
                        <label htmlFor="per-page" className={invoicesStyles.perPageLabel}>
                            Show
                        </label>
                        <select
                            id="per-page"
                            value={perPage}
                            onChange={(e) => {
                                setPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className={invoicesStyles.perPageSelect}
                        >
                            <option value={6}>6 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={20}>20 per page</option>
                        </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setStatus("all");
                                setFrom("");
                                setTo("");
                                setPage(1);
                            }}
                            className={invoicesStyles.resetButton}
                        >
                            <ResetIcon className="w-4 h-4" /> Reset Filters
                        </button>
                        <button
                            type="button"
                            onClick={() => fetchInvoices()}
                            className={invoicesStyles.resetButton}
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className={invoicesStyles.tableCard}>
                <div className={invoicesStyles.tableHeader}>
                    <div className={invoicesStyles.tableHeaderContent}>
                        <div>
                            <h3 className={invoicesStyles.tableTitle}>All Invoices</h3>
                            <p className={invoicesStyles.tableSubtitle}>
                                Sorted by{" "}
                                <span className={invoicesStyles.tableSubtitleBold}>
                                    {sortLabels[sortBy.key] || sortBy.key}
                                </span>{" "}
                                ·{" "}
                                <span className={invoicesStyles.tableSubtitleBold}>
                                    {sortBy.dir === "asc" ? "Ascending" : "Descending"}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                <div className={`invoices-list-desktop ${invoicesStyles.tableContainer}`}>
                    <table className={invoicesStyles.table}>
                        <thead>
                            <tr className={invoicesStyles.tableHead}>
                                <th
                                    onClick={() => handleSort("client")}
                                    className={invoicesStyles.tableHeaderCell}
                                >
                                    <div className={invoicesStyles.tableHeaderContent}>
                                        Client{" "}
                                        <SortIcon
                                            direction={sortBy.key === "client" ? sortBy.dir : "asc"}
                                        />
                                    </div>
                                </th>
                                <th
                                    onClick={() => handleSort("amount")}
                                    className={invoicesStyles.tableHeaderCell}
                                >
                                    <div className={invoicesStyles.tableHeaderContent}>
                                        Amount{" "}
                                        <SortIcon
                                            direction={sortBy.key === "amount" ? sortBy.dir : "asc"}
                                        />
                                    </div>
                                </th>
                                <th
                                    onClick={() => handleSort("status")}
                                    className={invoicesStyles.tableHeaderCell}
                                >
                                    <div className={invoicesStyles.tableHeaderContent}>
                                        Status{" "}
                                        <SortIcon
                                            direction={sortBy.key === "status" ? sortBy.dir : "asc"}
                                        />
                                    </div>
                                </th>
                                <th
                                    onClick={() => handleSort("dueDate")}
                                    className={invoicesStyles.tableHeaderCell}
                                >
                                    <div className={invoicesStyles.tableHeaderContent}>
                                        Due Date{" "}
                                        <SortIcon
                                            direction={sortBy.key === "dueDate" ? sortBy.dir : "asc"}
                                        />
                                    </div>
                                </th>
                                <th className={invoicesStyles.tableHeaderCellRight}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={invoicesStyles.tableBody}>
                            {pageData.map((inv) => {
                                const client = normalizeClient(inv.client);
                                const clientInitial = getClientInitial(inv.client);
                                return (
                                    <tr key={inv.id} className={invoicesStyles.tableRow}>
                                        <td className={invoicesStyles.clientCell}>
                                            <div className={invoicesStyles.clientContainer}>
                                                <div className={invoicesStyles.clientAvatar}>
                                                    {clientInitial}
                                                </div>
                                                <div>
                                                    <div className={invoicesStyles.clientInfo}>
                                                        {client.name || inv.company || inv.id}
                                                    </div>
                                                    <div className={invoicesStyles.clientId}>
                                                        {inv.id}
                                                    </div>
                                                    <div className={invoicesStyles.clientEmail}>
                                                        {client.email || inv.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={invoicesStyles.amountCell}>
                                            {formatCurrency(inv.amount || 0, inv.currency)}
                                        </td>
                                        <td className={invoicesStyles.statusCell}>
                                            <StatusBadge
                                                status={inv.status}
                                                size="default"
                                                showIcon
                                            />
                                        </td>
                                        <td className={invoicesStyles.dateCell}>
                                            {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                                        </td>
                                        <td className={invoicesStyles.actionsCell}>
                                            <div className={invoicesStyles.actionsContainer}>
                                                <button
                                                    type="button"
                                                    onClick={() => openInvoice(inv)}
                                                    className={invoicesStyles.viewButton}
                                                >
                                                    <EyeIcon className={invoicesStyles.buttonIcon} /> View
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteInvoice(inv)}
                                                    className={invoicesStyles.sendButton}
                                                    title="Delete invoice"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {pageData.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="5" className={invoicesStyles.emptyState}>
                                        <div className={invoicesStyles.emptyStateText}>
                                            <div className={invoicesStyles.emptyStateIconContainer}>
                                                <SearchIcon className={invoicesStyles.emptyStateIcon} />
                                            </div>
                                            <div className={invoicesStyles.emptyStateTitle}>
                                                No invoices found
                                            </div>
                                            <p className={invoicesStyles.emptyStateMessage}>
                                                Try adjusting your search filters or create a new
                                                invoice to get started.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => router.push("/app/create-invoice")}
                                                className={invoicesStyles.emptyStateAction}
                                            >
                                                Create your first invoice
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            {loading && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center text-sm text-slate-500">
                                        Loading invoices...
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="invoices-mobile-list p-4">
                    <div className="invoices-mobile-controls mb-4 flex-wrap items-center gap-2">
                        <label
                            htmlFor="mobile-invoice-sort"
                            className="text-sm font-medium text-gray-700"
                        >
                            Sort
                        </label>
                        <select
                            id="mobile-invoice-sort"
                            value={sortBy.key}
                            onChange={(event) => {
                                const key = event.target.value;
                                setSortBy((current) => ({
                                    key,
                                    dir: current.key === key ? current.dir : "asc",
                                }));
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                        >
                            <option value="issueDate">Issue date</option>
                            <option value="client">Client</option>
                            <option value="amount">Amount</option>
                            <option value="status">Status</option>
                            <option value="dueDate">Due date</option>
                        </select>
                        <button
                            type="button"
                            onClick={() =>
                                setSortBy((current) => ({
                                    ...current,
                                    dir: current.dir === "asc" ? "desc" : "asc",
                                }))
                            }
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700"
                        >
                            {sortBy.dir === "asc" ? "Ascending" : "Descending"}
                        </button>
                    </div>
                    <div className="space-y-3">
                        {pageData.map((inv) => {
                            const client = normalizeClient(inv.client);
                            const clientInitial = getClientInitial(inv.client);
                            return (
                                <article
                                    key={inv.id}
                                    className="rounded-xl border border-gray-200 bg-white p-4"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-medium text-blue-700">
                                            {clientInitial}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="break-words font-medium text-gray-900">
                                                {client.name || inv.company || inv.id}
                                            </div>
                                            <div className="break-all text-xs text-gray-500">
                                                {inv.id}
                                            </div>
                                            {(client.email || inv.email) && (
                                                <div className="break-all text-xs text-gray-500">
                                                    {client.email || inv.email}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                        <StatusBadge
                                            status={inv.status}
                                            size="default"
                                            showIcon
                                        />
                                        <div className="text-right">
                                            <div className="text-xs text-gray-500">Amount</div>
                                            <div className="whitespace-nowrap font-semibold text-gray-900">
                                                {formatCurrency(inv.amount || 0, inv.currency)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-600">
                                        Due date: {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                                    </div>
                                    <div className="mt-3 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openInvoice(inv)}
                                            className={invoicesStyles.viewButton}
                                        >
                                            <EyeIcon className={invoicesStyles.buttonIcon} />
                                            View
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteInvoice(inv)}
                                            className={invoicesStyles.sendButton}
                                            title="Delete invoice"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                        {pageData.length === 0 && !loading && (
                            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
                                <div className="font-medium text-lg">No invoices found</div>
                                <p className="mt-2 text-sm text-gray-500">
                                    Try adjusting your search filters or create a new invoice.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => router.push("/app/create-invoice")}
                                    className={invoicesStyles.emptyStateAction}
                                >
                                    Create your first invoice
                                </button>
                            </div>
                        )}
                        {loading && pageData.length === 0 && (
                            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-600">
                                Loading invoices...
                            </div>
                        )}
                    </div>
                </div>

                {pageData.length > 0 && (
                    <div className={invoicesStyles.paginationContainer}>
                        <Pagination
                            page={currentPage}
                            totalPages={totalPages}
                            onChange={(p) => setPage(p)}
                        />
                    </div>
                )}
            </div>

            {/* AI modal */}
            <AiInvoiceModal
                open={aiOpen}
                onClose={() => setAiOpen(false)}
                onGenerate={handleGenerateFromAI}
                initialText=""
            />
        </div>
    );
}
