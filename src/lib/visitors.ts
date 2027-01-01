// ==========================================
// Visitor report for the admin pages (server only), built from the "events" collection.
// A name exists only if that browser logged in or sent the contact form.
// A "visit" is a run of page views with no pause longer than 30 minutes.
// ==========================================

import { db } from "@/lib/mongodb";
import { sourceOf, type VisitorReport, type VisitorSummary, type VisitSession } from "@/lib/track-types";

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
  entry?: string;
  seconds?: number;
  lastPingAt?: Date;
  createdAt: Date;
}

const DAY = 86_400_000;
const GAP = 30 * 60_000;
const bangladeshDay = (date: Date) => Math.floor((date.getTime() + 6 * 3_600_000) / DAY);

export async function getVisitorReport(days: number): Promise<VisitorReport> {
  // newest 20,000 records (90 days are stored), then read from old to new
  const rows = await db
    .collection<Row>("events")
    .find({ visitorId: { $ne: "anonymous" } })
    .sort({ createdAt: -1 })
    .limit(20_000)
    .toArray();
  rows.reverse();

  const now = Date.now();
  const since = now - days * DAY;
  type Draft = VisitorSummary & { days: Set<number>; lastView: number };
  const people = new Map<string, Draft>();

  for (const e of rows) {
    let v = people.get(e.visitorId);
    if (!v) {
      v = {
        id: e.visitorId, name: null, signedIn: false, country: null, region: null, city: null,
        device: e.device, browser: e.browser, referrer: null, ref: null, pages: [], views: 0,
        firstSeen: e.createdAt.toISOString(), lastSeen: e.createdAt.toISOString(), returning: false,
        source: "", visits: [], visitCount: 0, seconds: 0, online: false, days: new Set(), lastView: 0,
      };
      people.set(e.visitorId, v);
    }
    // later records win, so the newest place and device are shown
    v.name = e.userName ?? v.name;
    v.signedIn ||= Boolean(e.userId);
    v.country = e.country ?? v.country;
    v.region = e.region ?? v.region;
    v.city = e.city ?? v.city;
    v.device = e.device;
    v.browser = e.browser;
    v.referrer = e.referrer ?? v.referrer;
    v.ref = e.ref ?? v.ref;
    v.lastSeen = e.createdAt.toISOString();
    v.days.add(bangladeshDay(e.createdAt));
    if (e.type !== "visit") continue;

    const at = e.createdAt.getTime();
    const seconds = e.seconds ?? 0;
    let visit: VisitSession | undefined = v.visits[v.visits.length - 1];
    if (!visit || at - v.lastView > GAP) {
      visit = { start: e.createdAt.toISOString(), seconds: 0, source: sourceOf(e), entry: e.entry ?? e.path, pages: [] };
      v.visits.push(visit);
    }
    // the end of this page view counts as activity, so long reading stays one visit
    v.lastView = Math.max(at, e.lastPingAt?.getTime() ?? at);
    visit.seconds += seconds;
    visit.pages.push({ path: e.path, at: e.createdAt.toISOString(), seconds });
    v.seconds += seconds;
    v.views += 1;
    const page = v.pages.find((p) => p.path === e.path);
    if (page) page.count += 1;
    else v.pages.push({ path: e.path, count: 1 });
    if (e.lastPingAt && now - e.lastPingAt.getTime() < 75_000) v.online = true;
  }

  const countries = new Map<string, { visitors: number; visits: number; last: string }>();
  const sources = new Map<string, number>();
  const list: VisitorSummary[] = [];
  let visitTotal = 0;
  let timedVisits = 0;
  let timedSeconds = 0;

  for (const { days: seen, lastView, ...v } of people.values()) {
    void lastView; // only needed while building
    if (Date.parse(v.lastSeen) < since) continue;
    const inRange = v.visits.filter((s) => Date.parse(s.start) >= since);
    const name = v.country ?? "Unknown";
    const country = countries.get(name) ?? { visitors: 0, visits: 0, last: v.lastSeen };
    country.visitors += 1;
    country.visits += inRange.length;
    if (v.lastSeen > country.last) country.last = v.lastSeen;
    countries.set(name, country);
    for (const s of inRange) {
      sources.set(s.source, (sources.get(s.source) ?? 0) + 1);
      if (s.seconds > 0) {
        timedVisits += 1;
        timedSeconds += s.seconds;
      }
    }
    visitTotal += inRange.length;
    list.push({
      ...v,
      returning: seen.size > 1,
      visitCount: v.visits.length,
      source: v.visits.at(-1)?.source ?? sourceOf({ referrer: v.referrer, ref: v.ref }),
      visits: v.visits.slice(-20).reverse(),
    });
  }

  list.sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
  return {
    visitors: list.slice(0, 300),
    totals: {
      visitors: list.length,
      visits: visitTotal,
      online: list.filter((v) => v.online).length,
      averageSeconds: timedVisits ? Math.round(timedSeconds / timedVisits) : 0,
    },
    countries: [...countries].map(([name, c]) => ({ name, ...c })).sort((a, b) => b.visitors - a.visitors),
    sources: [...sources].map(([name, visits]) => ({ name, visits })).sort((a, b) => b.visits - a.visits),
  };
}
