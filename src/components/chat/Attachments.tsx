// ==========================================
// Attachments for messages: AttachmentPicker (add files, links, voice) and AttachmentList (show them).
// Used by the Contact form and by the Inbox (visitor side and admin side).
//  - Files: pictures, video, audio, PDF, Word, Excel, PowerPoint, text, zip (10 MB each)
//  - Link: Google Drive, Dropbox, YouTube ... any https address (for big files)
//  - Voice: record a voice message right in the browser (up to 3 minutes)
// ==========================================

"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FileText,
  Film,
  ImageIcon,
  Link2,
  Loader2,
  Mic,
  Music,
  Paperclip,
  Square,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { MAX_ATTACHMENTS, type Attachment } from "@/lib/chat-types";

const MAX_MB = 10;
const MAX_VOICE_SECONDS = 180;
const ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip";

const iconFor = (kind: Attachment["kind"], size = 15) =>
  kind === "image" ? <ImageIcon size={size} /> :
  kind === "video" ? <Film size={size} /> :
  kind === "audio" ? <Music size={size} /> :
  kind === "link" ? <Link2 size={size} /> :
  <FileText size={size} />;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* ------------------------------------------------------------------ picker */
interface PickerProps {
  value: Attachment[];
  onAdd: (a: Attachment) => void;
  onRemove: (index: number) => void;
  onBusyChange?: (busy: boolean) => void;
  className?: string;
}

