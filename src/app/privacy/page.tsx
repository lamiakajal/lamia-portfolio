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
  alternates: { canonical: "/privacy" },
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
            To understand how the site is used, it records which pages are opened, the country, region and city (taken from
            the network, not your exact location), the type of device and browser, and which website sent you. A random
            number saved in your browser counts how many different people visit. <strong className="text-strong">No IP address is stored</strong> and
            no tracking cookies are used. If you send a message with the contact form or log in, the name you gave is
            shown next to the visits made from the same browser. If you open a link that ends in &quot;?ref=&quot; (for example
            from a job application), that short tag is saved with your visits and remembered in your browser for 30 days. How long each page stays on screen and the link you arrived with are saved too, and the site owner can be
            notified of a new visit (by Telegram or email, with the same details). These records are deleted after 90 days.
          </p>

          <h2 className={h2}>If you create an account</h2>
          <p>
            Your name, email, picture and anything you add to your profile (username, bio, location, date of birth)
            are stored so you can log in, comment, react, save posts and message me. Your date of birth and email are
            private. Your name and picture may appear next to your comments. Passwords are stored in a protected (hashed) form.
          </p>

          <h2 className={h2}>Messages and attachments</h2>
          <p>
            When you send a message from the contact form or your inbox, your name, email address, subject and message are
            saved in the site&apos;s database so I can read and reply. A message from the contact form is also emailed to me,
            and my reply is emailed to you. The email service used for this is Resend.
          </p>
          <p>
            If you attach a file, picture, video or voice message (up to 10 MB each), it is uploaded to the file storage
            service Cloudinary. A link to the file is saved with your message and included in the email to me. If you only
            paste a link (for example a Google Drive link), just that link is saved.
          </p>
          <p>
            Messages and attached files are not deleted automatically: they stay until I delete them. To prevent spam, the site
            briefly counts how many messages and uploads come from the same network address; this count is saved in the
            database under a scrambled (hashed) form of the address, not the address itself, and is deleted automatically
            shortly afterwards. The contact form may also use Cloudflare Turnstile to check that a person, not a robot, is sending
            the message.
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
