// ==========================================
// Demo accounts shown on project pages (server only). Nothing is shown until BOTH the email
// and the password are set in the environment, so no credentials live in the repository.
// Use a separate LOW-PRIVILEGE demo account: these values are visible to every visitor.
// ==========================================

import type { CaseStudy } from "@/data/portfolioData";

// Projects that have a dashboard. Add a slug here to support one more.
const DEMO_PREFIX: Record<string, string> = {
  pizzahub: "DEMO_PIZZAHUB",
  mewazar: "DEMO_MEWAZAR",
  unitypulse: "DEMO_UNITYPULSE",
};

export function getDemoLogin(slug: string): CaseStudy["demoLogin"] {
  const prefix = DEMO_PREFIX[slug];
  if (!prefix) return undefined;
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) return undefined;
  return { label: "demo account", email, password, note: "Shared demo account with limited access." };
}
