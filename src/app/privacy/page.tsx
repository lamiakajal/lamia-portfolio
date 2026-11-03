// ==========================================
// Page: Privacy (/privacy) - short, honest explanation of what the website keeps
// ==========================================

import React from "react";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { ShieldCheck } from "lucide-react";
import { contactInfo } from "@/data/portfolioData";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: "Privacy | Lamia Kajal",
  description: "What this website collects and why.",
};

export default function PrivacyPage() {
  const h2 = `text-xl font-bold text-strong mt-8 mb-2 ${outfit.className}`;
  return (
    <section className="w-full pt-6 pb-24">
      <div className="w-full max-w-3xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <h1 className={`flex items-center gap-3 text-3xl font-extrabold text-strong mb-4 ${outfit.className}`}>
          <ShieldCheck className="text-pink-400" /> Privacy
        </h1>
        <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
          <p>This is a personal portfolio website. Here is, in plain words, what it keeps and why.</p>

          <h2 className={h2}>Visitor statistics</h2>
          <p>
            To understand how the site is used, it records which pages are opened, the country and city (taken from
            the network, not your exact location), the type of device and browser, and which website sent you. A random
            number saved in your browser counts how many different people visit. <strong className="text-strong">No IP address is stored</strong> and
            no tracking cookies are used. Vercel Analytics also provides anonymous totals. These records are deleted after 90 days.
          </p>

          <h2 className={h2}>If you create an account</h2>
          <p>
            Your name, email, picture and anything you add to your profile (username, bio, location, date of birth)
            are stored so you can log in, comment, react, save posts and message me. Your date of birth and email are
            private. Your name and picture may appear next to your comments. Passwords are stored in a protected (hashed) form.
          </p>

          <h2 className={h2}>Messages</h2>
          <p>
            Messages you send from the contact form or your inbox are kept so I can reply, and may be copied to my email.
          </p>

          <h2 className={h2}>Your choices</h2>
          <p>
            You can edit your profile any time. To delete your account or data, or if you have any question, write to{" "}
            <a className="text-pink-400 underline underline-offset-4" href={`mailto:${contactInfo.email}`}>
              {contactInfo.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
