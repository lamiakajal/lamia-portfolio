// ==========================================
// Component: VisitorList - searchable, filterable list of visitors (admin only)
// ==========================================

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { duration, friendlyPath, type VisitorReport, type VisitorSummary } from "@/lib/track-types";

const RANGES = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const FILTERS: { id: string; label: string; test: (v: VisitorSummary) => boolean }[] = [
  { id: "all", label: "Everyone", test: () => true },
  { id: "online", label: "Online now", test: (v) => v.online },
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
  const head = ["Name", "Country", "Region", "City", "Device", "Browser", "Came from", "Company", "Pages", "Views", "Visits", "Seconds on site", "First seen (BD)", "Last seen (BD)", "Status"];
  const rows = list.map((v) => [
    v.name ?? "Visitor",
    v.country ?? "",
    v.region ?? "",
    v.city ?? "",
    v.device,
    v.browser,
    v.source,
    v.ref ?? "",
    v.pages.map((p) => p.path).join(" "),
    v.views,
    v.visitCount,
    v.seconds,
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
  const [data, setData] = useState<{ days: number; report: VisitorReport } | null>(null);
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/visitors?days=${days}`, { cache: "no-store" });
      const body = (await res.json()) as { ok?: boolean; report?: VisitorReport; error?: string };
      if (!body.ok || !body.report) throw new Error(body.error);
      setData({ days, report: body.report });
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
  const report = data?.report;
  const shown = (report?.visitors ?? []).filter(
    (v) =>
      test(v) &&
      (!country || (v.country ?? "Unknown") === country) &&
      (!needle ||
        [v.name, place(v), v.device, v.browser, v.source, v.ref, ...v.pages.map((p) => friendlyPath(p.path))]
          .join(" ")
          .toLowerCase()
          .includes(needle)),
  );

  return (
    <div className="space-y-4">
      {report && (
        <>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ["Online now", report.totals.online],
              ["Visitors", report.totals.visitors],
              ["Visits", report.totals.visits],
              ["Average time", duration(report.totals.averageSeconds)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-card p-4">
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="mt-1 text-2xl font-extrabold text-strong tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-card p-4">
              <h2 className="text-sm font-bold text-strong">Countries</h2>
              <p className="text-xs text-slate-400">Tap a country to see only its visitors.</p>
              <ul className="mt-2 max-h-72 overflow-y-auto divide-y divide-line">
                {report.countries.map((c) => (
                  <li key={c.name}>
                    <button
                      type="button"
                      aria-pressed={country === c.name}
                      onClick={() => setCountry(country === c.name ? "" : c.name)}
                      className={`flex w-full min-h-11 items-center justify-between gap-3 px-2 text-left text-xs ${country === c.name ? "bg-pink-500/10" : ""}`}
                    >
                      <span className="font-semibold text-strong">{c.name}</span>
                      <span className="text-slate-400 tabular-nums">
                        {c.visitors} visitors, {c.visits} visits, last {time(c.last)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-card p-4">
              <h2 className="text-sm font-bold text-strong">Where visits came from</h2>
              <ul className="mt-2 max-h-72 overflow-y-auto divide-y divide-line">
                {report.sources.map((s) => (
                  <li key={s.name} className="flex min-h-11 items-center justify-between gap-3 px-2 text-xs">
                    <span className="text-strong break-all">{s.name}</span>
                    <span className="text-slate-400 tabular-nums">{s.visits}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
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
                {v.online && <Badge>Online now</Badge>}
                <p className="ml-auto text-xs text-slate-400">{time(v.lastSeen)}</p>
              </div>
              <dl className="mt-3 grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Location", place(v)],
                  ["Device", `${v.device}, ${v.browser}`],
                  ["Came from", v.source],
                  ["First seen", time(v.firstSeen)],
                  ["Visits", String(v.visitCount)],
                  ["Time on site", duration(v.seconds)],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-slate-400">{label}</dt>
                    <dd className="text-strong break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              {v.visits.length > 0 && (
                <details className="mt-3 text-xs">
                  <summary className="cursor-pointer py-1 font-semibold text-pink-400">
                    Visit history: {v.visitCount} {v.visitCount === 1 ? "visit" : "visits"}, {v.views} page views
                  </summary>
                  <ol className="mt-2 space-y-3">
                    {v.visits.map((s) => (
                      <li key={s.start} className="border-l-2 border-pink-500/40 pl-3">
                        <p className="font-semibold text-strong">
                          {time(s.start)}, stayed {duration(s.seconds)}
                        </p>
                        <p className="text-slate-400 break-all">
                          From {s.source}. Entry link: {s.entry}
                        </p>
                        <ul className="mt-1 space-y-0.5 text-slate-300">
                          {s.pages.map((p, i) => (
                            <li key={`${p.at}-${i}`} className="break-all">
                              {friendlyPath(p.path)}: {duration(p.seconds)}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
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
