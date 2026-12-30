// ==========================================
// PROJECTS DATA  (single place to manage all projects)
//
// HOW TO ADD A NEW PROJECT
//   1. Copy the TEMPLATE block below, paste it at the TOP of `projectsData`
//      and fill in the fields.
//   2. Put its screenshot in /public/projects/ and set  image: "/projects/my-project.webp"
//      (optional, for faster cards: also add a ~720px wide copy and set  imageSmall: "/projects/my-project-sm.webp")
//      (a tall full-page screenshot is fine: it is shown inside a browser mock-up that
//      scrolls automatically). Leave  image: ""  to show generated cover art.
//   3. Set  featured: true  to show it on the home page.
//
// HOW TO REPLACE A FEATURED PROJECT WITH A BETTER ONE
//   Set  featured: false  on the old project and  featured: true  on the new one.
//   The old project is NOT deleted: it moves to the "View All Projects" page (/projects).
//   Home page shows the featured projects in the order they appear in this list.
//   ORDER: the project at the top of the list is shown first. The home page shows the featured ones.
//
// TEMPLATE (copy this):
// {
//   id: "6",                           // any unique text
//   slug: "my-project",                // used in the URL: /projects/my-project (lowercase, no spaces)
//   title: "My Project",
//   image: "/projects/my-project.webp", // or "" for generated cover art
//   imageSize: [1400, 3000],            // width and height of that file in pixels
//   category: "Web Apps",              // groups the filter buttons (e.g. "Landing Pages")
//   featured: true,
//   techStack: ["Next.js", "TypeScript"],
//   shortDescription: "One or two sentences shown on the card.",
//   fullDescription: "A longer description shown on the project page.",
//   liveLink: "https://...",
//   githubLink: "https://github.com/lamiakajal/...",
//   challenges: ["Problem 1 you solved.", "Problem 2 you solved."],
//   futurePlans: ["Improvement 1.", "Improvement 2."],
// },
//
// NOTE: "challenges" and "futurePlans" below are DRAFTS written from each README's
// feature list. Please edit them so they describe what really happened.
// ==========================================
/**
 * Optional "case study" shown on a project page. Every field is optional: only the fields you
 * fill in are shown, so you can add them one at a time.
 */
export interface CaseStudy {
  /** Your part in the project, e.g. "Solo full-stack developer" */
  role?: string;
  /** How long it took, e.g. "4 weeks" */
  duration?: string;
  /** The problem the project solves */
  problem?: string;
  /** How the project solves it */
  solution?: string;
  /** Simple architecture diagram. `flow` is drawn left to right with arrows between the boxes. */
  architecture?: { flow: string[]; services?: string[] };
  /** Extra screenshots. Put the files in /public/projects/ (webp is best) */
  gallery?: { src: string; alt: string; width: number; height: number }[];
  /** Link to a short demo video (YouTube, Loom ...) */
  videoUrl?: string;
  /** A read-only demo account so visitors can try the admin or user area */
  demoLogin?: { label: string; email: string; password: string; note?: string };
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  /** Screenshot path inside /public (e.g. "/projects/axit.png"), or "" for generated cover art */
  image: string;
  /** [width, height] in pixels of the screenshot file (lets the site resize it = faster) */
  imageSize?: [number, number];
  /** Small version (about 720px wide) used on cards so they load fast. Optional. */
  imageSmall?: string;
  category: string;
  /** true = shown on the home page, false = only on the /projects page */
  featured: boolean;
  techStack: string[];
  shortDescription: string;
  fullDescription: string;
  liveLink: string;
  githubLink: string;
  challenges: string[];
  futurePlans: string[];
  /** Optional deeper write-up shown on the project page (see CaseStudy above) */
  caseStudy?: CaseStudy;
}

