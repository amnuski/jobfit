// The root layout: wraps EVERY page of the site. Pages are passed in as
// `children` and rendered inside <body>.
// `import type` = type-only import, removed from the JavaScript.
import type { Metadata } from "next";
// next/font downloads the fonts at build time and serves them from our own
// site, so visitors' browsers never contact Google.
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css"; // global styles, including Tailwind
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

// Each font becomes a CSS variable (e.g. --font-geist-sans) used in globals.css.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"], // only download the characters we need
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The headline font: Bricolage Grotesque, a bold, characterful modern sans.
// It's a "variable font", so one file covers every weight, and opsz (optical
// size) tightens its shapes at large sizes.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

// Exporting `metadata` sets the <title> and description (shown in browser
// tabs and search results). The Metadata type gives autocomplete.
export const metadata: Metadata = {
  title: "JobFit",
  description: "Compare your CV with any job description.",
};

// Runs in the browser BEFORE the page is drawn, so dark-mode users never see a
// white flash. It picks the theme the user chose last time (saved by the
// header's theme switch), or else the device's setting, and puts class="dark"
// on <html> when needed. try/catch: localStorage can be blocked (e.g. strict
// private browsing); the page then simply follows the device.
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {}
})();
`;

// LayoutProps<"/"> is a type Next.js generates for you; it says this layout
// receives `children` (the current page).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en" // tells browsers and screen readers the page is in English
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full`}
      // The theme script changes <html>'s class before React starts, so the
      // HTML React expects and the HTML in the browser differ on purpose.
      // This tells React that's fine (for this one element only).
      suppressHydrationWarning
    >
      <head>
        {/* A plain inline script in <head>: the browser runs it while it
            reads the HTML, BEFORE drawing anything, so there's no flash.
            (next/script's "beforeInteractive" was tried first, but in testing
            it only queued the script for Next's JavaScript to run later.)
            dangerouslySetInnerHTML puts our own fixed text in as code; it's
            "dangerous" only with text from users, which this isn't. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* The header is part of the layout, so every page gets it. */}
        <SiteHeader />
        {/* Decorative glows may stick out past the screen edge. overflow-x-clip
            cuts them off here, so phones never scroll sideways. (Putting it on
            <body> doesn't work: browsers pass the body's overflow up to the
            window, which phones ignore. clip, unlike hidden, also keeps the
            sticky header working.) */}
        <div className="flex flex-1 flex-col overflow-x-clip">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
