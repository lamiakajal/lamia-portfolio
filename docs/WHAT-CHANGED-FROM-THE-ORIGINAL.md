# What was in the original zip, and everything that was changed

> Companion to `PROJECT-HANDBOOK.md` (which describes the code **as it is now**). This file is the **history**: what you gave me, what I changed, in order, and why.
> Period covered: November 2026. Each "Round" below is one zip that was delivered (the zip name is in brackets). The newest zip always contains the newest version of a file.

---

## Part A. What the original zip (`lamia-portfolio.zip`) contained

A working Next.js portfolio, about **112 source files** (`src/`), with:

- **Stack:** Next.js 16.4.3, React 19.3.0, TypeScript, Tailwind CSS v4, Better Auth 1.7, native MongoDB driver 7.7, `@vercel/analytics`.
- **Home page:** Hero, About, Skills (**15** skills), Education (professional + academic timeline + co-curricular, 6 certificates with a lightbox), Projects (**8** projects: BazarDor, Mewazar, CodeNest Academy, UnityPulse, FitLog, DevStack, Lucid landing page, AXIT landing page), Testimonials (11 real reviews), Contact (form with uploads), Footer.
- **Other pages:** `/projects`, `/projects/[slug]`, `/blog`, `/blog/[slug]`, `/achievements`, `/privacy`, `/login`, `/profile`, `/saved`, `/inbox`, `/admin/*`; API routes for contact, blog, chat, upload, tracking, auth.
- **Navbar:** Home, About, Skills, Projects, **Blog**, Contact + a **Login** button + "Let's Talk"; bar height 80 px / 64 px when scrolled.
- **Hero:** title line "Building Scalable Web Architectures & Immersive Interfaces"; the profile photo was stretched with CSS `scale(1.35)`.
- **About:** counters **hard-coded** (12+, 3+, 1); a `lamia.ts` code card whose method said `build(): void` but returned a string.
- **Preloader** (about 2 seconds) on **every** page load.
- **Visitor statistics** by your own tracker **and** Vercel Analytics.
- Personal Gmail address in 4 places in the code and in the docs; the footer showed the Bengali names and "Name on documents / Birth name"; Lucid project description contained a visible "TODO" sentence.
- No tests, no CI, README was the Next.js default, no LICENSE; default Next.js SVG files in `public/`; old note files in `docs/`.
- Resume PDF in `public/resume.pdf`; your Google site-verification file; email template assets in `public/email/`.

---

## Part B. Changes, round by round

### Round 1: Resume, project order, counters (`lamia-portfolio-update.zip`)
- New **resume** (PDF, 1 page): PizzaHub, Mewazar, UnityPulse first (Lumora Health removed later at your request), copied to `public/resume.pdf` (Download Resume button).
- **PizzaHub** added as a new project (data written from your resume and screenshot), optimized `webp` images; project order set; BazarDor moved to 7th and hidden from the home page (shown on `/projects`).
- About **counters count themselves** (`techStack`, featured projects, `completedCourses`).
- Project pages got better SEO metadata (keywords, canonical, Open Graph, JSON-LD).

### Round 2: Navbar button, name, Gmail, cleanup (`update2`, `update3`)
- Navbar: Login hidden for visitors, **Blog** button instead of the Blog menu link.
- Footer: Bengali names and "Name on documents" removed; **"Other name: Farhana Shahid"**; `alternateName` added to the structured data.
- Lucid "TODO" removed; **Gmail removed** from code and docs (admin comes from `ADMIN_EMAILS`); **Vercel Analytics removed**; default SVGs and stale notes deleted; `contact@lamiakajal.com` is the only public email.

### Round 3: Skills, Hero line, preloader (`update4`)
- Skills +5 (Express.js, REST APIs, NextAuth, Stripe, Vercel); Hero headline became "Full-stack developer who ships Next.js + Express apps with auth and payments"; preloader shown once, then not for 30 minutes.

### Round 4: Case studies, availability, SEO, contrast (`update5`)
- **Case study** support on project pages (+ architecture diagram component) for PizzaHub, Mewazar, UnityPulse.
- Hero availability pill and Contact Me button; SEO title/description/keywords; light-mode **contrast fixes** (accent text, focus ring, input borders); first "Quality & Activity" section.