export const projectsData: Project[] = [
  {
    id: "1",
    slug: "kova",
    title: "Kova: Marketplace for Pre-Owned Goods",
    image: "/projects/kova.webp",
    imageSmall: "/projects/kova-sm.webp",
    imageSize: [867, 4097],
    category: "Full-Stack Apps",
    featured: true,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Express.js", "MongoDB", "Stripe"],
    shortDescription: "A marketplace for pre-owned goods with buyer, seller and admin dashboards, test-mode payments and an AI shopping concierge.",
    fullDescription: "Kova is a marketplace for buying and selling pre-owned goods. Buyers browse and filter listings, sellers manage what they sell and admins oversee the platform, each in their own dashboard. The Next.js client talks to a separate Express and TypeScript REST API with MongoDB, JWT authentication and role-based access. Payments run in Stripe test mode. The server is hosted on a free plan, so the first request can take about a minute.",
    liveLink: "https://kova-lamiakajal-client.vercel.app",
    githubLink: "https://github.com/lamiakajal/kova-client",
    challenges: ["Giving buyers, sellers and admins different permissions.", "Keeping the client and the REST API as two separate deployments.", "Handling a sleeping free-tier server with loading states and retries."],
    futurePlans: ["Move the API to hosting that does not sleep.", "Add end-to-end tests for checkout and roles."],
    caseStudy: { problem: "Second-hand buying needs trust: who is selling, what condition the item is in, and a safe way to pay.", solution: "Listings with condition and filters, seller profiles, role-based dashboards and a Stripe test-mode checkout, served by a separate REST API." },
  },
  {
    id: "2",
    slug: "pizzahub",
    title: "PizzaHub: Full-Stack Pizza Ordering & Delivery Platform",
    image: "/projects/pizzahub.webp",
    imageSmall: "/projects/pizzahub-sm.webp",
    imageSize: [1400, 6892],
    category: "Full-Stack Apps",
    featured: true,
    techStack: [
      "Next.js (App Router)",
      "TypeScript",
      "Tailwind CSS",
      "Express.js",
      "MongoDB Atlas",
      "BetterAuth",
      "Stripe",
    ],
    shortDescription:
      "A full-stack pizza ordering and delivery platform where people browse local pizza shops, pick from menus and order hot, fresh pizza, powered by a dedicated Express.js REST API.",
    fullDescription:
      "PizzaHub connects hungry customers with local pizza shops. Visitors explore featured and premium menu items, browse signature pizzas by category (classic, specialty and gourmet, meat lovers, vegetarian), add sides, appetizers, drinks and desserts, and order for delivery in a few taps. Vendors can join the platform, publish their menu, and accept or reject incoming order requests. The interface supports dark and light mode, sign-in works with Google OAuth and BetterAuth, and Stripe (test mode) powers vendor Premium subscriptions. Customer food orders are order requests and are not charged online. The client is built with Next.js (App Router), TypeScript and Tailwind CSS, and talks to a separate Express.js REST API backed by a MongoDB Atlas database. The server code is on GitHub at github.com/lamiakajal/pizzahub-server.",
    liveLink: "https://pizzahub-lamiakajal.vercel.app/",
    githubLink: "https://github.com/lamiakajal/pizzahub-client",
    challenges: [
      "Splitting the app into a Next.js client and a separate Express.js REST API that work together smoothly.",
      "Combining Google OAuth and BetterAuth sign-in with protected routes.",
      "Adding Stripe test-mode Premium subscriptions for vendors.",
      "Keeping dark and light themes consistent across every page.",
    ],
    futurePlans: [
      "Add live order tracking for customers.",
      "Add online payment for customer orders.",
      "Add ratings and reviews for pizza shops.",
    ],
    caseStudy: {
      problem:
        "Local pizza shops often have no simple way to sell online, and customers have to jump between menus, phone calls and delivery apps just to order.",
      solution:
        "One platform where shops publish their menus and customers browse by category, send delivery order requests that vendors accept or reject. A Next.js client sits on top of a dedicated Express.js REST API and a MongoDB Atlas database.",
      architecture: {
        flow: ["Browser", "Next.js client (App Router)", "Express.js REST API", "MongoDB Atlas"],
        services: ["BetterAuth + Google OAuth sign-in", "Stripe test-mode vendor subscriptions"],
      },
    },
  },
  {
    id: "3",
    slug: "mewazar",
    title: "Mewazar: Raw Honey, Nuts & Dry Fruits Store",
    image: "/projects/mewazar.webp",
    imageSmall: "/projects/mewazar-sm.webp",
    imageSize: [1400, 5397],
    category: "Full-Stack Apps",
    featured: true,
    techStack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "MongoDB", "NextAuth"],
    shortDescription:
      "A full-stack e-commerce store for raw honey, nuts and dry fruits in Pakistan, with Cash on Delivery and a no-code admin panel.",
    fullDescription:
      "Mewazar is a complete online store for raw honey, nuts, dry fruits, dates, spices, tea, desi ghee and gift boxes. Shoppers browse categories and best sellers, pick pack sizes, add products to the cart and order with Cash on Delivery or ask questions on WhatsApp. The storefront has light and dark themes and customer reviews. Behind it, a no-code admin panel lets the owner manage products, stock, orders, coupons, reviews, reward coins and courier tracking without touching code. It is built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, MongoDB and NextAuth.",
    liveLink: "https://mewazar-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/mewazar",
    challenges: [
      "Building an admin panel where the owner manages products, stock, orders, coupons, reviews, reward coins and courier tracking with no code.",
      "Designing a fast, mobile-friendly storefront with many categories, pack sizes and a smooth cart.",
      "Handling accounts and protected pages with NextAuth and MongoDB.",
    ],
    futurePlans: [
      "Add online payment methods next to Cash on Delivery.",
      "Send order status updates by SMS or WhatsApp.",
      "Add smarter product search and filters.",
    ],
    caseStudy: {
      problem:
        "A small food business needs to sell raw honey, nuts and dry fruits online and run its daily orders without a developer on call.",
      solution:
        "A fast storefront with Cash on Delivery, plus a no-code admin panel where the owner manages products, stock, orders, coupons, reviews, reward coins and courier tracking.",
      architecture: {
        flow: ["Browser", "Next.js 16 app (storefront + admin panel)", "MongoDB"],
        services: ["NextAuth accounts and protected pages", "Courier tracking"],
      },
    },
  },
  {
    id: "4",
    slug: "dinevale",
    title: "DineVale: Restaurant Ordering & Table Booking",
    image: "",
    category: "Full-Stack Apps",
    featured: false,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Express.js", "MongoDB", "Better Auth", "Stripe"],
    shortDescription: "Order delivery or pickup, or reserve a table, from one platform of local restaurants, with customer, vendor and admin dashboards.",
    fullDescription: "DineVale is a multi-restaurant food platform. Customers browse and filter menus, build a cart, order for delivery or pickup and book tables. Restaurants manage menus, orders, tables and reservations, and admins review menu items and manage users. Vendor Premium subscriptions use Stripe and are activated only after a verified webhook. The Next.js web app talks to a separate REST API.",
    liveLink: "https://dinevale-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/dinevale-client",
    challenges: ["Keeping one cart tied to one restaurant.", "Moving orders through clear status steps.", "Activating subscriptions only from a verified webhook."],
    futurePlans: ["Add automated end-to-end tests.", "Add online payment for customer orders."],
    caseStudy: { problem: "Small restaurants need ordering and table booking in one place, and control over their own menu.", solution: "Three roles (customer, vendor, admin) with their own dashboards, order status tracking and table reservations." },
  },
  {
    id: "5",
    slug: "minimo-journal",
    title: "Minimo: A Full-Stack Online Magazine",
    image: "/projects/minimo-journal.webp",
    imageSmall: "/projects/minimo-journal-sm.webp",
    imageSize: [1400, 875],
    category: "Full-Stack Apps",
    featured: false,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB", "Mongoose", "JWT"],
    shortDescription: "A black-and-white magazine about lifestyle, photography, music and travel, with day and night editions and reader accounts.",
    fullDescription: "Minimo is a full-stack editorial site built with Next.js, TypeScript and MongoDB. Readers can sign up, like, save and comment on stories. It has a day and a night edition, careful motion and layouts for phones, tablets and desktops.",
    liveLink: "https://minimo-journal-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/minimo-journal",
    challenges: ["Signing readers in with JWT sessions.", "Switching editions without a flash.", "Keeping rich motion comfortable on phones."],
    futurePlans: ["Add a writer dashboard for publishing stories."],
    caseStudy: { problem: "A magazine should feel calm to read and still let readers take part.", solution: "An editorial layout with two themes, backed by accounts, likes, saves and comments in MongoDB." },
  },
  {
    id: "6",
    slug: "codenest-academy",
    title: "CodeNest Academy: Full-Stack Coding Academy Platform",
    image: "/projects/codenest-academy.webp",
    imageSmall: "/projects/codenest-academy-sm.webp",
    imageSize: [1177, 8000],
    category: "Full-Stack Apps",
    featured: false,
    techStack: ["Next.js 16", "TypeScript", "Tailwind CSS v4", "MongoDB Atlas"],
    shortDescription:
      "A production-grade platform for a coding academy: tracks, a 16-week learning path, mentors, student projects, FAQ and enrolment.",
    fullDescription:
      "CodeNest Academy is a full-stack website and platform for a coding academy, engineered with Next.js 16, TypeScript, Tailwind CSS v4 and MongoDB Atlas. Visitors compare learning tracks (Frontend Engineering, Full-Stack with Next.js, Backend APIs and DevOps), follow a 16-week path from beginner to hired, meet the mentors, see student projects and graduate stories, read the FAQ and book a campus visit or enrol. The interface is dark, animated and fully responsive, with a technology ticker and clear calls to action on every screen size.",
    liveLink: "https://codenest-academy-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/codenest-academy",
    challenges: [
      "Structuring a long, content-rich landing experience so it stays fast and easy to scan.",
      "Storing and serving course, enrolment and campus-visit data with MongoDB Atlas.",
      "Keeping the animated layout polished on phones, tablets and large screens.",
    ],
    futurePlans: [
      "Add student accounts with a progress dashboard.",
      "Accept online payments for course enrolment.",
      "Add an admin area to manage batches, mentors and applications.",
    ],
    caseStudy: { problem: "A coding academy has to explain its tracks and collect enrolments in one place.", solution: "A Next.js site with track comparison, a learning path and enrolment and campus-visit forms stored in MongoDB." },
  },
  {
    id: "7",
    slug: "unitypulse",
    title: "UnityPulse: Civic Action & Community Welfare Hub",
    image: "/projects/unitypulse.webp",
    imageSmall: "/projects/unitypulse-sm.webp",
    imageSize: [1400, 4079],
    category: "Full-Stack Apps",
    featured: false,
    techStack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "DaisyUI", "REST API", "OAuth"],
    shortDescription:
      "A civic engagement platform where people create, discover and join community drives across Bangladesh, with one-click RSVP.",
    fullDescription:
      "UnityPulse connects volunteers and organisers for community drives such as winter clothes distribution, health camps, tree plantation and book donations. Visitors browse upcoming events with search, filters and sorting, join with one click, and follow a personal dashboard of the events they joined. Organisers have their own workspace to publish, edit and delete events. Sign-in works with email or GitHub/Google, protected routes keep dashboards private, and the interface is responsive with light and dark themes and toast notifications. The client is built with Next.js 15, React 19, TypeScript, Tailwind CSS and DaisyUI and talks to a separate REST API.",
    liveLink: "https://cat-hermione-client.vercel.app",
    githubLink: "https://github.com/lamiakajal/cat-hermione-client",
    challenges: [
      "Protecting dashboards and organiser tools with authentication and role-based access.",
      "Building event discovery with search, filters and sorting that feels instant.",
      "Keeping joined events and counts in sync with the separate REST API.",
    ],
    futurePlans: [
      "Add event reminders by email.",
      "Show events on a map and add volunteer certificates.",
      "Add an impact report page for every organiser.",
    ],
    caseStudy: {
      problem:
        "Community drives such as winter clothes distribution, health camps, tree plantation and book donations are hard to discover, and organisers need an easy way to publish them and gather volunteers.",
      solution:
        "A platform where visitors search, filter and join events in one click, and organisers publish and manage drives from their own protected workspace.",
      architecture: {
        flow: ["Browser", "Next.js 15 client", "Express + TypeScript REST API", "MongoDB Atlas"],
        services: ["JWT authentication", "Google and GitHub OAuth"],
      },
    },
  },
  {
    id: "8",
    slug: "lamina",
    title: "Lamina: A 3D Dive Through the Ocean",
    image: "/projects/lamina.webp",
    imageSmall: "/projects/lamina-sm.webp",
    imageSize: [1440, 780],
    category: "Web Apps",
    featured: false,
    techStack: ["Next.js", "TypeScript", "Three.js"],
    shortDescription: "A scroll-driven 3D descent through the five layers of the ocean, with a field guide, a quiz and seven languages.",
    fullDescription: "Lamina is a concept project: scroll and the camera sinks from the sunlit surface to 11,000 metres while light, colour and animals change. It has a searchable field guide, a quiz, sound, a submarine mode and versions in seven languages. The brand and expedition are fictional.",
    liveLink: "https://lamina-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/lamina",
    challenges: ["Keeping a 3D scene smooth while scrolling.", "Updating the depth display without React re-renders.", "Building each language at its own address."],
    futurePlans: ["Reduce the media size for slow networks."],
    caseStudy: { problem: "Ocean depth is hard to imagine from a table of numbers.", solution: "One continuous 3D scene turns scrolling into diving, with facts that can be tapped and collected." },
  },
  {
    id: "9",
    slug: "lucid-fullstack-landing-page",
    title: "Lucid: Full-Stack SaaS Landing Page",
    image: "/projects/lucid-fullstack-landing-page.webp",
    imageSmall: "/projects/lucid-fullstack-landing-page-sm.webp",
    imageSize: [1400, 4958],
    category: "Landing Pages",
    featured: false,
    techStack: ["Next.js", "React", "Tailwind CSS"],
    shortDescription:
      "The updated full-stack version of my Lucid SaaS landing page: dark hero, features, device showcase, pricing, testimonials and a contact section with a map.",
    fullDescription:
      "Lucid is a one-page SaaS landing page rebuilt as a full-stack project. It has a dark hero with phone mock-ups, a feature list, device showcases, a testimonials slider, pricing plans with a most-popular highlight, a contact section with an embedded map, a newsletter signup and a sticky navigation bar. The contact and newsletter forms post to the app's own REST API routes.",
    liveLink: "https://lucid-fullstack-landing-page-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/lucid-fullstack-landing-page",
    challenges: [
      "Keeping a long one-page layout smooth and responsive on every screen size.",
    ],
    futurePlans: [
      "Store form submissions in a durable database and send email notifications.",
    ],
    caseStudy: { problem: "A SaaS landing page needs working forms, not only a design.", solution: "A responsive one-page site with API routes for the contact and newsletter forms." },
  },
  {
    id: "10",
    slug: "quick-digital-studio",
    title: "Quick. Digital Studio",
    image: "/projects/quick-digital-studio.webp",
    imageSmall: "/projects/quick-digital-studio-sm.webp",
    imageSize: [1200, 630],
    category: "Landing Pages",
    featured: false,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB"],
    shortDescription: "An animated studio website with light and dark mode, a contact form, a newsletter and protected admin endpoints.",
    fullDescription: "Quick. is an animated, responsive studio website built with Next.js, TypeScript and Tailwind CSS. Its own API routes handle the contact form, newsletter and protected admin data, with MongoDB storage, input validation and rate limiting.",
    liveLink: "https://quick-digital-studio-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/quick-digital-studio",
    challenges: ["Protecting public forms from spam.", "Keeping many animations calm for visitors who prefer less motion."],
    futurePlans: ["Add a small admin screen for received messages."],
    caseStudy: { problem: "A studio site has to make a good first impression and still collect enquiries safely.", solution: "Animated sections on the front, validated and rate-limited API routes behind the forms." },
  },
  {
    id: "11",
    slug: "fit-log",
    title: "FitLog: Workout Library & Daily Lift Tracker",
    image: "/projects/fit-log.webp",
    imageSize: [1327, 3298],
    imageSmall: "/projects/fit-log-sm.webp",
    category: "Web Apps",
    featured: false,
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "React Context API",
      "LocalStorage",
    ],
    shortDescription:
      "A dark-neon fitness app to discover workouts, plan a daily lifting split and track completion without any friction.",
    fullDescription:
      "FitLog is a fitness tracking and workout management app with a bold dark neon look. Users browse a library of strength and hypertrophy exercises, filter by muscle group (chest, back, legs, shoulders, arms, core), and search instantly. They build a daily plan with a smart limit of five workouts per day to avoid overtraining, bookmark exercises for later, and see live totals for selected exercises, estimated duration and projected calories. A mark-as-completed checklist shows progress, and everything is saved in the browser with React Context and localStorage so plans survive refreshes.",
    liveLink: "https://fit-log-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/fit-log",
    challenges: [
      "Enforcing the five-workout daily limit with clear, friendly feedback.",
      "Keeping the plan and bookmarks in sync across refreshes using Context and localStorage.",
      "Calculating live totals for duration and calories as the plan changes.",
      "Building smooth scroll-entrance and glow animations with IntersectionObserver.",
    ],
    futurePlans: [
      "Add user accounts and a database so plans sync across devices.",
      "Add progress charts and personal records over time.",
      "Let users create their own custom workouts.",
    ],
    caseStudy: { problem: "People want to plan a workout quickly without creating an account.", solution: "An exercise library with filters and a daily plan that is saved in the browser." },
  },
  {
    id: "12",
    slug: "devstack",
    title: "DevStack: Build Your Ideal Dev Stack",
    image: "/projects/devstack.webp",
    imageSize: [1400, 2509],
    imageSmall: "/projects/devstack-sm.webp",
    category: "Web Apps",
    featured: false,
    techStack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "React Toastify",
      "React Icons",
    ],
    shortDescription:
      "An interactive web app to explore, compare and build your ideal development stack for modern software projects.",
    fullDescription:
      'DevStack is a curated platform where developers explore frontend, backend, database and tooling technologies side by side and assemble their own development stack. Visitors browse technology cards such as React, Vue.js, Svelte, Next.js, Node.js, PostgreSQL, Redis, TypeScript, Tailwind CSS and Docker, each with a category, difficulty level and rating, and add technologies to a live "Your Stack" sidebar. The app blocks duplicate choices with friendly toast warnings, lets users remove a single technology or clear the whole stack, loads its technology data from a JSON file with a smooth loading state, and stays fully responsive on mobile, tablet and desktop.',
    liveLink: "https://dev-stack-peach-chi.vercel.app",
    githubLink: "https://github.com/lamiakajal/DevStack",
    challenges: [
      "Loading the technology data from a JSON file with useEffect and showing a smooth loading state.",
      "Preventing the same technology from being added twice and warning the user with toast alerts.",
      "Keeping the live stack sidebar in sync, including single-item and bulk removal.",
      "Keeping the card grid and sidebar clean and usable on mobile, tablet and desktop.",
    ],
    futurePlans: [
      "Let users save and share their stacks with an account.",
      "Add a side-by-side comparison view for selected technologies.",
      "Move the data to a database or API and add more categories.",
    ],
    caseStudy: { problem: "Choosing tools for a new project means comparing many options.", solution: "A catalogue with level and rating that builds a stack in a live sidebar and blocks duplicates." },
  },
  {
    id: "13",
    slug: "bazar-dor",
    title: "BazarDor (বাজার দর)",
    image: "/projects/bazar-dor.webp",
    imageSize: [1335, 2086],
    imageSmall: "/projects/bazar-dor-sm.webp",
    category: "Full-Stack Apps",
    featured: false,
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "BetterAuth",
      "MongoDB Atlas",
    ],
    shortDescription:
      "A localized commodity price tracker that brings daily grocery rates from Dhaka's key markets into one clear, Bengali-first interface.",
    fullDescription:
      "BazarDor makes daily grocery shopping easier by showing transparent market prices. It collects commodity rates from wholesale and retail markets such as Karwan Bazar, Sadar Bazar and Mirpur Green Market, and presents prices, price changes and trends using Bengali numerals and a Bengali calendar date. Visitors can browse categories like rice, lentils, oil, vegetables, fish and meat, sort by price, and see today's biggest risers and fallers in a live ticker. Product detail pages with a cross-market price breakdown are protected, so signing in (email/password, Google or GitHub through BetterAuth) is required, and users can update their profile.",
    liveLink: "https://bazar-dor-lamiakajal.vercel.app",
    githubLink: "https://github.com/lamiakajal/bazar-dor",
    challenges: [
      "Showing prices, units and dates in Bengali numerals everywhere in the interface.",
      "Sorting prices by their parsed numeric value instead of raw text, so the order is always correct.",
      "Protecting product pages with middleware and redirecting guests to the sign-in page.",
      "Combining email/password and Google/GitHub sign-in with BetterAuth and MongoDB.",
    ],
    futurePlans: [
      "Add price history charts for each commodity.",
      "Send price-drop alerts for favourite items.",
      "Cover more markets and cities beyond Dhaka.",
    ],
    caseStudy: { problem: "Grocery prices change often and are hard to compare.", solution: "A Bengali-first price list with categories, sorting and sign-in protected detail pages." },
  },
  {
    id: "14",
    slug: "coding-school",
    title: "Coding School: EdTech Landing Platform",
    image: "",
    category: "Landing Pages",
    featured: false,
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    shortDescription: "A responsive coding-school website with career tracks, a filterable tech directory, mentors and FAQ. Sample content.",
    fullDescription: "Coding School is a front-end project for a fictional edtech brand: hero, filterable tech stack, career tracks, mentor roster, roadmap, FAQ and a canvas particle layer. The figures and stories on it are sample content.",
    liveLink: "https://lamiakajal.github.io/coding-school/",
    githubLink: "https://github.com/lamiakajal/coding-school",
    challenges: ["Drawing a smooth particle layer on canvas without blocking clicks."],
    futurePlans: ["Connect enrolment to a real backend."],
    caseStudy: { problem: "A course website has many kinds of information that need to stay easy to scan.", solution: "Modular sections with category filtering and an accordion, on a static export." },
  },
  {
    id: "15",
    slug: "axit-landing-page",
    title: "AXIT: Modern Responsive SaaS Landing Page",
    image: "/projects/axit-landing-page.webp",
    imageSize: [1400, 4838],
    imageSmall: "/projects/axit-landing-page-sm.webp",
    category: "Landing Pages",
    featured: false,
    techStack: ["Next.js", "React", "Tailwind CSS v4", "React Icons", "Vercel"],
    shortDescription:
      "A SaaS landing page with scroll animations in both directions and smooth micro-interactions, built without animation libraries.",
    fullDescription:
      "AXIT is a modern SaaS landing page built with the Next.js App Router and Tailwind CSS v4. Every entrance animation is powered by the native IntersectionObserver, so sections animate in on scroll and reset when they leave the screen, ready to play again. It uses hardware-accelerated CSS for shimmer sweeps, floating buttons and hover effects, with no third-party animation library. The page includes a sticky navbar with a mobile drawer, hero with a lead form, tabs, feature grids, pricing tiers, testimonials, a contact form, footer and a floating scroll-to-top button, and it is fully responsive from phones to ultra-wide screens.",
    liveLink: "https://axit-lamiakajal.vercel.app/",
    githubLink: "https://github.com/lamiakajal/axit-landing-page",
    challenges: [
      "Making animations replay on scroll in both directions using only native browser APIs.",
      "Keeping the layout pixel-perfect on mobile, tablet, laptop and ultra-wide screens.",
      "Keeping animations smooth without adding any animation library.",
    ],
    futurePlans: [
      "Connect the contact and lead forms to a real backend.",
      "Add dark/light theme switching.",
      "Add multi-language support.",
    ],
    caseStudy: { problem: "Scroll animations often need heavy libraries.", solution: "A landing page whose animations use only IntersectionObserver and CSS." },
  },
  {
    id: "16",
    slug: "fragments-of-glory",
    title: "Fragments of Glory: A Journey Through Babylon",
    image: "/projects/fragments-of-glory.webp",
    imageSmall: "/projects/fragments-of-glory-sm.webp",
    imageSize: [893, 768],
    category: "Web Apps",
    featured: false,
    techStack: ["Next.js", "TypeScript", "GSAP", "Express.js"],
    shortDescription: "A cinematic, chapter-by-chapter web experience about ancient Babylon with zoom, hotspots and keyboard controls.",
    fullDescription: "Fragments of Glory is an interactive experience built around original historical-inspired artwork. Visitors travel through scenes, zoom, open points of interest and move between chapters. Some chapters are still in progress.",
    liveLink: "https://fragments-of-glory-client.vercel.app",
    githubLink: "https://github.com/lamiakajal/fragments-of-glory-client",
    challenges: ["Zooming around the pointer on large artwork.", "Making the journey usable with a keyboard."],
    futurePlans: ["Finish the remaining chapters."],
    caseStudy: { problem: "History pages are often a wall of text.", solution: "A guided visual journey with details that open where the visitor is looking." },
  },
];

