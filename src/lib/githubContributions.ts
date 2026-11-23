// ==========================================
// Helper: GitHub contribution data
// Description: Reads the last year of GitHub contributions for a user, on the SERVER
//              (visitors never contact the third-party service). The result is cached for
//              6 hours. If the service is down, it returns null and the graph card is hidden.
// Data source: https://github-contributions-api.jogruber.de (free, public data only)
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

export type ContributionDay = {
  /** "YYYY-MM-DD" */
  date: string;
  count: number;
  /** 0 = none ... 4 = most */
  level: 0 | 1 | 2 | 3 | 4;
};

export type Contributions = { days: ContributionDay[]; total: number };

export async function getContributions(user: string): Promise<Contributions | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`,
      { next: { revalidate: 6 * 60 * 60 } },
    );
    if (!res.ok) return null;
    const json: unknown = await res.json();
    const raw = (json as { contributions?: unknown })?.contributions;
    if (!Array.isArray(raw) || raw.length < 7) return null;

    const days: ContributionDay[] = [];
    for (const d of raw) {
      const item = d as { date?: unknown; count?: unknown; level?: unknown };
      if (
        typeof item.date !== "string" ||
        typeof item.count !== "number" ||
        typeof item.level !== "number"
      )
        return null;
      days.push({
        date: item.date,
        count: item.count,
        level: Math.max(0, Math.min(4, Math.round(item.level))) as 0 | 1 | 2 | 3 | 4,
      });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));
    return { days, total: days.reduce((sum, d) => sum + d.count, 0) };
  } catch {
    return null;
  }
}