### Round 5: Snake, CI, lint (`update6`, `update7`, `update8`)
- First GitHub-contribution **snake**; Lighthouse cards (later removed); **CI workflow**; lint fix; resume location "Remote / Worldwide"; services marquee; `lamia.ts` fixed to `build(): string`; WordPress certificate moved to the end of the list; snake made dark full-width.

### Round 6: Education tabs, certificate pages, privacy, a11y (`update9`)
- **Education** as two tabs; About "View more"; **certificate detail pages** (`/certificates/<slug>`); counter 0-bug fixed; project card address from the real link; WordPress reviews at the back; **Privacy page** corrected to match the code (Cloudinary, Resend, no auto-delete); global reduced-motion rules; many accessibility fixes.

### Round 7: Real snake game, auto tabs, blog carousel (`update10`)
- New snake: canvas, cute face, sparks, AI/Play modes, controls, mobile view; Education tabs switch by themselves; **blog carousel** on home; About "View more" moved under the Journey; full-width toolkit band with logos; Co-Curricular moved into the Academic tab.

### Round 8: Brand and repository files (`update11-brand`)
- New **favicon**, **share image** (photo, name, 3 projects), **README banner**; `README.md`, `LICENSE` (proprietary), `CONTRIBUTING.md`, `SECURITY.md`, issue/PR templates.

### Round 9: Navbar and Hero (`update12-navbar`, `update13-hero-nav`)
- All header buttons **same size/style** (`lib/nav-styles.ts`), active-link fix, accessible dropdown, second `h1` removed; **frosted-glass** navbar, height 72/60 px; Hero exactly one screen, smaller role line, typewriter fix.

### Round 10: Speed and accessibility (`update14-speed-a11y`)
- Shorter preloader, inline CSS, AVIF + 30-day image cache, decorative loops only on large screens, heading levels, ARIA fixes, layout-shift protections.

### Round 11: Section reviews (`update15` About, `update16` Skills, `update17` Education, `update18` Projects)
- About: extra gap under "View more" removed, equal button heights. Skills: **phones show 8 skills** + "Show all". Education: smooth tab height, 3 home certificates. Projects: **3 on phones**, `ProjectCover` type bug fixed, no `priority` on below-the-fold images.

### Round 12: Services, GitHub activity, hero photo, Discord (`update19-services-snake-hero`)
- **Services** and **GitHub Activity** became real sections; "github-activity.tsx" label removed; colours now by contributions per day (`LEVEL_MIN`); hero photo made **sharp** (zoom baked into a 929 px file, 58 KB); **Discord** link added to Contact; Reveal animation tuned.

### Round 13: Testimonials (`update20-testimonials`)
- WordPress-related reviews (6) behind **"Show 6 more reviews"** and last; dots/buttons 24-44 px; pop-up with focus trap.

### Round 14: Contact, blog carousel, animations (`update21-contact-blog-motion`, `update22-form-blog`)
- Contact: all four fields required (client + server), the placeholder fades when you click, the form looks like the original again (a bigger version was rolled back at your request).
- Blog carousel is **controllable** (arrows, dots, Pause, swipe, keys) and **full width**.
- **Scroll animations restored** (they replay every time; an earlier "play once" change was a mistake and was undone).

### Round 15: Documentation (this zip)
- `docs/PROJECT-HANDBOOK.md` and `docs/WHAT-CHANGED-FROM-THE-ORIGINAL.md`.

---

## Part C. Decisions made on your behalf (change them if you disagree)
- Home shows **3** certificates (not 4) so the design/WordPress ones are not on the front.
- Phones show **3 projects** and **8 skills** first.
- WordPress-related reviews are hidden behind a button; text untouched.
- Education tabs switch every **4 s** (you said ~3 s; there is a lot to read).
- Contribution colours: pink from **20** contributions a day (you said 10 or 20).
- Hero/Services/GitHub section titles use the same pill + title + text pattern as the rest.
- "Active · N active days" instead of "Active Daily" (the data did not support "daily").

