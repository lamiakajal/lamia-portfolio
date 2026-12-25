// ==========================================
// Pauses the endless animations (marquees, orbits, glows) of sections that are not on screen,
// so scrolling only pays for what can be seen. The CSS rule is [data-offscreen] in globals.css.
// ==========================================

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function OffscreenPause() {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
        }
      },
      { rootMargin: "200px 0px" },
    );
    document.querySelectorAll("main section, footer").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
