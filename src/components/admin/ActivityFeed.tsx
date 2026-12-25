// ==========================================
// Component: ActivityFeed - live list of what visitors do (admin only)
// Refreshes by itself every 10 seconds.
// ==========================================

"use client";

import React, { useEffect, useState } from "react";
import { Eye, LogIn, Share2, UserPlus, Globe, Smartphone, Monitor, Tablet, BookOpen } from "lucide-react";
import { timeAgo } from "@/lib/engagement-types";
import { friendlyPath, type ActivityItem } from "@/lib/track-types";

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "visit", label: "Visits" },
  { id: "blog", label: "Blog" },
  { id: "login", label: "Logins" },
  { id: "share", label: "Shares" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

const platformName: Record<string, string> = {
  facebook: "Facebook",
  x: "X",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  copy: "a copied link",
  more: "another app",
};

function describe(a: ActivityItem): { icon: React.ReactNode; text: string } {
  const place = a.path === "/" ? "" : ` (${friendlyPath(a.path)})`;
  switch (a.type) {
    case "signup":
      return { icon: <UserPlus size={16} />, text: `${a.who} created an account` };
    case "login":
      return { icon: <LogIn size={16} />, text: `${a.who} signed in` };
    case "share":
      return {
        icon: <Share2 size={16} />,
        text: `${a.who} shared ${friendlyPath(a.path)} on ${platformName[a.platform ?? "more"] ?? "another app"}`,
      };
    default:
      return a.path.startsWith("/blog")
        ? { icon: <BookOpen size={16} />, text: `${a.who} read ${friendlyPath(a.path)}` }
        : { icon: <Eye size={16} />, text: `${a.who} opened ${friendlyPath(a.path)}${place === "" ? "" : ""}` };
  }
}

const deviceIcon = (d: string) => (d === "mobile" ? <Smartphone size={12} /> : d === "tablet" ? <Tablet size={12} /> : <Monitor size={12} />);

export default function ActivityFeed({ initial }: { initial: ActivityItem[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<FilterId>("all");

  useEffect(() => {
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch("/api/admin/activity", { cache: "no-store" });
        const data = (await res.json()) as { ok?: boolean; feed?: ActivityItem[] };
        if (!stop && data.ok && data.feed) setItems(data.feed);
      } catch {
        /* try again next time */
      }
    };
    const id = setInterval(load, 10000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);

  const shown = items.filter((a) => {
    if (filter === "all") return true;
    if (filter === "visit") return a.type === "visit";
    if (filter === "blog") return a.path.startsWith("/blog");
    if (filter === "login") return a.type === "login" || a.type === "signup";
    return a.type === "share";
  });

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 h-9 rounded-full text-xs font-semibold border transition-all active:scale-95 ${
              filter === f.id
                ? "bg-pink-500/15 border-pink-500/60 text-strong"
                : "bg-card border-line text-slate-300 hover:text-pink-400"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-2 text-xs text-slate-500">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Live
        </span>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl bg-card border border-line p-8 text-center text-sm text-slate-300">
          Nothing here yet. Open your live website in another browser (not logged in as admin) to see a visit appear.
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((a) => {
            const d = describe(a);
            const where = [a.city, a.country].filter(Boolean).join(", ");
            return (
              <li key={a.id} className="flex items-start gap-3 rounded-2xl bg-card border border-line px-4 py-3">
                <span className="mt-0.5 w-8 h-8 shrink-0 rounded-lg bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
                  {d.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-200 break-words">
                    <span className={a.loggedIn ? "font-semibold text-pink-300" : ""}>{d.text}</span>
                    {a.ref && <span className="ml-2 rounded-full bg-pink-500/10 px-2 py-0.5 text-[11px] text-pink-300">via {a.ref}</span>}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    {where && (
                      <span className="inline-flex items-center gap-1">
                        <Globe size={12} /> {where}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      {deviceIcon(a.device)} {a.device}, {a.browser}
                    </span>
                    {a.referrer && <span>from {a.referrer}</span>}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-500" suppressHydrationWarning>
                  {timeAgo(a.createdAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
