// GET /api/admin/visitors?days=30  - one row per visitor (admin only)

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getVisitors } from "@/lib/visitors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ ok: false }, { status: 401 });

  const asked = Number(new URL(request.url).searchParams.get("days"));
  const days = [1, 7, 30, 90].includes(asked) ? asked : 30;
  try {
    return NextResponse.json({ ok: true, visitors: await getVisitors(days) });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not load visitors." }, { status: 500 });
  }
}
