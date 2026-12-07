// The header's links, given whether someone is signed in:
//   visitors: Try a demo · [Sign in]
//   you:      My CVs · Match · Settings · Sign out
// From 640 px up they're shown in a row; on phones they fold into the
// MobileMenu (☰). Kept apart from site-header.tsx (which reads the session)
// so this part only DISPLAYS, given `signedIn`.
import Link from "next/link";
import { MobileMenu, type NavLink } from "./mobile-menu";
import { SignOutButton } from "./sign-out-button";
import { button } from "./ui";

// min-h-10 = at least 40 px tall: comfortable to tap.
const navLink =
  "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted transition hover:bg-sunken hover:text-ink";

const SIGNED_IN_LINKS: NavLink[] = [
  { href: "/dashboard", label: "My CVs" },
  { href: "/match", label: "Match" },
  { href: "/settings", label: "Settings" },
];
const VISITOR_LINKS: NavLink[] = [{ href: "/sample", label: "Try a demo" }];

export function HeaderNav({ signedIn }: { signedIn: boolean }) {
  const links = signedIn ? SIGNED_IN_LINKS : VISITOR_LINKS;

  return (
    <>
      {/* hidden sm:flex = hidden on phones, a row from 640 px up. */}
      <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={navLink}>
            {link.label}
          </Link>
        ))}
        {signedIn ? (
          <SignOutButton className={navLink} />
        ) : (
          // The one action visitors may want, so it looks like a button.
          <Link href="/sign-in" className={`${button.primary} ml-1 min-h-10 px-4 py-2`}>
            Sign in
          </Link>
        )}
      </nav>
      <MobileMenu links={links} signedIn={signedIn} />
    </>
  );
}
