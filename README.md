<p align="center">
  <img src="docs/banner.jpg" alt="Lamia Kajal, Full Stack Developer: portfolio and blog" width="100%" />
</p>

<h1 align="center">Lamia Kajal | Portfolio</h1>

<p align="center">
  <b>A full-stack portfolio and blog with login, an admin panel, a contact form with file uploads, and a playable GitHub-activity snake.</b>
</p>

<p align="center">
  <a href="https://github.com/lamiakajal/lamia-portfolio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/lamiakajal/lamia-portfolio/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB" />
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-native_driver-47A248?logo=mongodb&logoColor=white" />
  <img alt="Auth: Better Auth" src="https://img.shields.io/badge/Auth-Better_Auth-7C3AED" />
  <a href="LICENSE"><img alt="License: proprietary" src="https://img.shields.io/badge/license-proprietary-lightgrey" /></a>
</p>

<p align="center">
  <a href="https://www.lamiakajal.com"><b>Live site</b></a> &nbsp;&middot;&nbsp;
  <a href="https://www.lamiakajal.com/projects">Projects</a> &nbsp;&middot;&nbsp;
  <a href="https://www.lamiakajal.com/blog">Blog</a> &nbsp;&middot;&nbsp;
  <a href="https://www.linkedin.com/in/lamiakajal">LinkedIn</a> &nbsp;&middot;&nbsp;
  <a href="mailto:contact@lamiakajal.com">contact@lamiakajal.com</a>
</p>

<!--
  Add screenshots here when you have them, for example:
  ![Home page (light)](docs/screenshots/home-light.webp)
  ![Home page (dark)](docs/screenshots/home-dark.webp)
-->

## Contents

