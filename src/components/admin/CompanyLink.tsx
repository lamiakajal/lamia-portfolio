// Makes a "?ref=company" link to paste into a CV or application (admin only)

"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { contactInfo } from "@/data/portfolioData";

export default function CompanyLink() {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState("");
  const tag = name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^[-_]+|[-_]+$/g, "").slice(0, 40);
  const link = tag ? `${contactInfo.website}/?ref=${tag}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(link);
    } catch {
      /* the link stays visible to copy by hand */
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-card p-5">
      <label htmlFor="company" className="block text-sm font-bold text-strong">
        New link for a job application
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <input
          id="company"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Company name"
          className="min-h-11 min-w-0 flex-1 basis-48 rounded-full border border-line bg-card px-4 text-sm text-strong"
        />
        <button
          type="button"
          onClick={copy}
          disabled={!link}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pink-500/50 bg-pink-500/10 px-5 text-sm font-semibold text-strong disabled:opacity-50"
        >
          {copied && copied === link ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          {copied && copied === link ? "Copied" : "Copy link"}
        </button>
      </div>
      {link && <p className="mt-2 text-xs text-slate-300 break-all">{link}</p>}
    </div>
  );
}
