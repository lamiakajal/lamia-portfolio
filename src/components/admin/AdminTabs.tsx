"use client";

import React, { useState } from "react";

export default function AdminTabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="View">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${
              active === i ? "border-pink-500/60 bg-pink-500/15 text-strong" : "border-line bg-card text-slate-300 hover:text-pink-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs[active].content}
    </div>
  );
}
