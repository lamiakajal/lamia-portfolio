// ==========================================
// Component: VisitorList - searchable, filterable list of visitors (admin only)
// ==========================================

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { friendlyPath, type VisitorSummary } from "@/lib/track-types";

const RANGES = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const FILTERS: { id: string; label: string; test: (v: VisitorSummary) => boolean }[] = [
  { id: "all", label: "Everyone", test: () => true },
  { id: "named", label: "With a name", test: (v) => Boolean(v.name) },
  { id: "company", label: "Company link", test: (v) => Boolean(v.ref) },
  { id: "returning", label: "Returning", test: (v) => v.returning },
];

const time = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  });

const place = (v: VisitorSummary) => [v.city, v.region, v.country].filter(Boolean).join(", ") || "Unknown place";

/** A cell starting with = + - @ could run as a formula in Excel: keep it as text */
const cell = (value: string | number) => {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

function exportCsv(list: VisitorSummary[]) {
  const head = ["Name", "Country", "Region", "City", "Device", "Browser", "Referrer", "Company", "Pages", "Views", "First seen (BD)", "Last seen (BD)", "Status"];
  const rows = list.map((v) => [
    v.name ?? "Visitor",
    v.country ?? "",
    v.region ?? "",
    v.city ?? "",
    v.device,
    v.browser,
    v.referrer ?? "",
    v.ref ?? "",
    v.pages.map((p) => p.path).join(" "),
    v.views,
    time(v.firstSeen),
    time(v.lastSeen),
    v.returning ? "Returning" : "New",
  ]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "visitors.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full border border-pink-500/30 bg-pink-500/10 px-2.5 py-0.5 text-xs font-semibold text-pink-300">
    {children}
  </span>
);

const chip = (on: boolean) =>
  `min-h-10 rounded-full border px-4 text-xs font-semibold ${
    on ? "border-pink-500/60 bg-pink-500/15 text-strong" : "border-line bg-card text-slate-300 hover:text-pink-400"
  }`;

export default function VisitorList() {
  const [days, setDays] = useState(30);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [data, setData] = useState<{ days: number; list: VisitorSummary[] } | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/visitors?days=${days}`, { cache: "no-store" });
      const body = (await res.json()) as { ok?: boolean; visitors?: VisitorSummary[]; error?: string };
      if (!body.ok || !body.visitors) throw new Error(body.error);
      setData({ days, list: body.visitors });
      setError("");
    } catch {
      setError("Could not load visitors. Try again.");
    }
  }, [days]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const again = setInterval(load, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [load]);

  const needle = query.trim().toLowerCase();
  const loading = data?.days !== days;
  const test = FILTERS.find((f) => f.id === filter)!.test;
  const shown = (data?.list ?? []).filter(
    (v) =>
      test(v) &&
      (!needle ||
        [v.name, place(v), v.device, v.browser, v.referrer, v.ref, ...v.pages.map((p) => friendlyPath(p.path))]
          .join(" ")
          .toLowerCase()
          .includes(needle)),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-0 flex-1 basis-60">
          <span className="sr-only">Search visitors</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, country, page, company"
            className="w-full min-h-11 rounded-full border border-line bg-card pl-9 pr-4 text-sm text-strong"
          />
        </label>
        <button type="button" onClick={load} className={`${chip(false)} inline-flex items-center gap-2`}>
          <RefreshCw size={14} aria-hidden /> Refresh
        </button>
        <button type="button" onClick={() => exportCsv(shown)} disabled={!shown.length} className={`${chip(false)} inline-flex items-center gap-2 disabled:opacity-50`}>
          <Download size={14} aria-hidden /> CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Time range">
        {RANGES.map((r) => (
          <button key={r.days} type="button" aria-pressed={days === r.days} onClick={() => setDays(r.days)} className={chip(days === r.days)}>
            {r.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={chip(filter === f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-400" role="status">
        {error || (loading ? "Loading..." : `${shown.length} ${shown.length === 1 ? "visitor" : "visitors"}. Times are Bangladesh time.`)}
      </p>

      <ul className="space-y-3">
        {!loading &&
          shown.map((v) => (
            <li key={v.id} className="rounded-2xl border border-line bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-strong break-all">{v.name ?? "Visitor"}</p>
                <Badge>{v.returning ? "Returning" : "New"}</Badge>
                {v.name && <Badge>{v.signedIn ? "Signed in" : "From contact form"}</Badge>}
                {v.ref && <Badge>ref: {v.ref}</Badge>}
                <p className="ml-auto text-xs text-slate-400">{time(v.lastSeen)}</p>
              </div>
              <dl className="mt-3 grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Location", place(v)],
                  ["Device", `${v.device}, ${v.browser}`],
                  ["Came from", v.referrer ?? "Direct or unknown"],
                  ["First seen", time(v.firstSeen)],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-slate-400">{label}</dt>
                    <dd className="text-strong break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              {v.pages.length > 0 && (
                <details className="mt-3 text-xs">
                  <summary className="cursor-pointer py-1 font-semibold text-pink-400">
                    {v.pages.length} {v.pages.length === 1 ? "page" : "pages"}, {v.views} views
                  </summary>
                  <ul className="mt-2 space-y-1 text-slate-300">
                    {v.pages.map((p) => (
                      <li key={p.path} className="break-all">
                        {friendlyPath(p.path)} ({p.count})
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
      </ul>
      {!loading && !error && shown.length === 0 && (
        <p className="rounded-2xl border border-line bg-card p-8 text-center text-sm text-slate-300">No visitors match.</p>
      )}
    </div>
  );
}
