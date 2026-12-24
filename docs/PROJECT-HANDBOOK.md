# Lamia Kajal Portfolio: Project Handbook (for any Claude or developer)

> **Purpose of this file.** It describes the *current* code of https://www.lamiakajal.com from A to Z: what exists, why, where every setting lives, and the rules the owner wants you to follow. Paste it (or attach it) at the start of a new chat, together with the project zip, then say what you want changed.
> Last updated: end of November 2026. Repo: `github.com/lamiakajal/lamia-portfolio` (private at the time of writing). Live site: https://www.lamiakajal.com

---

## 0. First message to give a new Claude (copy this)

```text
I am Lamia Kajal. My portfolio is attached as a zip (Next.js 16, TypeScript, Tailwind v4, MongoDB).
Read docs/PROJECT-HANDBOOK.md first and follow every rule in section 1.
Then do this task: <WRITE YOUR TASK HERE>
Give me ONLY the files you changed, in a zip with the same folder paths, and the PowerShell
steps one command at a time.
```

---

## 1. Rules for Claude (the owner's instructions: follow them)

### 1.1 Who the owner is and how she talks
- **Lamia Kajal**, full-stack developer (Next.js, React, TypeScript, Node.js, MongoDB). Target audience: **international recruiters and clients** (not only Bangladesh). Seeking **remote roles (entry level) and freelance work worldwide**. She does **not** want to present herself as a WordPress or general UI/UX developer.
- She writes in Bangla / Banglish (usually dictated, so there can be typos or stray words; if a line looks like noise, ignore it and say so).
- **Reply in Bangla script mixed with English technical terms.** Deliverables (code, README, docs, commit messages) are in **English**.
- Windows + VS Code + PowerShell. Her flow: replace files from your zip, then `npm run lint`, `npm run build`, `git add -A`, `git commit`, `git push`; Vercel deploys. She runs the commands **one at a time**, so give each in its own code block.
- She says: *"I will not edit anything myself. You decide what a professional developer would do, and do it."* So decide and act; ask only when a **fact** is missing (a URL, a credential ID, a number, something personal).

### 1.2 How to deliver
- Deliver **only the changed files**, as a zip that keeps the project's folder paths, plus the list of deleted files (as `git rm ...`). Mention anything that must be deleted.
- After each section review give: what you changed, what you decided, what you could **not** verify, and what she should look at after deploy.
- Be honest about verification. In the Claude sandbox you usually have **no browser, no `node_modules`, no network**, so you cannot run `next build`, Lighthouse or look at the page. The checks that worked there: a TypeScript **syntax** check of every file (`ts.transpileModule`) and a whole-project **type check with stubbed libraries** (it catches typos and wrong property names; the 3 known false alarms are listed in 13.3). Say clearly what is "checked by code reading" and what she must test.
- She is shown a "view in browser" only by herself. Never claim a result you did not measure (for example Lighthouse scores).

### 1.3 Content rules (never break)
- **Never invent facts**: URLs, credential IDs, dates, numbers, job details, certificate contents, testimonials. If a link is not confirmed, flag it; do not create one.
- **Do not edit the text of testimonials** (they are real reviews). You may reorder, hide behind a button, or list typos for her to review.
- **Keep all school/academic information** (Primary to HSC to BBA). It may be placed behind a tab or toggle, never deleted.
- Do not put her **phone number** or her **Gmail** anywhere public. The public contact email is `contact@lamiakajal.com`. (The admin login Gmail comes from the `ADMIN_EMAILS` environment variable, not from code.)
- Do not use or mention family details in the site or deliverables.
- Education should be shown in standard CV style with level names (Elementary/Primary/College/University), not class ranges like "Class 11-12".
- No AI-written blog posts published without her permission. Do not generate AI portraits to replace her real photos.
- Do not weaken privacy: the Privacy page must match what the code really does (see section 11).

### 1.4 Quality rules she asked for
- Same spacing scale everywhere (section 8), no layout jumps, no overflow on small phones (320 px).
- Mobile: do not make pages endlessly long (phones show 3 projects and 8 skills first, with buttons for the rest).
- Light **and** dark theme must both be readable (WCAG AA contrast where measurable).
- Respect `prefers-reduced-motion` (see 9.4), keyboard operation, visible focus, screen-reader names.
- Animations she loves: sections slide in from left/right/bottom/top **every time** she scrolls to them. Do not remove that (see 9.3).

### 1.5 Work method used so far (continue it)
She wants every section reviewed **one by one**, in page order: Navbar, Hero, About, Skills, Education, Projects, Services, GitHub activity, Testimonials, Contact + Blog carousel, **Footer (next)**, then a final full check (Lighthouse / PageSpeed). For each: read the code, list problems (height, padding, margin, mistakes, accessibility, mobile), fix them, improve where sensible, and report.

---

## 2. What the site is

A real full-stack portfolio and blog:
- A **home page** with sections (Navbar, Hero, About, Skills, Education, Projects, Services, GitHub activity, Testimonials, Contact, Blog carousel, Footer).
- **Detail pages**: one per project (`/projects/<slug>`), one per certificate (`/certificates/<slug>`), the blog (`/blog`, `/blog/<slug>`), a certificate list (`/achievements`), a projects list (`/projects`), a Privacy page.
- **Accounts and admin**: sign-in (email+password, Google, GitHub), comments, reactions, saved posts, chat with the owner, an admin area (blog editor, inbox, visitor activity).
- A **contact form** with file, link and voice-message uploads, emailed through Resend, stored in MongoDB.

