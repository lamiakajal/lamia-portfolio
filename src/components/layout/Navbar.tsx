// ==========================================
// Component: Navbar
// Description: Glassmorphic sticky navbar with scroll progress, scroll-spy active link,
//              shrink-on-scroll, animated logo ring & smooth mobile drawer
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import React, { useEffect, useId, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowRight,
  Code2,
  Sparkles,
  ChevronDown,
  Wrench,
  GraduationCap,
  Award,
  type LucideIcon,
} from "lucide-react";
import { Outfit } from "next/font/google";
import ThemeToggle from "@/components/ui/ThemeToggle";
import AuthButton from "@/components/auth/AuthButton";
import { navControl } from "@/lib/nav-styles";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

// A link can have a drop-down with sub-links (used by "Skills": skills, education, certificates)
interface SubLink {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
}
interface NavLink {
  id: string;
  label: string;
  href?: string;
  children?: SubLink[];
}

const links: NavLink[] = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  {
    id: "skills",
    label: "Skills",
    children: [
      { id: "skills", label: "Tech Skills", hint: "Tools and technologies I use", icon: Wrench },
      { id: "education", label: "Education", hint: "Learning and academic journey", icon: GraduationCap },
      { id: "certificates", label: "Achievements", hint: "Certificates and completed courses", icon: Award },
    ],
  },
  { id: "contact", label: "Contact" },
];

// Every section id the scroll-spy should watch
const allIds = links.flatMap((l) => [l.id, ...(l.children?.map((c) => c.id) ?? [])]);

