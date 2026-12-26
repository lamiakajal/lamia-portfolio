// ==========================================
// Visitor activity: types and helpers (safe for server AND browser).
// ==========================================

export type EventType = "visit" | "login" | "signup" | "share";

export interface ActivityItem {
  id: string;
  type: EventType;
  path: string;
  who: string; // name of a logged-in person, or "Visitor"
  loggedIn: boolean;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  referrer: string | null;
  platform: string | null; // for shares: facebook, x, linkedin ...
  ref: string | null; // company tag from a "?ref=" link
  createdAt: string;
}

/** "/blog/my-post" -> "Blog post: my-post" */
export function friendlyPath(path: string): string {
  if (path === "/" || path === "") return "Home page";
  if (path === "/blog") return "Blog list";
  if (path.startsWith("/blog/")) return `Blog post: ${path.slice(6)}`;
  if (path === "/projects") return "All projects";
  if (path.startsWith("/projects/")) return `Project: ${path.slice(10)}`;
  if (path === "/login") return "Login page";
  if (path === "/profile") return "Profile";
  if (path === "/inbox") return "Inbox";
  if (path === "/saved") return "Saved posts";
  return path;
}

export const SHARE_PLATFORMS = ["facebook", "x", "linkedin", "whatsapp", "copy", "more"] as const;
