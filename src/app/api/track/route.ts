// ==========================================
// POST /api/track  { type, path, visitorId, referrer?, platform? }
// Records one visit / login / share so Lamia can see activity in /admin/activity.
// Ignores robots, the admin's own visits and the admin / api pages.
// ==========================================

import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { after, NextResponse } from "next/server";
import { notifyVisit } from "@/lib/visit-alerts";
import { getSession, isAdminUser } from "@/lib/session";
import { addTime, isNewVisit, recordEvent } from "@/lib/track";
import { sourceOf } from "@/lib/track-types";
import { isDbConfigured } from "@/lib/mongodb";
import { SHARE_PLATFORMS, type EventType } from "@/lib/track-types";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|lighthouse|headless|pingdom|uptime/i;

function deviceOf(ua: string) {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}
function browserOf(ua: string) {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}
function countryName(code: string | null) {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export async function POST(request: Request) {
  const ok = () => new NextResponse(null, { status: 204 });
  if (!isDbConfigured) return ok();

  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return ok();

  // Visits from your own computer (localhost) are not counted unless you turn it on
  const host = request.headers.get("host") ?? "";
  if (/localhost|127\.0\.0\.1/.test(host) && process.env.TRACK_LOCALHOST !== "1") return ok();

  const body = (await request.json().catch(() => null)) as {
    type?: unknown;
    path?: unknown;
    visitorId?: unknown;
    referrer?: unknown;
    platform?: unknown;
    ref?: unknown;
    entry?: unknown;
    viewId?: unknown;
    seconds?: unknown;
  } | null;
  if (!body) return ok();

  const viewId = typeof body.viewId === "string" && /^[a-z0-9-]{8,64}$/i.test(body.viewId) ? body.viewId : null;

  // "ping": how long a page has been open
  if (String(body.type) === "ping") {
    const seconds = typeof body.seconds === "number" ? Math.min(Math.max(Math.round(body.seconds), 0), 3600) : 0;
    const who = typeof body.visitorId === "string" ? body.visitorId.slice(0, 64) : "";
    if (!viewId || !who || (await isRateLimited("ping", clientIp(request), 120, 60_000))) return ok();
    try {
      await addTime(who, viewId, seconds);
    } catch {
      /* statistics only */
    }
    return ok();
  }

  const type = body.type as EventType;
  if (!["visit", "login", "share"].includes(type)) return ok();
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "";
  const visitorId = typeof body.visitorId === "string" ? body.visitorId.slice(0, 64) : "";
  if (!path.startsWith("/") || !visitorId) return ok();
  if (path.startsWith("/admin") || path.startsWith("/api")) return ok();
  if (await isRateLimited("track", clientIp(request), 90, 60_000)) return ok();

  const session = await getSession().catch(() => null);
  if (isAdminUser(session?.user)) return ok(); // do not count Lamia herself

  // referrer: keep only the website name, ignore our own site
  let referrer: string | null = null;
  if (typeof body.referrer === "string" && body.referrer) {
    try {
      const refHost = new URL(body.referrer).hostname.replace(/^www\./, "");
      if (refHost && !host.includes(refHost) && !refHost.endsWith("lamiakajal.com")) referrer = refHost.slice(0, 80);
    } catch {
      /* not a valid address */
    }
  }

  let platform: string | null = null;
  if (type === "share") {
    platform = (SHARE_PLATFORMS as readonly string[]).includes(String(body.platform)) ? String(body.platform) : "more";
  }

  // A login right after the account was created counts as a sign-up
  let finalType: EventType = type;
  if (type === "login" && session) {
    const created = (session.user as { createdAt?: string | Date }).createdAt;
    if (created && Date.now() - new Date(created).getTime() < 3 * 60_000) finalType = "signup";
  }

  // company tag from "?ref=": only short simple words are accepted
  const tag = typeof body.ref === "string" ? body.ref.trim().toLowerCase() : "";
  const ref = /^[a-z0-9][a-z0-9_-]{0,39}$/.test(tag) ? tag : null;

  const entry = typeof body.entry === "string" && body.entry.startsWith("/") ? body.entry.slice(0, 300) : path;

  const city = request.headers.get("x-vercel-ip-city");
  try {
    const arriving = finalType === "visit" && (await isNewVisit(visitorId));
    const event = {
      type: finalType,
      path,
      visitorId,
      userId: session?.user?.id ?? null,
      userName: session?.user?.name ?? null,
      country: countryName(request.headers.get("x-vercel-ip-country")),
      city: city ? decodeURIComponent(city) : null,
      region: request.headers.get("x-vercel-ip-country-region"),
      device: deviceOf(ua),
      browser: browserOf(ua),
      referrer,
      platform,
      ref,
      entry,
      viewId,
    };
    await recordEvent(event);
    // tell Lamia after the answer has been sent, so the visitor never waits for it
    if (arriving) after(() => notifyVisit({ ...event, source: sourceOf(event) }));
  } catch {
    /* tracking must never break the website */
  }
  return ok();
}