// Desktop drop-down (opens on hover, click or keyboard; closes with Esc)
function NavDropdown({ link, active }: { link: NavLink; active: string }) {
  const [open, setOpen] = useState(false);
  const groupActive = active === link.id || (link.children ?? []).some((c) => c.id === active);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={`relative inline-flex min-h-10 items-center gap-1 transition-colors duration-300 ${
          groupActive ? "text-pink-300" : "text-slate-400 hover:text-pink-400"
        }`}
      >
        {link.label}
        <ChevronDown size={14} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        <span
          className={`absolute left-0 bottom-1 h-0.5 w-full origin-left rounded-full bg-linear-to-r from-pink-500 to-fuchsia-400 transition-transform duration-300 ${
            groupActive ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </button>

      <div
        id={panelId}
        className={`absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4 transition-all duration-200 ${
          open ? "translate-y-0 opacity-100 pointer-events-auto" : "translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <div className="rounded-2xl bg-drawer border border-pink-500/30 p-2 shadow-2xl shadow-pink-500/20 backdrop-blur-xl">
          {(link.children ?? []).map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.id}
                href={`/#${c.id}`}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className={`group/item flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-pink-500/10 ${
                  active === c.id ? "bg-pink-500/10" : ""
                }`}
              >
                <span className="w-9 h-9 shrink-0 rounded-lg bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 transition-transform duration-300 group-hover/item:scale-110 group-hover/item:-rotate-6">
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${active === c.id ? "text-pink-300" : "text-strong"}`}>
                    {c.label}
                  </span>
                  <span className="block text-xs text-slate-400 truncate">{c.hint}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [spyActive, setSpyActive] = useState("home");
  const [skillsOpen, setSkillsOpen] = useState(false);
  const pathname = usePathname();

  // Multi-page site: on any page except the landing page, links go to "/#section".
  // - On the home page the scroll-spy decides which link is highlighted.
  // - Project pages highlight "Projects"; certificate pages highlight "Skills".
  // - Other pages (blog, privacy, login ...) highlight nothing here (the Blog button
  //   marks itself when you are in the blog).
  const active = pathname.startsWith("/projects")
    ? "projects"
    : pathname.startsWith("/certificates") || pathname.startsWith("/achievements")
      ? "certificates"
      : pathname === "/"
        ? spyActive
        : "";

  const toggleMenu = () => setIsOpen((v) => !v);
  const closeMenu = () => setIsOpen(false);

  /* Shrink on scroll + reading progress bar */
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 24);
        const progress = max > 0 ? Math.min(1, y / max) : 0;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Scroll-spy: highlight the section currently in view */
  useEffect(() => {
    const sections = allIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setSpyActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
    // Re-run when the page changes (sections only exist on the landing page)
  }, [pathname]);

  /* Close mobile menu on Escape */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={`nav-glass fixed top-0 left-0 w-full z-50 border-b transition-all duration-500 ${
        scrolled
          ? "bg-nav-scrolled border-pink-500/20 shadow-[0_8px_32px_-12px_rgba(236,72,153,0.35),inset_0_1px_0_rgba(255,255,255,0.18)]"
          : "bg-nav border-line"
      }`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes navShine {
          0%   { transform: translateX(-120%) skewX(-20deg); }
          60%, 100% { transform: translateX(300%) skewX(-20deg); }
        }
        .nav-cta::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 35%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          animation: navShine 3.5s ease-in-out infinite;
        }
        @keyframes navDrop {
          from { opacity: 0; transform: translate3d(0, -12px, 0); }
          to   { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .nav-drop { animation: navDrop 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .nav-drop { animation: none; }
        }
      `,
        }}
      />

      {/* Reading progress bar */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 h-0.5 bg-linear-to-r from-pink-500 via-fuchsia-400 to-pink-300 shadow-[0_0_12px_rgba(236,72,153,0.8)] w-full origin-left"
        ref={progressRef}
        style={{ transform: "scaleX(0)" }}
      />

      {/* Shared container: max-w-6xl mx-auto px-6 (Hero & Footer use the same) */}
      <div
        className={`nav-drop max-w-6xl mx-auto px-4 xs:px-6 flex items-center justify-between gap-2 transition-[height] duration-500 ${
          scrolled ? "h-15" : "h-18"
        }`}
      >
        {/* Logo / Brand */}
        <Link
          href="/#home"
          className={`text-lg sm:text-xl font-bold tracking-tight flex min-w-0 items-center gap-2.5 sm:gap-3 group whitespace-nowrap rounded-md ${outfit.className}`}
        >
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105">
            <div
              className="absolute inset-0 rounded-xl bg-linear-to-r from-pink-500 via-fuchsia-500 to-pink-400 opacity-70 blur-xs animate-spin"
              style={{ animationDuration: "6s" }}
            ></div>
            <div className="absolute inset-0.5 rounded-[10px] bg-page"></div>
            <div className="relative z-10 w-9 h-9 rounded-xl bg-linear-to-br from-pink-500/20 to-fuchsia-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400 group-hover:border-pink-500 transition shadow-lg shadow-pink-500/20">
              <Code2 size={18} className="animate-pulse" />
            </div>
          </div>

          <span className="truncate bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent group-hover:opacity-90 transition">
            Lamia Kajal
          </span>
        </Link>

        {/* Desktop Navigation Links with active underline */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center space-x-5 xl:space-x-8 text-sm font-medium"
        >
          {links.map((l) => {
            if (l.children) return <NavDropdown key={l.id} link={l} active={active} />;
            const isActive = active === l.id;
            return (
              <Link
                key={l.id}
                href={l.href ?? `/#${l.id}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative inline-flex min-h-10 items-center transition-colors duration-300 ${
                  isActive ? "text-pink-300" : "text-slate-400 hover:text-pink-400"
                }`}
              >
                {l.label}
                <span
                  className={`absolute left-0 bottom-1 h-0.5 w-full origin-left rounded-full bg-linear-to-r from-pink-500 to-fuchsia-400 transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right cluster: theme toggle, desktop CTA and mobile menu button */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <AuthButton />

          {/* Desktop CTA */}
          <div className="hidden sm:flex lg:hidden xl:flex items-center">
            <Link
              href="/#contact"
              className={`nav-cta group relative overflow-hidden gap-2 bg-linear-to-r from-pink-500/20 via-fuchsia-500/20 to-pink-500/20 px-5 text-sm font-semibold text-strong hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] ${navControl}`}
            >
              <Sparkles
                size={14}
                className="text-pink-400 animate-spin"
                style={{ animationDuration: "4s" }}
              />
              <span>Let&apos;s Talk</span>
              <ArrowRight
                size={14}
                className="text-pink-400 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={toggleMenu}
            className={`lg:hidden w-10 text-pink-400 hover:text-pink-300 ${navControl}`}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <span
              className={`block transition-transform duration-300 ${isOpen ? "rotate-90" : "rotate-0"}`}
            >
              {isOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer: smooth height + staggered links */}
      <div
        id="mobile-menu"
        {...(!isOpen ? ({ inert: true } as object) : {})}
        className={`lg:hidden grid transition-[grid-template-rows] duration-500 ease-out ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="bg-drawer border-t border-pink-500/20 px-6 py-6 space-y-1 text-sm backdrop-blur-2xl shadow-2xl">
            {links.map((l, i) => {
              const rowClass = (on: boolean) =>
                `flex w-full min-h-11 items-center justify-between py-2 border-l-2 pl-4 text-left transition-all duration-500 ${
                  isOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                } ${
                  on
                    ? "border-pink-500 text-pink-300"
                    : "border-transparent text-slate-300 hover:text-pink-400 hover:border-pink-500/50"
                }`;
              const delay = { transitionDelay: isOpen ? `${i * 55}ms` : "0ms" };

              if (l.children) {
                const groupActive = l.children.some((c) => c.id === active);
                return (
                  <div key={l.id}>
                    <button
                      type="button"
                      onClick={() => setSkillsOpen((o) => !o)}
                      aria-expanded={skillsOpen}
                      tabIndex={isOpen ? 0 : -1}
                      style={delay}
                      className={rowClass(groupActive)}
                    >
                      {l.label}
                      <ChevronDown size={16} className={`mr-2 transition-transform duration-300 ${skillsOpen ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ${skillsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        {l.children.map((c) => {
                          const Icon = c.icon;
                          return (
                            <Link
                              key={c.id}
                              href={`/#${c.id}`}
                              onClick={closeMenu}
                              tabIndex={isOpen && skillsOpen ? 0 : -1}
                              className={`ml-4 flex min-h-11 items-center gap-3 border-l-2 py-2 pl-4 transition-colors ${
                                active === c.id
                                  ? "border-pink-500 text-pink-300"
                                  : "border-pink-500/20 text-slate-400 hover:text-pink-400"
                              }`}
                            >
                              <Icon size={15} /> {c.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={l.id}
                  href={l.href ?? `/#${l.id}`}
                  onClick={closeMenu}
                  tabIndex={isOpen ? 0 : -1}
                  style={delay}
                  className={rowClass(active === l.id)}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              href="/hire"
              onClick={closeMenu}
              tabIndex={isOpen ? 0 : -1}
              className="flex w-full min-h-11 items-center py-2 border-l-2 border-transparent pl-4 font-bold text-pink-400 hover:border-pink-500/50"
            >
              Hire Me
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
