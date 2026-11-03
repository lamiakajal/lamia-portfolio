// GET /api/admin/activity -> latest visitor activity (admin only)
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getActivityFeed } from "@/lib/track";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, feed: await getActivityFeed() });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