/** Projects shown on the home page */
export const featuredProjects = projectsData.filter((p) => p.featured);

// ==========================================
// Shared site data (single source of truth)
// Used by Hero, About, Contact, Footer, etc.
// ==========================================

export interface SocialLink {
  key: string;
  label: string;
  href: string;
}

export const socialLinks: SocialLink[] = [
  { key: "github", label: "GitHub", href: "https://github.com/lamiakajal" },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/lamiakajal",
  },
  {
    key: "discord",
    label: "Discord",
    href: "https://discord.com/users/1116216808559620126",
  },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/lamiakajal",
  },
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/lamiakajal",
  },
  { key: "x", label: "X (Twitter)", href: "https://x.com/lamiakajal" },
  {
    key: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@lamiakajal",
  },
  {
    key: "behance",
    label: "Behance",
    href: "https://www.behance.net/lamiakajal",
  },
  {
    key: "pinterest",
    label: "Pinterest",
    href: "https://www.pinterest.com/lamiakajal",
  },
  { key: "medium", label: "Medium", href: "https://medium.com/@lamiakajal" },
  { key: "blog", label: "Blog", href: "https://lamiakajal.blogspot.com" },
  {
    key: "facebook-page",
    label: "Facebook Page",
    href: "https://www.facebook.com/lamiakajalofficial",
  },
  // WhatsApp username link (username: lamiakajal)
  { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/lamiakajal" },
];

