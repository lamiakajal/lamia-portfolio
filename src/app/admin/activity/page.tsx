// ==========================================
// Page: Visitor activity  (/admin/activity) - admin only
// Who visited, which pages, from where, who signed in, who shared a post.
// ==========================================

import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Outfit } from "next/font/google";
import { Activity } from "lucide-react";
import ActivityFeed from "@/components/admin/ActivityFeed";
import AdminTabs from "@/components/admin/AdminTabs";
import CompanyLink from "@/components/admin/CompanyLink";
import VisitorList from "@/components/admin/VisitorList";
import NotAdmin from "@/components/blog/NotAdmin";
import { getSession, isAdminEmail, isAdminUser } from "@/lib/session";
import { getActivityFeed, getTrafficStats } from "@/lib/track";
import { friendlyPath, type ActivityItem } from "@/lib/track-types";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visitor activity | Lamia Kajal", robots: { index: false } };

type Stats = Awaited<ReturnType<typeof getTrafficStats>>;

function Top({ title, rows, label }: { title: string; rows: { _id: string | null; count: number }[]; label?: (v: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="rounded-3xl bg-card border border-line p-5">
      <h3 className={`text-sm font-bold text-strong mb-3 ${outfit.className}`}>{title}</h3>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-500">No data yet.</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((r) => (
            <li key={String(r._id)}>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate text-slate-300">{label ? label(String(r._id)) : String(r._id)}</span>
                <span className="tabular-nums text-slate-400">{r.count}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-pink-500/10 overflow-hidden">
                <div className="h-full rounded-full bg-linear-to-r from-pink-500 to-fuchsia-500" style={{ width: `${(r.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function ActivityPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin/activity");
  if (!isAdminUser(session.user)) {
    return <NotAdmin email={session.user.email} verified={Boolean(session.user.emailVerified)} listed={isAdminEmail(session.user.email)} />;
  }

  let feed: ActivityItem[] = [];
  let stats: Stats | null = null;
  try {
    [feed, stats] = await Promise.all([getActivityFeed(), getTrafficStats()]);
  } catch {
    stats = null;
  }

  const maxDaily = stats ? Math.max(1, ...stats.daily.map((d) => d.count)) : 1;

  return (
    <section className="w-full pt-6 pb-24">
      <div className="w-full max-w-5xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10 space-y-8">
        <h1 className={`flex items-center gap-3 text-3xl font-extrabold text-strong ${outfit.className}`}>
          <Activity className="text-pink-400" /> Visitor activity
        </h1>

        <AdminTabs
          tabs={[
            { label: "Visitors", content: <VisitorList /> },
            {
              label: "Numbers",
              content: !stats ? (
                <p className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-500">
                  Could not load the numbers. Is MONGODB_URI set correctly?
                </p>
              ) : (
                <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Visits today", value: stats.visits.today, sub: `${stats.unique.today} different people` },
                { label: "Visits, last 7 days", value: stats.visits.week, sub: `${stats.unique.week} different people` },
                { label: "Visits, last 30 days", value: stats.visits.month, sub: `${stats.unique.month} different people` },
                { label: "Last 7 days", value: stats.logins7 + stats.signups7, sub: `${stats.signups7} new accounts, ${stats.shares7} shares` },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl bg-card border border-line p-5">
                  <p className="text-xs text-slate-400">{c.label}</p>
                  <p className={`mt-1 text-3xl font-extrabold text-strong tabular-nums ${outfit.className}`}>{c.value}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{c.sub}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-card border border-line p-5">
              <h3 className={`text-sm font-bold text-strong mb-4 ${outfit.className}`}>Visits per day (last 14 days)</h3>
              {stats.daily.length === 0 ? (
                <p className="text-xs text-slate-500">No data yet.</p>
              ) : (
                <div className="flex items-end gap-2 h-32">
                  {stats.daily.map((d) => (
                    <div key={String(d._id)} className="flex-1 flex flex-col items-center justify-end gap-1 h-full" title={`${d._id}: ${d.count}`}>
                      <span className="text-[10px] text-slate-500 tabular-nums">{d.count}</span>
                      <div className="w-full rounded-t-md bg-linear-to-t from-pink-600 to-fuchsia-400" style={{ height: `${Math.max(6, (d.count / maxDaily) * 85)}%` }} />
                      <span className="text-[9px] text-slate-500">{String(d._id).slice(8)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Top title="Most visited pages (7 days)" rows={stats.pages} label={friendlyPath} />
              <Top title="Countries (30 days)" rows={stats.countries} />
              <Top title="Devices (30 days)" rows={stats.devices} />
              <Top title="Where visitors came from (30 days)" rows={stats.referrers} />
              <Top title="Blog shares by app (30 days)" rows={stats.shareBy} />
            </div>
                </div>
              ),
            },
            {
              label: "Company links",
              content: (
                <div className="space-y-4">
                  <CompanyLink />
                  {stats && (
          <div className="rounded-3xl bg-card border border-line p-5">
            <h2 className={`text-sm font-bold text-strong mb-1 ${outfit.className}`}>Company links (last 90 days)</h2>
            <p className="text-xs text-slate-500 mb-3 break-all">
              Share a link like https://www.lamiakajal.com/?ref=companyname
            </p>
            {stats.companies.length === 0 ? (
              <p className="text-xs text-slate-500">No visits from a company link yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {stats.companies.map((c) => (
                  <li key={c.ref} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-sm">
                    <span className="font-semibold text-strong break-all">{c.ref}</span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {c.views} page views, {c.people} {c.people === 1 ? "person" : "people"}, last on{" "}
                      {new Date(c.last).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
                  )}
                </div>
              ),
            },
            { label: "Live feed", content: <ActivityFeed initial={feed} /> },
          ]}
        />

        <p className="text-xs text-slate-500 leading-relaxed">
          Your own visits are not counted. Robots (Google, link previews) are ignored. Only the country, region and city (from the
          visitor&apos;s network, no IP address stored) are kept, and records older than 90 days are deleted automatically.
        </p>
      </div>
    </section>
  );
}
