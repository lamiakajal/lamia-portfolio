// ==========================================
// Emails (best effort, never block the chat or the contact form). Uses Resend.
//   - emailAdminNewMessage: tells Lamia a new message arrived
//   - sendEmail / emailUserReply: Lamia's reply goes to the visitor's email
// NOTE: Resend can only send to people other than you after your own domain is verified
// (see docs/EMAIL-SETUP.txt). Until then, only emails to your own Resend email address work.
// ==========================================

import { contactInfo } from "@/data/portfolioData";
import type { Attachment } from "@/lib/chat-types";

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const attachmentHtml = (list: Attachment[]) =>
  list.length
    ? `<p><strong>Attachments:</strong></p><ul>${list
        .map((a) => `<li><a href="${escapeHtml(a.url)}">${escapeHtml(a.name)}</a> (${a.kind})</li>`)
        .join("")}</ul>`
    : "";

/** Sends one email through Resend. Returns true when Resend accepted it. */
export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [opts.to],
        reply_to: opts.replyTo,
        subject: opts.subject,
        html: opts.html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function emailAdminNewMessage(
  name: string,
  email: string,
  text: string,
  attachments: Attachment[] = [],
) {
  await sendEmail({
    to: process.env.CONTACT_TO || contactInfo.email,
    replyTo: email,
    subject: `[Inbox] New message from ${name}`,
    html: `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) wrote:</p><p style="white-space:pre-wrap">${escapeHtml(text || "(no text)")}</p>${attachmentHtml(attachments)}<p>Reply here: ${contactInfo.website}/admin/inbox</p>`,
  });
}

/** Lamia replied in the inbox: also tell the visitor by email (works once the domain is verified) */
export async function emailUserReply(to: string, name: string, text: string) {
  await sendEmail({
    to,
    replyTo: process.env.CONTACT_TO || contactInfo.email,
    subject: "Lamia Kajal replied to your message",
    html: `<p>Hi ${escapeHtml(name)},</p><p style="white-space:pre-wrap">${escapeHtml(text || "I sent you a file. Please open your inbox.")}</p><p>Open your inbox: ${contactInfo.website}/inbox</p>`,
  });
}
