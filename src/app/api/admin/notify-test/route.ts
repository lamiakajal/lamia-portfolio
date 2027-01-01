// POST /api/admin/notify-test - sends a test notification (admin only)

import { NextResponse } from "next/server";
import { notifyChannels, sendNotice } from "@/lib/visit-alerts";
import { isRateLimited } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/session";

export async function POST() {
  if (!(await requireAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const on = notifyChannels();
  if (!on.telegram && !on.email)
    return NextResponse.json({ ok: false, message: "No channel is set up yet. Add the Telegram values in Vercel and redeploy." });
  if (await isRateLimited("notify-test", "admin", 5, 10 * 60_000))
    return NextResponse.json({ ok: false, message: "Too many tests. Wait a few minutes." });
  const sent = await sendNotice("Test notification", "Test from your portfolio: notifications work.");
  return NextResponse.json({ ok: sent, message: sent ? "Sent. Check your phone or inbox." : "Could not send. Check the values." });
}
