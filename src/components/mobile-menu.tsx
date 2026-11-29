// The phone menu: on small screens the header's links fold into one menu
// button (☰), so the header always fits on one line. A Client Component,
// because it opens and closes on taps.
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CrossIcon, MenuIcon } from "./icons";
import { SignOutButton } from "./sign-out-button";
import { button } from "./ui";

// The links to show, passed in by the header (plain data, so a Server
// Component can hand it to this Client Component).
export type NavLink = { href: string; label: string };

const itemStyle =
  "flex min-h-11 w-full items-center rounded-xl px-3 text-base font-medium text-ink transition hover:bg-sunken";

export function MobileMenu({ links, signedIn }: { links: NavLink[]; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  // useRef holds a reference to the menu's outer element, so we can tell
  // whether a tap landed inside it or outside.
  const menuRef = useRef<HTMLDivElement>(null);

  // While open: close on the Escape key, or on a tap anywhere outside.
  useEffect(() => {
    if (!open) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function handlePointer(event: PointerEvent) {
      // contains() = is the tapped element inside the menu?
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    // Cleanup: remove the listeners when the menu closes.
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, [open]);

  // Close the menu when a link is chosen.
  const close = () => setOpen(false);

  return (
    // sm:hidden = only on screens narrower than 640 px. No `relative` here
    // on purpose: the menu panel below positions itself against the sticky
    // <header> instead, so it spans the header's width and can never stick
    // out past the screen edge.
    <div ref={menuRef} className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        // aria-expanded tells screen readers whether the menu is open;
        // aria-controls points at the menu it opens.
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid h-10 w-10 place-items-center rounded-lg text-ink transition hover:bg-sunken"
      >
        {open ? <CrossIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
      </button>

      {open && (
        // A full-width panel just under the header: top-full = right below
        // the header's bottom edge, inset-x-4 = 16 px from each side.
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="rise absolute inset-x-4 top-full z-50 mt-2 flex flex-col gap-1 rounded-2xl border border-line bg-surface p-2 shadow-card"
          style={{ animationDuration: "0.25s" }}
        >
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={close} className={itemStyle}>
              {link.label}
            </Link>
          ))}
          {signedIn ? (
            <SignOutButton className={`${itemStyle} text-bad`} />
          ) : (
            <Link href="/sign-in" onClick={close} className={`${button.primary} mt-1 min-h-11 w-full`}>
              Sign in
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
