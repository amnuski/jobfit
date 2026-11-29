// A sample candidate's avatar: their initials on a colored gradient tile.
// Shared by the demo list (/sample) and the demo result pages, so each
// person always has the same color.
// (It lives in its own file because a page.tsx may only export the page
// itself, its metadata and config, not other helpers.)
import { sampleCvs } from "@/data/sample-cvs";

// bg-linear-to-br = a gradient from the top-left to the bottom-right corner.
const AVATAR_COLORS = [
  "bg-linear-to-br from-emerald-500 to-cyan-500",
  "bg-linear-to-br from-sky-500 to-blue-600",
  "bg-linear-to-br from-amber-400 to-rose-500",
];

// "Sam Example" → "SE": the first letter of the first two words.
function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function SampleAvatar({ cvId, name, size = "lg" }: { cvId: string; name: string; size?: "sm" | "lg" }) {
  // The color follows the person's position in the list, so it's stable.
  // findIndex returns -1 if not found; Math.max(0, ...) falls back to color 0.
  const index = Math.max(0, sampleCvs.findIndex((cv) => cv.id === cvId));
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const box = size === "lg" ? "h-14 w-14 rounded-2xl text-xl" : "h-9 w-9 rounded-xl text-sm";

  return (
    <span
      className={`grid shrink-0 place-items-center font-display font-extrabold text-white shadow-card ${box} ${color}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
