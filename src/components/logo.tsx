// The JobFit logo: the app icon plus the word "JobFit", with "Fit" in the
// same green as the icon's check (from the UI mockup). Links to the home page.
// src/components/ holds pieces used on more than one page.
import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      {/* The same file the browser tab uses (src/app/icon.svg is served at
          /icon.svg). Next's <Image> skips optimizing SVGs by itself.
          alt="" because the word next to it already says "JobFit": screen
          readers would otherwise read the name twice. */}
      <Image src="/icon.svg" alt="" width={28} height={28} />
      <span>
        Job
        {/* dark: = only when the device uses dark mode: a lighter green
            stays readable on a dark background. */}
        <span className="text-green-700 dark:text-green-500">Fit</span>
      </span>
    </Link>
  );
}
