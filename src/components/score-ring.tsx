// A round score meter: a colored ring that fills up to the score (0-100),
// with the number in the middle. Used on the home page preview and the
// result page. A Server Component: plain SVG, no JavaScript in the browser
// (the fill-up animation is CSS, see .ring-fill in globals.css).
import type { CSSProperties } from "react";

// The three score bands, used everywhere a score is shown, so a score always
// has the same color: the ring, the dashboard's score pills, and so on.
export type ScoreBand = "good" | "fair" | "low";

export function scoreBand(score: number): ScoreBand {
  return score >= 70 ? "good" : score >= 40 ? "fair" : "low";
}

// A small colored pill for a score (e.g. in lists), one look per band.
export const scorePill: Record<ScoreBand, string> = {
  good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  fair: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  low: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

// The gradient colors for each band: [start, end].
const BANDS = {
  good: ["#10b981", "#06b6d4"], // emerald → cyan, 70 and up
  fair: ["#f59e0b", "#f97316"], // amber → orange, 40 to 69
  low: ["#fb7185", "#e11d48"], // rose → deep rose, below 40
} as const;

export function ScoreRing({ score, size = 128 }: { score: number; size?: number }) {
  const band = scoreBand(score);
  const [from, to] = BANDS[band];

  // Ring geometry. The ring is a circle drawn with a thick stroke.
  const stroke = Math.round(size * 0.09); // ring thickness
  const radius = (size - stroke) / 2; // so the stroke fits inside the box
  const circumference = 2 * Math.PI * radius; // full length of the ring
  // stroke-dasharray = circumference draws the ring as ONE dash the length of
  // the whole circle; stroke-dashoffset shifts it, hiding part of it. Hiding
  // (1 - score/100) of the length leaves exactly `score`% visible.
  const offset = circumference * (1 - score / 100);
  // SVG gradients are referenced by id, which must be unique on the page.
  // Score and size make it unique enough: two identical rings would share an
  // identical gradient, which is harmless.
  const gradientId = `score-ring-${band}-${size}`;

  return (
    // role="img" + aria-label: screen readers announce "Score 90 out of 100"
    // instead of trying to read the drawing.
    <div
      role="img"
      aria-label={`Score ${score} out of 100`}
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      {/* -rotate-90: SVG circles start at 3 o'clock; this makes the ring
          start at 12 o'clock like a clock hand. */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        {/* The empty track behind the ring. */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sunken)"
          strokeWidth={stroke}
        />
        {/* The filled part. --ring-from tells the CSS animation where
            "empty" is, so it can grow from there to the real offset.
            `as CSSProperties`: TypeScript's style type doesn't know our own
            CSS variable, so we tell it the object is fine. */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ring-fill"
          style={{ "--ring-from": circumference } as CSSProperties}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="font-display font-extrabold tracking-tight" style={{ fontSize: size * 0.3 }}>
          {score}
        </span>
        <span className="mt-1 text-[11px] font-medium text-muted">out of 100</span>
      </div>
    </div>
  );
}
