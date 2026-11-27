// ==========================================
// Shared look of the round / pill buttons in the header (navbar):
// theme toggle, Blog button, profile picture, "Let's Talk" and the mobile menu button.
// They all use the SAME height (40px), shape, hover and focus ring, so they always match.
// Change the size or style here and every header button follows.
//
//   navControlBase  : size, shape, hover, focus (no colours)
//   navControlTint  : the pink border, tint and glow
//   navControl      : both together (the usual look)
// Colour classes are kept apart on purpose, so two classes for the same property never fight.
// ==========================================

export const navControlBase =
  "inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400";

export const navControlTint =
  "border border-pink-500/40 bg-pink-500/10 shadow-[0_0_18px_rgba(236,72,153,0.25)] hover:border-pink-500/70 hover:bg-pink-500/20";

/** Same, but for the page you are on (for example the Blog button inside the blog) */
export const navControlTintActive =
  "border border-pink-500 bg-pink-500/25 shadow-[0_0_18px_rgba(236,72,153,0.25)]";

export const navControl = `${navControlBase} ${navControlTint}`;
