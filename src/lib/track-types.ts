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
  source: string; // where the latest visit came from
  visits: VisitSession[]; // newest first
  visitCount: number;
  seconds: number; // total time on the site
  online: boolean; // a page of theirs is open right now
}

/** One sitting: page views with no pause longer than 30 minutes */
export interface VisitSession {
  start: string;
  seconds: number;
  source: string;
  entry: string;
  pages: { path: string; at: string; seconds: number }[];
}

export interface VisitorReport {
  visitors: VisitorSummary[];
  totals: { visitors: number; visits: number; online: number; averageSeconds: number };
  countries: { name: string; visitors: number; visits: number; last: string }[];
  sources: { name: string; visits: number }[];
}

/** Where a visit came from, in words */
export function sourceOf(e: { ref?: string | null; referrer: string | null; entry?: string }): string {
  if (e.ref) return `Company link: ${e.ref}`;
  const query = new URLSearchParams(e.entry?.split("?")[1] ?? "");
  const campaign = query.get("utm_source");
  if (campaign) return `Campaign: ${campaign}`;
  const host = e.referrer ?? "";
  const known: [RegExp, string][] = [
    [/google\./, "Google search"],
    [/bing\.com/, "Bing search"],
    [/linkedin\.|lnkd\.in/, "LinkedIn"],
    [/facebook\.|fb\.|messenger\./, "Facebook"],
    [/github\./, "GitHub"],
    [/(^|\.)t\.co$|twitter\.|(^|\.)x\.com$/, "X (Twitter)"],
    [/instagram\./, "Instagram"],
    [/youtube\.|youtu\.be/, "YouTube"],
    [/whatsapp\.|wa\.me/, "WhatsApp"],
    [/fiverr\./, "Fiverr"],
    [/upwork\./, "Upwork"],
  ];
  const match = known.find(([pattern]) => pattern.test(host));
  if (match) return match[1];
  if (host) return host;
  if (query.has("fbclid")) return "Facebook";
  return "Direct link or unknown";
}

export function duration(seconds: number): string {
  if (seconds < 1) return "under 1 sec";
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${seconds % 60} sec`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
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
