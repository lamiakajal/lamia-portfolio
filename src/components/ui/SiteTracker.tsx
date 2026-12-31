// ==========================================
// Component: SiteTracker (invisible)
// Tells the website (anonymously) which page was opened, so Lamia can see activity in
// /admin/activity. A random visitor id kept in this browser counts unique visitors.
// No IP address, no cookies. See /privacy.
// ==========================================

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "visitor-id";

export function visitorId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

const REF_KEY = "ref-link";
const REF_DAYS = 30;

/** "?ref=acme" from a CV link, remembered in this browser for 30 days */
function companyRef(): string | undefined {
  const fromUrl = new URLSearchParams(window.location.search).get("ref") ?? "";
  try {
    if (fromUrl) localStorage.setItem(REF_KEY, JSON.stringify({ ref: fromUrl, at: Date.now() }));
    const saved = JSON.parse(localStorage.getItem(REF_KEY) ?? "null") as { ref: string; at: number } | null;
    if (saved && Date.now() - saved.at < REF_DAYS * 86_400_000) return saved.ref;
    localStorage.removeItem(REF_KEY);
  } catch {
    /* storage blocked: use the address only */
  }
  return fromUrl || undefined;
}

/** The link this visit started with: page plus the campaign words only, never other query values */
function entryLink(): string {
  const all = new URLSearchParams(window.location.search);
  const kept = new URLSearchParams();
  for (const key of ["ref", "utm_source", "utm_medium", "utm_campaign"]) {
    const value = all.get(key);
    if (value) kept.set(key, value.slice(0, 60));
  }
  // Facebook adds a long click id: keep only the fact that it was there
  if (all.has("fbclid")) kept.set("fbclid", "1");
  const query = kept.toString();
  return window.location.pathname + (query ? `?${query}` : "");
}

function send(data: object) {
  const body = JSON.stringify(data);
  // sendBeacon survives page changes; fetch is the fallback
  if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) {
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  }
}

/** Used by other components (share buttons, login) to log an event */
export function trackEvent(type: "visit" | "login" | "share", extra: { platform?: string; viewId?: string } = {}) {
  try {
    send({
      type,
      path: window.location.pathname,
      visitorId: visitorId(),
      referrer: document.referrer,
      ref: companyRef(),
      entry: entryLink(),
      ...extra,
    });
  } catch {
    /* tracking must never break the website */
  }
}

export default function SiteTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let viewId: string;
    try {
      viewId = crypto.randomUUID();
    } catch {
      trackEvent("visit");
      return;
    }
    trackEvent("visit", { viewId });

    // Count only the time the page is really on screen, and report it now and then
    let total = 0;
    let since = document.visibilityState === "visible" ? Date.now() : 0;
    const report = () => {
      if (since) {
        total += Date.now() - since;
        since = document.visibilityState === "visible" ? Date.now() : 0;
      }
      send({ type: "ping", viewId, visitorId: visitorId(), seconds: Math.round(total / 1000) });
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") since = Date.now();
      else report();
    };
    // The last report on leaving can get lost, so also report while the page is open:
    // every 5 seconds in the first half minute, then every 15 seconds
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (document.visibilityState === "visible" && (ticks <= 6 || ticks % 3 === 0)) report();
    }, 5_000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", report);
    return () => {
      report();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", report);
    };
  }, [pathname]);

  return null;
}
