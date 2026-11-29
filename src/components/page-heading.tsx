// The heading block at the top of a page: a small colored "eyebrow" label,
// the big title, an optional description, and optional actions (buttons) on
// the right. One component, so every page's top looks the same.
import type { ReactNode } from "react";

type Props = {
  eyebrow?: string; // small label above the title, e.g. "Dashboard"
  title: ReactNode; // ReactNode, so a title can contain <span> highlights
  description?: ReactNode;
  actions?: ReactNode;
};

export function PageHeading({ eyebrow, title, description, actions }: Props) {
  return (
    <div className="rise flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        {eyebrow && <p className="text-sm font-semibold tracking-wide text-accent">{eyebrow}</p>}
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-lg text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

// A grey placeholder that gently pulses while content loads (a "skeleton"),
// so the page keeps its shape instead of jumping when data arrives.
export function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-3xl bg-sunken ${className}`} />;
}