## Part D. Things I could not verify (always re-check after deploy)
No browser, no `next build`, no Lighthouse in my environment. Checked by code reading, TypeScript syntax check and a stubbed whole-project type check only. Look at: phones at 320-390 px, light **and** dark theme, snake behaviour, carousel swipe, and run `npm run lint` and `npm run build`.

---

## Part E. File-level change list (compared with the original zip)

**Added (25 files)**
- `CONTRIBUTING.md`
- `LICENSE`
- `SECURITY.md`
- `docs/banner.jpg`
- `github`
- `public/assets/lamia-kajal-full-stack-developer-hero.webp`
- `public/projects/pizzahub-sm.webp`
- `public/projects/pizzahub.webp`
- `src/app/apple-icon.png`
- `src/app/certificates/[slug]/page.tsx`
- `src/app/favicon.ico`
- `src/app/opengraph-image.alt.txt`
- `src/app/opengraph-image.jpg`
- `src/app/twitter-image.alt.txt`
- `src/app/twitter-image.jpg`
- `src/components/sections/BlogCarousel.tsx`
- `src/components/sections/Proof.tsx`
- `src/components/ui/BlogSlider.tsx`
- `src/components/ui/CaseStudy.tsx`
- `src/components/ui/ContributionSnake.tsx`
- `src/components/ui/ReadMore.tsx`
- `src/components/ui/ServicesMarquee.tsx`
- `src/lib/githubContributions.ts`
- `src/lib/nav-styles.ts`
- `src/lib/snake-engine.ts`

**Deleted (9 items)**
- `docs/CHANGES-LATEST.md`
- `docs/FILES-CHANGED-SINCE-LAST-ZIP.txt`
- `docs/resume`
- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`
- `public/vercel.svg`
- `public/window.svg`
- `src/app/opengraph-image.tsx`

**Modified (51 files)**
- `.env.example`
- `README.md`
- `docs/BLOG-SETUP.md`
- `docs/EMAIL-SETUP.txt`
- `docs/LIVE-LOGIN-CHECKLIST.md`
- `next.config.ts`
- `package-lock.json`
- `package.json`
- `public/resume.pdf`
- `src/app/achievements/page.tsx`
- `src/app/admin/page.tsx`
- `src/app/api/contact/route.ts`
- `src/app/globals.css`
- `src/app/icon.svg`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/privacy/page.tsx`
- `src/app/projects/[slug]/page.tsx`
- `src/app/sitemap.ts`
- `src/components/auth/AuthButton.tsx`
- `src/components/auth/AuthForm.tsx`
- `src/components/auth/ProfileForm.tsx`
- `src/components/blog/BlogCard.tsx`
- `src/components/blog/InboxList.tsx`
- `src/components/blog/MessageMe.tsx`
- `src/components/blog/PostEditor.tsx`
- `src/components/blog/PostEngagement.tsx`
- `src/components/blog/ShareButtons.tsx`
- `src/components/chat/Attachments.tsx`
- `src/components/chat/ChatPanel.tsx`
- `src/components/layout/Footer.tsx`
- `src/components/layout/Navbar.tsx`
- `src/components/sections/About.tsx`
- `src/components/sections/AchievementsGrid.tsx`
- `src/components/sections/Contact.tsx`
- `src/components/sections/Hero.tsx`
- `src/components/sections/Projects.tsx`
- `src/components/sections/ProjectsExplorer.tsx`
- `src/components/sections/Qualification.tsx`
- `src/components/sections/Skills.tsx`
- `src/components/sections/Testimonials.tsx`
- `src/components/ui/AnimatedCounter.tsx`
- `src/components/ui/Preloader.tsx`
- `src/components/ui/ProjectCard.tsx`
- `src/components/ui/ProjectCover.tsx`
- `src/components/ui/Reveal.tsx`
- `src/components/ui/ThemeToggle.tsx`
- `src/components/ui/Typewriter.tsx`
- `src/data/achievements.ts`
- `src/data/portfolioData.ts`
- `src/lib/session.ts`
