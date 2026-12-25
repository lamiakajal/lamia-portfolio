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

/** Used by other components (share buttons, login) to log an event */
export function trackEvent(type: "visit" | "login" | "share", extra: { platform?: string } = {}) {
  try {
    const body = JSON.stringify({
      type,
      path: window.location.pathname,
      visitorId: visitorId(),
      referrer: document.referrer,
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
