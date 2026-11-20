// ==========================================
// ACHIEVEMENTS & CERTIFICATES  (single place to manage them)
//
// HOW TO ADD ONE (for example the Programming Hero certificate):
//   1. Put the picture in /public/certificates/  (a .webp or .jpg, about 1600 px wide)
//      and a small copy (about 720 px wide) named  something-sm.webp  for the cards.
//   2. Copy the TEMPLATE below, paste it in the list where it should appear and fill it in.
//   3. ORDER: the first one in the list is shown first. Move a block up or down (Alt + Up / Down in VS Code).
//   4. The home page shows the first HOME_ACHIEVEMENT_LIMIT items; everything is on /achievements.
//
// TEMPLATE:
//   {
//     title: "AI-Driven Full Stack Web Engineering",
//     issuer: "Programming Hero",
//     date: "2026",
//     category: "Development",             // "Development" | "AI" | "Design"
//     image: "/certificates/programming-hero.webp",
//     imageSmall: "/certificates/programming-hero-sm.webp",
//     featured: true,                      // optional: adds a "Core skill" badge
//     credentialId: "ABC-123",             // optional
//     verifyUrl: "https://...",            // optional: a "Verify" button appears
//   },
// ==========================================

export type AchievementCategory = "Development" | "AI" | "Design";

export interface Achievement {
  title: string;
  issuer: string;
  date: string;
  category: AchievementCategory;
  /** Full size picture (shown when the card is opened) */
  image: string;
  /** Small picture used on the card */
  imageSmall: string;
  featured?: boolean;
  credentialId?: string;
  verifyUrl?: string;
}

/** How many achievements the home page shows (the rest are on /achievements) */
export const HOME_ACHIEVEMENT_LIMIT = 4;

export const achievements: Achievement[] = [
  // The Programming Hero certificate goes HERE (first) when you have it. Use the template above.
  {
    title: "Full Stack & Web Development (Course 309)",
    issuer: "Codemanbd",
    date: "2025",
    category: "Development",
    image: "/certificates/codemanbd-full-stack-web-development.webp",
    imageSmall: "/certificates/codemanbd-full-stack-web-development-sm.webp",
    featured: true,
  },
  {
    title: "Claude AI Masterclass",
    issuer: "Learning Bangladesh",
    date: "Nov 2026",
    category: "AI",
    image: "/certificates/learning-bangladesh-claude-ai-masterclass.webp",
    imageSmall: "/certificates/learning-bangladesh-claude-ai-masterclass-sm.webp",
    credentialId: "LB-2026-HCTNYWYW",
    verifyUrl: "https://learningbangladesh.com/verify-certificate/LB-2026-HCTNYWYW",
  },
  {
    title: "HeyGen Mastery",
    issuer: "Learning Bangladesh",
    date: "Oct 2026",
    category: "AI",
    image: "/certificates/learning-bangladesh-heygen-mastery.webp",
    imageSmall: "/certificates/learning-bangladesh-heygen-mastery-sm.webp",
    credentialId: "LB-2026-2356",
    verifyUrl: "https://learningbangladesh.com/verify-certificate/LB-2026-2356",
  },
  {
    title: "WordPress & eCommerce (Course 318)",
    issuer: "Codemanbd",
    date: "2025",
    category: "Development",
    image: "/certificates/codemanbd-wordpress-ecommerce.webp",
    imageSmall: "/certificates/codemanbd-wordpress-ecommerce-sm.webp",
  },
  {
    title: "UI/UX Design (Batch SSB_599)",
    issuer: "Shikhbe Shobai",
    date: "May 2024",
    category: "Design",
    image: "/certificates/shikhbe-shobai-ui-ux-design.webp",
    imageSmall: "/certificates/shikhbe-shobai-ui-ux-design-sm.webp",
  },
  {
    title: "Graphic and UI Design (Batch SSB_551)",
    issuer: "Shikhbe Shobai",
    date: "Aug 2023",
    category: "Design",
    image: "/certificates/shikhbe-shobai-graphic-ui-design.webp",
    imageSmall: "/certificates/shikhbe-shobai-graphic-ui-design-sm.webp",
  },
];
