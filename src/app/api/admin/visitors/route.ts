// GET /api/admin/visitors?days=30  - visitor report (admin only)

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getVisitorReport } from "@/lib/visitors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ ok: false }, { status: 401 });

  const asked = Number(new URL(request.url).searchParams.get("days"));
  const days = [1, 7, 30, 90].includes(asked) ? asked : 30;
  try {
    return NextResponse.json({ ok: true, report: await getVisitorReport(days) });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not load visitors." }, { status: 500 });
  }
}
