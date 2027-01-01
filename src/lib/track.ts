// ==========================================
// Visitor activity log + statistics (server only).
// Collection: events  (old events are deleted automatically after 90 days)
// No IP address is stored. Visitors are counted with a random id kept in their browser.
// ==========================================

import { ObjectId } from "mongodb";
import { db } from "@/lib/mongodb";
import type { ActivityItem, EventType } from "@/lib/track-types";

interface EventDoc {
  type: EventType;
  path: string;
  visitorId: string;
  userId: string | null;
  userName: string | null;
  country: string | null;
  city: string | null;
  region?: string | null;
  device: string;
  browser: string;
  referrer: string | null;
  platform: string | null;
  ref?: string | null;
  entry?: string; // the link the page was opened with
  viewId?: string | null; // one opened page, so its time can be added later
  seconds?: number; // time the page was on screen
  lastPingAt?: Date;
  createdAt: Date;
}

const events = () => db.collection<EventDoc>("events");

let indexReady: Promise<unknown> | null = null;
function ensureIndexes() {
  indexReady ??= Promise.all([
    events().createIndex({ createdAt: -1 }),
    events().createIndex({ type: 1, createdAt: -1 }),
    events().createIndex({ visitorId: 1, createdAt: -1 }),
    events().createIndex({ viewId: 1 }),
    // delete events older than 90 days automatically
    events().createIndex({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }),
  ]).catch(() => {
    indexReady = null;
  });
  return indexReady;
}

export async function recordEvent(input: Omit<EventDoc, "createdAt">) {
  await ensureIndexes();
  let { userName } = input;
  // This browser already told us a name (contact form or an earlier login): keep showing it
  if (!userName && input.visitorId !== "anonymous") {
    const known = await events().findOne(
      { visitorId: input.visitorId, userName: { $ne: null } },
      { sort: { createdAt: -1 }, projection: { userName: 1 } },
    );
    userName = known?.userName ?? null;
  }
  await events().insertOne({ ...input, userName, createdAt: new Date() });
}

/** True when this browser has not opened a page in the last 30 minutes */
export async function isNewVisit(visitorId: string) {
  if (visitorId === "anonymous") return false;
  const recent = await events().findOne(
    { visitorId, createdAt: { $gte: new Date(Date.now() - 30 * 60_000) } },
    { projection: { _id: 1 } },
  );
  return !recent;
}

export async function addTime(visitorId: string, viewId: string, seconds: number) {
  await events().updateOne({ viewId, visitorId }, { $max: { seconds }, $set: { lastPingAt: new Date() } });
}

/** After a contact message: show the sender's name on this browser's earlier visits too */
export async function nameVisitor(visitorId: string, name: string) {
  if (!visitorId || visitorId === "anonymous") return;
  await ensureIndexes();
  await events().updateMany({ visitorId, userName: null }, { $set: { userName: name } });
}

const toItem = (d: EventDoc & { _id: ObjectId }): ActivityItem => ({
  id: d._id.toHexString(),
  type: d.type,
  path: d.path,
  who: d.userName ?? "Visitor",
  loggedIn: Boolean(d.userId),
  country: d.country,
  city: d.city,
  device: d.device,
  browser: d.browser,
  referrer: d.referrer,
  platform: d.platform,
  ref: d.ref ?? null,
  createdAt: d.createdAt.toISOString(),
});

export async function getActivityFeed(limit = 150): Promise<ActivityItem[]> {
  await ensureIndexes();
  const docs = await events().find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  return docs.map(toItem);
}

interface Counted {
  _id: string | null;
  count: number;
}

export async function getTrafficStats() {
  await ensureIndexes();
  const now = Date.now();
  const since = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000);
  // "Today" and the daily chart follow Bangladesh time (UTC+6, no daylight saving), not the server's UTC
  const offset = 6 * 60 * 60 * 1000;
  const day = 24 * 60 * 60 * 1000;
  const startOfToday = new Date(Math.floor((now + offset) / day) * day - offset);

  const visitsSince = (from: Date) => ({ type: "visit" as const, createdAt: { $gte: from } });
  const top = (field: string, from: Date, extra: object = {}) =>
    events()
      .aggregate<Counted>([
        { $match: { ...extra, createdAt: { $gte: from } } },
        { $group: { _id: `$${field}`, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ])
      .toArray();

  const [
    visitsToday,
    visits7,
    visits30,
    uniqueToday,
    unique7,
    unique30,
    logins7,
    signups7,
    shares7,
    pages,
    countries,
    devices,
    referrers,
    shareBy,
    daily,
    companies,
  ] = await Promise.all([
    events().countDocuments(visitsSince(startOfToday)),
    events().countDocuments(visitsSince(since(7))),
    events().countDocuments(visitsSince(since(30))),
    events().distinct("visitorId", visitsSince(startOfToday)),
    events().distinct("visitorId", visitsSince(since(7))),
    events().distinct("visitorId", visitsSince(since(30))),
    events().countDocuments({ type: "login", createdAt: { $gte: since(7) } }),
    events().countDocuments({ type: "signup", createdAt: { $gte: since(7) } }),
    events().countDocuments({ type: "share", createdAt: { $gte: since(7) } }),
    top("path", since(7), { type: "visit" }),
    top("country", since(30), { type: "visit", country: { $ne: null } }),
    top("device", since(30), { type: "visit" }),
    top("referrer", since(30), { type: "visit", referrer: { $ne: null } }),
    top("platform", since(30), { type: "share" }),
    events()
      .aggregate<Counted>([
        { $match: { type: "visit", createdAt: { $gte: since(14) } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Dhaka" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
    events()
      .aggregate<{ _id: string; views: number; people: string[]; last: Date }>([
        { $match: { type: "visit", ref: { $type: "string" }, createdAt: { $gte: since(90) } } },
        {
          $group: {
            _id: "$ref",
            views: { $sum: 1 },
            people: { $addToSet: "$visitorId" },
            last: { $max: "$createdAt" },
          },
        },
        { $sort: { last: -1 } },
        { $limit: 50 },
      ])
      .toArray(),
  ]);

  return {
    visits: { today: visitsToday, week: visits7, month: visits30 },
    unique: { today: uniqueToday.length, week: unique7.length, month: unique30.length },
    logins7,
    signups7,
    shares7,
    pages,
    countries,
    devices,
    referrers,
    shareBy,
    daily,
    companies: companies.map((c) => ({
      ref: c._id,
      views: c.views,
      people: c.people.length,
      last: c.last.toISOString(),
    })),
  };
}
