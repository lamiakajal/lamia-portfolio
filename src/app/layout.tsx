// ==========================================
// Root Layout with Global Navbar, Footer & SEO
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import GlowBackground from "@/components/ui/GlowBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Preloader from "@/components/ui/Preloader";
import CursorSpotlight from "@/components/ui/CursorSpotlight";
import ScrollToTop from "@/components/ui/ScrollToTop";
import { ToastProvider } from "@/components/ui/ToastProvider";
import SiteTracker from "@/components/ui/SiteTracker";
import {
  contactInfo,
  siteImages,
  socialLinks,
  techStack,
} from "@/data/portfolioData";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdf6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#05010a" },
  ],
};

// Helps Google understand who this website belongs to
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Lamia Kajal",
  // other spellings / names of the same person, so searches for any of them find this website
  alternateName: "Farhana Shahid",
  jobTitle: "Full Stack Developer",
  // topics she works with (from the techStack list in portfolioData.ts)
  knowsAbout: techStack,
  url: contactInfo.website,
  image: `${contactInfo.website}${siteImages.hero.src}`,
  email: `mailto:${contactInfo.email}`,
  sameAs: socialLinks
    .map((s) => s.href)
    .filter((href) => href.startsWith("https://") && !href.includes("wa.me")),
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  twitter: { card: "summary_large_image" },
  metadataBase: new URL("https://lamiakajal.com"),
  title: "Lamia Kajal | Full Stack Developer (Next.js, Node.js, TypeScript)",
  description:
    "Full-stack developer Lamia Kajal (Farhana Shahid) builds Next.js, Node.js and MongoDB apps with auth and payments. Open to remote roles and freelance work.",
  keywords: [
    "Full Stack Engineer",
    "Full Stack Developer",
    "React Developer",
    "Next.js Developer",
    "Node.js",
    "Lamia Kajal",
    "Farhana Shahid",
    "Web Developer Portfolio",
    "Remote Full Stack Developer",
    "Freelance Full Stack Developer",
    "MERN Stack Developer",
    "TypeScript Developer",
    "Express.js",
    "MongoDB",
  ],
  authors: [{ name: "Lamia Kajal" }],
  // Icons and share images come from files in this folder (Next.js picks them up by name):
  // icon.svg, favicon.ico, apple-icon.png, opengraph-image.jpg, twitter-image.jpg
  openGraph: {
    title: "Lamia Kajal | Full Stack Developer (Next.js, Node.js, TypeScript)",
    description:
      "Full-stack developer building Next.js, Node.js and MongoDB apps. See my work: PizzaHub, Mewazar, UnityPulse and more.",
    url: "https://lamiakajal.com",
    siteName: "Lamia Kajal Portfolio",
    type: "website",
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

// Shows the loading screen once, then not again for 30 minutes (same browser).
// Runs before the page paints, so repeat visitors never see a flash of the loading screen.
// To change the time, change 30 below (minutes). If the browser blocks storage, the loading screen simply shows.
const preloaderScript = `(function(){try{var k="preloader-last-shown",n=Date.now(),l=Number(localStorage.getItem(k)||0);if(l&&n>=l&&n-l<30*60*1000){var h=document.documentElement;h.removeAttribute("data-preloading");h.setAttribute("data-skip-preloader","true");}else{localStorage.setItem(k,String(n));}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-preloading="true"
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                ".preloader{display:none!important}html[data-preloading] *{animation-play-state:running!important}.reveal{opacity:1!important;filter:none!important;transform:none!important}",
            }}
          />
        </noscript>
      </head>
      <body
        className={`${plusJakarta.className} relative min-h-screen bg-page text-slate-100 selection:bg-pink-500 selection:text-white`}
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-pink-600 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ToastProvider>
        <Preloader />
        <GlowBackground />
        <CursorSpotlight />
        <ScrollToTop />
        <Navbar />

        <main id="main" className="relative z-10 pt-18 min-h-[80vh]">{children}</main>

        <div className="relative z-0">
          <Footer />
        </div>
        </ToastProvider>
        {/* Visitor statistics: own tracker (see /admin/activity) */}
        <SiteTracker />
      </body>
    </html>
  );
}
