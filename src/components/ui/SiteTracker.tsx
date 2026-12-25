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

/** Used by other components (share buttons, login) to log an event */
export function trackEvent(type: "visit" | "login" | "share", extra: { platform?: string } = {}) {
  try {
    const body = JSON.stringify({
      type,
      path: window.location.pathname,
      visitorId: visitorId(),
      referrer: document.referrer,
      ref: companyRef(),
      ...extra,
    });
    // sendBeacon survives page changes; fetch is the fallback
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* tracking must never break the website */
  }
}

export default function SiteTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    trackEvent("visit");
  }, [pathname]);

  return null;
}
