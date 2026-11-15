// POST /api/admin/messages/[id]/reply { text }  (admin only)
// Replies BY EMAIL to a message that came from the Contact form (the visitor has no account).
// Needs RESEND_API_KEY, and your domain verified in Resend (see docs/EMAIL-SETUP.txt).
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { getMessage, markReplied } from "@/lib/engagement";
import { sendEmail } from "@/lib/notify";
import { contactInfo } from "@/data/portfolioData";

type Context = { params: Promise<{ id: string }> };

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function POST(request: Request, { params }: Context) {
  if (!(await requireAdmin())) return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (text.length < 2 || text.length > 5000) {
    return NextResponse.json({ ok: false, error: "Please write your reply." }, { status: 400 });
  }
  try {
    const message = await getMessage(id);
    if (!message) return NextResponse.json({ ok: false, error: "Message not found." }, { status: 404 });

    const sent = await sendEmail({
      to: message.email,
      replyTo: process.env.CONTACT_TO || contactInfo.email,
      subject: `Re: ${message.subject}`,
      html: `<p>Hi ${escapeHtml(message.name)},</p><p style="white-space:pre-wrap">${escapeHtml(text)}</p><p>Lamia Kajal<br/>${contactInfo.website}</p>`,
    });
    if (!sent) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "The email could not be sent. Resend only sends to other people after your domain is verified. Use the Open email button for now.",
        },
        { status: 502 },
      );
    }
    await markReplied(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not send the reply." }, { status: 500 });
  }
}