export function AttachmentPicker({ value, onAdd, onRemove, onBusyChange, className = "" }: PickerProps) {
  const toast = useToast();
  const [uploading, setUploading] = useState(0);
  const [showLink, setShowLink] = useState(false);
  const [link, setLink] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const cancelled = useRef(false);

  const full = value.length + uploading >= MAX_ATTACHMENTS;

  const busy = (n: number) => {
    setUploading(n);
    onBusyChange?.(n > 0);
  };

  const upload = async (file: File) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`"${file.name}" is bigger than ${MAX_MB} MB. For big files, paste a Google Drive link instead.`);
      return;
    }
    busy(uploading + 1);
    try {
      // 1) ask our server to check the file and sign the upload
      const res = await fetch("/api/upload/attachment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
      });
      const signed = (await res.json().catch(() => ({}))) as {
        kind?: Attachment["kind"];
        uploadUrl?: string;
        fields?: Record<string, string>;
        error?: string;
      };
      if (!res.ok || !signed.uploadUrl || !signed.fields || !signed.kind)
        throw new Error(signed.error ?? "Upload failed.");

      // 2) send the file straight to Cloudinary (Vercel would reject bodies over 4.5 MB)
      const form = new FormData();
      for (const [key, value] of Object.entries(signed.fields)) form.append(key, value);
      form.append("file", file);
      const up = await fetch(signed.uploadUrl, { method: "POST", body: form });
      const stored = (await up.json().catch(() => ({}))) as { secure_url?: string };
      if (!up.ok || !stored.secure_url) throw new Error("Upload failed. Please try again.");
      onAdd({ url: stored.secure_url, name: file.name.slice(0, 120) || "file", kind: signed.kind, size: file.size });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      busy(0);
    }
  };

  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    const room = MAX_ATTACHMENTS - value.length - uploading;
    if (files.length > room) toast.info(`You can attach up to ${MAX_ATTACHMENTS} things per message.`);
    for (const f of files.slice(0, Math.max(0, room))) await upload(f);
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^https:\/\/\S+$/i.test(url)) {
      toast.error("Please paste a full link that starts with https://");
      return;
    }
    let host = "link";
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      /* keep the default name */
    }
    onAdd({ url, kind: "link", name: host });
    setLink("");
    setShowLink(false);
  };

  /* --------------------------- voice recording --------------------------- */
  const stopTimer = () => {
    clearInterval(timer.current);
    timer.current = undefined;
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toast.error("Voice recording is not supported in this browser. Try Chrome, Edge or Safari.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunks.current = [];
      cancelled.current = false;
      rec.ondataavailable = (ev) => ev.data.size > 0 && chunks.current.push(ev.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        stopTimer();
        setRecording(false);
        if (cancelled.current || chunks.current.length === 0) return;
        const type = rec.mimeType || mime || "audio/webm";
        const ext = type.includes("mp4") ? "m4a" : "webm";
        const blob = new Blob(chunks.current, { type });
        void upload(new File([blob], `voice-message.${ext}`, { type }));
      };
      recorder.current = rec;
      rec.start();
      setSeconds(0);
      setRecording(true);
      timer.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_VOICE_SECONDS) recorder.current?.stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      toast.error("Could not use the microphone. Please allow microphone access in your browser.");
    }
  };

  const stopRecording = (cancel: boolean) => {
    cancelled.current = cancel;
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  };

  // Stop everything if the page is closed while recording
  useEffect(() => {
    return () => {
      cancelled.current = true;
      if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
      clearInterval(timer.current);
    };
  }, []);

  const btn =
    "w-9 h-9 rounded-full border border-line bg-card flex items-center justify-center text-slate-300 hover:text-pink-400 hover:border-pink-500/50 active:scale-90 disabled:opacity-40 transition-all";

  return (
    <div className={className}>
      {recording ? (
        <div className="flex items-center gap-3 rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-500">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
          </span>
          <span className="font-semibold tabular-nums">Recording {clock(seconds)}</span>
          <button type="button" onClick={() => stopRecording(false)} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
            <Square size={11} className="fill-current" /> Stop &amp; attach
          </button>
          <button type="button" onClick={() => stopRecording(true)} className="text-xs font-semibold text-red-500 underline">
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <label className={`${btn} cursor-pointer ${full ? "opacity-40 pointer-events-none" : ""}`} title="Attach a file (picture, video, PDF, document)">
            <Paperclip size={16} />
            <input type="file" multiple accept={ACCEPT} className="sr-only" onChange={onFiles} disabled={full} />
          </label>
          <button type="button" className={btn} onClick={() => setShowLink((v) => !v)} disabled={full} title="Add a link (Google Drive, YouTube ...)" aria-label="Add a link">
            <Link2 size={16} />
          </button>
          <button type="button" className={btn} onClick={startRecording} disabled={full} title="Record a voice message" aria-label="Record a voice message">
            <Mic size={16} />
          </button>
          {uploading > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin" /> Uploading...
            </span>
          )}
        </div>
      )}

      {showLink && !recording && (
        <div className="mt-2 flex gap-2">
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
            placeholder="Paste a Google Drive / Dropbox / YouTube link (https://...)"
            className="flex-1 rounded-xl bg-card border border-[color:var(--field-border)] px-3 py-2 text-xs text-strong placeholder:text-slate-500 outline-none focus:border-pink-500/70"
          />
          <button type="button" onClick={addLink} className="rounded-xl border border-pink-500/50 bg-pink-500/10 px-3 text-xs font-semibold text-strong hover:bg-pink-500/20">
            Add
          </button>
        </div>
      )}

      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((a, i) => (
            <li key={`${a.url}-${i}`} className="inline-flex max-w-full items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 py-1 pl-3 pr-1.5 text-xs text-slate-200">
              <span className="text-pink-400">{iconFor(a.kind, 13)}</span>
              <span className="truncate max-w-40">{a.name}</span>
              <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${a.name}`} className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-pink-500/30">
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------- list */
export function AttachmentList({ attachments, mine = false }: { attachments: Attachment[]; mine?: boolean }) {
  if (!attachments || attachments.length === 0) return null;
  const chip = mine
    ? "border-white/30 bg-white/15 text-white hover:bg-white/25"
    : "border-pink-500/30 bg-pink-500/10 text-slate-200 hover:bg-pink-500/20";

  return (
    <div className="mt-2 space-y-2">
      {attachments.map((a, i) => {
        if (a.kind === "image") {
          return (
            <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.url} alt={a.name} loading="lazy" className="max-h-56 rounded-xl border border-white/20" />
            </a>
          );
        }
        if (a.kind === "video") {
          return <video key={i} src={a.url} controls preload="metadata" className="max-h-64 w-full rounded-xl bg-black" />;
        }
        if (a.kind === "audio") {
          return <audio key={i} src={a.url} controls preload="none" className="w-full max-w-xs" />;
        }
        return (
          <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${chip}`}>
            {iconFor(a.kind, 14)}
            <span className="truncate">{a.name}</span>
          </a>
        );
      })}
    </div>
  );
}
