// ==========================================
// Typed text, in its own component so that only this line re-renders on each letter
// (before, the whole Hero with its orbiting icons re-rendered).
// ==========================================

"use client";

import { useTypewriter } from "@/hooks/useTypewriter";

export default function Typewriter({ words }: { words: string[] }) {
  const typed = useTypewriter(words);
  return <span className="text-strong">{typed}</span>;
}
