// The light/dark switch in the header. A Client Component: it reacts to clicks
// and saves the choice in the browser.
// The first visit follows the device's setting; once you click, your choice
// is saved and used from then on (the theme script in layout.tsx reads it
// before every page shows).
"use client";

import { useEffect } from "react";

// Turns dark mode on or off by adding/removing class="dark" on <html>, which
// switches every color token in globals.css at once.
function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark); // toggle(name, force): add if true, remove if false
  root.style.colorScheme = dark ? "dark" : "light";
}

// localStorage can throw when the browser blocks storage, so every access is
// wrapped: the switch still works for this page, it just isn't remembered.
function savedTheme(): string | null {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null;
  }
}

export function ThemeToggle() {
  // Until you make a choice, follow the device live: if it switches to dark
  // mode at sunset, so does JobFit.
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    function followDevice(event: MediaQueryListEvent) {
      if (!savedTheme()) {
        applyTheme(event.matches);
      }
    }
    media.addEventListener("change", followDevice);
    // The cleanup function: React calls it when the component goes away, so
    // we don't leave a listener behind.
    return () => media.removeEventListener("change", followDevice);
  }, []); // [] = run once, after the first render

  function handleClick() {
    const dark = !document.documentElement.classList.contains("dark");
    applyTheme(dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage blocked: the theme still changes, it's just not remembered.
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      // The label describes the action for screen readers; title shows it
      // as a tooltip on hover.
      aria-label="Switch between light and dark theme"
      title="Switch between light and dark theme"
      // h-10 w-10 = 40 x 40 px: comfortable to tap with a thumb.
      className="grid h-10 w-10 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink"
    >
      {/* Both icons are always in the HTML; CSS shows the right one.
          dark:hidden = hidden in dark mode; hidden dark:block = only in dark
          mode. So the correct icon appears instantly, with no JavaScript. */}
      <MoonIcon className="h-4.5 w-4.5 dark:hidden" />
      <SunIcon className="hidden h-4.5 w-4.5 dark:block" />
    </button>
  );
}

// Small inline SVG icons: no icon library needed for two shapes.
// currentColor = use the text color, so they follow the theme too.
function MoonIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function SunIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
