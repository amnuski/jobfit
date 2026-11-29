// The JobFit logo: the app icon plus the word "JobFit", with "Fit" in the
// brand gradient. Links to the home page.
// src/components/ holds pieces used on many pages.
import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      // min-h-10: at least 40 px tall, easy to tap. shrink-0: on narrow
      // phones the logo keeps its size; the menu side gives way instead.
      className="flex min-h-10 shrink-0 items-center gap-2 font-display text-[1.35rem] font-extrabold tracking-tight"
    >
      {/* The same file the browser tab uses (src/app/icon.svg is served at
          /icon.svg). Next's <Image> skips optimizing SVGs by itself.
          alt="" because the word next to it already says "JobFit": screen
          readers would otherwise read the name twice.
          In dark mode the icon's dark square would melt into the page, so it
          gets a faint outline there (ring = an outline that takes no space). */}
      <Image
        src="/icon.svg"
        alt=""
        width={30}
        height={30}
        className="rounded-[7px] dark:ring-1 dark:ring-white/15"
      />
      <span>
        Job<span className="text-brand">Fit</span>
      </span>
    </Link>
  );
}
