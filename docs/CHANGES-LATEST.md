# Latest changes

## From your own zip (kept as you made them)
- `nextjs-toploader` pink loading bar at the top while pages change (layout.tsx, package.json)
- `src/app/icon.svg` favicon (the old favicon.ico was removed)
- `src/app/loading.tsx` glowing loader shown while a page loads
- Default theme is LIGHT in your layout.tsx (to make dark the default again: set `data-theme="dark"`
  on the <html> tag and change the two "light" words in `themeInitScript` to "dark")

## New in this version
1. `public/resume.pdf`: new one-page, ATS-friendly resume (your old resume.pdf and README-resume.txt were removed).
   Edit `docs/resume/build_resume.py` (phone, new project ...) and run `python docs/resume/build_resume.py`.
2. Logout fixed: `src/app/api/logout/route.ts` ends the session on the server and deletes the httpOnly cookies
   (browser JavaScript cannot delete those, so the earlier client-side cookie code could not log you out).
3. Login page: original GitHub and Google logos, and only the configured login methods are shown.
4. "Admins only" page explains why (email not in ADMIN_EMAILS / not verified) and has a Sign out button.
5. Toast notifications (`src/components/ui/ToastProvider.tsx`): login, logout, publish, upload, delete,
   copy link, contact form.
6. `trustedOrigins` in `src/lib/auth.ts` (needed for login/logout on https://lamiakajal.com).

## Round 3 (this version)
- Top loading bar removed. Light mode stays the default.
- Phones: the pink glow stays hidden until you touch or scroll (then it appears and fades), like the mouse effect on desktop.
- Speed: no blur filters in scroll animations, smaller blur radius on big glows, Hero/About photos resized by Next.js (quality 90),
  heavy blur removed from the footer, project screenshots use small versions on cards.
- Polish pack: custom 404 (`not-found.tsx`), error page (`error.tsx`), `robots.ts`, `sitemap.ts` (home, projects, blog posts),
  share-preview picture (`opengraph-image.tsx`), Google "Person" data (JSON-LD), skip-to-content link, theme colour.
- Blog phase 2: 5 reactions, save/bookmark (`/saved`), comments (author or admin can delete), "Message me" box under every post,
  admin inbox (`/admin/inbox`, unread badge in the menu). The contact form also saves its messages in the inbox.
  New database collections (created automatically): reactions, saves, comments, messages.

## Round 4
- Education & Learning order: Professional Learning, then Certificates (click to open full size, arrows/Esc work),
  then Academic Background, then Co-Curricular. Add a new certificate by copying a block in `Qualification.tsx` (`certificates`)
  and putting the picture in `public/certificates/`.
- Testimonials section (`Testimonials.tsx`): shows buttons to your Google Business, Facebook Page and LinkedIn reviews.
  Real review texts go in `testimonials` inside `src/data/portfolioData.ts` (template is written there).
- Footer: social icons visible in light mode; new left text.
- Resume updated with the Codemanbd Full Stack certificate.

## Round 5
- Testimonials: 10 real reviews added (Google, LinkedIn) and shown in an endless, smooth carousel
  (two rows moving in opposite directions, pause on hover/touch, Pause/Play button).
- HOW TO ADD A NEW REVIEW: open `src/data/portfolioData.ts`, find `testimonials`, copy one block, paste it
  at the TOP of the list, and change name / text / source / rating / date. Save: the carousel updates by itself.

## Round 6
- Testimonials rebuilt: "Carousel" (3D cover-flow, turns by itself in an endless loop, arrows / dots / swipe / keyboard /
  click a side card, Pause button) and "Wall" (vertical columns scrolling up and down forever). Long reviews have "Read more".
- All the CSS of this section is inside `Testimonials.tsx` (no need to copy globals.css for it).
- Reviewer pictures: put files in `public/testimonials/` and add `image: "/testimonials/name.webp"` to a review.

## Round 7
- Phone card is hidden until a number is written in `contactInfo.phone` (portfolioData.ts).
- `/profile`: picture, name, username, bio, location, date of birth (private), change password.
- `/inbox`: visitors chat privately with Lamia; replies appear by themselves. Admin replies in `/admin/inbox` (tab "Chats").
- `/admin` dashboard: registered people, new this week, blog views, reactions, comments, saves, unread, newest members, most read posts.
- Blog views are counted once per visitor session (the admin's own visits are not counted).
- Reviewer photos prepared: `public/testimonials/reviewer-01.webp` ... `reviewer-10.webp` (Open-to-Work frames removed).
  Ask Claude (or edit `image:` in `testimonials`) to match each photo with a name.

## Round 8
- Navbar: "Education" link removed. "Skills" is a drop-down (Tech Skills, Education, Certificates); on phones it is an accordion.
  Section order on the page is unchanged (Education right after Skills). Certificates has its own anchor.
- Login button now shows instantly (the browser remembers if you were logged in).
- Speed: blog list and blog posts are cached (refresh instantly when you publish/edit); reactions and comments load right
  after the article appears; lower home sections load as separate files; shorter preloader.
- Visitor activity (`/admin/activity`): visits (country, city, device, source), blog reads, logins/sign-ups, shares by app,
  unique visitors, daily chart, live feed. No IP stored; old records deleted after 90 days. Privacy page: `/privacy`.
- Google Images: picture files renamed (lamia-kajal-full-stack-developer.webp, lamia-kajal-web-developer-portrait.webp),
  better alt texts, pictures listed in sitemap.xml, BlogPosting data for every article, picture in the Person data.
  NEW FILES TO COPY: the two renamed pictures in `public/assets/` (the old lamiakajal-*.webp can be deleted).

## Round 9
- Testimonials: all reviewer photos attached, new Google review (Byzid Mahmud), LinkedIn profile links, "Zaid Khan" entry.
  Carousel: no longer pauses when the mouse is over it, lighter drawing, faster slide (AUTOPLAY_MS at the top of Testimonials.tsx).
- Contact form + Inbox: attach files (10 MB each), paste a link (Google Drive...), record a voice message. Admin can reply by email
  to Contact-form messages and in the inbox with files.
- Education order: Professional Learning, Academic, Co-Curricular, Certificates.
- Home page shows up to 6 projects (HOME_PROJECT_LIMIT in Projects.tsx); last row is centred.
- Loading screen shows on every fresh load again (the "skip for returning visitors" rule was removed).
- Footer: MIT link replaced by Resume link; both names shown; JSON-LD alternateName (Farhana Shahid) for search.
- New guides: docs/HOW-TO-ADD-PROJECTS.txt, docs/EMAIL-SETUP.txt

## Round 10
- Projects (best first): BazarDor, Mewazar, CodeNest Academy, UnityPulse (repo cat-hermione-client), FitLog, DevStack, then Lucid Fullstack and AXIT in the archive.
  The old Lucid landing page was replaced by the updated Lucid Fullstack project. Home shows the first 6 featured.
  After you rename a GitHub repo, update `githubLink` (and `liveLink` if the Vercel URL changes) in src/data/portfolioData.ts.
- "Certificates" is now "Achievements & Certificates": data in src/data/achievements.ts, home shows 4, all on /achievements
  (category filters, Verify button, full-size viewer). Added Claude AI Masterclass and HeyGen Mastery. The Programming Hero
  certificate goes first in that list when you have the picture (template at the top of the file).
- Resume updated (new projects and certificates), still one page.
