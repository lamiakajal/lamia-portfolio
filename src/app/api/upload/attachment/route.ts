// ==========================================
// POST /api/upload/attachment  { name, type, size }
// Returns a signed Cloudinary upload form. The browser then sends the file straight to
// Cloudinary, so it never passes through Vercel (whose request body limit is 4.5 MB).
// Open to everyone (the Contact form is public), so it is limited:
// safe file types only, 10 MB per file, and 8 uploads per person per 10 minutes.
// Needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.
// ==========================================

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import type { AttachmentKind } from "@/lib/chat-types";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// Cloudinary rejects any other format, even if the browser lied about the file type
const ALLOWED_FORMATS =
  "jpg,jpeg,png,webp,gif,mp4,webm,mov,mp3,m4a,ogg,wav,aac,pdf,doc,docx,xls,xlsx,ppt,pptx,zip,txt";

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

const fail = (error: string, status: number) =>
  NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !secret) return fail("File upload is not set up yet.", 503);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) return fail("Too many uploads. Please wait a few minutes.", 429);

  const body = (await request.json().catch(() => null)) as {
    type?: unknown;
    size?: unknown;
  } | null;
  const type = typeof body?.type === "string" ? body.type : "";
  const size = typeof body?.size === "number" ? body.size : 0;
  if (size <= 0) return fail("No file received.", 400);

  // Voice recordings can arrive as "audio/webm;codecs=opus": compare only the first part
  const kind = kindOf(type.split(";")[0]);
  if (!kind)
    return fail(
      "This file type is not allowed. Use a picture, video, audio, PDF, Word, Excel, PowerPoint, text or zip file.",
      400,
    );
  if (size > MAX_BYTES)
    return fail("Each file must be 10 MB or smaller. For bigger files, paste a Google Drive link.", 400);

  const folder = "lamia-portfolio/attachments";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Signed parameters must be listed in alphabetical order
  const signature = createHash("sha1")
    .update(`allowed_formats=${ALLOWED_FORMATS}&folder=${folder}&timestamp=${timestamp}${secret}`)
    .digest("hex");

  return NextResponse.json({
    ok: true,
    kind,
    // "auto" lets Cloudinary decide: image, video/audio, or raw file
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloud}/auto/upload`,
    fields: { api_key: apiKey, timestamp, folder, allowed_formats: ALLOWED_FORMATS, signature },
  });
}
