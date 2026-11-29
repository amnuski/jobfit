// Shared Tailwind class lists for buttons, cards and form fields, so every
// page looks the same and a style change happens in one place.
// Plain strings (not components), because the same look is needed on <a>
// (Link), <button> and <label> elements. Use them like:
//   <button className={button.primary}>Save</button>
// The color names (bg-surface, text-muted, bg-brand, glass...) are the theme
// tokens and utilities from globals.css, so all of these follow light and
// dark mode automatically.

// The part every button shares: size, rounded corners, a smooth hover, and a
// dimmed look when disabled.
const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

export const button = {
  // The main action: the brand gradient with a soft colored glow under it,
  // lifting by 1px on hover.
  primary: `${buttonBase} bg-brand text-on-brand shadow-[0_10px_30px_-12px_rgb(14_116_144/0.75)] hover:-translate-y-px hover:brightness-110`,
  // A quieter choice next to a primary button: see-through with a visible
  // border (a white glass border would vanish on the white page).
  secondary: `${buttonBase} border border-line bg-surface/70 text-ink backdrop-blur hover:bg-sunken`,
  // Destructive actions such as Delete.
  danger: `${buttonBase} border border-bad/40 text-bad hover:bg-bad-soft`,
};

// A content card: frosted glass, big rounded corners and a soft shadow.
export const card = "glass rounded-3xl shadow-card";

// Text inputs, selects and textareas. The green ring appears while typing.
export const field =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink placeholder:text-muted/70 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

// Small labels such as "Required".
export const chip = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium";

// Colored tiles for icons: one look per color, used for feature cards and
// skill/gap markers. Light theme uses the deep shade, dark the bright one.
export const tint = {
  emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  sky: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};
