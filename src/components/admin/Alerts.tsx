// Notification controls on the admin dashboard

"use client";

import React, { useEffect, useState } from "react";
import { Bell, Send } from "lucide-react";

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-pink-500/50 bg-pink-500/10 px-5 text-sm font-semibold text-strong";

export default function Alerts({ telegram, email }: { telegram: boolean; email: boolean }) {
  const [message, setMessage] = useState("");
  const [browser, setBrowser] = useState(false);

  // while this page is open, show a browser notification for each new visitor
  useEffect(() => {
    if (!browser) return;
    const seen = new Set<string>();
    let first = true;
    const check = async () => {
      try {
        const res = await fetch("/api/admin/visitors?days=1", { cache: "no-store" });
        const body = await res.json();
        for (const v of body.report?.visitors ?? []) {
          const key = `${v.id}:${v.visits[0]?.start}`;
          if (!first && !seen.has(key))
            new Notification("New visitor", { body: `${v.name ?? "Visitor"}, ${v.country ?? "unknown place"}, ${v.source}` });
          seen.add(key);
        }
        first = false;
      } catch {
        /* try again on the next round */
      }
    };
    check();
    const timer = setInterval(check, 20_000);
    return () => clearInterval(timer);
  }, [browser]);

  const enable = async () => {
    if (!("Notification" in window)) return setMessage("This browser cannot show notifications.");
    try {
      const allowed = (await Notification.requestPermission()) === "granted";
      setBrowser(allowed);
      setMessage(allowed ? "On while this page stays open." : "Notifications are blocked in the browser settings.");
    } catch {
      setMessage("This browser cannot show notifications.");
    }
  };

  const test = async () => {
    setMessage("Sending...");
    try {
      const res = await fetch("/api/admin/notify-test", { method: "POST" });
      setMessage((await res.json()).message);
    } catch {
      setMessage("Could not send.");
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-sm font-bold text-strong">Visit notifications</h2>
      <p className="mt-1 text-xs text-slate-400">
        Phone (Telegram): {telegram ? "on" : "not set up"}. Email: {email ? "on" : "off"}.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={test} className={button}>
          <Send size={15} aria-hidden /> Send a test
        </button>
        <button type="button" onClick={enable} disabled={browser} className={`${button} disabled:opacity-60`}>
          <Bell size={15} aria-hidden /> {browser ? "Browser alerts on" : "Alert me in this browser"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-300" role="status">{message}</p>
    </div>
  );
}