---

## 3. Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), `reactCompiler: true` |
| UI | React 19 |
| Language | TypeScript 5 (`strict`); CSS in `src/app/globals.css`; two tiny inline scripts in `layout.tsx` |
| Styling | Tailwind CSS **v4** (numeric spacing like `h-18`, `w-85` is valid; `max-sm:`, `not-*`, `mask-[...]` are used) + CSS variables for themes |
| Auth | Better Auth (email+password, Google, GitHub; account linking) |
| DB | MongoDB (Atlas) with the native `mongodb` driver (**no Mongoose, no ORM**) |
| Files | Cloudinary (signed uploads through its REST API, no SDK) |
| Email | Resend (REST API, no SDK) |
| Icons | `lucide-react`, `react-icons` (brand logos) |
| Fonts | `next/font/google`: Outfit (headings), Plus Jakarta Sans (body) |
| Quality | ESLint 9 (`eslint-config-next`), GitHub Actions CI (`.github/workflows/ci.yml`: lint + build, no secrets needed) |
| Hosting | Vercel (auto deploy on push to `main`) |
| Node | 20.9+ (CI uses 22) |

No animation library: animations are CSS, `IntersectionObserver` and `requestAnimationFrame`. External data: GitHub contributions come from `github-contributions-api.jogruber.de`, read on the **server** only, cached 6 hours.

---

## 4. Routes and API

**Pages**
- `/`
- `/achievements`
- `/admin`
- `/admin/activity`
- `/admin/blog`
- `/admin/blog/[id]/edit`
- `/admin/blog/new`
- `/admin/inbox`
- `/blog`
- `/blog/[slug]`
- `/certificates/[slug]`
- `/inbox`
- `/login`
- `/privacy`
- `/profile`
- `/projects`
- `/projects/[slug]`
- `/saved`

**API endpoints (Next.js route handlers)**
- `/api/admin/activity`
- `/api/admin/chat`
- `/api/admin/chat/[id]`
- `/api/admin/messages/[id]`
- `/api/admin/messages/[id]/reply`
- `/api/auth/[...all]`
- `/api/blog`
- `/api/blog/[id]`
- `/api/chat`
- `/api/contact`
- `/api/health`
- `/api/logout`
- `/api/me`
- `/api/posts/[id]/comments`
- `/api/posts/[id]/engagement`
- `/api/posts/[id]/reaction`
- `/api/posts/[id]/save`
- `/api/posts/[id]/view`
- `/api/profile`
- `/api/track`
- `/api/upload`
- `/api/upload/attachment`
- `/api/upload/avatar`

Other files that matter: `src/app/sitemap.ts` (home, projects, blog posts, certificates, privacy), `src/app/robots.ts`, `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `opengraph-image.jpg`, `twitter-image.jpg` (+ `.alt.txt`).

---

## 5. Where the content lives (edit here, not in components)

| What | File | Notes |
|---|---|---|
| Projects (9) | `src/data/portfolioData.ts` → `projectsData` | Order in the list = order on the site. `featured: true` shows on home. Fields: slug, title, image, imageSmall, imageSize, category, techStack, shortDescription, fullDescription, liveLink, githubLink, challenges[], futurePlans[], optional `caseStudy`. |
| Case study (optional per project) | `caseStudy` field | role, duration, problem, solution, architecture `{flow[], services[]}`, gallery[], videoUrl, demoLogin. Only filled parts are shown. Filled now: problem, solution, architecture for PizzaHub, Mewazar, UnityPulse. **Missing facts (ask her):** role, duration, extra screenshots, demo login, video. |
| Counters, marquee, courses | `techStack` (counter "Technologies"), `coreToolkit` (About toolkit band, 9 items), `completedCourses` (counter), `featuredProjects` (counter) | Counters count themselves. |
| Skills (20) | `src/components/sections/Skills.tsx` (array at the top) | `main: true` marks the 8 skills shown first on phones. |
| Education | `src/components/sections/Qualification.tsx` (arrays at the top) | professional, academic, cultural. |
| Certificates (6) | `src/data/achievements.ts` | `slug` is part of the URL: never change it. Optional per certificate: `skills`, `takeaways`, `projectExamples`, `credentialId`, `verifyUrl`. `HOME_ACHIEVEMENT_LIMIT = 3` controls how many show on home. |
| Testimonials (11) | `src/data/portfolioData.ts` → `testimonials` | `atBack: true` = hidden behind "Show N more reviews" and shown last (the 6 WordPress-related ones). Text must not be edited. |
| Social links | `socialLinks` (github, linkedin, discord, facebook, ... 13 entries) and `getSocial(key)` | Icons/colours for the Contact grid: `socialBrand` in `Contact.tsx`. |
| Contact info, site images | `contactInfo`, `siteImages` | `contactInfo.email = contact@lamiakajal.com`. `contactInfo.website = https://lamiakajal.com` (**no www**: see open items). `siteImages.hero` is a sharp 929 px crop (`public/assets/lamia-kajal-full-stack-developer-hero.webp`); `about` is `lamia-kajal-web-developer-portrait.webp`. |
| Services band words | `SERVICES` in `src/components/ui/ServicesMarquee.tsx` | |
| GitHub colour thresholds | `LEVEL_MIN` in `src/components/sections/Proof.tsx` | `[1, 4, 10, 20]` = smallest contributions per day for blue, green, yellow, pink. |
| Snake speed | constants at the top of `src/lib/snake-engine.ts` | |
| Tab / carousel timings | `AUTO_ROTATE_MS = 4000` (Qualification.tsx), `AUTO_MS = 5000` (BlogSlider.tsx), `MAX_POSTS = 12` (BlogCarousel.tsx) | |
| Blog posts | MongoDB (`posts`), written in the admin editor (Markdown) | Fields: slug, title, excerpt, content, coverImage, tags, status, publishedAt, readingMinutes. |
| Resume | `public/resume.pdf` | 1 page; 3 featured projects; email `contact@lamiakajal.com`; location "Remote / Worldwide". |
| Docs for the owner | `docs/*.md|txt` (Bangla how-tos) | |

