// ==========================================
// Chat (inbox) and profile types + validation. Safe for server AND browser.
// ==========================================

export type AttachmentKind = "image" | "video" | "audio" | "file" | "link";

/** A file, voice message or link attached to a message */
export interface Attachment {
  url: string;
  name: string;
  kind: AttachmentKind;
  size?: number;
}

export interface ChatMessage {
  id: string;
  from: "user" | "admin";
  text: string;
  attachments: Attachment[];
  createdAt: string;
}

export interface ThreadSummary {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userImage: string | null;
  lastMessage: string;
  lastAt: string;
  unreadForAdmin: number;
}

export interface ProfileData {
  username: string;
  bio: string;
  location: string;
  /** Date of birth as YYYY-MM-DD (private: only the owner and the admin can see it) */
  dob: string;
}

export const emptyProfile: ProfileData = { username: "", bio: "", location: "", dob: "" };

/** Checks the profile form (used by the API route) */
export function parseProfileInput(
  body: unknown,
): { ok: true; data: ProfileData } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid data." };
  const b = body as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const username = str(b.username).toLowerCase();
  const bio = str(b.bio);
  const location = str(b.location);
  const dob = str(b.dob);

  if (username && !/^[a-z0-9_.]{3,20}$/.test(username))
    return { ok: false, error: "Username: 3 to 20 letters, numbers, dots or underscores." };
  if (bio.length > 200) return { ok: false, error: "Bio can be 200 characters at most." };
  if (location.length > 80) return { ok: false, error: "Location can be 80 characters at most." };
  if (dob) {
    const d = new Date(dob);
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(dob) && !Number.isNaN(d.getTime());
    if (!valid || d.getFullYear() < 1900 || d > new Date())
      return { ok: false, error: "Please enter a valid date of birth." };
  }
  return { ok: true, data: { username, bio, location, dob } };
}

export const MAX_CHAT_LENGTH = 2000;

const KINDS: AttachmentKind[] = ["image", "video", "audio", "file", "link"];
export const MAX_ATTACHMENTS = 5;

/**
 * Checks attachments sent by the browser. Uploaded files must live on our Cloudinary account;
 * "link" attachments (Google Drive, YouTube ...) can be any https address.
 */
export function parseAttachments(raw: unknown, cloudName: string | undefined): Attachment[] {
  if (!Array.isArray(raw)) return [];
  const out: Attachment[] = [];
  for (const item of raw.slice(0, MAX_ATTACHMENTS)) {
    if (!item || typeof item !== "object") continue;
    const a = item as Record<string, unknown>;
    const url = typeof a.url === "string" ? a.url.trim() : "";
    const kind = a.kind as AttachmentKind;
    if (!KINDS.includes(kind) || !/^https:\/\/\S+$/i.test(url) || url.length > 500) continue;
    if (kind !== "link") {
      const ok = cloudName && url.startsWith(`https://res.cloudinary.com/${cloudName}/`);
      if (!ok) continue;
    }
    const name = (typeof a.name === "string" ? a.name : "file").trim().slice(0, 120) || "file";
    const size = typeof a.size === "number" && a.size > 0 ? a.size : undefined;
    out.push({ url, kind, name, size });
  }
  return out;
}

/** Short text for the conversation list when a message has no words */
export function previewOf(text: string, attachments: Attachment[]): string {
  if (text.trim()) return text.length > 90 ? `${text.slice(0, 90)}...` : text;
  if (attachments.some((a) => a.kind === "audio")) return "Voice message";
  if (attachments.length) return `Attachment: ${attachments[0].name}`;
  return "";
}
