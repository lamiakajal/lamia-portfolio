// ==========================================
// Tells Lamia that someone arrived (server only). Both ways are optional:
//   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID  -> a push notification on your phone
//   NOTIFY_EMAIL=1 (with RESEND_API_KEY)   -> an email
// At most 30 notifications an hour, so a burst of visitors cannot flood you.
// ==========================================

import { contactInfo } from "@/data/portfolioData";
import { isRateLimited } from "@/lib/rate-limit";
import { friendlyPath } from "@/lib/track-types";

export interface VisitNotice {
  visitorId: string;
  userName: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  path: string;
  entry: string;
  source: string;
}

export const notifyChannels = () => ({
  telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
  email: process.env.NOTIFY_EMAIL === "1" && Boolean(process.env.RESEND_API_KEY),
});

/** Sends one message on every switched-on channel. Returns true if any of them accepted it. */
export async function sendNotice(subject: string, text: string): Promise<boolean> {
  const on = notifyChannels();
  const jobs: Promise<Response>[] = [];
  const signal = () => AbortSignal.timeout(8000);
  if (on.telegram)
    jobs.push(
      fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // plain text on purpose: nothing a visitor types can turn into formatting or links
        body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
        signal: signal(),
      }),
    );
  if (on.email)
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
          to: process.env.CONTACT_TO || contactInfo.email,
          subject,
          text,
        }),
        signal: signal(),
      }),
    );
  const results = await Promise.allSettled(jobs);
  return results.some((r) => r.status === "fulfilled" && r.value.ok);
}

export async function notifyVisit(v: VisitNotice) {
  try {
    const on = notifyChannels();
    if (!on.telegram && !on.email) return;
    if (await isRateLimited("notify-visitor", v.visitorId, 1, 30 * 60_000)) return;
    if (await isRateLimited("notify-all", "all", 30, 60 * 60_000)) return;

    const place = [v.city, v.country].filter(Boolean).join(", ") || "Unknown place";
    const time = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", hour12: true, timeZone: "Asia/Dhaka" });
    await sendNotice(
      `New visitor from ${place}`,
      [
        `New visit: ${v.userName ?? "Visitor"}`,
        `Where: ${place}`,
        `From: ${v.source}`,
        `Opened: ${friendlyPath(v.path)} (${v.entry})`,
        `Device: ${v.device}, ${v.browser}`,
        `Time: ${time} (Bangladesh)`,
        `Details: ${contactInfo.website}/admin/activity`,
      ].join("\n"),
    );
  } catch {
    /* a notification must never break tracking */
  }
}
