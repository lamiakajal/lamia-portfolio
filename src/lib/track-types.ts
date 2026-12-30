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

export interface VisitorSummary {
  id: string;
  name: string | null; // only when this browser logged in or sent the contact form
  signedIn: boolean;
  country: string | null;
  region: string | null;
  city: string | null;
  device: string;
  browser: string;
  referrer: string | null;
  ref: string | null;
  pages: { path: string; count: number }[];
  views: number;
  firstSeen: string;
  lastSeen: string;
  returning: boolean; // seen on more than one day
}

/** "/blog/my-post" -> "Blog post: my-post" */
export function friendlyPath(path: string): string {
  if (path === "/" || path === "") return "Home page";
  if (path === "/blog") return "Blog list";
  if (path.startsWith("/blog/")) return `Blog post: ${path.slice(6)}`;
  if (path === "/projects") return "All projects";
  if (path === "/hire") return "Hire me page";
  if (path === "/achievements" || path === "/education") return "Education and certificates";
  if (path === "/about") return "About";
  if (path === "/services") return "Services";
  if (path === "/skills") return "Skills";
  if (path.startsWith("/projects/")) return `Project: ${path.slice(10)}`;
  if (path === "/login") return "Login page";
  if (path === "/profile") return "Profile";
  if (path === "/inbox") return "Inbox";
  if (path === "/saved") return "Saved posts";
  return path;
}

export const SHARE_PLATFORMS = ["facebook", "x", "linkedin", "whatsapp", "copy", "more"] as const;
