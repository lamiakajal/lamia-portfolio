// ==========================================
// Component: InboxList - the admin inbox (messages from the blog and the contact form)
// ==========================================

"use client";

import React, { useState } from "react";
import { Check, Loader2, Mail, MailOpen, Send, Trash2 } from "lucide-react";
import { AttachmentList } from "@/components/chat/Attachments";
import { useToast } from "@/components/ui/ToastProvider";
import { timeAgo, type MessageItem } from "@/lib/engagement-types";

export default function InboxList({ initial }: { initial: MessageItem[] }) {
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [replyOpen, setReplyOpen] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const toggleRead = async (m: MessageItem) => {
    const read = !m.read;
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, read } : x)));
    try {
      const res = await fetch(`/api/admin/messages/${m.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
      });
      if (!res.ok) throw new Error("failed");
    } catch {
      setItems((l) => l.map((x) => (x.id === m.id ? { ...x, read: m.read } : x)));
      toast.error("Could not update the message.");
    }
  };

  // Reply by email to somebody who wrote from the Contact form (they have no account)
  const sendReply = async (m: MessageItem) => {
    if (replyText.trim().length < 2 || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/admin/messages/${m.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: replyText }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not send the reply.");
      setItems((l) => l.map((x) => (x.id === m.id ? { ...x, read: true, replied: true } : x)));
      toast.success(`Your reply was emailed to ${m.name}.`, { title: "Reply sent" });
      setReplyOpen(null);
      setReplyText("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send the reply.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (m: MessageItem) => {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    const before = items;
    setItems((l) => l.filter((x) => x.id !== m.id));
    try {
      const res = await fetch(`/api/admin/messages/${m.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("failed");
      toast.success("Message deleted.");
    } catch {
      setItems(before);
      toast.error("Could not delete the message.");
    }
  };

  if (items.length === 0) {
    return (
      <p className="rounded-2xl bg-card border border-line p-8 text-center text-sm text-slate-300">
        Your inbox is empty. Messages from the blog and the contact form will appear here.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {items.map((m) => (
        <li
          key={m.id}
          className={`skill-pop rounded-2xl border p-5 ${
            m.read ? "bg-card border-line" : "bg-pink-500/8 border-pink-500/40"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-bold text-strong">
                {!m.read && <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.8)]" aria-label="Unread" />}
                {m.subject}
              </p>
              <p className="text-xs text-slate-400 mt-1 break-all">
                {m.name} • {m.email} •{" "}
                <span className="uppercase tracking-widest">{m.source}</span> •{" "}
                <span suppressHydrationWarning>{timeAgo(m.createdAt)}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setReplyOpen(replyOpen === m.id ? null : m.id);
                  setReplyText("");
                }}
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-pink-500/40 bg-pink-500/10 text-xs font-semibold text-strong hover:bg-pink-500/20"
              >
                <Mail size={14} /> Reply
              </button>
              <button
                type="button"
                onClick={() => toggleRead(m)}
                aria-label={m.read ? "Mark as unread" : "Mark as read"}
                title={m.read ? "Mark as unread" : "Mark as read"}
                className="w-9 h-9 rounded-lg border border-line bg-card flex items-center justify-center text-slate-300 hover:text-pink-400"
              >
                {m.read ? <MailOpen size={15} /> : <Check size={15} />}
              </button>
              <button
                type="button"
                onClick={() => remove(m)}
                aria-label="Delete message"
                className="w-9 h-9 rounded-lg border border-red-500/30 bg-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500/20"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
          {m.message && (
            <p className="mt-3 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">{m.message}</p>
          )}
          <AttachmentList attachments={m.attachments} />
          {m.replied && <p className="mt-3 text-xs font-semibold text-emerald-500">You replied by email.</p>}

          {replyOpen === m.id && (
            <div className="skill-pop mt-4 space-y-3 border-t border-line pt-4">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={4}
                maxLength={5000}
                placeholder={`Write your reply to ${m.name} (it is sent to ${m.email})`}
                className="w-full resize-y rounded-xl bg-card border border-[color:var(--field-border)] px-4 py-3 text-sm text-strong placeholder:text-slate-500 outline-none focus:border-pink-500/70 focus:ring-4 focus:ring-pink-500/15"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => sendReply(m)}
                  disabled={sending || replyText.trim().length < 2}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-linear-to-r from-pink-600 to-fuchsia-500 text-sm font-semibold text-white disabled:opacity-50 active:scale-95"
                >
                  {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Send reply by email
                </button>
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                  className="text-xs font-semibold text-pink-400 underline underline-offset-4"
                >
                  or open my email app
                </a>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