- [Highlights](#highlights)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Editing the content](#editing-the-content)
- [Quality: lint, build and CI](#quality-lint-build-and-ci)
- [Deploying to Vercel](#deploying-to-vercel)
- [Privacy and data](#privacy-and-data)
- [Accessibility, SEO and performance](#accessibility-seo-and-performance)
- [Repository files](#repository-files)
- [Contributing and security](#contributing-and-security)
- [Changelog](#changelog)
- [Author](#author)
- [License](#license)

## Highlights

### Portfolio sections (home page)

- **Hero** with an availability line, Download Resume and Contact buttons, and social links.
- **About** with animated counters that count themselves (technologies, featured projects, courses), a "View more" button (same page, nothing lost for screen readers or when JavaScript is off), and a full-width **toolkit** band with logos.
- **Skills**: 20 skills in Frontend, Backend & Data, and Tools & AI.
- **Education & Learning** as two accessible tabs, **Professional Learning** and **Academic Background**, that switch by themselves and pause on hover, focus, touch or the Pause button.
- **Achievements & Certificates**: every certificate has its own page at `/certificates/<slug>` (title, issuer, date, skills, takeaways, projects, verification link and image).
- **Projects**: 9 projects, a page for each, with tech stack, challenges, future plans and an optional **case study** (role, time, problem, solution, architecture diagram, demo login, screenshots, video).
- **Services band**: a thin looping marquee that pauses on hover.
- **GitHub activity**: a terminal-style card with the real contribution graph and a cute snake that eats the coloured squares (see below).
- **Client reviews**: 11 real Google and LinkedIn reviews in a carousel / wall with a pause control.
- **Contact** form: name, email, subject, message, files, a link or a voice message.
- **Latest Articles**: a blog carousel that moves by itself once there are 3 or more posts.

### Blog and community

- Posts written in **Markdown** in the admin editor: title, excerpt, cover image, tags, reading time, draft or published.
- Safe rendering: all text is escaped first and only normal web links are allowed ([`src/lib/markdown.ts`](src/lib/markdown.ts)).
- Visitors can **sign in**, **react**, **comment**, **save** posts and **message me** (chat).
- An admin **inbox** for contact-form messages and chats, with replies by email.

### Login and admin

- **Better Auth** ([`src/lib/auth.ts`](src/lib/auth.ts)): email and password (8+ characters), Google and GitHub sign-in, linked accounts.
- Admin access is decided by the `ADMIN_EMAILS` environment variable (no hard-coded emails).
- Admin pages ([`src/app/admin`](src/app/admin)): blog editor, inbox, and **visitor activity** (country and city, no IP address).

### GitHub snake

- Real contribution data is read **on the server** and cached for 6 hours ([`src/lib/githubContributions.ts`](src/lib/githubContributions.ts)). If it cannot be loaded, the card is hidden.
- Drawn on a `<canvas>` at 60 fps ([`ContributionSnake.tsx`](src/components/ui/ContributionSnake.tsx)): a glowing snake with a cute face (eyes follow the direction, it blinks and flicks its tongue), neon sparks, an `Eaten: X / Y` counter and a progress bar.
- **AI mode** (default) hunts the coloured squares and rushes over empty ones. **Play mode** uses arrow keys or WASD, a swipe, or an on-screen D-pad. Controls: AI / Play, Pause / Play, 1x / 2x, Reset.
- Desktop shows all 52 weeks with hover tooltips. Phones show the latest 22 weeks, drawn bigger.
- It runs only while visible and is a still picture for visitors who prefer reduced motion.
- The moving and eating rules live in [`src/lib/snake-engine.ts`](src/lib/snake-engine.ts), with no screen code, so they are easy to test.

### Design and experience

- **Light and dark theme** without a flash: the theme is set before the first paint.
- **Preloader** shown once, then not again for 30 minutes.
- **Reduced motion** respected everywhere: loops stop, carousels do not turn by themselves, the snake is a still picture.
- A dark "terminal" band inside the light theme (the `force-dark` helper class in [`globals.css`](src/app/globals.css)).
- A branded favicon and a link-preview image (photo, name and selected work) for WhatsApp, LinkedIn and X.

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 with the React Compiler turned on |
| Language | TypeScript 5 (`strict`), a little CSS, two tiny inline scripts |
| Styling | Tailwind CSS v4, CSS variables for the themes, custom `@keyframes` |
| Auth | Better Auth (email and password, Google, GitHub) |
| Database | MongoDB (Atlas) with the native `mongodb` driver, no ORM |
| Files | Cloudinary (signed uploads through its REST API) |
| Email | Resend (REST API) |
| Icons | `lucide-react`, `react-icons` |
| Fonts | `next/font` (Outfit, Plus Jakarta Sans) |
| Quality | ESLint 9 (`eslint-config-next`), GitHub Actions CI |
| Hosting | Vercel |

There is no animation library: the animations are CSS, `IntersectionObserver` and `requestAnimationFrame`.

## Project structure

```text
src/
  app/                 Routes (App Router) and API endpoints
    api/               REST-style route handlers: contact, blog, chat, upload, track, auth ...
    admin/             Admin pages (blog editor, inbox, visitor activity)
    blog/ projects/ certificates/ achievements/ privacy/ login/ profile/ saved/ inbox/
    layout.tsx         Fonts, theme script, SEO metadata, JSON-LD
    sitemap.ts robots.ts
    icon.svg favicon.ico apple-icon.png opengraph-image.jpg twitter-image.jpg
  components/
    sections/          Hero, About, Skills, Qualification (education), Projects, Proof (snake) ...
    ui/                Reusable pieces: Reveal, AnimatedCounter, ReadMore, ContributionSnake ...
    blog/ chat/ auth/ admin/ layout/
  data/                portfolioData.ts (projects, skills, reviews ...), achievements.ts
  lib/                 auth, mongodb, blog, markdown, tracking, snake-engine, githubContributions ...
  hooks/               useTypewriter
public/                Images (projects, certificates, assets) and resume.pdf
docs/                  banner.jpg and short how-to guides (blog, email, adding projects, login checklist)
.github/               CI workflow, issue and pull request templates
```

## Getting started

**Requirements:** Node.js 20.9 or newer (the CI uses Node 22) and npm.

```bash
git clone https://github.com/lamiakajal/lamia-portfolio.git
cd lamia-portfolio
npm install
cp .env.example .env.local     # on Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |

The site builds and runs **without** any secrets. Pages that need the database are skipped, and the contact form falls back to opening the visitor's email app when `RESEND_API_KEY` is missing.

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` (never commit it). On Vercel, add them in *Project Settings, Environment Variables*.

| Variable | Needed for |
|---|---|
| `MONGODB_URI` | Blog, comments, chat, messages, accounts, visitor activity |
| `BETTER_AUTH_SECRET` | Login sessions (a random string, 32+ characters) |
| `BETTER_AUTH_URL` | The site address (`http://localhost:3000` locally, your domain in production) |
| `ADMIN_EMAILS` | Emails that get admin access, separated by commas |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | "Sign in with GitHub" |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Sign in with Google" (optional) |
| `RESEND_API_KEY` | Emails from the contact form and admin replies |
| `CONTACT_TO`, `CONTACT_FROM` | Where messages go and who they come from (optional) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image, file and voice uploads |

OAuth callback addresses: `<site>/api/auth/callback/github` and `<site>/api/auth/callback/google`.

## Editing the content

Most content lives in plain TypeScript files, so adding something takes a few lines:

| I want to... | Edit |
|---|---|
| Add or reorder a project, change its links | [`src/data/portfolioData.ts`](src/data/portfolioData.ts), `projectsData` (the order in the list is the order on the site; `featured: true` shows it on the home page) |
| Add a project case study (role, time, diagram, demo login, screenshots, video) | the `caseStudy` field of that project |
| Change the toolkit band | `coreToolkit` in [`portfolioData.ts`](src/data/portfolioData.ts) |
| Change the counters | Nothing: they count themselves from `techStack`, featured projects and `completedCourses` |
| Add a certificate or the content of its page | [`src/data/achievements.ts`](src/data/achievements.ts) (keep the `slug` stable, it is part of the address `/certificates/<slug>`) |
| Change the education tab speed | `AUTO_ROTATE_MS` in [`Qualification.tsx`](src/components/sections/Qualification.tsx) |
| Change the words in the services band | `SERVICES` in [`ServicesMarquee.tsx`](src/components/ui/ServicesMarquee.tsx) |
| Change the snake speed | the constants at the top of [`snake-engine.ts`](src/lib/snake-engine.ts) |
| Change the favicon or share image | the files named in the structure above, in [`src/app`](src/app) |
| Write a blog post | Log in as admin, then Admin, then Blog (Markdown editor) |

The [`docs/`](docs) folder has short step-by-step guides (written in Bangla) for the blog, email setup, adding projects and the login checklist.

## Quality: lint, build and CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `npm run lint` and `npm run build` on every push to `main` and on pull requests. It needs no secrets (it uses dummy values for the build). The badge at the top shows the latest result.

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add the environment variables above (do not forget `ADMIN_EMAILS` and `BETTER_AUTH_URL`).
3. Set the OAuth callback addresses to your domain.
4. Push to `main`: every push deploys automatically.

## Privacy and data

The live site has a [Privacy page](https://www.lamiakajal.com/privacy). In short:

- **Visitor statistics:** a random id in the browser, country and city (from Vercel's headers), and the pages visited. **No IP address is stored.** Records delete themselves after 90 days.
- **Contact messages:** saved in the database and emailed through Resend. Attached files go to Cloudinary. Messages and files are not deleted automatically.
- **Accounts:** only for visitors who choose to sign in (comments, saves, chat).

## Accessibility, SEO and performance

- A skip-to-content link, keyboard-friendly tabs and buttons (`aria-selected`, `aria-expanded`, `aria-controls`), visible focus rings, colour contrast checked in both themes, and reduced motion respected.
- Metadata (title, description, canonical, Open Graph), JSON-LD (`Person`, `SoftwareSourceCode`), `sitemap.xml`, `robots.txt` and a link-preview image.
- Optimised `.webp` images with `next/image`, a one-day cache for project and profile images, heavy sections loaded on demand, and animations only while visible.
- Google PageSpeed Insights on 23 Nov 2026 (before the latest improvements): **Mobile** 79 / 91 / 100 / 100 and **Desktop** 86 / 95 / 100 / 100 (Performance / Accessibility / Best Practices / SEO). Measure again after big changes.

## Repository files

| File | What it is |
|---|---|
| [`LICENSE`](LICENSE) | The proprietary license: all rights reserved, view only |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to report problems and what is welcome |
| [`SECURITY.md`](SECURITY.md) | How to report a vulnerability privately |
| [`.env.example`](.env.example) | The environment variables, with comments |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | The CI: lint and build |
| [`.github/ISSUE_TEMPLATE`](.github/ISSUE_TEMPLATE) and [`PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md) | Templates for issues and pull requests |
| [`docs/PROJECT-HANDBOOK.md`](docs/PROJECT-HANDBOOK.md) | **A to Z description of the code** (for any developer or AI assistant who continues this project) |
| [`docs/WHAT-CHANGED-FROM-THE-ORIGINAL.md`](docs/WHAT-CHANGED-FROM-THE-ORIGINAL.md) | The history: what the first version had and every change since |
| [`docs/`](docs) | The banner and the how-to guides |
| [`next.config.ts`](next.config.ts) | Next.js settings (image cache, React Compiler, package imports) |

## Contributing and security

This is a personal portfolio, so it does not take new features from outside, but bug reports, accessibility feedback and typo fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. To report a security problem privately, follow [SECURITY.md](SECURITY.md).

## Changelog

**November 2026**

- **Brand:** a new favicon (the `</>` mark in the site's pink gradient), a link-preview image with my photo, name and selected projects, and this README banner.
- **Repository:** `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, issue and pull request templates.
- **Projects:** PizzaHub added and the order set (PizzaHub, Mewazar, UnityPulse first); the address on each project card now comes from its real live link; case-study support with architecture diagrams.
- **About:** counters that always show the right number, "View more", a full-width toolkit band with logos, and Skills extended (Express.js, REST APIs, NextAuth, Stripe, Vercel).
- **Education:** accessible auto-switching tabs; Co-Curricular & Cultural Education moved into the Academic tab.
- **Certificates:** a page for each certificate (`/certificates/<slug>`), cards as real links, and the WordPress certificate moved to the end.
- **GitHub activity:** a terminal card with the real contribution graph and the playable snake (AI and Play modes, speed, pause, reset, D-pad, mobile view).
- **Home page:** services marquee, blog carousel, an availability line and Contact button in the hero, and a preloader once per 30 minutes.
- **Reviews:** reviews that mention WordPress moved to the end (text unchanged), and the carousel respects reduced motion.
- **SEO:** new title and description, extra keywords, `alternateName` in the structured data, and metadata for projects and certificates.
- **Accessibility:** contrast fixes in both themes (accent text, focus ring, form-field borders), global reduced-motion rules, and the typewriter text is no longer read letter by letter by screen readers.
- **Privacy and cleanup:** the privacy page now matches what the code really does; a personal email was removed from code and docs; Vercel Analytics was replaced by the built-in visitor activity; unused files were deleted; CI was added.
- **Resume:** an updated PDF with the three featured projects and the public contact email.

## Author

**Lamia Kajal**, Full Stack Developer (Next.js, TypeScript, Node.js, MongoDB). Open to remote roles and freelance work worldwide.

- Portfolio: <https://www.lamiakajal.com>
- GitHub: <https://github.com/lamiakajal>
- LinkedIn: <https://www.linkedin.com/in/lamiakajal>
- Email: <contact@lamiakajal.com>

## License

Proprietary. &copy; 2026 Lamia Kajal. All rights reserved. The code is public so you can read it, but it may not be copied or reused without permission. See [LICENSE](LICENSE).
