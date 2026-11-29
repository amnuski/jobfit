// The root layout: wraps EVERY page of the site. Pages are passed in as
// `children` and rendered inside <body>.
// `import type` = type-only import, removed from the JavaScript.
import type { Metadata } from "next";
// next/font downloads the fonts at build time and serves them from our own
// site, so visitors' browsers never contact Google.
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css"; // global styles, including Tailwind
import { SiteHeader } from "@/components/site-header";

// Each font becomes a CSS variable (e.g. --font-geist-sans) used in globals.css.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"], // only download the characters we need
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Exporting `metadata` sets the <title> and description (shown in browser
// tabs and search results). The Metadata type gives autocomplete.
export const metadata: Metadata = {
  title: "JobFit",
  description: "Compare your CV with any job description.",
};

// LayoutProps<"/"> is a type Next.js generates for you; it says this layout
// receives `children` (the current page).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en" // tells browsers and screen readers the page is in English
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* The header is part of the layout, so every page gets it. */}
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