/** Quick lookup helper: getSocial("github") -> "https://github.com/lamiakajal" */
export const getSocial = (key: string): string =>
  socialLinks.find((s) => s.key === key)?.href ?? "#";

export const contactInfo = {
  email: "contact@lamiakajal.com",
  website: "https://www.lamiakajal.com",
  // Leave empty to HIDE the phone card on the website. When you are ready, write the number
  // here (for example "+880 1XXX-XXXXXX") and in `phoneHref` (digits and + only).
  phone: "",
  // Used for the tel: link (digits and + only) - keep in sync with `phone`
  phoneHref: "",
  whatsappUsername: "lamiakajal",
};

/** Technologies shown in the About marquee (and reused by the Skills section later) */
export const techStack: string[] = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Vite",
  "DaisyUI",
  "Bootstrap",
  "Framer Motion",
  "GSAP",
  "Three.js",
  "Recharts",
  "Node.js",
  "Express.js",
  "REST APIs",
  "MongoDB",
  "Mongoose",
  "BetterAuth",
  "NextAuth",
  "Stripe",
  "JWT",
  "Zod",
  "Cloudinary",
  "Nodemailer",
  "Gemini API",
  "Git",
  "GitHub",
  "Vercel",
  "Vitest",
  "Playwright",
  "AI Mindset & Engineering",
  "AI-Assisted Coding",
];