MongoDB collections: `posts`, `comments`, `reactions`, `saves`, `threads`, `chat_messages`, `messages` (contact form), `profiles`, `events` (visitor statistics, TTL 90 days), `user` (+ Better Auth's own collections).

---

## 6. Home page, section by section (order in `src/app/page.tsx`)

`Hero`, `About`, `Skills`, `Education` (`Qualification`), `Projects`, `ServicesMarquee`, `Proof`, `Testimonials`, `Contact`, `BlogCarousel`. Global: `Navbar`, `Footer`, `Preloader`, `GlowBackground`, `ScrollToTop`, `SiteTracker`.

**Navbar** (`components/layout/Navbar.tsx`, `AuthButton.tsx`, `ThemeToggle.tsx`, `lib/nav-styles.ts`): fixed, **frosted glass** (`.nav-glass`, tokens `--bg-nav` / `--bg-nav-scrolled`), height **72 px** at the top and **60 px** after scrolling (`h-18` / `h-15`; page offset `pt-18` in `layout.tsx`; `scroll-padding-top` 4.5rem / 3.75rem). Links: Home, About, Skills (dropdown: Tech Skills, Education, Achievements), Projects, Contact. Right side: theme toggle, **Blog** button (signed-out visitors; the Blog link is deliberately not in the menu), "Let's Talk" (desktop), mobile menu button. All round buttons share one look from `lib/nav-styles.ts` (40 px high). Login is hidden for visitors; the owner uses `/login`. Active link: scroll-spy on the home page; Projects/Certificates pages highlight their group.

**Hero** (`sections/Hero.tsx`): availability pill ("Open to remote roles & freelance work worldwide"), `h1` "Hi, I'm Lamia Kajal", role line, typewriter ("I craft ..."; reserves 2 lines on phones), Download Resume + Contact Me buttons (both 48 px), 3 social icons (48 px), profile photo in a ring with orbiting skill icons, scroll cue. Height = one screen under the navbar (`min-h-[calc(100svh-4.5rem)]`).

**About** (`sections/About.tsx`): title + typewriter, bio (3 paragraphs + quote, **kept in full**), tilt photo card, traits chips, 3 counters, buttons, "My Programming Journey" (3 steps + sticky `lamia.ts` code card), then a **"View more"** button (`components/ui/ReadMore.tsx`) that opens "The Work I Love" and "Beyond the Code" on the same page, then a **full-width toolkit band** (`coreToolkit`, logos, 4 copies, pauses on hover).

**Skills** (`sections/Skills.tsx`): category buttons (All, Frontend, Backend & Data, Tools & AI; toggle buttons with `aria-pressed`), 20 skill cards (2 / 3 / 4 columns). On **phones** the All tab shows the 8 `main` skills and a "Show all 20 skills" button; descriptions are hidden under 640 px. "Always learning" typewriter card.

**Education** (`sections/Qualification.tsx`): two accessible tabs (Professional Learning, Academic Background) that switch by themselves every 4 s (pause on hover/focus, stop on touch or tab click, Pause button, off for reduced motion). The panels open/close together so the height glides (`.edu-panel` in `globals.css`). Academic tab: BBA, HSC, SSC, Primary, Early Childhood + Co-Curricular & Cultural Education. Below: Achievements preview = 3 certificate cards (`AchievementsGrid`) linking to `/certificates/<slug>`, and "View all achievements".

**Projects** (`sections/Projects.tsx`, `ui/ProjectCard.tsx`, `ui/ProjectCover.tsx`): 6 featured on home (`HOME_PROJECT_LIMIT`), **3 on phones**; "View All Projects (9)" goes to `/projects` (filter buttons). The small browser-bar text on each cover is the host of the real `liveLink`.

**Services** (`ui/ServicesMarquee.tsx`): its own section: pill, title "What I Can Build for You", text, looping band, "Start a project" button to `#contact`.

**GitHub Activity** (`sections/Proof.tsx`, `ui/ContributionSnake.tsx`, `lib/snake-engine.ts`, `lib/githubContributions.ts`): dark full-width section (`force-dark`, also in light mode). Terminal-style card with stats (total, active days, @user), controls (AI/Play, Pause/Play, 1x/2x, Reset), `Eaten: X / Y` and a progress bar, canvas graph (52 weeks on desktop with hover tooltip; latest 22 weeks on phones). AI mode hunts coloured squares at random (fast over empty squares); Play mode: arrow keys / WASD, swipe, on-screen D-pad. Cute snake (eyes follow direction, blink, tongue), neon sparks. Pauses off-screen; still picture for reduced motion. Colours by contributions per day: 0 grey, 1-3 blue, 4-9 green, 10-19 yellow, 20+ pink (`LEVEL_MIN`). If the GitHub data cannot be loaded the section is not rendered.

**Testimonials** (`sections/Testimonials.tsx`): 3D carousel ("Flow") and "Wall" view, play/pause, arrows, dots (24 px targets), accessible pop-up with focus trap. The first view shows the 5 non-WordPress reviews; a button "Show 6 more reviews" appends the `atBack` ones at the very end.

**Contact** (`sections/Contact.tsx`, `app/api/contact/route.ts`): left: email/WhatsApp cards (copy buttons) and "Find me online" icons (13 links, includes Discord). Right: the form. **Required: name, email, subject, message (10+ chars).** Optional: files (up to 10 MB each, images/video/PDF/docs), a link, a voice message. Look of the form is the original one (do not enlarge it); the grey example text inside an empty box shrinks and fades when you click it. After a failed Send, empty boxes get a red border and the first one gets focus. The server also requires all four. Honeypot field `website`. Rate limit: 5 per 10 minutes (kept in server memory, weak on serverless). Without `RESEND_API_KEY` the form falls back to opening the visitor's email app.

**Blog carousel** (`sections/BlogCarousel.tsx`, `ui/BlogSlider.tsx`, `blog/BlogCard.tsx`): "Latest Articles", **full width**, arrows on both sides (a bottom row on phones), dots, Pause, swipe, arrow keys, auto-advance every 5 s, stops while the mouse is over it. If all cards fit (e.g. one post) nothing moves. Hidden if no database or no posts. `export const revalidate = 60` in `app/page.tsx` so new posts appear within a minute.

**Footer** (`layout/Footer.tsx`): not yet reviewed in the section-by-section work. Contains "Other name: Farhana Shahid" (owner has not decided the wording; see open items).

---

## 7. Other pages

- `/projects/[slug]`: cover, overview, **Case Study** block (`ui/CaseStudy.tsx`), challenges, future plans, links; per-page metadata + `SoftwareSourceCode` JSON-LD.
- `/certificates/[slug]`: title, issuer, date, big image (click = full size), verification link and credential ID **if present**, skills, takeaways, project examples **if present**. Content fields are empty for now (the owner will provide them).
- `/achievements`: all certificates with category filter (toggle buttons).
- `/blog`, `/blog/[slug]`: Markdown posts (own renderer `lib/markdown.ts`: escape first, only http(s)/mailto links), cover, tags, reading time, reactions, comments, save, share, "message me".
- `/login`, `/profile`, `/saved`, `/inbox`: account area. `/admin/*`: owner only (`ADMIN_EMAILS`): blog editor, inbox (contact messages + chats, reply by email), visitor activity.
- `/privacy`: see section 11.

---

## 8. Design system

- **Themes**: default is **light**; `localStorage "theme"` can be `dark`. Tokens are CSS variables in `globals.css` (`--bg`, `--card`, `--line`, `--fg-strong`, `--field-border`, `--bg-nav`, ...). Tailwind palette variables are re-mapped in `[data-theme="light"]` (slate-100..500, pink-200..400, emerald/sky/amber/red) so existing classes like `text-slate-400` and `text-pink-400` stay readable. Helper classes: `bg-card`, `border-line`, `text-strong`, `.force-dark` (a block that stays dark in light mode; re-defines the tokens), `.nav-glass`.
- **Breakpoints**: Tailwind defaults plus `xs` (475 px). Phones = below 640 px (`sm`), tablets 640-1023, desktop 1024+ (`lg`).
- **Spacing rules**: every section `py-20 sm:py-28 lg:py-32`; container `max-w-6xl mx-auto px-4 xs:px-5 sm:px-6` (Hero/Navbar use `px-6`); header block `mb-10 sm:mb-14`; space between blocks inside a section `space-y-20 sm:space-y-28`. Section title pattern: pill (icon + label) + `h2` `text-3xl sm:text-4xl lg:text-5xl font-extrabold` with a gradient word + paragraph (`text-balance` / `text-pretty`).
- **Sizes**: round nav buttons 40 px; main CTA / secondary buttons `min-h-12` (48 px, both with a border so they are equal); small controls 44 px (`h-11`); dots 24 px tap area; body text min 12 px (no 10-11 px text).
- **Heading order**: Hero `h1`; each section `h2`; group headings `h3`; cards under them `h3` or `h4` (see `headingLevel` props). Only one `h1` on the home page.
- **Colours**: brand pink `#ec4899` to fuchsia `#d946ef` to violet `#8b5cf6`; dark background `#05010a`. Contribution colours: grey, `#38bdf8`, `#4ade80`, `#facc15`, `#f472b6`.
- **Brand assets**: favicon = `</>` mark on the pink gradient; share image 1200x630 (photo, name, 3 projects); README banner `docs/banner.jpg` (2:1, can be used as the GitHub social preview).

---

## 9. Behaviour rules

### 9.1 Accessibility
Skip link; real buttons with `aria-pressed` / `aria-expanded` / `aria-controls`; no fake `role="tab"` without tab panels (Education tabs are the only real tabs); decorative icons `aria-hidden`; links that open a new tab say so in the accessible name; `aria-hidden` containers must not contain focusable items (use `tabIndex={-1}` or `inert`); modals move focus in, trap Tab, close with Esc and return focus; typewriters keep the full text in a `sr-only` span (no `aria-live` letter by letter).

### 9.2 Performance
Hero image is `priority`; images below the fold are lazy (no `priority`); `next.config.ts`: AVIF+WebP, `minimumCacheTTL` 30 days, `qualities [75,80,85,90]`, pictures cached 30 days (**rename a file when replacing it**), `experimental.inlineCss: true` (remove that line if the build complains), `optimizePackageImports`. Decorative loops that repaint every frame (gradient text flow, rotating border, glow, travelling dot) only run at 1024 px and wider. Preloader: ~1 s, shown once, then not again for 30 minutes (`preloader-last-shown` in localStorage). Last PageSpeed measured by the owner (27 Nov 2026, before the speed fixes): Mobile 73 / 92 / 100 / 100, Desktop 84 / 92 / 100 / 100. **Re-measure after deploying.**

### 9.3 Scroll animation ("Reveal")
`components/ui/Reveal.tsx` wraps almost every block. It slides in from `left | right | up | down` (distances 64 / 64 / 48 / 48 px) and **replays every time the block re-enters** the screen. To avoid flicker it appears when enough is visible and resets only after it fully left the screen. `REPLAY_ON_SCROLL` at the top switches to "play once". CSS: `.reveal` in `globals.css`.

### 9.4 Reduced motion
When the OS asks for less motion: a global rule stops endless loops, Reveal becomes a soft fade, carousels/tabs do not auto-advance, marquees show their items once (wrapped), the snake is hidden (still graph), counters show the final number. If the owner "sees no animations", ask her to check Windows: Settings, Accessibility, Visual effects, **Animation effects = On**.

### 9.5 Counters
`AnimatedCounter` always has the final value in the HTML and counts up from 0 when scrolled into view (never leaves a wrong 0).

---

## 10. SEO and metadata
`app/layout.tsx`: title "Lamia Kajal | Full Stack Developer (Next.js, Node.js, TypeScript)", description with "Open to remote roles and freelance work", keywords (includes Remote/Freelance/MERN), `alternateName: "Farhana Shahid"` in the Person JSON-LD, `knowsAbout`, Open Graph description "Full-stack developer building Next.js, Node.js and MongoDB apps. See my work: PizzaHub, Mewazar, UnityPulse and more." Share images come from the files in `src/app/`. No "Dhaka/Bangladesh" in SEO text (owner's wish). `metadataBase` uses `contactInfo.website`.

---

## 11. Privacy and data (must match `app/privacy/page.tsx`)
- **Visitor statistics**: random id in the browser, country and city from Vercel headers, pages visited; **no IP stored**; auto-delete after 90 days (TTL index).
- **Contact form / chat**: name, email, subject, message stored in MongoDB **with no automatic deletion**; also emailed via Resend; attachments uploaded to Cloudinary (link stored and emailed); the anti-spam counter (IP-based) lives only in server memory.
- **Accounts**: only if a visitor signs in.
- Open: the owner has not yet answered how long messages/files are kept, nor whether Cloudinary files are reachable by anyone who knows the link.

---

## 12. Environment variables (`.env.example`)
`MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAILS` (comma separated; **required for admin access**, no default in code), `GITHUB_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. OAuth callbacks: `<site>/api/auth/callback/github|google`. The site builds without any of them (pages that need the DB are skipped).

---

## 13. Working on the code

### 13.1 Recipes
- **Add a project**: add an object to `projectsData` (copy an existing one), put images in `public/projects/` (`name.webp` 1400 px wide + `name-sm.webp` 720 px). Add `caseStudy` when facts are known.
- **Add a certificate**: add an entry to `achievements.ts` (new unique `slug`), images in `public/certificates/` (`x.webp` + `x-sm.webp`). Fill `skills`, `takeaways`, `projectExamples`, `credentialId`, `verifyUrl` only with facts from the owner.
- **Change snake colours**: `LEVEL_MIN` in `Proof.tsx`. **Speeds**: `snake-engine.ts`.
- **Send a testimonial to the back**: add `atBack: true`.
- **New icon in the toolkit band**: add the name to `coreToolkit` and a logo in `TOOL_ICONS` (`About.tsx`).
- **Replace a picture**: new file name (pictures are cached for 30 days).

### 13.2 Pitfalls already met (do not repeat)
- Two Tailwind classes for the same CSS property (for example `border-pink-500/40` and `border-transparent`) fight unpredictably: keep colour sets separate (see `lib/nav-styles.ts`).
- A `<noscript>` or any extra element at the end of a `space-y-*` container becomes the "last child" and changes the spacing; put it inside another box.
- React 19 `inert`: spread `{...(cond ? ({ inert: true } as object) : {})}` to avoid typing problems.
- ESLint rule "set-state-in-effect": wrap synchronous `setState` in `setTimeout(..., 0)` inside effects, or use event handlers / observers.
- Do not read `ref.current` during render.
- Text in JSX: escape quotes (`&quot;`) or avoid them (a lint error happened once).
- `next/image` with CSS `transform: scale()` makes pictures blurry: bake the crop into the file instead.
- Pictures with `priority` below the fold slow the page.
- Lighthouse numbers must come from the owner's own measurement.

### 13.3 Checks and commands
```text
npm run lint
npm run build
```
Sandbox checks (no `node_modules`): TypeScript syntax check of all files, and a whole-project type check with stubbed `react`, `lucide-react` and wildcard modules. **Known false alarms** (not real bugs): `admin/blog/[id]/edit/page.tsx` (Post | null), `chat/Attachments.tsx` (unknown to File), `lib/githubContributions.ts` (`next` option of `fetch`, added by Next's types).

---

## 14. Open items (waiting for the owner or a decision)
1. **Footer review** (next section) and the wording of "Other name: Farhana Shahid" (keep / "Birth name: ..." / "Also known as ..." / remove).
2. **UnityPulse links**: the site points to `cat-hermione-client` (repo and `cat-hermione-client.vercel.app`), the resume to `unity-pulse-client/server`. Needs the real URLs. Do not guess.
3. **Certificate page content** (skills, takeaways, project examples, credential IDs) for all 6; the **Programming Hero** certificate image/details; she asked to do this in a later zip.
4. **Case-study facts** for PizzaHub, Mewazar, UnityPulse: role, duration, 2-3 extra screenshots, a read-only demo login, optional video.
5. **Privacy retention** answers (11) and whether the repo should become public (history still contains the old Gmail and old resume PDFs; clean the history or start a fresh repo first).
6. `contactInfo.website` is `https://lamiakajal.com` (no www) while the site is served on `www.lamiakajal.com`: check which is the primary domain in Vercel and set `metadataBase`/canonical accordingly.
7. Vercel: confirm `ADMIN_EMAILS`, `CONTACT_TO`, `RESEND_API_KEY`; submit the sitemap in Google Search Console.
8. More **blog posts** (only 1 now); GitHub repo README screenshots (`docs/screenshots/`); GitHub profile README and per-repo READMEs.
9. Gradient buttons (white text on pink-to-fuchsia) are ~3.5:1 at the fuchsia end: darken only if the owner accepts a small brand change.
10. Re-run PageSpeed (2-3 times) and expand "Layout shift culprits" if CLS stays 0.2.
11. Contact: the contact-form rate limit is in memory (weak on serverless): move to the database if spam appears.

---

## 15. File index (generated from the comment at the top of each file)

| File | What it does |
|---|---|
| `src/app/achievements/page.tsx` | Achievements & Certificates (/achievements) |
| `src/app/admin/activity/page.tsx` | Visitor activity (/admin/activity) - admin only |
| `src/app/admin/blog/[id]/edit/page.tsx` | Edit a post (/admin/blog/[id]/edit) - admin only |
| `src/app/admin/blog/new/page.tsx` | Write a new post (/admin/blog/new) - admin only |
| `src/app/admin/blog/page.tsx` | Manage posts (/admin/blog) - admin only |
| `src/app/admin/inbox/page.tsx` | Inbox (/admin/inbox) - admin only |
| `src/app/admin/page.tsx` | Admin dashboard (/admin) - who joined, what is read, what needs an answer |
| `src/app/api/admin/activity/route.ts` | (see the file) |
| `src/app/api/admin/chat/[id]/route.ts` | (see the file) |
| `src/app/api/admin/chat/route.ts` | (see the file) |
| `src/app/api/admin/messages/[id]/reply/route.ts` | (see the file) |
| `src/app/api/admin/messages/[id]/route.ts` | (see the file) |
| `src/app/api/auth/[...all]/route.ts` | (see the file) |
| `src/app/api/blog/[id]/route.ts` | (see the file) |
| `src/app/api/blog/route.ts` | (see the file) |
| `src/app/api/chat/route.ts` | (see the file) |
| `src/app/api/contact/route.ts` | Receives the contact form and emails it to Lamia using the Resend REST API. No extra npm package is needed. |
| `src/app/api/health/route.ts` | (see the file) |
| `src/app/api/logout/route.ts` | (see the file) |
| `src/app/api/me/route.ts` | (see the file) |
| `src/app/api/posts/[id]/comments/route.ts` | (see the file) |
| `src/app/api/posts/[id]/engagement/route.ts` | (see the file) |
| `src/app/api/posts/[id]/reaction/route.ts` | (see the file) |
| `src/app/api/posts/[id]/save/route.ts` | (see the file) |
| `src/app/api/posts/[id]/view/route.ts` | (see the file) |
| `src/app/api/profile/route.ts` | (see the file) |
| `src/app/api/track/route.ts` | (see the file) |
| `src/app/api/upload/attachment/route.ts` | (see the file) |
| `src/app/api/upload/avatar/route.ts` | (see the file) |
| `src/app/api/upload/route.ts` | (see the file) |
| `src/app/blog/[slug]/page.tsx` | One blog post (/blog/[slug]) |
| `src/app/blog/page.tsx` | Blog list (/blog) |
| `src/app/certificates/[slug]/page.tsx` | Certificate detail (/certificates/<slug>) |
| `src/app/error.tsx` | Error (shown when something crashes while a page is loading) |
| `src/app/globals.css` | (see the file) |
| `src/app/inbox/page.tsx` | My Inbox (/inbox) - a logged-in visitor's private chat with Lamia |
| `src/app/layout.tsx` | (see the file) |
| `src/app/loading.tsx` | Fullscreen glassmorphic loader with dual-ring neon spinner |
| `src/app/login/page.tsx` | Login / Sign up (/login) |
| `src/app/not-found.tsx` | 404 (shown for any address that does not exist) |
| `src/app/opengraph-image.alt.txt` | (see the file) |
| `src/app/page.tsx` | Main landing page assembling Hero and upcoming portfolio sections |
| `src/app/privacy/page.tsx` | Privacy (/privacy) - short, honest explanation of what the website keeps |
| `src/app/profile/page.tsx` | My Profile (/profile) - every logged-in person can edit their own details |
| `src/app/projects/[slug]/page.tsx` | Detail page for one project: main tech stack, description, live link, GitHub repository link, challenges faced and future plans. |
| `src/app/projects/page.tsx` | Every project from src/data/portfolioData.ts with category filters. |
| `src/app/robots.ts` | (see the file) |
| `src/app/saved/page.tsx` | Saved posts (/saved) - the posts a logged-in visitor bookmarked |
| `src/app/sitemap.ts` | (see the file) |
| `src/app/twitter-image.alt.txt` | (see the file) |
| `src/components/admin/ActivityFeed.tsx` | ActivityFeed - live list of what visitors do (admin only) |
| `src/components/auth/AuthButton.tsx` | AuthButton (Navbar) |
| `src/components/auth/AuthForm.tsx` | AuthForm - sign in / sign up with email + password, GitHub or Google |
| `src/components/auth/ProfileForm.tsx` | ProfileForm - edit my profile (/profile) |
| `src/components/blog/BlogCard.tsx` | BlogCard - one post card on the /blog page |
| `src/components/blog/BlogList.tsx` | BlogList - the grid of posts with tag filter buttons (filtering happens in the |
| `src/components/blog/DeletePostButton.tsx` | DeletePostButton - asks "Are you sure?" and deletes a post (admin list) |
| `src/components/blog/InboxList.tsx` | InboxList - the admin inbox (messages from the blog and the contact form) |
| `src/components/blog/MessageMe.tsx` | MessageMe - a private message to Lamia (shown under every blog post) |
| `src/components/blog/NotAdmin.tsx` | NotAdmin |
| `src/components/blog/PostEditor.tsx` | PostEditor - write or edit a blog post (admin only) |
| `src/components/blog/PostEngagement.tsx` | PostEngagement - reactions, save button and comments under a blog post |
| `src/components/blog/PostExtras.tsx` | PostExtras - loads reactions, comments and the "Message me" box AFTER the |
| `src/components/blog/ShareButtons.tsx` | Share a blog post on Facebook, X, LinkedIn, WhatsApp, copy the link, or use the phone's own share sheet (when the device supports it). ========================================== |
| `src/components/blog/ViewTracker.tsx` | (see the file) |
| `src/components/chat/AdminChats.tsx` | AdminChats - all visitor conversations, with in-site replies (admin only) |
| `src/components/chat/AdminInboxTabs.tsx` | AdminInboxTabs - switches between "Chats" (logged-in visitors, in-site replies) |
| `src/components/chat/Attachments.tsx` | (see the file) |
| `src/components/chat/ChatPanel.tsx` | ChatPanel - message bubbles + a box to write a message. |
| `src/components/chat/UserChat.tsx` | UserChat - a visitor's private conversation with Lamia (/inbox) |
| `src/components/layout/Footer.tsx` | Professional fully responsive footer with buttery-smooth hardware-accelerated animations |
| `src/components/layout/Navbar.tsx` | Glassmorphic sticky navbar with scroll progress, scroll-spy active link, shrink-on-scroll, animated logo ring & smooth mobile drawer |
| `src/components/sections/About.tsx` | Full "About Me" section with bio, 3D tilt photo, animated stats, journey timeline, developer code card, what I love building, hobbies & interests, personality chips and a tech marquee. Every |
| `src/components/sections/AchievementsGrid.tsx` | AchievementsGrid |
| `src/components/sections/BlogCarousel.tsx` | Shows the latest published blog posts in a carousel (src/components/ui/BlogSlider.tsx) that you can control: arrows, dots, swipe, keyboard and a Pause button. It moves by itself too, and wai |
| `src/components/sections/Contact.tsx` | Easy ways to reach Lamia: - contact cards (email, phone, WhatsApp) with one-click copy - all social profiles with their original brand icons and colours - a contact form that emails Lamia th |
| `src/components/sections/Hero.tsx` | Hero aligned with Navbar bounds, typewriter roles (ESLint fixed), cursor spotlight, 3D tilt profile, staggered entrance and orbiting skills |
| `src/components/sections/Projects.tsx` | Shows the FEATURED projects (see `featured` in src/data/portfolioData.ts) as animated cards, plus a "View All Projects" button that opens the full /projects page. Every card links to /projec |
| `src/components/sections/ProjectsExplorer.tsx` | All projects with category filter buttons. The grid replays its staggered pop-in animation whenever the filter changes. ========================================== |
| `src/components/sections/Proof.tsx` | A full-width DARK section (also in light mode, so the colours stand out) with a heading and the terminal card: the real GitHub contribution graph and the snake. Real data is read on the serv |
| `src/components/sections/Qualification.tsx` | Animated education section with four parts (in this order): 1+2) Two tabs: "Professional Learning" (shown first) and "Academic Background" (BBA, HSC, SSC, Primary, Pre-school and the Co-Curr |
| `src/components/sections/Skills.tsx` | Categorized skills shown as an animated, filterable card grid. Category tabs act as an overview (with animated counters); changing the tab replays a staggered pop-in animation on the cards.  |
| `src/components/sections/Testimonials.tsx` | Testimonials / Client Reviews |
| `src/components/ui/AnimatedCounter.tsx` | Shows a number. The FINAL value is always in the page (server render, no-JavaScript, search engines, reduced motion), so it can never show a wrong 0. When the number scrolls into view and th |
| `src/components/ui/BlogSlider.tsx` | A carousel you can CONTROL, like the reviews one: - full width (edge to edge), arrow buttons on both sides (a bottom row on phones), dots, a Pause / Play button, - swipe or drag with a finge |
| `src/components/ui/CaseStudy.tsx` | The "Case Study" block on a project page (/projects/[slug]). Shows only the parts that exist in the project's `caseStudy` data (role, duration, problem, solution, architecture diagram, demo  |
| `src/components/ui/ContributionSnake.tsx` | The GitHub contribution graph drawn on a <canvas> with a cute snake that glides smoothly (60 fps, requestAnimationFrame) and eats the coloured squares. - AI mode (default): the snake hunts t |
| `src/components/ui/CursorSpotlight.tsx` | Site-wide pink spotlight that follows the pointer, plus a small ripple on every click / tap. - Desktop & laptop: follows the mouse smoothly. - Mobile & tablet: appears where you touch and fa |
| `src/components/ui/GlowBackground.tsx` | Background grid & animated ambient glowing orbs |
| `src/components/ui/Preloader.tsx` | Full-screen animated loading page shown when the website opens. Logo with orbiting dots, letter-by-letter name, progress bar with percentage, then a two-part curtain slides away to reveal th |
| `src/components/ui/ProjectCard.tsx` | One project card (cover, category, title, short text, tech chips, "View Details" button + live / GitHub icons). Used on the home page and on the /projects page. ============================= |
| `src/components/ui/ProjectCover.tsx` | Cover image for a project. Shows the real screenshot when `image` is set; otherwise renders animated generated cover art (browser mock-up on a gradient) so the card never looks empty. ====== |
| `src/components/ui/ReadMore.tsx` | Keeps part of a page behind a "View more / View less" button, in the SAME page (no new route). Nothing is removed: the hidden part stays in the page, and it is shown when JavaScript is off.  |
| `src/components/ui/Reveal.tsx` | Reusable scroll-animation wrapper. Every section and card slides in (from the left, right, bottom or top) when it enters the screen, and by default it plays AGAIN every time you scroll back  |
| `src/components/ui/ScrollToTop.tsx` | Small animated button at the bottom-right corner. A circular ring fills as you scroll down the page; clicking it scrolls smoothly back to the top. ========================================== |
| `src/components/ui/ServicesMarquee.tsx` | A section of its own, between Projects and the GitHub activity: a heading, a looping band with what Lamia can build, and a button to the contact form. The band pauses on hover and stays stil |
| `src/components/ui/SiteTracker.tsx` | SiteTracker (invisible) |
| `src/components/ui/ThemeToggle.tsx` | Dark / Light mode switch. Light is the default theme. The choice is saved in localStorage and applied before first paint by the inline script in layout.tsx (no flash of wrong theme). ======= |
| `src/components/ui/ToastProvider.tsx` | Animated toast notifications for the whole site (success, error, info, warning). - slide-in with a soft bounce, drawn check / cross / info icons, countdown bar - hover pauses the timer, clic |
| `src/components/ui/Typewriter.tsx` | Reusable typewriter text with a blinking cursor. |
| `src/data/achievements.ts` | (see the file) |
| `src/data/portfolioData.ts` | (see the file) |
| `src/hooks/useTypewriter.ts` | Types a word, pauses, deletes it, then moves to the next word. Respects prefers-reduced-motion (shows the first word instantly). ========================================== |
| `src/lib/auth-client.ts` | (see the file) |
| `src/lib/auth.ts` | (see the file) |
| `src/lib/base-url.ts` | (see the file) |
| `src/lib/blog-types.ts` | (see the file) |
| `src/lib/blog.ts` | (see the file) |
| `src/lib/chat-types.ts` | (see the file) |
| `src/lib/chat.ts` | (see the file) |
| `src/lib/engagement-types.ts` | (see the file) |
| `src/lib/engagement.ts` | (see the file) |
| `src/lib/githubContributions.ts` | Reads the last year of GitHub contributions for a user, on the SERVER (visitors never contact the third-party service). The result is cached for 6 hours. If the service is down, it returns n |
| `src/lib/markdown.ts` | (see the file) |
| `src/lib/mongodb.ts` | (see the file) |
| `src/lib/nav-styles.ts` | (see the file) |
| `src/lib/notify.ts` | (see the file) |
| `src/lib/profile.ts` | (see the file) |
| `src/lib/session.ts` | (see the file) |
| `src/lib/snake-engine.ts` | (no screen code here, only the moving and eating rules) |
| `src/lib/stats.ts` | (see the file) |
| `src/lib/track-types.ts` | (see the file) |
| `src/lib/track.ts` | (see the file) |

Other root files: `README.md` (public description), `LICENSE` (proprietary, all rights reserved), `CONTRIBUTING.md`, `SECURITY.md`, `.github/` (CI, issue and PR templates), `.env.example`, `next.config.ts`, `docs/` (banner and how-to guides).
