// ==========================================
// One row per visitor for the admin dashboard (server only), built from the "events"
// collection. A name exists only if that browser logged in or sent the contact form.
// ==========================================

import { db } from "@/lib/mongodb";
import type { VisitorSummary } from "@/lib/track-types";

interface Row {
  visitorId: string;
  type: string;
  path: string;
  userId: string | null;
  userName: string | null;
  country: string | null;
  region?: string | null;
  city: string | null;
  device: string;
  browser: string;
  referrer: string | null;
  ref?: string | null;
  createdAt: Date;
}

const DAY = 86_400_000;
const bangladeshDay = (date: Date) => Math.floor((date.getTime() + 6 * 3_600_000) / DAY);

/** Visitors seen in the last `days` days, newest first */
export async function getVisitors(days: number): Promise<VisitorSummary[]> {
  // newest first, everything still stored (90 days), so "returning" can be worked out
  const rows = await db
    .collection<Row>("events")
    .find({ visitorId: { $ne: "anonymous" } })
    .sort({ createdAt: -1 })
    .limit(20_000)
    .toArray();

  const people = new Map<string, VisitorSummary & { days: Set<number> }>();
  for (const e of rows) {
    let v = people.get(e.visitorId);
    if (!v) {
      v = {
        id: e.visitorId,
        name: null,
        signedIn: false,
        country: e.country,
        region: e.region ?? null,
        city: e.city,
        device: e.device,
        browser: e.browser,
        referrer: null,
        ref: null,
        pages: [],
        views: 0,
        firstSeen: e.createdAt.toISOString(),
        lastSeen: e.createdAt.toISOString(),
        returning: false,
        days: new Set<number>(),
      };
      people.set(e.visitorId, v);
    }
    v.firstSeen = e.createdAt.toISOString(); // rows go back in time
    v.days.add(bangladeshDay(e.createdAt));
    v.name ??= e.userName;
    v.signedIn ||= Boolean(e.userId);
    v.referrer ??= e.referrer;
    v.ref ??= e.ref ?? null;
    if (e.type === "visit") {
      v.views += 1;
      const page = v.pages.find((p) => p.path === e.path);
      if (page) page.count += 1;
      else v.pages.push({ path: e.path, count: 1 });
    }
  }

  const since = Date.now() - days * DAY;
  return [...people.values()]
    .filter((v) => Date.parse(v.lastSeen) >= since)
    .slice(0, 300)
    .map(({ days: seen, ...v }) => ({ ...v, returning: seen.size > 1 }));
}
