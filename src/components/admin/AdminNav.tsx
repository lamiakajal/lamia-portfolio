"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, FileText, Inbox, LayoutDashboard } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/activity", label: "Visitors", icon: Activity },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox },
  { href: "/admin/blog", label: "Posts", icon: FileText },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="relative z-10 mx-auto w-full max-w-5xl px-4 xs:px-5 sm:px-6 pt-4">
      <ul className="grid grid-cols-4 gap-1 rounded-2xl border border-line bg-card p-1">
        {LINKS.map((l) => {
          const on = l.href === "/admin" ? path === l.href : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-12 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-xl text-xs sm:text-sm font-semibold ${
                  on ? "bg-pink-500/15 text-strong" : "text-slate-300 hover:text-pink-400"
                }`}
              >
                <l.icon size={16} aria-hidden /> {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
