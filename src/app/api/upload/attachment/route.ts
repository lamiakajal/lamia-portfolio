// ==========================================
// POST /api/upload/attachment
// Uploads one file (picture, video, voice message, PDF, document, zip) to Cloudinary and
// returns its https link. Open to everyone (the Contact form is public), so it is limited:
// 10 MB per file, only safe file types, and 8 uploads per person per 10 minutes.
// Needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.
// ==========================================

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import type { AttachmentKind } from "@/lib/chat-types";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function kindOf(type: string): AttachmentKind | null {
  if (/^image\/(jpeg|png|webp|gif)$/.test(type)) return "image";
  if (/^video\/(mp4|webm|quicktime)$/.test(type)) return "video";
  if (/^audio\//.test(type)) return "audio";
  if (
    [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/zip",
      "application/x-zip-compressed",
      "text/plain",
    ].includes(type)
  )
    return "file";
  return null;
}

// 8 uploads per person (by network address) per 10 minutes, kept in memory
const recent = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now();
  const list = (recent.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  recent.set(key, list);
  return list.length > 8;
}

export async function POST(request: Request) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) {
    return NextResponse.json({ ok: false, error: "File upload is not set up yet." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, error: "Too many uploads. Please wait a few minutes." }, { status: 429 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No file received." }, { status: 400 });
  }
  // Voice recordings can arrive as "audio/webm;codecs=opus": compare only the first part
  const kind = kindOf(file.type.split(";")[0]);
  if (!kind) {
    return NextResponse.json(
      { ok: false, error: "This file type is not allowed. Use a picture, video, audio, PDF, Word, Excel, PowerPoint, text or zip file." },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Each file must be 10 MB or smaller. For bigger files, paste a Google Drive link." }, { status: 400 });
  }

  const folder = "lamia-portfolio/attachments";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", key);
  body.append("timestamp", timestamp);
  body.append("folder", folder);
  body.append("signature", signature);

  try {
    // "auto" lets Cloudinary decide: image, video/audio, or raw file
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { secure_url?: string };
    if (!res.ok || !data.secure_url) {
      return NextResponse.json({ ok: false, error: "Upload failed. Please try again." }, { status: 502 });
    }
    return NextResponse.json({
      ok: true,
      attachment: { url: data.secure_url, name: file.name.slice(0, 120) || "file", kind, size: file.size },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Upload failed. Please try again." }, { status: 500 });
  }
}
