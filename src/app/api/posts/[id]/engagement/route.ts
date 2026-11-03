// GET /api/posts/[id]/engagement
// Reactions, comments and "who am I" for one blog post. The blog page itself is cached
// (very fast) and loads these personal details separately, right after it opens.
import { NextResponse } from "next/server";
import { getSession, isAdminUser } from "@/lib/session";
import { getEngagement, listComments } from "@/lib/engagement";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const session = await getSession().catch(() => null);
  const userId = session?.user?.id ?? null;
  try {
    const [engagement, comments] = await Promise.all([getEngagement(id, userId), listComments(id)]);
    return NextResponse.json({
      ok: true,
      engagement,
      comments,
      user: session
        ? { id: session.user.id, name: session.user.name || "Reader", isAdmin: isAdminUser(session.user) }
        : null,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
