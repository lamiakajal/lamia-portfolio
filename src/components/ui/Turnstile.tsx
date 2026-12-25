// ==========================================
// Cloudflare Turnstile widget. Renders nothing when NEXT_PUBLIC_TURNSTILE_SITE_KEY is empty.
// A token works only once: change `key` on this component to get a new one.
// ==========================================

"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  const render = () => {
    const el = box.current;
    if (!el || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(el, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      // the flexible widget needs 300px: narrow phones get the compact one
      size: el.clientWidth < 300 ? "compact" : "flexible",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => onToken(""),
    });
  };

  useEffect(() => {
    render();
    return () => {
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
    // render once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onReady={render}
      />
      <div ref={box} className="w-full min-h-16" />
    </>
  );
}