/**
 * The SHORT list shown in the "My everyday toolkit" band on the About section.
 * The full, detailed list (with descriptions) is in the Skills section, and the counter
 * "Technologies in my stack" still counts the whole `techStack` list above.
 */
export const coreToolkit: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Express.js",
  "MongoDB",
  "Stripe",
  "AI-Assisted Coding",
];

/**
 * Courses you have completed. The "Full-stack course completed" counter in the About
 * section counts this list automatically. Add one line here when you finish a new course.
 */
export const completedCourses: string[] = [
  "AI-Driven Full Stack Web Engineering (Programming Hero)",
];

// ==========================================
// SITE PHOTOS - name the files like "lamia-kajal-full-stack-developer.webp" (your name + what the
// picture shows) and keep a clear `alt`: Google Images uses both to find your pictures.
// To change a picture: put the new file in /public/assets/
// and change the `src` below. `position` decides which part is kept when the
// photo is cropped ("50% 30%" = centre horizontally, 30% from the top).
// ==========================================
export const siteImages = {
  // The zoom is already "baked" into this file (a sharp 929px crop), so the page no longer
  // stretches a small picture with CSS (that was what made it look blurry).
  hero: {
    src: "/assets/lamia-kajal-full-stack-developer-hero.webp",
    alt: "Lamia Kajal, Full Stack Developer",
    position: "50% 50%",
    zoom: 1,
  },
  about: {
    src: "/assets/lamia-kajal-web-developer-portrait.webp",
    alt: "Lamia Kajal working as a Full Stack Developer",
    position: "50% 68%",
  },
};

// ==========================================
// CLIENT REVIEWS / TESTIMONIALS
//
// Real reviews only. HOW TO ADD ONE:
//   1. Open the review on Google / Facebook / LinkedIn.
//   2. Copy the text exactly as the client wrote it (you may shorten it with "...").
//   3. Copy one block from the TEMPLATE below, paste it inside `testimonials` and fill it in.
//   NEW reviews go at the TOP of the list (newest first). Keep the text exactly as the client wrote it.
//
// TEMPLATE:
//   {
//     name: "Client Name",
//     role: "Owner, Company Name",                 // optional
//     text: "What the client wrote about your work.",
//     source: "google",                             // "google" | "facebook" | "linkedin"
//     rating: 5,                                    // optional, 1 to 5 (Google reviews have stars)
//     date: "June 2025",                            // optional
//     image: "/testimonials/client-name.webp",      // optional picture (put the file in /public/testimonials/)
//     url: "https://...",                           // optional: link to this exact review
//   },
// ==========================================
export type ReviewSource = "google" | "facebook" | "linkedin";

export interface Testimonial {
  name: string;
  role?: string;
  text: string;
  source: ReviewSource;
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Shown under the name, for example "June 2025" */
  date?: string;
  /** Picture of the person, for example "/testimonials/zain-hanif.webp" (file goes in /public/testimonials/) */
  image?: string;
  url?: string;
}

export const testimonials: Testimonial[] = [
  // ----------------------------- Google reviews -----------------------------
  {
    name: "Byzid Mahmud",
    image: "/testimonials/reviewer-12.webp",
    text: "Working with Lamia Kajal was smooth and stress-free. She delivered exactly what was promised and even added thoughtful touches that improved the final product. Her attention to detail and commitment to quality make her stand out. Highly appreciated!",
    source: "google",
    rating: 5,
    date: "June 2025",
  },
  {
    name: "zain hanif",
    image: "/testimonials/reviewer-11.webp",
    date: "June 2025",
    text: "I'm really impressed with Lamia Kajal's work. She was very professional, communicated clearly throughout the project, and delivered high-quality results. Everything was done on time and with great attention to detail. Highly satisfied!",
    source: "google",
    rating: 5,
  },
  {
    name: "Zaid khan Paindakhel",
    image: "/testimonials/reviewer-08.webp",
    text: "We've worked together numerous times. She is always professional and has great communication. The SEO work with this will help my website, especially with the search engines. thanks!",
    source: "google",
    rating: 5,
  },
  {
    name: "Najeeb Ullah",
    image: "/testimonials/reviewer-10.webp",
    text: "Very professional developer, flexible, and quick delivery. thank you for your good work maam. Great working with Lamia as always! Lamia Kajal suprise me again. Good job! Thank you",
    source: "google",
    rating: 5,
  },
  // ------------------------ LinkedIn recommendations ------------------------
  {
    name: "Zaid Khan",
    image: "/testimonials/reviewer-06.webp",
    text: "Lamia Kajal is an outstanding web developer! Her expertise and professionalism shine through in her flawless work, and she truly goes ABOVE AND BEYOND to deliver on time with a polite and positive attitude. Highly recommended!",
    source: "linkedin",
    date: "June 2025",
  },
];

/** Where clients left their reviews (these links open the real pages) */
export const reviewPlatforms: {
  source: ReviewSource;
  label: string;
  href: string;
  hint: string;
}[] = [
  {
    source: "google",
    label: "Google Business",
    href: "https://share.google/5NFQZdOimXlq6Ig2q",
    hint: "Read the client reviews on Google",
  },
  {
    source: "facebook",
    label: "Facebook Page",
    href: "https://www.facebook.com/lamiakajalofficial",
    hint: "See feedback on my Facebook page",
  },
  {
    source: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/lamiakajal/details/recommendations/",
    hint: "Read recommendations on LinkedIn",
  },
];
